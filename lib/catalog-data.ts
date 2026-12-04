import { Pool } from "pg";
import { catalog, type CatalogProduct, type CatalogTier } from "@/lib/catalog";

type ProductRow = {
  product_id:string; category_id:string; category_slug:string; product_slug:string;
  name:string; description:string|null; game:string; game_variant:string|null;
  tier_id:string; label:string; amount_idr:number; season_phase:string|null;
  product_sort:number; tier_sort:number;
};
type DiscountRow = {
  id:string; name:string; discount_type:"percent"|"fixed"; value:number;
  product_ids:string[]; category_ids:string[]; badge:string|null;
};

const globalPool = globalThis as typeof globalThis & { tokosinonPool?: Pool };
function getPool() {
  if (!process.env.DATABASE_URL) return null;
  globalPool.tokosinonPool ??= new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 5000,
    ssl: process.env.DATABASE_URL.includes("neon.tech") ? { rejectUnauthorized: false } : undefined
  });
  return globalPool.tokosinonPool;
}

function formatPhase(phase:string|null) {
  if (phase === "early") return "Early";
  if (phase === "mid") return "Mid";
  if (phase === "late") return "Late";
  return null;
}

export async function getCatalog(): Promise<CatalogProduct[]> {
  const pool = getPool();
  if (!pool) return catalog;
  const [products, discounts] = await Promise.all([
    pool.query<ProductRow>(`
      SELECT p.id::text AS product_id, c.id::text AS category_id,
        c.slug AS category_slug, p.slug AS product_slug, p.name,
        p.description, c.game, p.game_variant, t.id::text AS tier_id,
        t.label, t.amount_idr, t.season_phase, p.sort_order AS product_sort,
        t.sort_order AS tier_sort
      FROM products p
      JOIN categories c ON c.id = p.category_id
      JOIN price_tiers t ON t.product_id = p.id
      WHERE p.is_active = true AND c.is_active = true AND t.is_active = true
      ORDER BY c.sort_order, p.sort_order, t.sort_order
    `),
    pool.query<DiscountRow>(`
      SELECT id::text, name, discount_type, value,
        product_ids::text[], category_ids::text[], badge
      FROM discounts
      WHERE is_active = true AND starts_at <= now() AND ends_at > now()
      ORDER BY created_at DESC
    `)
  ]);

  const byId = new Map<string, CatalogProduct>();
  for (const row of products.rows) {
    const game = row.game === "blood-strike" ? "Blood Strike" : "Echocalypse";
    let product = byId.get(row.product_id);
    if (!product) {
      product = {
        id: row.product_id,
        categoryId: row.category_id,
        categorySlug: row.category_slug,
        slug: row.product_slug,
        name: row.name,
        game,
        description: row.description ?? "",
        ...(row.game_variant ? { region: row.game_variant } : {}),
        tiers: []
      };
      byId.set(row.product_id, product);
    }
    const base = Number(row.amount_idr);
    const applicable = discounts.rows
      .filter(d => (!d.product_ids.length && !d.category_ids.length) ||
        d.product_ids.includes(row.product_id) || d.category_ids.includes(row.category_id))
      .map(d => ({
        discount:d,
        amount:d.discount_type === "percent" ? Math.floor(base * d.value / 100) : Math.min(base, d.value)
      }))
      .filter(x => x.amount > 0)
      .sort((a,b) => b.amount - a.amount)[0];
    const discountAmount = applicable?.amount ?? 0;
    const tier:CatalogTier = {
      id:row.tier_id,
      label:row.label,
      price:base,
      seasonPhase:formatPhase(row.season_phase),
      finalPrice:Math.max(0,base-discountAmount),
      discountAmount,
      discountName:applicable?.discount.name ?? null,
      discountBadge:applicable?.discount.badge ?? null
    };
    product.tiers.push(tier);
  }
  return [...byId.values()];
}
