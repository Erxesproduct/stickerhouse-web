import crypto from 'node:crypto';
import { getDb, safeJsonParse } from './db';

export interface QPayConfigStatus {
  configured: boolean;
  mode: 'disabled_unconfigured' | 'live_configured';
  message: string;
}

export function getQPayStatus(): QPayConfigStatus {
  const hasCreds = Boolean(
    process.env.QPAY_USERNAME &&
      process.env.QPAY_PASSWORD &&
      process.env.QPAY_INVOICE_CODE &&
      process.env.QPAY_API_URL
  );
  if (!hasCreds) {
    return {
      configured: false,
      mode: 'disabled_unconfigured',
      message:
        'QPay merchant API тохиргоо хараахан идэвхжээгүй байна. Эзэмшигчийн QPay нэвтрэх мэдээлэл холбогдсоны дараа QR төлбөр шууд ажиллана.',
    };
  }
  return {
    configured: true,
    mode: 'live_configured',
    message: 'QPay албан ёсны merchant API холбогдсон байна.',
  };
}

export interface BankTransferSettings {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  instructions: string;
  isConfigured: boolean;
}

export function getBankTransferSettings(): BankTransferSettings {
  const db = getDb();
  const row = db.prepare('SELECT value_json FROM site_settings WHERE key = ?').get('bank_transfer') as
    | { value_json: string }
    | undefined;
  return safeJsonParse<BankTransferSettings>(row?.value_json, {
    bankName: 'Эзэмшигч баталгаажуулах (Админ хэсгээс тохируулна)',
    accountNumber: 'Баталгаажуулаагүй байна',
    accountHolder: 'Sticker House Mongolia',
    instructions:
      'Гүйлгээний утга дээр зөвхөн захиалгын дугаараа (жишээ нь SH-...) бичнэ үү. Төлбөр шалгагдсаны дараа захиалга баталгаажна.',
    isConfigured: false,
  });
}

export function createPaymentRecord(params: {
  orderId: string;
  orderNumber: string;
  provider: 'bank_transfer' | 'qpay';
  amountMnt: number;
}) {
  const db = getDb();

  // Duplicate payment prevention: return existing non-cancelled/non-failed record if already paid or pending
  const existing = db
    .prepare(
      `SELECT * FROM payments WHERE order_id = ? AND status IN ('paid', 'pending_verification', 'pending') ORDER BY created_at DESC LIMIT 1`
    )
    .get(params.orderId) as
    | {
        id: string;
        status: string;
        reference_code: string;
        provider: string;
      }
    | undefined;

  if (existing && existing.status === 'paid') {
    return { duplicate: true, payment: existing, error: 'Энэ захиалгын төлбөр аль хэдийн баталгаажсан байна.' };
  }

  if (params.provider === 'qpay') {
    const qpay = getQPayStatus();
    if (!qpay.configured) {
      // Never generate fake QR codes or pretend payment succeeded
      return {
        duplicate: false,
        payment: null,
        qpayDisabled: true,
        error: qpay.message,
      };
    }
  }

  const id = crypto.randomUUID();
  const status = params.provider === 'bank_transfer' ? 'pending_verification' : 'pending';
  db.prepare(
    `INSERT INTO payments (id, order_id, order_number, provider, amount_mnt, status, reference_code, metadata_json)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    params.orderId,
    params.orderNumber,
    params.provider,
    params.amountMnt,
    status,
    params.orderNumber,
    JSON.stringify({ createdVia: 'checkout', verifiedOnServer: false })
  );

  const created = db.prepare('SELECT * FROM payments WHERE id = ?').get(id);
  return { duplicate: false, payment: created, qpayDisabled: false };
}
