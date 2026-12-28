import { NextRequest, NextResponse } from 'next/server';
import { hashPassword } from '@/lib/auth';
import { getDb } from '@/lib/db';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const email = String(body.email ?? '').trim().toLowerCase();
  const phone = String(body.phone ?? '').replace(/\D/g, '');
  const newPassword = String(body.newPassword ?? '');
  const confirmPassword = String(body.confirmPassword ?? '');

  if (!email || phone.length < 8) {
    return NextResponse.json({ error: 'Бүртгэлтэй и-мэйл болон 8 оронтой утасны дугаараа оруулна уу.' }, { status: 400 });
  }
  if (newPassword.length < 6 || newPassword !== confirmPassword) {
    return NextResponse.json({ error: 'Шинэ нууц үг 6+ тэмдэгттэй бөгөөд хоёр удаа ижил байх ёстой.' }, { status: 400 });
  }

  const db = getDb();
  const row = db.prepare('SELECT id, phone, role FROM users WHERE LOWER(email) = ?').get(email) as
    | { id: string; phone: string; role: string }
    | undefined;

  // Never allow unauthenticated admin password reset via recovery endpoint
  if (!row || row.role === 'admin' || !row.phone.replace(/\D/g, '').endsWith(phone.slice(-8))) {
    return NextResponse.json(
      { error: 'Бүртгэлтэй и-мэйл болон утасны дугаар таарсангүй. Тусламж хэрэгтэй бол 8817-8700 дугаарт холбогдоно уу.' },
      { status: 404 }
    );
  }

  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPassword(newPassword), row.id);
  return NextResponse.json({ ok: true, message: 'Таны нууц үг амжилттай шинэчлэгдлээ. Одоо шинэ нууц үгээрээ нэвтэрнэ үү.' });
}
