import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getCartKey, GUEST_CART_COOKIE } from '@/lib/auth';
import { getProductById } from '@/lib/catalog';
import { getDb } from '@/lib/db';

function listWishlist(ownerKey: string) {
  const db = getDb();
  const rows = db
    .prepare('SELECT product_id FROM wishlists WHERE owner_key = ? ORDER BY created_at DESC')
    .all(ownerKey) as Array<{ product_id: string }>;
  const products = rows.map((r) => getProductById(r.product_id)).filter(Boolean);
  return {
    productIds: rows.map((r) => r.product_id),
    products,
  };
}

export async function GET() {
  const { cartKey, guestCookieToSet } = await getCartKey();
  const data = listWishlist(cartKey);
  const res = NextResponse.json(data);
  if (guestCookieToSet) {
    res.cookies.set(GUEST_CART_COOKIE, guestCookieToSet, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
  }
  return res;
}

export async function POST(req: NextRequest) {
  const { cartKey, guestCookieToSet } = await getCartKey();
  const body = await req.json();
  const productId = String(body.productId ?? '');
  if (!getProductById(productId)) {
    return NextResponse.json({ error: 'Бүтээгдэхүүн олдсонгүй.' }, { status: 404 });
  }

  const db = getDb();
  const exists = db
    .prepare('SELECT id FROM wishlists WHERE owner_key = ? AND product_id = ?')
    .get(cartKey, productId) as { id: string } | undefined;

  let saved: boolean;
  if (exists) {
    db.prepare('DELETE FROM wishlists WHERE id = ?').run(exists.id);
    saved = false;
  } else {
    db.prepare('INSERT INTO wishlists (id, owner_key, product_id) VALUES (?, ?, ?)').run(
      crypto.randomUUID(),
      cartKey,
      productId
    );
    saved = true;
  }

  const res = NextResponse.json({ ok: true, saved, ...listWishlist(cartKey) });
  if (guestCookieToSet) {
    res.cookies.set(GUEST_CART_COOKIE, guestCookieToSet, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
  }
  return res;
}
