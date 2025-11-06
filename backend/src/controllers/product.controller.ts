import { Request, Response } from "express";
import axios from "axios";

// Normalise un produit OpenFoodFacts vers notre format
function mapOFF(p: any) {
  const nutrients = p.nutriments ?? {};
  return {
    id: p._id || p.id || p.code,
    name: p.product_name || p.generic_name || "Produit sans nom",
    brand: p.brands || "",
    imageUrl: p.image_front_url || p.image_url || "",
    barcode: p.code || "",
    nutrientsPer100g: {
      sugars: nutrients.sugars_100g ?? nutrients.sugars ?? 0,
      caffeine: nutrients.caffeine_100g ?? nutrients.caffeine ?? 0,
      energy_kcal: nutrients["energy-kcal_100g"] ?? nutrients.energy_kcal ?? 0,
    },
  };
}

/**
 * GET /api/products/search?q=red%20bull&barcode=...
 * - si "barcode" est fourni, renvoie le produit unique
 * - sinon, recherche par nom (q) et renvoie une liste (max 10)
 */
export async function searchProducts(req: Request, res: Response) {
  try {
    const { q = "", barcode } = req.query as { q?: string; barcode?: string };

    // Recherche par code-barres précis
    if (barcode && String(barcode).trim() !== "") {
      const r = await axios.get(
        `https://world.openfoodfacts.org/api/v0/product/${barcode}.json`
      );
      const p = r.data?.product;
      if (!p) return res.json([]);
      return res.json([mapOFF(p)]);
    }

    // Recherche par nom
    const query = String(q || "").trim();
    if (!query) return res.json([]);

    const r = await axios.get(
      "https://world.openfoodfacts.org/cgi/search.pl",
      {
        params: {
          search_terms: query,
          search_simple: 1,
          action: "process",
          json: 1,
          page_size: 10,
        },
      }
    );

    const products = Array.isArray(r.data?.products) ? r.data.products : [];
    const mapped = products
      .map(mapOFF)
      // filtrer ceux sans barcode (on a besoin du code pour créer la conso)
      .filter((p: any) => !!p.barcode);

    return res.json(mapped);
  } catch (e: any) {
    console.error("searchProducts error:", e?.message);
    return res.status(500).json({ message: "Erreur recherche produit" });
  }
}
