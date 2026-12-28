import { NextRequest, NextResponse } from 'next/server';
import { getDb, safeJsonParse } from '@/lib/db';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const orderNumber = String(body.orderNumber ?? '').trim().toUpperCase();
  const phone = String(body.phone ?? '').replace(/\D/g, '');

  if (!orderNumber || phone.length < 8) {
    return NextResponse.json({ error: 'Захиалгын дугаар болон 8 оронтой утасны дугаараа оруулна уу.' }, { status: 400 });
  }

  const db = getDb();
  const order = db.prepare('SELECT * FROM orders WHERE UPPER(order_number) = ?').get(orderNumber) as
    | Record<string, unknown>
    | undefined;

  if (!order) {
    return NextResponse.json({ error: 'Энэ дугаартай захиалга олдсонгүй.' }, { status: 404 });
  }

  const savedPhone = String(order.customer_phone ?? '').replace(/\D/g, '');
  if (!savedPhone.endsWith(phone.slice(-8))) {
    return NextResponse.json({ error: 'Утасны дугаар захиалгын бүртгэлтэй таарахгүй байна.' }, { status: 403 });
  }

  const items = (
    db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(String(order.id)) as Array<Record<string, unknown>>
  ).map((it) => ({
    id: String(it.id),
    productName: String(it.product_name),
    productImage: String(it.product_image),
    quantity: Number(it.quantity),
    unitPriceMnt: Number(it.unit_price_mnt),
    lineTotalMnt: Number(it.line_total_mnt),
    customization: safeJsonParse<Record<string, string>>(String(it.customization_json ?? '{}'), {}),
  }));

  return NextResponse.json({
    order: {
      orderNumber: String(order.order_number),
      customerName: String(order.customer_name),
      deliveryMethod: String(order.delivery_method),
      deliveryAddress: String(order.delivery_address),
      paymentMethod: String(order.payment_method),
      paymentStatus: String(order.payment_status),
      orderStatus: String(order.order_status),
      subtotalMnt: Number(order.subtotal_mnt),
      deliveryFeeMnt: Number(order.delivery_fee_mnt),
      totalMnt: Number(order.total_mnt),
      hasQuoteItems: Boolean(order.has_quote_items),
      createdAt: String(order.created_at),
      updatedAt: String(order.updated_at),
      items,
    },
  });
}
