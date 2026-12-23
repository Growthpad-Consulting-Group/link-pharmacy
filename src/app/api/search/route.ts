import { searchProducts } from "@/lib/catalog";

/** Live product search over Odoo inventory, used by the header search bar. GET /api/search?q=<text> */
export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q") ?? "";
  try {
    const results = await searchProducts(q);
    return Response.json({ results }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[search] Odoo search failed:", error);
    return Response.json({ error: "Search is unavailable right now." }, { status: 502 });
  }
}
