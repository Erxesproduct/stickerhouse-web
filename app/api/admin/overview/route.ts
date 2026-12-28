import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getSiteSettings, isFixedPriceProduct, listProducts, listStickerDesigns } from '@/lib/catalog';
import { getDb, safeJsonParse } from '@/lib/db';
import { getQPayStatus } from '@/lib/payment';

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Админ эрх шаардлагатай.' }, { status: 403 });
  }

  const db = getDb();
  const products = listProducts();
  const designs = listStickerDesigns(false);
  const settings = getSiteSettings();

  const orderRows = db.prepare('SELECT * FROM orders ORDER BY created_at DESC LIMIT 100').all() as Array<
    Record<string, unknown>
  >;
  const itemStmt = db.prepare('SELECT * FROM order_items WHERE order_id = ?');

  const orders = orderRows.map((o) => ({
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
    items: (itemStmt.all(String(o.id)) as Array<Record<string, unknown>>).map((it) => ({
      id: String(it.id),
      productName: String(it.product_name),
      department: String(it.department),
      quantity: Number(it.quantity),
      unitPriceMnt: Number(it.unit_price_mnt),
      lineTotalMnt: Number(it.line_total_mnt),
      customization: safeJsonParse<Record<string, string>>(String(it.customization_json ?? '{}'), {}),
    })),
  }));

  const quotes = (db.prepare('SELECT * FROM quote_requests ORDER BY created_at DESC LIMIT 100').all() as Array<
    Record<string, unknown>
  >).map((q) => ({
    id: String(q.id),
    requestCode: String(q.request_code),
    requestType: String(q.request_type),
    customerName: String(q.customer_name),
    customerPhone: String(q.customer_phone),
    customerEmail: String(q.customer_email ?? ''),
    productName: String(q.product_name ?? ''),
    details: safeJsonParse<Record<string, unknown>>(String(q.details_json ?? '{}'), {}),
    uploadedFileUrl: String(q.uploaded_file_url ?? ''),
    status: String(q.status),
    adminNotes: String(q.admin_notes ?? ''),
    createdAt: String(q.created_at),
  }));

  const contacts = db.prepare('SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT 100').all();

  const totalRevenueMnt = orders
    .filter((o) => o.paymentStatus === 'paid')
    .reduce((acc, o) => acc + o.totalMnt, 0);

  const fixedPriceCount = products.filter((p) => isFixedPriceProduct(p)).length;
  return NextResponse.json({
    stats: {
      productsCount: products.length,
      fixedPriceCount,
      quoteOnlyCount: products.length - fixedPriceCount,
      ordersCount: orders.length,
      pendingOrdersCount: orders.filter((o) => o.orderStatus === 'received' || o.orderStatus === 'confirming').length,
      quotesCount: quotes.length,
      contactsCount: contacts.length,
      totalRevenueMnt,
    },
    products,
    designs,
    orders,
    quotes,
    contacts,
    settings,
    qpay: getQPayStatus(),
  });
}
