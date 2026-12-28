'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, Clock, Package, Search, Truck } from 'lucide-react';
import { formatMnt, ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS } from '@/lib/constants';

interface TrackedOrder {
  orderNumber: string;
  customerName: string;
  deliveryMethod: string;
  deliveryAddress: string;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  subtotalMnt: number;
  deliveryFeeMnt: number;
  totalMnt: number;
  hasQuoteItems: boolean;
  createdAt: string;
  items: Array<{
    id: string;
    productName: string;
    productImage: string;
    quantity: number;
    lineTotalMnt: number;
    customization: Record<string, string>;
  }>;
}

const STAGES = [
  { key: 'received', label: 'Бүртгэгдсэн', icon: Clock },
  { key: 'confirming', label: 'Баталгаажуулж байна', icon: CheckCircle2 },
  { key: 'preparing', label: 'Бэлтгэж байна', icon: Package },
  { key: 'out_for_delivery', label: 'Хүргэлтэд гарсан', icon: Truck },
  { key: 'delivered', label: 'Хүргэгдсэн', icon: CheckCircle2 },
];

function TrackOrderInner() {
  const sp = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(sp.get('order') || '');
  const [phone, setPhone] = useState(sp.get('phone') || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  async function lookup(num: string, ph: string) {
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/orders/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderNumber: num, phone: ph }),
      });
      const data = await res.json();
      if (!res.ok) {
        setOrder(null);
        setError(data.error || 'Захиалга олдсонгүй.');
        return;
      }
      setOrder(data.order);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const qOrder = sp.get('order');
    const qPhone = sp.get('phone');
    if (qOrder && qPhone) {
      lookup(qOrder, qPhone);
    }
  }, [sp]);

  const statusMeta = order ? ORDER_STATUS_LABELS[order.orderStatus] ?? ORDER_STATUS_LABELS.received : null;
  const payMeta = order ? PAYMENT_STATUS_LABELS[order.paymentStatus] ?? PAYMENT_STATUS_LABELS.unpaid : null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      <div className="text-center space-y-2">
        <span className="text-xs font-extrabold uppercase tracking-wider text-[#5CA8D6]">Шууд хяналт</span>
        <h1 className="font-display font-black text-3xl sm:text-4xl text-[#27364D]">Захиалга шалгах</h1>
        <p className="text-sm text-[#5A6B82]">
          Захиалгын дугаар (жишээ: SH-...) болон захиалсан утасны дугаараа оруулж явцаа хянаарай.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          lookup(orderNumber, phone);
        }}
        className="bg-white rounded-[2rem] border-2 border-[#BFE3F8] p-6 shadow-md grid grid-cols-1 sm:grid-cols-3 gap-3"
      >
        <input
          type="text"
          required
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value)}
          placeholder="Захиалгын дугаар (SH-...)"
          className="px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm font-bold"
        />
        <input
          type="tel"
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Утасны дугаар (8 орон)"
          className="px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm font-bold"
        />
        <button
          type="submit"
          disabled={loading}
          className="wonder-btn-primary py-3 px-6 text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Search className="w-4 h-4" />
          {loading ? 'Хайж байна...' : 'Шалгах'}
        </button>
      </form>

      {error && (
        <div className="rounded-2xl bg-[#FDECEA] border border-[#F39A91] p-4 text-sm font-bold text-[#A8382F] text-center">
          {error}
        </div>
      )}

      {order && statusMeta && payMeta && (
        <div className="bg-white rounded-[2rem] border-2 border-slate-200 p-6 sm:p-8 shadow-md space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <p className="text-xs font-bold text-[#5A6B82]">Захиалгын дугаар</p>
              <h2 className="font-display font-black text-2xl text-[#27364D]">{order.orderNumber}</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="px-3.5 py-1.5 rounded-full bg-[#E8F6FE] text-[#1D4E72] text-xs font-extrabold">
                {statusMeta.label}
              </span>
              <span className="px-3.5 py-1.5 rounded-full bg-[#FFF7DA] text-[#8F5B00] text-xs font-extrabold">
                Төлбөр: {payMeta.label}
              </span>
            </div>
          </div>

          {/* 5-step progress bar */}
          {order.orderStatus !== 'cancelled' ? (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {STAGES.map((st, idx) => {
                const done = idx <= statusMeta.stepIndex;
                const Icon = st.icon;
                return (
                  <div
                    key={st.key}
                    className={`rounded-2xl p-3 text-center border-2 ${
                      done
                        ? 'bg-[#E5F7EE] border-[#BFE8D0] text-[#155736]'
                        : 'bg-[#FAFAF7] border-slate-200 text-slate-400'
                    }`}
                  >
                    <Icon className="w-5 h-5 mx-auto mb-1" />
                    <p className="text-xs font-extrabold leading-tight">{st.label}</p>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl bg-[#FDECEA] p-4 text-sm font-bold text-[#A8382F]">
              Энэ захиалга цуцлагдсан байна.
            </div>
          )}

          <p className="text-sm text-[#5A6B82]">{statusMeta.desc}</p>

          <div className="space-y-3 border-t border-slate-100 pt-4">
            {order.items.map((it) => (
              <div key={it.id} className="flex items-center gap-3 text-sm">
                <img src={it.productImage} alt={it.productName} className="w-12 h-12 rounded-xl object-cover" />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-[#27364D] truncate">{it.productName}</p>
                  <p className="text-xs text-[#5A6B82]">
                    {it.quantity} ш {it.customization.childName ? `· ${it.customization.childName}` : ''}
                  </p>
                </div>
                <span className="font-extrabold">{it.lineTotalMnt ? formatMnt(it.lineTotalMnt) : 'Санал'}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-100 pt-4 flex flex-wrap justify-between items-center gap-3 text-sm">
            <div>
              <p className="text-xs text-[#5A6B82]">Хүлээн авагч: {order.customerName}</p>
              <p className="text-xs text-[#5A6B82]">Хаяг: {order.deliveryAddress}</p>
            </div>
            <p className="font-display font-black text-xl text-[#27364D]">Нийт: {formatMnt(order.totalMnt)}</p>
          </div>
        </div>
      )}

      <div className="text-center text-xs text-[#5A6B82]">
        Бүртгэлтэй хэрэглэгч бол{' '}
        <Link href="/account/orders" className="font-extrabold text-[#3E8EC2] hover:underline">
          Миний захиалгууд
        </Link>{' '}
        хэсгээс бүх түүхээ шууд харах боломжтой.
      </div>
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div className="max-w-4xl mx-auto p-12 text-center text-sm">Ачааллаж байна...</div>}>
      <TrackOrderInner />
    </Suspense>
  );
}
