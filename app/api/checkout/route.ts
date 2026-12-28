import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getCartKey } from '@/lib/auth';
import { getSetting } from '@/lib/catalog';
import { getDb, safeJsonParse } from '@/lib/db';
import { createPaymentRecord, getBankTransferSettings, getQPayStatus } from '@/lib/payment';

function generateOrderNumber(): string {
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `SH-${datePart}-${rand}`;
}

export async function POST(req: NextRequest) {
  const { cartKey, user } = await getCartKey();
  const body = await req.json();

  const customerName = String(body.customerName ?? '').trim();
  const customerPhone = String(body.customerPhone ?? '').trim();
  const customerEmail = String(body.customerEmail ?? '').trim();
  const deliveryAddress = String(body.deliveryAddress ?? '').trim();
  const deliveryDistrict = String(body.deliveryDistrict ?? '').trim();
  const deliveryNotes = String(body.deliveryNotes ?? '').trim();
  const deliveryMethod = String(body.deliveryMethod ?? 'ub_delivery');
  const paymentMethod = body.paymentMethod === 'qpay' ? 'qpay' : 'bank_transfer';

  if (customerName.length < 2) {
    return NextResponse.json({ error: 'Хүлээн авагчийн нэрээ зөв оруулна уу.' }, { status: 400 });
  }
  if (customerPhone.replace(/\D/g, '').length < 8) {
    return NextResponse.json({ error: 'Холбоо барих утасны дугаараа (8 орон) оруулна уу.' }, { status: 400 });
  }
  if (deliveryMethod !== 'pickup' && deliveryAddress.length < 4) {
    return NextResponse.json({ error: 'Хүргэлтийн хаягаа дэлгэрэнгүй оруулна уу.' }, { status: 400 });
  }

  // If user chose QPay while QPay is unconfigured, block cleanly without creating fake QR or fake paid order
  if (paymentMethod === 'qpay') {
    const qpay = getQPayStatus();
    if (!qpay.configured) {
      return NextResponse.json(
        {
          error: qpay.message,
          code: 'QPAY_UNCONFIGURED',
          qpayStatus: qpay,
        },
        { status: 400 }
      );
    }
  }

  const db = getDb();
  const cartRows = db
    .prepare(
      `SELECT c.id, c.product_id, c.quantity, c.customization_json,
              p.slug, p.name, p.department, p.images_json, p.price_mnt, p.availability, p.stock, p.package_sizes_json
       FROM cart_items c
       JOIN products p ON p.id = c.product_id
       WHERE c.cart_key = ?`
    )
    .all(cartKey) as Array<Record<string, unknown>>;

  if (cartRows.length === 0) {
    return NextResponse.json({ error: 'Таны сагс хоосон байна.' }, { status: 400 });
  }

  let subtotalMnt = 0;
  let hasQuoteItems = false;
  const validatedItems: Array<{
    productId: string;
    slug: string;
    name: string;
    image: string;
    department: string;
    quantity: number;
    unitPriceMnt: number;
    lineTotalMnt: number;
    customizationJson: string;
    availability: string;
    stock: number;
  }> = [];

  for (const r of cartRows) {
    const availability = String(r.availability);
    const stock = Number(r.stock ?? 0);
    const quantity = Math.max(1, Number(r.quantity ?? 1));

    if (availability === 'sold_out' || availability === 'discontinued' || availability === 'temporarily_unavailable') {
      return NextResponse.json(
        { error: `"${String(r.name)}" бүтээгдэхүүн одоогоор захиалга авах боломжгүй байна.` },
        { status: 400 }
      );
    }
    if (availability === 'limited_stock' && quantity > stock) {
      return NextResponse.json(
        { error: `"${String(r.name)}" бүтээгдэхүүний үлдэгдэл хүрэлцэхгүй байна (Үлдэгдэл: ${stock}).` },
        { status: 400 }
      );
    }

    const images = safeJsonParse<string[]>(String(r.images_json ?? '[]'), []);
    const customization = safeJsonParse<Record<string, string>>(String(r.customization_json ?? '{}'), {});
    const packageSizes = safeJsonParse<Array<{ id: string; priceMnt: number | null }>>(
      String(r.package_sizes_json ?? '[]'),
      []
    );

    let unitPriceMnt = r.price_mnt === null || r.price_mnt === undefined ? 0 : Number(r.price_mnt);
    if (customization.packageSizeId) {
      const matched = packageSizes.find((s) => s.id === customization.packageSizeId);
      if (matched && matched.priceMnt !== null) {
        unitPriceMnt = Number(matched.priceMnt);
      }
    }

    if (unitPriceMnt <= 0) hasQuoteItems = true;
    const lineTotalMnt = unitPriceMnt * quantity;
    subtotalMnt += lineTotalMnt;

    validatedItems.push({
      productId: String(r.product_id),
      slug: String(r.slug),
      name: String(r.name),
      image: images[0] ?? '/images/brand-logo.jpg',
      department: String(r.department),
      quantity,
      unitPriceMnt,
      lineTotalMnt,
      customizationJson: String(r.customization_json ?? '{}'),
      availability,
      stock,
    });
  }

  const shippingCfg = getSetting<{ ubDeliveryFeeMnt: number | null }>('shipping', { ubDeliveryFeeMnt: null });
  const configuredUbFee =
    shippingCfg.ubDeliveryFeeMnt !== null && shippingCfg.ubDeliveryFeeMnt !== undefined && Number(shippingCfg.ubDeliveryFeeMnt) >= 0
      ? Number(shippingCfg.ubDeliveryFeeMnt)
      : 0;
  const deliveryFeeMnt = deliveryMethod === 'ub_delivery' ? configuredUbFee : 0;
  const totalMnt = subtotalMnt + deliveryFeeMnt;

  const orderId = crypto.randomUUID();
  const orderNumber = generateOrderNumber();

  db.exec('BEGIN');
  try {
    db.prepare(
      `INSERT INTO orders (
        id, order_number, user_id, customer_name, customer_phone, customer_email,
        delivery_address, delivery_district, delivery_notes, delivery_method,
        payment_method, payment_status, order_status,
        subtotal_mnt, delivery_fee_mnt, total_mnt, has_quote_items
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending_verification', 'received', ?, ?, ?, ?)`
    ).run(
      orderId,
      orderNumber,
      user?.id ?? null,
      customerName,
      customerPhone,
      customerEmail,
      deliveryMethod === 'pickup' ? 'Өөрөө ирж авах' : deliveryAddress,
      deliveryDistrict,
      deliveryNotes,
      deliveryMethod,
      paymentMethod,
      subtotalMnt,
      deliveryFeeMnt,
      totalMnt,
      hasQuoteItems ? 1 : 0
    );

    const insertItem = db.prepare(
      `INSERT INTO order_items (
        id, order_id, product_id, product_slug, product_name, product_image,
        department, quantity, unit_price_mnt, line_total_mnt, customization_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );

    for (const item of validatedItems) {
      insertItem.run(
        crypto.randomUUID(),
        orderId,
        item.productId,
        item.slug,
        item.name,
        item.image,
        item.department,
        item.quantity,
        item.unitPriceMnt,
        item.lineTotalMnt,
        item.customizationJson
      );

      if (item.availability === 'limited_stock') {
        const nextStock = Math.max(0, item.stock - item.quantity);
        const nextAvail = nextStock === 0 ? 'sold_out' : 'limited_stock';
        db.prepare('UPDATE products SET stock = ?, availability = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(
          nextStock,
          nextAvail,
          item.productId
        );
      }
    }

    db.prepare('DELETE FROM cart_items WHERE cart_key = ?').run(cartKey);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    return NextResponse.json({ error: `Захиалга үүсгэхэд алдаа гарлаа: ${(err as Error).message}` }, { status: 500 });
  }

  const paymentResult = createPaymentRecord({
    orderId,
    orderNumber,
    provider: paymentMethod,
    amountMnt: totalMnt,
  });

  return NextResponse.json(
    {
      ok: true,
      order: {
        id: orderId,
        orderNumber,
        customerName,
        customerPhone,
        subtotalMnt,
        deliveryFeeMnt,
        totalMnt,
        hasQuoteItems,
        paymentMethod,
        paymentStatus: 'pending_verification',
        orderStatus: 'received',
        items: validatedItems,
      },
      payment: paymentResult.payment,
      bankTransfer: getBankTransferSettings(),
    },
    { status: 201 }
  );
}
