import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getSiteSettings } from '@/lib/catalog';
import { getDb } from '@/lib/db';

export async function GET() {
  return NextResponse.json({ settings: getSiteSettings() });
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Админ эрх шаардлагатай.' }, { status: 403 });
  }
  const body = await req.json();
  const key = String(body.key ?? '').trim();
  if (!key || body.value === undefined) {
    return NextResponse.json({ error: 'Тохиргооны key болон утга шаардлагатай.' }, { status: 400 });
  }

  const db = getDb();
  db.prepare(
    `INSERT INTO site_settings (key, value_json, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)
     ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = CURRENT_TIMESTAMP`
  ).run(key, JSON.stringify(body.value));

  return NextResponse.json({ ok: true, settings: getSiteSettings() });
}
