import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import {
  createSession,
  GUEST_CART_COOKIE,
  hashPassword,
  mergeGuestCartIntoUser,
  SESSION_COOKIE,
} from '@/lib/auth';
import { getDb } from '@/lib/db';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const fullName = String(body.fullName ?? '').trim();
  const phone = String(body.phone ?? '').trim();
  const email = String(body.email ?? '').trim().toLowerCase();
  const password = String(body.password ?? '');
  const confirmPassword = String(body.confirmPassword ?? '');

  if (fullName.length < 2) {
    return NextResponse.json({ error: 'Овог, нэрээ бүрэн оруулна уу.' }, { status: 400 });
  }
  if (phone.replace(/\D/g, '').length < 8) {
    return NextResponse.json({ error: 'Утасны дугаараа (8 орон) зөв оруулна уу.' }, { status: 400 });
  }
  if (!email.includes('@') || !email.includes('.')) {
    return NextResponse.json({ error: 'И-мэйл хаягаа зөв оруулна уу.' }, { status: 400 });
  }
  if (password.length < 6) {
    return NextResponse.json({ error: 'Нууц үг хамгийн багадаа 6 тэмдэгттэй байна.' }, { status: 400 });
  }
  if (password !== confirmPassword) {
    return NextResponse.json({ error: 'Хоёр удаа оруулсан нууц үг хоорондоо таарахгүй байна.' }, { status: 400 });
  }

  const db = getDb();
  const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (exists) {
    return NextResponse.json({ error: 'Энэ и-мэйл хаяг аль хэдийн бүртгэлтэй байна.' }, { status: 409 });
  }

  const userId = `usr-${crypto.randomUUID().slice(0, 10)}`;
  db.prepare(
    `INSERT INTO users (id, full_name, phone, email, password_hash, role, addresses_json)
     VALUES (?, ?, ?, ?, ?, 'customer', '[]')`
  ).run(userId, fullName, phone, email, hashPassword(password));

  const guestToken = req.cookies.get(GUEST_CART_COOKIE)?.value;
  mergeGuestCartIntoUser(guestToken, userId);

  const session = createSession(userId);
  const res = NextResponse.json(
    {
      ok: true,
      user: { id: userId, fullName, phone, email, role: 'customer', addresses: [] },
    },
    { status: 201 }
  );

  res.cookies.set(SESSION_COOKIE, session.token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 14,
  });

  return res;
}
