import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getProductById, getProductBySlug } from '@/lib/catalog';
import { getDb } from '@/lib/db';

export async function GET(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const product = getProductById(id) ?? getProductBySlug(id);
  if (!product) {
    return NextResponse.json({ error: 'Бүтээгдэхүүн олдсонгүй.' }, { status: 404 });
  }
  return NextResponse.json({ product });
}

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Админ эрх шаардлагатай.' }, { status: 403 });
  }
  const { id } = await context.params;
  const existing = getProductById(id);
  if (!existing) {
    return NextResponse.json({ error: 'Бүтээгдэхүүн олдсонгүй.' }, { status: 404 });
  }

  const body = await req.json();
  const db = getDb();
  const priceMnt =
    body.priceMnt === undefined
      ? existing.priceMnt
      : body.priceMnt === null || body.priceMnt === ''
        ? null
        : Number(body.priceMnt);

  const priceUsd =
    body.priceUsd === undefined
      ? existing.priceUsd
      : body.priceUsd === null || body.priceUsd === ''
        ? null
        : Number(body.priceUsd);

  db.prepare(
    `UPDATE products SET
      name = ?,
      subtitle = ?,
      category = ?,
      category_label = ?,
      description = ?,
      price_mnt = ?,
      price_usd = ?,
      cargo_note = ?,
      price_status = ?,
      price_note = ?,
      availability = ?,
      stock = ?,
      is_featured = ?,
      is_new = ?,
      images_json = ?,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ?`
  ).run(
    body.name !== undefined ? String(body.name) : existing.name,
    body.subtitle !== undefined ? String(body.subtitle) : existing.subtitle,
    body.category !== undefined ? String(body.category) : existing.category,
    body.categoryLabel !== undefined ? String(body.categoryLabel) : existing.categoryLabel,
    body.description !== undefined ? String(body.description) : existing.description,
    priceMnt,
    priceUsd,
    body.cargoNote !== undefined ? String(body.cargoNote) : existing.cargoNote,
    body.priceStatus !== undefined ? String(body.priceStatus) : existing.priceStatus,
    body.priceNote !== undefined ? String(body.priceNote) : existing.priceNote,
    body.availability !== undefined ? String(body.availability) : existing.availability,
    body.stock !== undefined ? Number(body.stock) : existing.stock,
    body.isFeatured !== undefined ? (body.isFeatured ? 1 : 0) : existing.isFeatured ? 1 : 0,
    body.isNew !== undefined ? (body.isNew ? 1 : 0) : existing.isNew ? 1 : 0,
    body.images !== undefined ? JSON.stringify(body.images) : JSON.stringify(existing.images),
    id
  );

  return NextResponse.json({ ok: true, product: getProductById(id) });
}

export async function DELETE(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Админ эрх шаардлагатай.' }, { status: 403 });
  }
  const { id } = await context.params;
  const db = getDb();
  db.prepare('DELETE FROM products WHERE id = ?').run(id);
  return NextResponse.json({ ok: true });
}
