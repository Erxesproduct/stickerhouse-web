import { NextRequest, NextResponse } from 'next/server';
import {
  createSession,
  GUEST_CART_COOKIE,
  mergeGuestCartIntoUser,
  SESSION_COOKIE,
  verifyPassword,
} from '@/lib/auth';
import { getDb, safeJsonParse } from '@/lib/db';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const identifier = String(body.email ?? body.identifier ?? '').trim().toLowerCase();
  const password = String(body.password ?? '');

  if (!identifier || !password) {
    return NextResponse.json({ error: 'И-мэйл (эсвэл утас) болон нууц үгээ оруулна уу.' }, { status: 400 });
  }

  const db = getDb();
  const row = db
    .prepare('SELECT id, full_name, phone, email, password_hash, role, addresses_json FROM users WHERE LOWER(email) = ? OR phone = ?')
    .get(identifier, identifier) as
    | {
        id: string;
        full_name: string;
        phone: string;
        email: string;
        password_hash: string;
        role: 'customer' | 'admin';
        addresses_json: string;
      }
    | undefined;

  if (!row || !verifyPassword(password, row.password_hash)) {
    return NextResponse.json({ error: 'Нэвтрэх мэдээлэл буруу байна.' }, { status: 401 });
  }

  const guestToken = req.cookies.get(GUEST_CART_COOKIE)?.value;
  mergeGuestCartIntoUser(guestToken, row.id);

  const session = createSession(row.id);
  const res = NextResponse.json({
    ok: true,
    user: {
      id: row.id,
      fullName: row.full_name,
      phone: row.phone,
      email: row.email,
      role: row.role,
      addresses: safeJsonParse(row.addresses_json, []),
    },
  });

  res.cookies.set(SESSION_COOKIE, session.token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 14,
  });

  return res;
}
