import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getDb } from '@/lib/db';

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Админ эрх шаардлагатай.' }, { status: 403 });
  }
  const { id } = await context.params;
  const body = await req.json();
  const db = getDb();
  db.prepare(
    `UPDATE sticker_designs SET
      name = COALESCE(?, name),
      theme = COALESCE(?, theme),
      emoji = COALESCE(?, emoji),
      color_hex = COALESCE(?, color_hex),
      active = COALESCE(?, active)
     WHERE id = ?`
  ).run(
    body.name ?? null,
    body.theme ?? null,
    body.emoji ?? null,
    body.colorHex ?? null,
    body.active === undefined ? null : body.active ? 1 : 0,
    id
  );
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Админ эрх шаардлагатай.' }, { status: 403 });
  }
  const { id } = await context.params;
  const db = getDb();
  db.prepare('DELETE FROM sticker_designs WHERE id = ?').run(id);
  return NextResponse.json({ ok: true });
}
