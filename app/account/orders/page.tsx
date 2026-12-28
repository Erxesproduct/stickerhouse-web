'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Package } from 'lucide-react';
import { formatMnt, ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS } from '@/lib/constants';
import { useStore } from '@/components/StoreProvider';

interface OrderView {
  id: string;
  orderNumber: string;
  orderStatus: string;
  paymentStatus: string;
  paymentMethod: string;
  totalMnt: number;
  createdAt: string;
  deliveryAddress: string;
  items: Array<{
    id: string;
    productName: string;
    productImage: string;
    quantity: number;
    lineTotalMnt: number;
    customization: Record<string, string>;
  }>;
}

export default function AccountOrdersPage() {
  const { user, authLoaded } = useStore();
  const [orders, setOrders] = useState<OrderView[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoaded) return;
    if (!user) {
      setLoading(false);
      return;
    }
    fetch('/api/orders', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => setOrders(d.orders ?? []))
      .finally(() => setLoading(false));
  }, [user, authLoaded]);

  if (!authLoaded || loading) {
    return <div className="max-w-5xl mx-auto p-12 text-center text-sm text-[#5A6B82]">Ачааллаж байна...</div>;
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-14 text-center space-y-4">
        <h1 className="font-display font-black text-2xl text-[#27364D]">Захиалгын түүх харахын тулд нэвтэрнэ үү</h1>
        <Link href="/account" className="wonder-btn-primary inline-block px-6 py-3 text-sm">
          Нэвтрэх хуудас руу очих
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Link href="/account" className="inline-flex items-center gap-1 text-xs font-extrabold text-[#3E8EC2] mb-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Миний булан руу буцах
          </Link>
          <h1 className="font-display font-black text-3xl text-[#27364D]">Миний захиалгууд</h1>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-[2rem] bg-white border border-slate-200 p-12 text-center space-y-3">
          <Package className="w-10 h-10 text-[#5CA8D6] mx-auto" />
          <p className="font-display font-extrabold text-lg">Та хараахан захиалга хийгээгүй байна</p>
          <Link href="/stickers" className="wonder-btn-primary inline-block px-6 py-3 text-sm">
            Дэлгүүрээр зочлох
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const st = ORDER_STATUS_LABELS[order.orderStatus] ?? ORDER_STATUS_LABELS.received;
            const pay = PAYMENT_STATUS_LABELS[order.paymentStatus] ?? PAYMENT_STATUS_LABELS.unpaid;
            return (
              <div key={order.id} className="bg-white rounded-[2rem] border-2 border-slate-200/80 p-6 space-y-4 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <p className="font-display font-black text-lg text-[#27364D]">{order.orderNumber}</p>
                    <p className="text-xs text-[#5A6B82]">{order.createdAt}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-1 rounded-full bg-[#E8F6FE] text-[#1D4E72] text-xs font-extrabold">
                      {st.label}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-[#FFF7DA] text-[#8F5B00] text-xs font-extrabold">
                      Төлбөр: {pay.label}
                    </span>
                  </div>
                </div>
                <div className="space-y-2.5">
                  {order.items.map((it) => (
                    <div key={it.id} className="flex items-center gap-3 text-sm">
                      <img src={it.productImage} alt={it.productName} className="w-11 h-11 rounded-xl object-cover" />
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
                <div className="border-t border-slate-100 pt-3 flex items-center justify-between text-sm">
                  <span className="text-xs text-[#5A6B82]">Хаяг: {order.deliveryAddress}</span>
                  <span className="font-display font-black text-lg text-[#27364D]">Нийт: {formatMnt(order.totalMnt)}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
