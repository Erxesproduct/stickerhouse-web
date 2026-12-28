import { NextResponse } from 'next/server';
import { getSetting } from '@/lib/catalog';
import { getBankTransferSettings, getQPayStatus } from '@/lib/payment';

export async function GET() {
  const shipping = getSetting<{
    ubDeliveryFeeMnt: number | null;
    ubDeliveryLabel?: string;
    pickupLabel?: string;
    countrysideLabel?: string;
  }>('shipping', { ubDeliveryFeeMnt: null });

  return NextResponse.json({
    qpay: getQPayStatus(),
    bankTransfer: getBankTransferSettings(),
    shipping,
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
