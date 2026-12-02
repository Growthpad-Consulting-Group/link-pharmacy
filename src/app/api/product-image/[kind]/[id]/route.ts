import { callKw, isOdooConfigured } from "@/lib/odoo";

/**
 * Serves a product photo from Odoo using the storefront's API key, so product records do not have to be
 * public in Odoo. "product" is a product variant's main photo; "extra" is an additional product.image photo.
 * Only photos of products that are active and can be sold are served.
 * URLs carry ?v=<write_date>, so a changed photo gets a new URL and the old one can be cached for a long time.
 */
const MODELS = {
  product: { model: "product.product", saleable: [["sale_ok", "=", true], ["active", "=", true]] },
  extra: { model: "product.image", saleable: [["product_tmpl_id.sale_ok", "=", true], ["product_tmpl_id.active", "=", true]] },
} as const;

function contentTypeOf(bytes: Buffer): string | null {
  if (bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.subarray(0, 4).toString("ascii") === "RIFF" && bytes.subarray(8, 12).toString("ascii") === "WEBP") return "image/webp";
  if (bytes.subarray(0, 4).toString("ascii") === "GIF8") return "image/gif";
  return null;
}

export async function GET(_request: Request, { params }: { params: Promise<{ kind: string; id: string }> }) {
  const { kind, id } = await params;
  const target = MODELS[kind as keyof typeof MODELS];
  const recordId = Number(id);
  if (!isOdooConfigured() || !target || !Number.isInteger(recordId) || recordId <= 0) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const [row] = await callKw<{ id: number; image_1024: string | false }[]>(
      target.model,
      "search_read",
      [[["id", "=", recordId], ...target.saleable]],
      { fields: ["image_1024"], limit: 1 },
    );
    if (!row?.image_1024) return new Response("Not found", { status: 404 });

    const bytes = Buffer.from(row.image_1024, "base64");
    const type = contentTypeOf(bytes);
    if (!type) return new Response("Not found", { status: 404 });

    return new Response(new Uint8Array(bytes), {
      headers: {
        "Content-Type": type,
        "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("[product-image] Odoo read failed:", error);
    return new Response("Image unavailable", { status: 502 });
  }
}
