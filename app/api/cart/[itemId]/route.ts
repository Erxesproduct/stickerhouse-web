import { NextRequest, NextResponse } from 'next/server';
import { getCartKey } from '@/lib/auth';
import { getDb, safeJsonParse } from '@/lib/db';

export async function PATCH(req: NextRequest, context: { params: Promise<{ itemId: string }> }) {
  const { cartKey } = await getCartKey();
  const { itemId } = await context.params;
  const body = await req.json();
  const db = getDb();

  const existing = db
    .prepare('SELECT id, quantity, customization_json FROM cart_items WHERE id = ? AND cart_key = ?')
    .get(itemId, cartKey) as { id: string; quantity: number; customization_json: string } | undefined;

  if (!existing) {
    return NextResponse.json({ error: 'Сагсны бараа олдсонгүй.' }, { status: 404 });
  }

  const nextQty =
    body.quantity !== undefined ? Math.max(1, Math.min(50, Number(body.quantity))) : existing.quantity;

  const existingCustom = safeJsonParse<Record<string, string>>(existing.customization_json, {});
  let nextCustom = existingCustom;
  if (body.customization && typeof body.customization === 'object') {
    nextCustom = { ...existingCustom };
    for (const [k, v] of Object.entries(body.customization)) {
      nextCustom[k] = String(v ?? '').trim().slice(0, 300);
    }
  }

  db.prepare('UPDATE cart_items SET quantity = ?, customization_json = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(
    nextQty,
    JSON.stringify(nextCustom),
    itemId
  );

  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: NextRequest, context: { params: Promise<{ itemId: string }> }) {
  const { cartKey } = await getCartKey();
  const { itemId } = await context.params;
  const db = getDb();
  db.prepare('DELETE FROM cart_items WHERE id = ? AND cart_key = ?').run(itemId, cartKey);
  return NextResponse.json({ ok: true });
}
