import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getDb, safeJsonParse } from '@/lib/db';

export async function GET(req: NextRequest, context: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await context.params;
  const user = await getCurrentUser();
  const { searchParams } = new URL(req.url);
  const phone = (searchParams.get('phone') ?? '').replace(/\D/g, '');

  const db = getDb();
  const order = db.prepare('SELECT * FROM orders WHERE order_number = ?').get(orderNumber) as
    | Record<string, unknown>
    | undefined;

  if (!order) {
    return NextResponse.json({ error: 'Захиалга олдсонгүй.' }, { status: 404 });
  }

  const orderPhone = String(order.customer_phone ?? '').replace(/\D/g, '');
  const isOwner = user && (user.role === 'admin' || (order.user_id && order.user_id === user.id));
  const isPhoneMatch = phone.length >= 8 && orderPhone.endsWith(phone.slice(-8));

  if (!isOwner && !isPhoneMatch) {
    return NextResponse.json({ error: 'Энэ захиалгыг харах эрхгүй байна.' }, { status: 403 });
  }

  const items = (db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(String(order.id)) as Array<Record<string, unknown>>).map(
    (it) => ({
      id: String(it.id),
      productName: String(it.product_name),
      productSlug: String(it.product_slug),
      productImage: String(it.product_image),
      department: String(it.department),
      quantity: Number(it.quantity),
      unitPriceMnt: Number(it.unit_price_mnt),
      lineTotalMnt: Number(it.line_total_mnt),
      customization: safeJsonParse<Record<string, string>>(String(it.customization_json ?? '{}'), {}),
    })
  );

  return NextResponse.json({
    order: {
      id: String(order.id),
      orderNumber: String(order.order_number),
      customerName: String(order.customer_name),
      customerPhone: String(order.customer_phone),
      deliveryAddress: String(order.delivery_address),
      deliveryDistrict: String(order.delivery_district ?? ''),
      deliveryMethod: String(order.delivery_method),
      paymentMethod: String(order.payment_method),
      paymentStatus: String(order.payment_status),
      orderStatus: String(order.order_status),
      subtotalMnt: Number(order.subtotal_mnt),
      deliveryFeeMnt: Number(order.delivery_fee_mnt),
      totalMnt: Number(order.total_mnt),
      hasQuoteItems: Boolean(order.has_quote_items),
      adminNotes: String(order.admin_notes ?? ''),
      createdAt: String(order.created_at),
      updatedAt: String(order.updated_at),
      items,
    },
  });
}

export async function PATCH(req: NextRequest, context: { params: Promise<{ orderNumber: string }> }) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Админ эрх шаардлагатай.' }, { status: 403 });
  }
  const { orderNumber } = await context.params;
  const body = await req.json();
  const db = getDb();

  const existing = db.prepare('SELECT id, order_status, payment_status, admin_notes FROM orders WHERE order_number = ?').get(orderNumber) as
    | { id: string; order_status: string; payment_status: string; admin_notes: string }
    | undefined;

  if (!existing) {
    return NextResponse.json({ error: 'Захиалга олдсонгүй.' }, { status: 404 });
  }

  const nextOrderStatus = body.orderStatus ?? existing.order_status;
  const nextPaymentStatus = body.paymentStatus ?? existing.payment_status;
  const nextNotes = body.adminNotes !== undefined ? String(body.adminNotes) : existing.admin_notes;

  db.prepare(
    `UPDATE orders SET order_status = ?, payment_status = ?, admin_notes = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`
  ).run(nextOrderStatus, nextPaymentStatus, nextNotes, existing.id);

  if (body.paymentStatus) {
    const mappedPayStatus =
      body.paymentStatus === 'paid'
        ? 'paid'
        : body.paymentStatus === 'failed'
          ? 'failed'
          : body.paymentStatus === 'cancelled'
            ? 'cancelled'
            : 'pending_verification';
    db.prepare('UPDATE payments SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE order_id = ?').run(
      mappedPayStatus,
      existing.id
    );
  }

  return NextResponse.json({ ok: true });
}
