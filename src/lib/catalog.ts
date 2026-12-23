import "server-only";
import { callKw, isOdooConfigured, odooConfig } from "./odoo";
import { STORE_CATEGORIES, exclusionReason, storeCategory } from "./product-taxonomy";

export type Product = {
  id: number;
  slug: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  stock: number; // units available to sell (free_qty in Odoo, summed over every branch)
  category: string; // storefront category, see product-taxonomy.ts
  imageUrl: string | null; // first photo, used on cards
  imageUrls: string[]; // every photo, used in the product gallery
  sku: string | null;
  brand: string | null;
};

export const isDemoMode = !isOdooConfigured();

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Slugs end in the product id, so lookups stay stable even if the name changes. */
export function makeSlug(name: string, id: number): string {
  return `${slugify(name)}-${id}`;
}

export function idFromSlug(slug: string): number | null {
  const id = Number(slug.split("-").pop());
  return Number.isInteger(id) && id > 0 ? id : null;
}

/* ----------------------------- Odoo source ----------------------------- */

type OdooProductRow = {
  id: number;
  name: string;
  list_price: number;
  default_code: string | false;
  free_qty: number;
  categ_id: [number, string] | false;
  description_sale: string | false;
  product_tmpl_id: [number, string];
  write_date: string;
};

const PRODUCT_FIELDS = ["name", "list_price", "default_code", "free_qty", "categ_id", "description_sale", "product_tmpl_id", "write_date"];

/** Storable products that can be sold. Which of these are shown is decided in product-taxonomy.ts. */
const SELLABLE: unknown[] = [
  ["sale_ok", "=", true],
  ["active", "=", true],
  ["detailed_type", "=", "product"],
];

const PAGE_SIZE = 2000;

/** Product photos are proxied through our server (see /api/product-image) so Odoo records need not be public. */
function imageUrl(kind: "product" | "extra", id: number, version: string): string {
  return `/api/product-image/${kind}/${id}?v=${encodeURIComponent(version)}`;
}

/** Ids among `domain` that have a photo, on the variant or its template. Avoids requesting photos that do not exist. */
async function idsWithImage(domain: unknown[]): Promise<Set<number>> {
  const ids = await callKw<number[]>("product.product", "search", [
    [...domain, "|", ["image_variant_1920", "!=", false], ["product_tmpl_id.image_1920", "!=", false]],
  ]);
  return new Set(ids);
}

/** Reads matching products from Odoo and keeps only those the storefront may sell. */
async function fetchFromOdoo(extraDomain: unknown[]): Promise<Product[]> {
  const domain = [...SELLABLE, ...extraDomain];
  const rows: OdooProductRow[] = [];
  for (let offset = 0; ; offset += PAGE_SIZE) {
    const page = await callKw<OdooProductRow[]>("product.product", "search_read", [domain], {
      fields: PRODUCT_FIELDS,
      limit: PAGE_SIZE,
      offset,
      order: "id asc",
    });
    rows.push(...page);
    if (page.length < PAGE_SIZE) break;
  }
  const withImage = rows.length ? await idsWithImage(domain) : new Set<number>();

  const products: Product[] = [];
  for (const row of rows) {
    const odooCategory = row.categ_id ? row.categ_id[1] : "";
    if (exclusionReason(odooCategory, row.name, row.list_price)) continue;
    const mainImage = withImage.has(row.id) ? imageUrl("product", row.id, row.write_date) : null;
    products.push({
      id: row.id,
      slug: makeSlug(row.name, row.id),
      name: row.name.replace(/\s+/g, " ").trim(),
      description: row.description_sale || "",
      price: row.list_price,
      currency: odooConfig.currency,
      stock: Math.max(0, Math.floor(row.free_qty ?? 0)),
      category: storeCategory(odooCategory, row.name),
      imageUrl: mainImage,
      imageUrls: mainImage ? [mainImage] : [],
      sku: row.default_code || null,
      brand: null,
    });
  }
  return products;
}

/** Extra gallery photos (product.image records on the product's template), for the product page. */
async function extraImages(productId: number): Promise<string[]> {
  const [row] = await callKw<{ product_tmpl_id: [number, string] }[]>("product.product", "read", [[productId], ["product_tmpl_id"]]);
  if (!row) return [];
  const extras = await callKw<{ id: number; write_date: string }[]>(
    "product.image",
    "search_read",
    [[["product_tmpl_id", "=", row.product_tmpl_id[0]]]],
    { fields: ["id", "write_date"], order: "sequence asc, id asc" },
  );
  return extras.map((e) => imageUrl("extra", e.id, e.write_date));
}

/* ------------------------- In-memory product index ------------------------- */
/*
 * Browsing reads one in-memory list of every in-stock product the storefront sells (about 5,500 today),
 * refreshed from Odoo at most once a minute. While a refresh runs, visitors keep getting the previous list,
 * so only the very first request after the server starts waits for Odoo. Kept on globalThis so every route
 * bundle in the same server process shares one copy.
 */

const INDEX_TTL_MS = 60_000;

type CatalogIndex = { products: Product[]; byId: Map<number, Product>; loadedAt: number };
type IndexState = { index: CatalogIndex | null; refreshing: Promise<CatalogIndex> | null };

const state: IndexState = ((globalThis as { __odooCatalog?: IndexState }).__odooCatalog ??= {
  index: null,
  refreshing: null,
});

function refreshIndex(): Promise<CatalogIndex> {
  state.refreshing ??= fetchFromOdoo([["qty_available", ">", 0]])
    .then((all) => {
      const products = all.filter((p) => p.stock > 0).sort((a, b) => a.name.localeCompare(b.name));
      const index = { products, byId: new Map(products.map((p) => [p.id, p])), loadedAt: Date.now() };
      state.index = index;
      return index;
    })
    .finally(() => {
      state.refreshing = null;
    });
  return state.refreshing;
}

async function getIndex(): Promise<CatalogIndex> {
  const current = state.index;
  if (!current) return refreshIndex();
  if (Date.now() - current.loadedAt > INDEX_TTL_MS) {
    // Serve what we have and refresh in the background. A failed refresh keeps the old list and is retried.
    refreshIndex().catch((error: unknown) => console.error("[catalog] Odoo refresh failed, serving previous list:", error));
  }
  return current;
}

/** Marks the product list out of date, e.g. after an order changes stock. The next visit triggers a refresh. */
export function invalidateCatalog(): void {
  if (state.index) state.index.loadedAt = 0;
}

/* ----------------------------- Demo source ----------------------------- */

const DEMO_PRODUCTS: Omit<Product, "slug" | "currency" | "imageUrl" | "imageUrls" | "brand">[] = [
  { id: 7, name: "Body Lotion", description: "Nourishing daily body lotion for soft, hydrated skin, 400ml.", price: 13.5, stock: 35, category: "Personal care", sku: "BLT-400" },
  { id: 1, name: "Vitamin C 1000mg Tablets", description: "Daily immune support, 60 tablets per bottle.", price: 12.5, stock: 40, category: "Vitamins & Supplements", sku: "VIT-C-1000" },
  { id: 2, name: "Omega-3 Fish Oil Capsules", description: "High-potency omega-3 for heart and brain health, 90 softgels.", price: 19.99, stock: 25, category: "Vitamins & Supplements", sku: "OMG-3-90" },
  { id: 3, name: "Hand Sanitizer 500ml", description: "Alcohol-based gel that kills 99.9% of common germs.", price: 6.75, stock: 120, category: "Personal care", sku: "SAN-500" },
  { id: 4, name: "Digital Thermometer", description: "Fast, accurate readings in 10 seconds with a backlit display.", price: 14.0, stock: 0, category: "Home health care", sku: "THM-DIG" },
  { id: 5, name: "Electrolyte Hydration Sachets", description: "Orange-flavoured electrolytes, box of 20 sachets.", price: 17.25, stock: 18, category: "Fitness & Nutrition", sku: "ELE-20" },
  { id: 6, name: "Gentle Daily Facial Cleanser", description: "Fragrance-free cleanser suitable for sensitive skin, 150ml.", price: 9.9, stock: 60, category: "Beauty", sku: "FCL-150" },
];

// Demo brands, keyed by demo product id.
const DEMO_BRANDS: Record<number, string> = {
  1: "NatureWell", 2: "NatureWell", 3: "CleanCare", 4: "MediTech", 5: "HydraPlus", 6: "Dermaline", 7: "Dermaline",
};

// Product photos in public/products, keyed by demo product id. The first photo is the main one.
const DEMO_IMAGES: Record<number, string[]> = {
  7: ["/products/1.png", "/products/4.png", "/products/2.png"], // Body Lotion
  1: ["/products/2.png", "/products/1.png", "/products/4.png"], // Vitamin C
  2: ["/products/3.png", "/products/2.png"], // Omega-3
  3: ["/products/4.png", "/products/3.png"], // Hand Sanitizer
};

function fetchDemo(ids?: number[]): Product[] {
  return DEMO_PRODUCTS.filter((p) => !ids?.length || ids.includes(p.id)).map((p) => ({
    ...p,
    slug: makeSlug(p.name, p.id),
    currency: odooConfig.currency,
    imageUrl: DEMO_IMAGES[p.id]?.[0] ?? null,
    imageUrls: DEMO_IMAGES[p.id] ?? [],
    brand: DEMO_BRANDS[p.id] ?? null,
  }));
}

/* ----------------------------- Public API ----------------------------- */

/**
 * Products the storefront sells, optionally limited to specific ids.
 * Browsing reads the in-memory list of in-stock products (up to a minute old). Pass { live: true } for
 * checkout: price and stock then come straight from Odoo, and out-of-stock products are included with stock 0.
 */
export async function getProducts(ids?: number[], { live = false }: { live?: boolean } = {}): Promise<Product[]> {
  if (isDemoMode) return fetchDemo(ids);
  if (live) return ids?.length ? fetchFromOdoo([["id", "in", ids]]) : [];
  const { products, byId } = await getIndex();
  return ids?.length ? ids.map((id) => byId.get(id)).filter((p): p is Product => Boolean(p)) : products;
}

/** One product for its page, with every gallery photo. Out-of-stock products still resolve, showing as unavailable. */
export async function getProductBySlug(slug: string): Promise<Product | null> {
  const id = idFromSlug(slug);
  if (!id) return null;
  if (isDemoMode) {
    const [demo] = fetchDemo([id]);
    return demo?.slug === slug ? demo : null;
  }
  const product = (await getIndex()).byId.get(id) ?? (await fetchFromOdoo([["id", "=", id]]))[0];
  if (!product || product.slug !== slug) return null;
  const extras = await extraImages(id).catch(() => []);
  return extras.length ? { ...product, imageUrls: [...product.imageUrls, ...extras], imageUrl: product.imageUrl ?? extras[0] } : product;
}

export type SearchHit = {
  id: number;
  slug: string;
  name: string;
  price: number;
  currency: string;
  stock: number;
  sku: string | null;
};

const SEARCH_MAX_LENGTH = 60;

/**
 * Live search of Odoo inventory for the header search bar: matches product name or SKU (default_code)
 * against Odoo directly, so results reflect current stock rather than the cached browsing list.
 * Out-of-stock products are included with stock 0, so visitors can see they exist but are unavailable.
 */
export async function searchProducts(query: string, limit = 8): Promise<SearchHit[]> {
  const term = query.trim().slice(0, SEARCH_MAX_LENGTH);
  if (term.length < 2) return [];

  if (isDemoMode) {
    const needle = term.toLowerCase();
    return fetchDemo()
      .filter((p) => p.name.toLowerCase().includes(needle) || (p.sku ?? "").toLowerCase().includes(needle))
      .slice(0, limit)
      .map(toSearchHit);
  }

  // Over-fetch a little: some matches are hidden by exclusionReason (testers, prescription-only stock...).
  const rows = await callKw<OdooProductRow[]>("product.product", "search_read", [
    [...SELLABLE, "|", ["name", "ilike", term], ["default_code", "ilike", term]],
  ], { fields: PRODUCT_FIELDS, limit: limit * 4, order: "name asc" });

  const hits: SearchHit[] = [];
  for (const row of rows) {
    if (hits.length >= limit) break;
    const odooCategory = row.categ_id ? row.categ_id[1] : "";
    if (exclusionReason(odooCategory, row.name, row.list_price)) continue;
    hits.push({
      id: row.id,
      slug: makeSlug(row.name, row.id),
      name: row.name.replace(/\s+/g, " ").trim(),
      price: row.list_price,
      currency: odooConfig.currency,
      stock: Math.max(0, Math.floor(row.free_qty ?? 0)),
      sku: row.default_code || null,
    });
  }
  return hits;
}

function toSearchHit(p: Product): SearchHit {
  return { id: p.id, slug: p.slug, name: p.name, price: p.price, currency: p.currency, stock: p.stock, sku: p.sku };
}

/** Categories present in `products`, in storefront menu order. */
export function getCategories(products: Product[]): string[] {
  const present = new Set(products.map((p) => p.category));
  const known: string[] = STORE_CATEGORIES.filter((c) => present.has(c));
  const unknown = [...present].filter((c) => !known.includes(c)).sort();
  return [...known.filter((c) => c !== "Other"), ...unknown, ...known.filter((c) => c === "Other")];
}

/** Puts products that have a photo first, keeping the existing order otherwise. For featured and related rows. */
export function withPhotosFirst(products: Product[]): Product[] {
  return [...products.filter((p) => p.imageUrl), ...products.filter((p) => !p.imageUrl)];
}
