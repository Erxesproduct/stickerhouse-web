import { getDb, safeJsonParse } from './db';
import type {
  AvailabilityStatus,
  PackageSizeOption,
  ProductRecord,
  ProductSpec,
  StickerDesignRecord,
} from './constants';

export * from './constants';

function mapProductRow(row: Record<string, unknown>): ProductRecord {
  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name),
    subtitle: String(row.subtitle ?? ''),
    department: row.department as 'sticker-house' | 'gift-house',
    category: String(row.category),
    categoryLabel: String(row.category_label),
    theme: String(row.theme ?? 'general'),
    brand: String(row.brand ?? 'Sticker House'),
    description: String(row.description ?? ''),
    priceMnt: row.price_mnt === null || row.price_mnt === undefined ? null : Number(row.price_mnt),
    priceUsd: row.price_usd === null || row.price_usd === undefined ? null : Number(row.price_usd),
    cargoNote: String(row.cargo_note ?? ''),
    priceStatus: (row.price_status as 'verified' | 'historical' | 'unverified') ?? 'unverified',
    priceNote: String(row.price_note ?? ''),
    availability: (row.availability as AvailabilityStatus) ?? 'available',
    stock: Number(row.stock ?? 0),
    isFeatured: Boolean(row.is_featured),
    isNew: Boolean(row.is_new),
    isFlagship: Boolean(row.is_flagship),
    isCustomizable: Boolean(row.is_customizable),
    sortOrder: Number(row.sort_order ?? 100),
    images: safeJsonParse<string[]>(String(row.images_json ?? '[]'), []),
    packageSizes: safeJsonParse<PackageSizeOption[]>(String(row.package_sizes_json ?? '[]'), []),
    colors: safeJsonParse<string[]>(String(row.colors_json ?? '[]'), []),
    specs: safeJsonParse<ProductSpec[]>(String(row.specs_json ?? '[]'), []),
    sourceUrl: String(row.source_url ?? ''),
    sourceDate: String(row.source_date ?? ''),
  };
}

export function listProducts(filters?: {
  department?: 'sticker-house' | 'gift-house';
  category?: string;
  theme?: string;
  search?: string;
  featuredOnly?: boolean;
  newOnly?: boolean;
  sort?: 'popular' | 'newest' | 'price_asc' | 'price_desc';
}): ProductRecord[] {
  const db = getDb();
  const where: string[] = [];
  const params: Array<string | number> = [];

  if (filters?.department) {
    where.push('department = ?');
    params.push(filters.department);
  }
  if (filters?.category && filters.category !== 'all') {
    where.push('category = ?');
    params.push(filters.category);
  }
  if (filters?.theme && filters.theme !== 'all') {
    where.push('theme = ?');
    params.push(filters.theme);
  }
  if (filters?.featuredOnly) {
    where.push('is_featured = 1');
  }
  if (filters?.newOnly) {
    where.push('is_new = 1');
  }
  if (filters?.search?.trim()) {
    const q = `%${filters.search.trim()}%`;
    where.push('(name LIKE ? OR subtitle LIKE ? OR description LIKE ? OR category_label LIKE ? OR brand LIKE ?)');
    params.push(q, q, q, q, q);
  }

  let orderBy = 'is_flagship DESC, sort_order ASC, created_at DESC';
  if (filters?.sort === 'newest') {
    orderBy = 'is_new DESC, created_at DESC, sort_order ASC';
  } else if (filters?.sort === 'price_asc') {
    orderBy = 'CASE WHEN price_mnt IS NULL THEN 1 ELSE 0 END ASC, price_mnt ASC, sort_order ASC';
  } else if (filters?.sort === 'price_desc') {
    orderBy = 'CASE WHEN price_mnt IS NULL THEN 1 ELSE 0 END ASC, price_mnt DESC, sort_order ASC';
  }

  const sql = `SELECT * FROM products ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY ${orderBy}`;
  const rows = db.prepare(sql).all(...params) as Array<Record<string, unknown>>;
  return rows.map(mapProductRow);
}

export function getProductBySlug(slug: string): ProductRecord | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM products WHERE slug = ?').get(slug) as Record<string, unknown> | undefined;
  return row ? mapProductRow(row) : null;
}

export function getProductById(id: string): ProductRecord | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  return row ? mapProductRow(row) : null;
}

export function listStickerDesigns(activeOnly = true): StickerDesignRecord[] {
  const db = getDb();
  const sql = activeOnly
    ? 'SELECT * FROM sticker_designs WHERE active = 1 ORDER BY sort_order ASC'
    : 'SELECT * FROM sticker_designs ORDER BY sort_order ASC';
  const rows = db.prepare(sql).all() as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    category: String(r.category),
    theme: String(r.theme),
    emoji: String(r.emoji ?? '⭐'),
    colorHex: String(r.color_hex ?? '#5CA8D6'),
    imageUrl: String(r.image_url ?? ''),
    isKindergartenSymbol: Boolean(r.is_kindergarten_symbol),
    active: Boolean(r.active),
    sortOrder: Number(r.sort_order ?? 100),
  }));
}

export function getSiteSettings(): Record<string, unknown> {
  const db = getDb();
  const rows = db.prepare('SELECT key, value_json FROM site_settings').all() as Array<{
    key: string;
    value_json: string;
  }>;
  const out: Record<string, unknown> = {};
  for (const r of rows) {
    out[r.key] = safeJsonParse(r.value_json, {});
  }
  return out;
}

export function getSetting<T>(key: string, fallback: T): T {
  const db = getDb();
  const row = db.prepare('SELECT value_json FROM site_settings WHERE key = ?').get(key) as
    | { value_json: string }
    | undefined;
  return safeJsonParse<T>(row?.value_json, fallback);
}
