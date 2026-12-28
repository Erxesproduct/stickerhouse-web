import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getDb } from '@/lib/db';

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Админ эрх шаардлагатай.' }, { status: 403 });
  }
  const db = getDb();
  const messages = db.prepare('SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT 200').all();
  return NextResponse.json({ messages });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const fullName = String(body.fullName ?? '').trim();
  const phone = String(body.phone ?? '').trim();
  const email = String(body.email ?? '').trim();
  const topic = String(body.topic ?? 'general').trim();
  const message = String(body.message ?? '').trim();

  if (fullName.length < 2) {
    return NextResponse.json({ error: 'Нэрээ оруулна уу.' }, { status: 400 });
  }
  if (phone.replace(/\D/g, '').length < 8) {
    return NextResponse.json({ error: 'Утасны дугаараа зөв оруулна уу.' }, { status: 400 });
  }
  if (message.length < 5) {
    return NextResponse.json({ error: 'Зурвасаа дэлгэрэнгүй бичнэ үү.' }, { status: 400 });
  }

  const db = getDb();
  const id = crypto.randomUUID();
  db.prepare(
    `INSERT INTO contact_messages (id, full_name, phone, email, topic, message, status)
     VALUES (?, ?, ?, ?, ?, ?, 'new')`
  ).run(id, fullName, phone, email, topic, message);

  return NextResponse.json(
    { ok: true, id, message: 'Таны зурвас амжилттай илгээгдлээ. Бид удахгүй хариу өгөх болно.' },
    { status: 201 }
  );
}
