import "server-only";
import { unstable_cache } from "next/cache";
import { callKw, isOdooConfigured, odooConfig } from "./odoo";

export type Product = {
  id: number;
  slug: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  stock: number; // units available to sell (free_qty in Odoo)
  category: string;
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

const ODOO_PAGE_SIZE = 200;
/** Cache tag for the Odoo catalog. Revalidated after each order so stock figures catch up. */
export const CATALOG_TAG = "odoo-catalog";

/** Product photos are proxied through our server (see /api/product-image) so Odoo records need not be public. */
function imageUrl(kind: "product" | "extra", id: number, version: string): string {
  return `/api/product-image/${kind}/${id}?v=${encodeURIComponent(version)}`;
}

async function fetchFromOdoo(ids?: number[]): Promise<Product[]> {
  const domain: unknown[] = [
    ["sale_ok", "=", true],
    ["active", "=", true],
  ];
  if (ids?.length) domain.push(["id", "in", ids]);

  // Read in pages so a large catalog is not cut off.
  const rows: OdooProductRow[] = [];
  for (let offset = 0; ; offset += ODOO_PAGE_SIZE) {
    const page = await callKw<OdooProductRow[]>("product.product", "search_read", [domain], {
      fields: [
        "name",
        "list_price",
        "default_code",
        // free_qty = on hand minus stock already reserved for other orders, across internal locations.
        "free_qty",
        "categ_id",
        "description_sale",
        "product_tmpl_id",
        "write_date",
      ],
      limit: ODOO_PAGE_SIZE,
      offset,
      order: "name asc, id asc",
    });
    rows.push(...page);
    if (page.length < ODOO_PAGE_SIZE) break;
  }

  // Extra photos live on product.image, linked to the product template.
  const tmplIds = [...new Set(rows.map((r) => r.product_tmpl_id[0]))];
  const extraRows = tmplIds.length
    ? await callKw<{ id: number; product_tmpl_id: [number, string]; write_date: string }[]>(
        "product.image",
        "search_read",
        [[["product_tmpl_id", "in", tmplIds]]],
        { fields: ["id", "product_tmpl_id", "write_date"], order: "sequence asc, id asc" },
      )
    : [];
  const extrasByTmpl = new Map<number, string[]>();
  for (const e of extraRows) {
    const key = e.product_tmpl_id[0];
    extrasByTmpl.set(key, [...(extrasByTmpl.get(key) ?? []), imageUrl("extra", e.id, e.write_date)]);
  }

  return rows.map((row) => {
    const categoryPath = row.categ_id ? row.categ_id[1] : "Uncategorized";
    const mainImage = imageUrl("product", row.id, row.write_date);
    return {
      id: row.id,
      slug: makeSlug(row.name, row.id),
      name: row.name,
      description: row.description_sale || "",
      price: row.list_price,
      currency: odooConfig.currency,
      stock: Math.max(0, Math.floor(row.free_qty ?? 0)),
      category: categoryPath.split(" / ").pop() ?? categoryPath,
      imageUrl: mainImage,
      imageUrls: [mainImage, ...(extrasByTmpl.get(row.product_tmpl_id[0]) ?? [])],
      sku: row.default_code || null,
      brand: null, // set from your Odoo brand field when one is configured
    };
  });
}

/** The full catalog, cached briefly so browsing does not call Odoo on every page view. */
const fetchCatalogCached = unstable_cache(() => fetchFromOdoo(), ["odoo-catalog"], {
  tags: [CATALOG_TAG],
  revalidate: 60,
});

/* ----------------------------- Demo source ----------------------------- */

const DEMO_PRODUCTS: Omit<Product, "slug" | "currency" | "imageUrl" | "imageUrls" | "brand">[] = [
  { id: 7, name: "Body Lotion", description: "Nourishing daily body lotion for soft, hydrated skin, 400ml.", price: 13.5, stock: 35, category: "Personal Care", sku: "BLT-400" },
  { id: 1, name: "Vitamin C 1000mg Tablets", description: "Daily immune support, 60 tablets per bottle.", price: 12.5, stock: 40, category: "Vitamins & Supplements", sku: "VIT-C-1000" },
  { id: 2, name: "Omega-3 Fish Oil Capsules", description: "High-potency omega-3 for heart and brain health, 90 softgels.", price: 19.99, stock: 25, category: "Vitamins & Supplements", sku: "OMG-3-90" },
  { id: 3, name: "Hand Sanitizer 500ml", description: "Alcohol-based gel that kills 99.9% of common germs.", price: 6.75, stock: 120, category: "Personal Care", sku: "SAN-500" },
  { id: 4, name: "Digital Thermometer", description: "Fast, accurate readings in 10 seconds with a backlit display.", price: 14.0, stock: 0, category: "Medical Devices", sku: "THM-DIG" },
  { id: 5, name: "Electrolyte Hydration Sachets", description: "Orange-flavoured electrolytes, box of 20 sachets.", price: 17.25, stock: 18, category: "Wellness", sku: "ELE-20" },
  { id: 6, name: "Gentle Daily Facial Cleanser", description: "Fragrance-free cleanser suitable for sensitive skin, 150ml.", price: 9.9, stock: 60, category: "Personal Care", sku: "FCL-150" },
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
 * Fetch products, optionally limited to specific ids.
 * Browsing reads a catalog cached for up to 60 seconds. Pass { live: true } for checkout, where price and
 * stock must come straight from Odoo.
 */
export async function getProducts(ids?: number[], { live = false }: { live?: boolean } = {}): Promise<Product[]> {
  if (isDemoMode) return fetchDemo(ids);
  if (live) return fetchFromOdoo(ids);
  const all = await fetchCatalogCached();
  return ids?.length ? all.filter((p) => ids.includes(p.id)) : all;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const id = idFromSlug(slug);
  if (!id) return null;
  const [product] = await getProducts([id]);
  return product && product.slug === slug ? product : null;
}

export function getCategories(products: Product[]): string[] {
  return [...new Set(products.map((p) => p.category))].sort();
}
