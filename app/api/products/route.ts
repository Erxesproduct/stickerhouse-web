import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { listProducts } from '@/lib/catalog';
import { getDb } from '@/lib/db';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const department = searchParams.get('department') as 'sticker-house' | 'gift-house' | null;
  const category = searchParams.get('category') ?? undefined;
  const theme = searchParams.get('theme') ?? undefined;
  const search = searchParams.get('q') ?? undefined;
  const sort = (searchParams.get('sort') as 'popular' | 'newest' | 'price_asc' | 'price_desc' | null) ?? 'popular';
  const featuredOnly = searchParams.get('featured') === '1';
  const newOnly = searchParams.get('new') === '1';

  const products = listProducts({
    department: department || undefined,
    category,
    theme,
    search,
    sort,
    featuredOnly,
    newOnly,
  });

  return NextResponse.json({ products });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Админ эрх шаардлагатай.' }, { status: 403 });
  }

  const body = await req.json();
  const name = String(body.name ?? '').trim();
  const slug = String(body.slug ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-');

  if (!name || !slug) {
    return NextResponse.json({ error: 'Бүтээгдэхүүний нэр болон slug заавал шаардлагатай.' }, { status: 400 });
  }

  const db = getDb();
  const id = `prod-${crypto.randomUUID().slice(0, 8)}`;
  try {
    db.prepare(
      `INSERT INTO products (
        id, slug, name, subtitle, department, category, category_label, theme, brand,
        description, price_mnt, price_usd, cargo_note, price_status, price_note,
        availability, stock, is_featured, is_new, is_flagship, is_customizable, sort_order,
        images_json, package_sizes_json, colors_json, specs_json, source_url, source_date
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      slug,
      name,
      String(body.subtitle ?? ''),
      body.department === 'gift-house' ? 'gift-house' : 'sticker-house',
      String(body.category ?? 'name-stickers'),
      String(body.categoryLabel ?? 'Стикер'),
      String(body.theme ?? 'general'),
      String(body.brand ?? 'Sticker House Mongolia'),
      String(body.description ?? ''),
      body.priceMnt === null || body.priceMnt === '' || body.priceMnt === undefined ? null : Number(body.priceMnt),
      body.priceUsd === null || body.priceUsd === '' || body.priceUsd === undefined ? null : Number(body.priceUsd),
      String(body.cargoNote ?? ''),
      body.priceStatus ?? 'verified',
      String(body.priceNote ?? ''),
      body.availability ?? 'available',
      Number(body.stock ?? 0),
      body.isFeatured ? 1 : 0,
      body.isNew ? 1 : 0,
      body.isFlagship ? 1 : 0,
      body.isCustomizable ? 1 : 0,
      Number(body.sortOrder ?? 50),
      JSON.stringify(Array.isArray(body.images) ? body.images : ['/images/products/bagts-tom-25000.jpg']),
      JSON.stringify(Array.isArray(body.packageSizes) ? body.packageSizes : []),
      JSON.stringify(Array.isArray(body.colors) ? body.colors : []),
      JSON.stringify(Array.isArray(body.specs) ? body.specs : []),
      String(body.sourceUrl ?? ''),
      String(body.sourceDate ?? new Date().toISOString().slice(0, 10))
    );
  } catch (err) {
    return NextResponse.json({ error: `Бүтээгдэхүүн нэмэхэд алдаа гарлаа: ${(err as Error).message}` }, { status: 400 });
  }

  return NextResponse.json({ ok: true, id, slug }, { status: 201 });
}
