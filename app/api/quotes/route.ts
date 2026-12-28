import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getDb, safeJsonParse } from '@/lib/db';

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Админ эрх шаардлагатай.' }, { status: 403 });
  }
  const db = getDb();
  const rows = db.prepare('SELECT * FROM quote_requests ORDER BY created_at DESC LIMIT 200').all() as Array<
    Record<string, unknown>
  >;
  return NextResponse.json({
    quotes: rows.map((r) => ({
      id: String(r.id),
      requestCode: String(r.request_code),
      requestType: String(r.request_type),
      customerName: String(r.customer_name),
      customerPhone: String(r.customer_phone),
      customerEmail: String(r.customer_email ?? ''),
      productName: String(r.product_name ?? ''),
      details: safeJsonParse<Record<string, unknown>>(String(r.details_json ?? '{}'), {}),
      uploadedFileUrl: String(r.uploaded_file_url ?? ''),
      status: String(r.status),
      adminNotes: String(r.admin_notes ?? ''),
      createdAt: String(r.created_at),
    })),
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const customerName = String(body.customerName ?? '').trim();
  const customerPhone = String(body.customerPhone ?? '').trim();
  const customerEmail = String(body.customerEmail ?? '').trim();
  const productName = String(body.productName ?? 'Хувийн стикер захиалга').trim();
  const uploadedFileUrl = String(body.uploadedFileUrl ?? '').trim();
  const allowedTypes = ['kindergarten_id', 'custom_photo', 'b2b_corporate', 'product_quote'] as const;
  const requestType = allowedTypes.includes(body.requestType) ? body.requestType : 'product_quote';

  if (customerName.length < 2) {
    return NextResponse.json({ error: 'Нэрээ оруулна уу.' }, { status: 400 });
  }
  if (customerPhone.replace(/\D/g, '').length < 8) {
    return NextResponse.json({ error: 'Холбоо барих утасны дугаараа (8 орон) оруулна уу.' }, { status: 400 });
  }

  const db = getDb();
  const id = crypto.randomUUID();
  const requestCode = `QT-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}-${crypto
    .randomBytes(2)
    .toString('hex')
    .toUpperCase()}`;

  db.prepare(
    `INSERT INTO quote_requests (
      id, request_code, request_type, customer_name, customer_phone, customer_email,
      product_name, details_json, uploaded_file_url, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'new')`
  ).run(
    id,
    requestCode,
    requestType,
    customerName,
    customerPhone,
    customerEmail,
    productName,
    JSON.stringify(body.details ?? {}),
    uploadedFileUrl
  );

  return NextResponse.json(
    {
      ok: true,
      requestCode,
      message: 'Таны үнийн санал / захиалгын хүсэлт амжилттай бүртгэгдлээ. Менежер тантай удахгүй холбогдоно.',
    },
    { status: 201 }
  );
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Админ эрх шаардлагатай.' }, { status: 403 });
  }
  const body = await req.json();
  const id = String(body.id ?? '');
  if (!id) return NextResponse.json({ error: 'ID дутуу байна.' }, { status: 400 });

  const db = getDb();
  db.prepare('UPDATE quote_requests SET status = COALESCE(?, status), admin_notes = COALESCE(?, admin_notes) WHERE id = ?').run(
    body.status ?? null,
    body.adminNotes ?? null,
    id
  );
  return NextResponse.json({ ok: true });
}
