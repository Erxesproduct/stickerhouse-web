import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getCartKey, GUEST_CART_COOKIE } from '@/lib/auth';
import { AVAILABILITY_LABELS, getProductById, getProductBySlug } from '@/lib/catalog';
import { getDb, safeJsonParse } from '@/lib/db';

export interface CartItemView {
  id: string;
  productId: string;
  slug: string;
  name: string;
  department: 'sticker-house';
  image: string;
  quantity: number;
  unitPriceMnt: number;
  lineTotalMnt: number;
  isQuoteItem: boolean;
  priceStatus: string;
  availability: string;
  cargoNote: string;
  customization: Record<string, string>;
}

function loadCart(cartKey: string): { items: CartItemView[]; subtotalMnt: number; totalCount: number; hasQuoteItems: boolean } {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT c.id, c.product_id, c.quantity, c.unit_price_mnt, c.customization_json,
              p.slug, p.name, p.department, p.images_json, p.price_mnt, p.price_status, p.availability, p.cargo_note, p.package_sizes_json
       FROM cart_items c
       JOIN products p ON p.id = c.product_id
       WHERE c.cart_key = ?
       ORDER BY c.created_at DESC`
    )
    .all(cartKey) as Array<Record<string, unknown>>;

  let subtotalMnt = 0;
  let totalCount = 0;
  let hasQuoteItems = false;

  const items: CartItemView[] = rows.map((r) => {
    const images = safeJsonParse<string[]>(String(r.images_json ?? '[]'), []);
    const customization = safeJsonParse<Record<string, string>>(String(r.customization_json ?? '{}'), {});
    const packageSizes = safeJsonParse<Array<{ id: string; label: string; priceMnt: number | null }>>(
      String(r.package_sizes_json ?? '[]'),
      []
    );

    // Server-side authoritative price calculation
    let unitPriceMnt = r.price_mnt === null || r.price_mnt === undefined ? 0 : Number(r.price_mnt);
    if (customization.packageSizeId) {
      const matched = packageSizes.find((s) => s.id === customization.packageSizeId);
      if (matched && matched.priceMnt !== null) {
        unitPriceMnt = Number(matched.priceMnt);
      }
    }

    const isQuoteItem = unitPriceMnt <= 0;
    if (isQuoteItem) hasQuoteItems = true;
    const quantity = Math.max(1, Number(r.quantity ?? 1));
    const lineTotalMnt = unitPriceMnt * quantity;
    subtotalMnt += lineTotalMnt;
    totalCount += quantity;

    return {
      id: String(r.id),
      productId: String(r.product_id),
      slug: String(r.slug),
      name: String(r.name),
      department: 'sticker-house',
      image: images[0] ?? '/images/brand-logo.jpg',
      quantity,
      unitPriceMnt,
      lineTotalMnt,
      isQuoteItem,
      priceStatus: String(r.price_status ?? 'unverified'),
      availability: String(r.availability ?? 'available'),
      cargoNote: String(r.cargo_note ?? ''),
      customization,
    };
  });

  return { items, subtotalMnt, totalCount, hasQuoteItems };
}

export async function GET() {
  const { cartKey, guestCookieToSet } = await getCartKey();
  const cart = loadCart(cartKey);
  const res = NextResponse.json(cart);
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

  const product =
    (body.productId ? getProductById(String(body.productId)) : null) ??
    (body.slug ? getProductBySlug(String(body.slug)) : null);

  if (!product) {
    return NextResponse.json({ error: 'Бүтээгдэхүүн олдсонгүй.' }, { status: 404 });
  }

  const avail = AVAILABILITY_LABELS[product.availability];
  const allowQuoteInCart = product.availability === 'quote_only' && body.allowQuoteItem === true;
  if (!avail.canAddToCart && !allowQuoteInCart) {
    return NextResponse.json(
      { error: `Энэ бүтээгдэхүүн одоогоор "${avail.label}" төлөвтэй байна.` },
      { status: 400 }
    );
  }

  const quantity = Math.max(1, Math.min(50, Number(body.quantity ?? 1)));
  if (product.availability === 'limited_stock' && product.stock > 0 && quantity > product.stock) {
    return NextResponse.json(
      { error: `Үлдэгдэл хязгаарлагдмал байна (хамгийн ихдээ ${product.stock} ширхэг).` },
      { status: 400 }
    );
  }

  const customization: Record<string, string> = {};
  if (body.customization && typeof body.customization === 'object') {
    for (const [k, v] of Object.entries(body.customization)) {
      if (v !== undefined && v !== null && String(v).trim() !== '') {
        const raw = String(v).trim();
        // Preserve full data URLs or upload paths for uploadedFileUrl (capped at 3MB), slice normal text to 300 chars
        customization[k] = k === 'uploadedFileUrl' ? raw.slice(0, 3_000_000) : raw.slice(0, 300);
      }
    }
  }

  // Server-side price computation (never trust client price)
  let unitPriceMnt = product.priceMnt ?? 0;
  if (customization.packageSizeId) {
    const pkg = product.packageSizes.find((p) => p.id === customization.packageSizeId);
    if (pkg && pkg.priceMnt !== null) {
      unitPriceMnt = pkg.priceMnt;
      customization.packageSizeLabel = pkg.label;
    }
  }

  const db = getDb();
  const customJson = JSON.stringify(customization);

  // Merge if exact same product + exact same customization exists
  const existing = db
    .prepare('SELECT id, quantity FROM cart_items WHERE cart_key = ? AND product_id = ? AND customization_json = ?')
    .get(cartKey, product.id, customJson) as { id: string; quantity: number } | undefined;

  let itemId: string;
  if (existing) {
    itemId = existing.id;
    const nextQty = Math.min(50, existing.quantity + quantity);
    db.prepare('UPDATE cart_items SET quantity = ?, unit_price_mnt = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(
      nextQty,
      unitPriceMnt,
      existing.id
    );
  } else {
    itemId = crypto.randomUUID();
    db.prepare(
      `INSERT INTO cart_items (id, cart_key, product_id, quantity, unit_price_mnt, customization_json)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(itemId, cartKey, product.id, quantity, unitPriceMnt, customJson);
  }

  const cart = loadCart(cartKey);
  const res = NextResponse.json({
    ok: true,
    addedItemId: itemId,
    addedProduct: {
      name: product.name,
      image: product.images[0] ?? '/images/brand-logo.jpg',
      unitPriceMnt,
    },
    ...cart,
  });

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
