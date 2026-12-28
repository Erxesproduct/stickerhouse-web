import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { listStickerDesigns } from '@/lib/catalog';
import { getDb } from '@/lib/db';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const all = searchParams.get('all') === '1';
  return NextResponse.json({ designs: listStickerDesigns(!all) });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Админ эрх шаардлагатай.' }, { status: 403 });
  }
  const body = await req.json();
  const name = String(body.name ?? '').trim();
  if (!name) {
    return NextResponse.json({ error: 'Загварын нэр оруулна уу.' }, { status: 400 });
  }

  const db = getDb();
  const id = `des-${crypto.randomUUID().slice(0, 8)}`;
  db.prepare(
    `INSERT INTO sticker_designs (id, name, category, theme, emoji, color_hex, image_url, is_kindergarten_symbol, active, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`
  ).run(
    id,
    name,
    String(body.category ?? 'tanih-temdeg'),
    String(body.theme ?? 'animals'),
    String(body.emoji ?? '⭐'),
    String(body.colorHex ?? '#5CA8D6'),
    String(body.imageUrl ?? ''),
    body.isKindergartenSymbol ? 1 : 0,
    Number(body.sortOrder ?? 100)
  );

  return NextResponse.json({ ok: true, id }, { status: 201 });
}
