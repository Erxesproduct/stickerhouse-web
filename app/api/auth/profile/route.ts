import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser, hashPassword, verifyPassword } from '@/lib/auth';
import { getDb } from '@/lib/db';

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Нэвтэрч орно уу.' }, { status: 401 });
  }

  const body = await req.json();
  const db = getDb();

  const fullName = body.fullName !== undefined ? String(body.fullName).trim() : user.fullName;
  const phone = body.phone !== undefined ? String(body.phone).trim() : user.phone;
  const addresses = Array.isArray(body.addresses) ? body.addresses.slice(0, 8) : user.addresses;

  if (body.newPassword) {
    const newPassword = String(body.newPassword);
    const currentPassword = String(body.currentPassword ?? '');
    if (newPassword.length < 6) {
      return NextResponse.json({ error: 'Шинэ нууц үг дор хаяж 6 тэмдэгттэй байна.' }, { status: 400 });
    }
    const row = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(user.id) as { password_hash: string };
    if (!verifyPassword(currentPassword, row.password_hash)) {
      return NextResponse.json({ error: 'Одоогийн нууц үг буруу байна.' }, { status: 400 });
    }
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPassword(newPassword), user.id);
  }

  db.prepare('UPDATE users SET full_name = ?, phone = ?, addresses_json = ? WHERE id = ?').run(
    fullName,
    phone,
    JSON.stringify(addresses),
    user.id
  );

  const updated = await getCurrentUser();
  return NextResponse.json({ ok: true, user: updated });
}
