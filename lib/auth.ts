import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { getDb, safeJsonParse } from './db';

export const SESSION_COOKIE = 'sh_session';
export const GUEST_CART_COOKIE = 'sh_guest_cart';

export interface AuthUser {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  role: 'customer' | 'admin';
  addresses: Array<{
    id: string;
    label: string;
    district: string;
    address: string;
    notes?: string;
  }>;
  createdAt: string;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(':');
  if (!salt || !hash) return false;
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(derived, 'hex'));
}

export function createSession(userId: string): { token: string; expiresAt: string } {
  const db = getDb();
  const token = crypto.randomBytes(32).toString('hex');
  const expires = new Date(Date.now() + 1000 * 60 * 60 * 24 * 14).toISOString();
  db.prepare('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)').run(token, userId, expires);
  return { token, expiresAt: expires };
}

export function destroySession(token: string) {
  const db = getDb();
  db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const db = getDb();
  const row = db
    .prepare(
      `SELECT u.id, u.full_name, u.phone, u.email, u.role, u.addresses_json, u.created_at, s.expires_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = ?`
    )
    .get(token) as
    | {
        id: string;
        full_name: string;
        phone: string;
        email: string;
        role: 'customer' | 'admin';
        addresses_json: string;
        created_at: string;
        expires_at: string;
      }
    | undefined;

  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
    return null;
  }

  return {
    id: row.id,
    fullName: row.full_name,
    phone: row.phone,
    email: row.email,
    role: row.role,
    addresses: safeJsonParse(row.addresses_json, []),
    createdAt: row.created_at,
  };
}

export async function getCartKey(): Promise<{ cartKey: string; guestCookieToSet?: string; user: AuthUser | null }> {
  const user = await getCurrentUser();
  if (user) {
    return { cartKey: `user:${user.id}`, user };
  }
  const cookieStore = await cookies();
  const existing = cookieStore.get(GUEST_CART_COOKIE)?.value;
  if (existing) {
    return { cartKey: `guest:${existing}`, user: null };
  }
  const fresh = crypto.randomBytes(16).toString('hex');
  return { cartKey: `guest:${fresh}`, guestCookieToSet: fresh, user: null };
}

export function mergeGuestCartIntoUser(guestToken: string | undefined, userId: string) {
  if (!guestToken) return;
  const db = getDb();
  const guestKey = `guest:${guestToken}`;
  const userKey = `user:${userId}`;
  db.prepare('UPDATE cart_items SET cart_key = ? WHERE cart_key = ?').run(userKey, guestKey);
  const guestWish = db.prepare('SELECT product_id FROM wishlists WHERE owner_key = ?').all(guestKey) as Array<{
    product_id: string;
  }>;
  for (const item of guestWish) {
    db.prepare('INSERT OR IGNORE INTO wishlists (id, owner_key, product_id) VALUES (?, ?, ?)').run(
      crypto.randomUUID(),
      userKey,
      item.product_id
    );
  }
  db.prepare('DELETE FROM wishlists WHERE owner_key = ?').run(guestKey);
}
