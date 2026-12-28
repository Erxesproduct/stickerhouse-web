import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getDb, safeJsonParse } from '@/lib/db';

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Нэвтэрч орно уу.' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const all = searchParams.get('all') === '1' && user.role === 'admin';
  const db = getDb();

  const orders = (
    all
      ? db.prepare('SELECT * FROM orders ORDER BY created_at DESC LIMIT 200').all()
      : db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC').all(user.id)
  ) as Array<Record<string, unknown>>;

  const itemsStmt = db.prepare('SELECT * FROM order_items WHERE order_id = ?');
  const payStmt = db.prepare('SELECT * FROM payments WHERE order_id = ? ORDER BY created_at DESC LIMIT 1');

  const enriched = orders.map((o) => {
    const items = (itemsStmt.all(String(o.id)) as Array<Record<string, unknown>>).map((it) => ({
      id: String(it.id),
      productId: String(it.product_id),
      productSlug: String(it.product_slug),
      productName: String(it.product_name),
      productImage: String(it.product_image),
      department: String(it.department),
      quantity: Number(it.quantity),
      unitPriceMnt: Number(it.unit_price_mnt),
      lineTotalMnt: Number(it.line_total_mnt),
      customization: safeJsonParse<Record<string, string>>(String(it.customization_json ?? '{}'), {}),
    }));
    const payment = payStmt.get(String(o.id)) as Record<string, unknown> | undefined;
    return {
      id: String(o.id),
      orderNumber: String(o.order_number),
      customerName: String(o.customer_name),
      customerPhone: String(o.customer_phone),
      customerEmail: String(o.customer_email ?? ''),
      deliveryAddress: String(o.delivery_address),
      deliveryDistrict: String(o.delivery_district ?? ''),
      deliveryNotes: String(o.delivery_notes ?? ''),
      deliveryMethod: String(o.delivery_method),
      paymentMethod: String(o.payment_method),
      paymentStatus: String(o.payment_status),
      orderStatus: String(o.order_status),
      subtotalMnt: Number(o.subtotal_mnt),
      deliveryFeeMnt: Number(o.delivery_fee_mnt),
      totalMnt: Number(o.total_mnt),
      hasQuoteItems: Boolean(o.has_quote_items),
      adminNotes: String(o.admin_notes ?? ''),
      createdAt: String(o.created_at),
      updatedAt: String(o.updated_at),
      items,
      payment: payment
        ? {
            id: String(payment.id),
            provider: String(payment.provider),
            status: String(payment.status),
            referenceCode: String(payment.reference_code),
            amountMnt: Number(payment.amount_mnt),
          }
        : null,
    };
  });

  return NextResponse.json({ orders: enriched });
}
