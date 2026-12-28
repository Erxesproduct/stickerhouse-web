import { NextResponse } from 'next/server';
import { getBankTransferSettings, getQPayStatus } from '@/lib/payment';

export async function GET() {
  return NextResponse.json({
    qpay: getQPayStatus(),
    bankTransfer: getBankTransferSettings(),
  });
}

export async function POST() {
  const qpay = getQPayStatus();
  if (!qpay.configured) {
    return NextResponse.json(
      {
        ok: false,
        configured: false,
        error: qpay.message,
      },
      { status: 503 }
    );
  }
  return NextResponse.json({ ok: true, configured: true });
}
