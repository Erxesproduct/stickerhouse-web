'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Gift,
  MapPin,
  QrCode,
  ShieldCheck,
  Sparkles,
  Truck,
  UserCheck,
} from 'lucide-react';
import { formatMnt } from '@/lib/constants';
import { useStore } from '@/components/StoreProvider';

const SAVED_CHECKOUT_KEY = 'sh_saved_checkout_delivery_v1';

interface PaymentConfig {
  qpay: { configured: boolean; mode: string; message: string };
  bankTransfer: {
    bankName: string;
    accountNumber: string;
    accountHolder: string;
    instructions: string;
    isConfigured: boolean;
  };
  shipping?: {
    ubDeliveryFeeMnt: number | null;
  };
}

export default function CheckoutPage() {
  const { user, cartItems, subtotalMnt, hasQuoteItems, refreshCart, showToast } = useStore();
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<'ub_delivery' | 'pickup' | 'countryside'>('ub_delivery');
  const [deliveryDistrict, setDeliveryDistrict] = useState('Хан-Уул дүүрэг');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'bank_transfer' | 'qpay'>('bank_transfer');
  const [rememberDetails, setRememberDetails] = useState(false);

  const [payConfig, setPayConfig] = useState<PaymentConfig | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderNumber: string;
    totalMnt: number;
    subtotalMnt: number;
    deliveryFeeMnt: number;
    hasQuoteItems: boolean;
    paymentMethod: string;
    customerPhone: string;
    bankTransfer?: PaymentConfig['bankTransfer'];
  } | null>(null);

  useEffect(() => {
    fetch('/api/payments/qpay')
      .then((r) => r.json())
      .then((d) => setPayConfig(d))
      .catch(() => {});
  }, []);

  // Pre-fill from logged-in user or explicitly consented browser delivery preferences (never passwords/tokens)
  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.fullName);
      setCustomerPhone((prev) => prev || user.phone);
      setCustomerEmail((prev) => prev || user.email);
      if (user.addresses[0]) {
        setDeliveryDistrict((prev) => prev || user.addresses[0].district);
        setDeliveryAddress((prev) => prev || user.addresses[0].address);
      }
      return;
    }
    try {
      const saved = localStorage.getItem(SAVED_CHECKOUT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Record<string, string>;
        if (parsed.customerName) setCustomerName(parsed.customerName);
        if (parsed.customerPhone) setCustomerPhone(parsed.customerPhone);
        if (parsed.deliveryDistrict) setDeliveryDistrict(parsed.deliveryDistrict);
        if (parsed.deliveryAddress) setDeliveryAddress(parsed.deliveryAddress);
        setRememberDetails(true);
      }
    } catch {
      // ignore
    }
  }, [user]);

  const configuredUbFee =
    payConfig?.shipping?.ubDeliveryFeeMnt !== null && payConfig?.shipping?.ubDeliveryFeeMnt !== undefined
      ? Number(payConfig.shipping.ubDeliveryFeeMnt)
      : null;
  const deliveryFeeMnt = deliveryMethod === 'ub_delivery' && configuredUbFee !== null ? configuredUbFee : 0;
  const grandTotalMnt = subtotalMnt + deliveryFeeMnt;

  async function handlePlaceOrder(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      if (rememberDetails) {
        try {
          localStorage.setItem(
            SAVED_CHECKOUT_KEY,
            JSON.stringify({ customerName, customerPhone, deliveryDistrict, deliveryAddress })
          );
        } catch {
          // ignore
        }
      } else {
        try {
          localStorage.removeItem(SAVED_CHECKOUT_KEY);
        } catch {
          // ignore
        }
      }

      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerEmail,
          deliveryMethod,
          deliveryDistrict,
          deliveryAddress,
          deliveryNotes,
          paymentMethod,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Захиалга илгээхэд алдаа гарлаа.');
        showToast({ title: data.error || 'Алдаа гарлаа', type: 'error' });
        return;
      }

      setConfirmedOrder({
        orderNumber: data.order.orderNumber,
        totalMnt: data.order.totalMnt,
        subtotalMnt: data.order.subtotalMnt,
        deliveryFeeMnt: data.order.deliveryFeeMnt,
        hasQuoteItems: data.order.hasQuoteItems,
        paymentMethod: data.order.paymentMethod,
        customerPhone: data.order.customerPhone,
        bankTransfer: data.bankTransfer,
      });
      await refreshCart();
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmedOrder) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <div className="rounded-[2.25rem] bg-white border-2 border-[#BFE8D0] p-7 sm:p-10 shadow-xl text-center space-y-6 animate-sparkle-pop">
          <div className="w-20 h-20 rounded-3xl bg-[#FFF6D6] border-2 border-[#FFD76A] flex items-center justify-center mx-auto shadow-md animate-float-slow">
            <Gift className="w-10 h-10 text-[#D99F1A]" />
          </div>
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#E5F7EE] text-[#155736] text-xs font-extrabold">
              <CheckCircle2 className="w-4 h-4" /> Захиалга амжилттай бүртгэгдлээ!
            </span>
            <h1 className="font-display font-black text-3xl text-[#27364D]">Баярлалаа!</h1>
            <p className="text-sm text-[#5A6B82]">
              Таны захиалгын дугаар:{' '}
              <strong data-testid="confirmed-order-number" className="text-[#27364D] font-black text-base">
                {confirmedOrder.orderNumber}
              </strong>
            </p>
          </div>

          <div className="rounded-3xl bg-[#FAFAF7] border border-slate-200 p-5 text-left space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-[#5A6B82]">Барааны дүн:</span>
              <span className="font-bold">
                {confirmedOrder.subtotalMnt > 0 ? formatMnt(confirmedOrder.subtotalMnt) : 'Үнийн санал авах'}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[#5A6B82]">Хүргэлт:</span>
              <span className="font-bold">
                {confirmedOrder.deliveryFeeMnt > 0 ? formatMnt(confirmedOrder.deliveryFeeMnt) : 'Тодруулах / Үнэгүй'}
              </span>
            </div>
            <div className="flex justify-between text-base border-t border-slate-200 pt-2.5">
              <span className="font-display font-extrabold">Нийт төлөх дүн:</span>
              <span className="font-display font-black text-xl text-[#27364D]">
                {confirmedOrder.totalMnt > 0 ? formatMnt(confirmedOrder.totalMnt) : 'Үнийн саналаар'}
              </span>
            </div>
            {confirmedOrder.hasQuoteItems && (
              <p className="text-xs text-[#8F5B00] bg-[#FFF7DA] p-3 rounded-xl">
                Сагсанд үнийн санал авдаг бараа багтсан тул менежер тантай холбогдож эцсийн дүнг баталгаажуулна.
              </p>
            )}
          </div>

          {confirmedOrder.paymentMethod === 'bank_transfer' && confirmedOrder.bankTransfer && (
            <div className="rounded-3xl bg-[#F4FAFE] border-2 border-[#BFE3F8] p-5 text-left space-y-2 text-sm">
              <p className="font-display font-extrabold text-[#1D4E72] flex items-center gap-2">
                <Building2 className="w-4 h-4" /> Дансаар шилжүүлэх заавар (Шалгагдаж байна)
              </p>
              <p>
                <strong>Банк:</strong> {confirmedOrder.bankTransfer.bankName}
              </p>
              <p>
                <strong>Данс:</strong> {confirmedOrder.bankTransfer.accountNumber}
              </p>
              <p>
                <strong>Хүлээн авагч:</strong> {confirmedOrder.bankTransfer.accountHolder}
              </p>
              <p>
                <strong>Гүйлгээний утга:</strong>{' '}
                <span className="px-2 py-0.5 rounded bg-[#FFD76A] font-black">{confirmedOrder.orderNumber}</span>
              </p>
              <p className="text-xs text-[#5A6B82] pt-1">{confirmedOrder.bankTransfer.instructions}</p>
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href={`/track-order?order=${encodeURIComponent(confirmedOrder.orderNumber)}&phone=${encodeURIComponent(
                confirmedOrder.customerPhone
              )}`}
              className="wonder-btn-primary px-6 py-3 text-sm"
            >
              Захиалгын явц шалгах
            </Link>
            <Link href="/" className="wonder-btn-outline px-6 py-3 text-sm">
              Нүүр хуудас руу буцах
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="mb-8">
        <span className="text-xs font-extrabold uppercase tracking-wider text-[#5CA8D6]">Аюулгүй захиалга</span>
        <h1 className="font-display font-black text-3xl sm:text-4xl text-[#27364D] mt-1">Захиалга баталгаажуулах</h1>
        <p className="text-sm text-[#5A6B82] mt-1">
          Бүртгүүлэх шаардлагагүйгээр зочноор захиалж болно. {user ? `Нэвтэрсэн: ${user.fullName}` : ''}
        </p>
      </div>

      {cartItems.length === 0 ? (
        <div className="rounded-3xl bg-white border border-slate-200 p-10 text-center space-y-3">
          <p className="font-display font-extrabold text-xl">Таны сагс хоосон байна</p>
          <Link href="/stickers" className="wonder-btn-primary inline-block px-6 py-3 text-sm">
            Бүтээгдэхүүн сонгох
          </Link>
        </div>
      ) : (
        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-6">
            {/* Step 1: Customer Info */}
            <section className="bg-white rounded-[2rem] border-2 border-slate-200/80 p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display font-black text-lg text-[#27364D] flex items-center gap-2">
                  <span className="w-7 h-7 rounded-full bg-[#BFE3F8] text-[#1D4E72] text-xs font-black flex items-center justify-center">
                    1
                  </span>
                  Хүлээн авагчийн мэдээлэл
                </h2>
                {!user && (
                  <Link href="/account" className="text-xs font-extrabold text-[#3E8EC2] hover:underline flex items-center gap-1">
                    <UserCheck className="w-3.5 h-3.5" /> Бүртгэлээр нэвтрэх
                  </Link>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="co-name" className="block text-xs font-bold text-[#4D6078] mb-1">
                    Нэр *
                  </label>
                  <input
                    id="co-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Овог, нэр"
                    className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="co-phone" className="block text-xs font-bold text-[#4D6078] mb-1">
                    Утасны дугаар *
                  </label>
                  <input
                    id="co-phone"
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="88112233"
                    className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="co-email" className="block text-xs font-bold text-[#4D6078] mb-1">
                  И-мэйл хаяг (заавал биш)
                </label>
                <input
                  id="co-email"
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
                />
              </div>
            </section>

            {/* Step 2 & 3: Delivery Method & Address */}
            <section className="bg-white rounded-[2rem] border-2 border-slate-200/80 p-6 space-y-4">
              <h2 className="font-display font-black text-lg text-[#27364D] flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-[#BFE8D0] text-[#155736] text-xs font-black flex items-center justify-center">
                  2
                </span>
                Хүргэлтийн сонголт ба хаяг
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  {
                    id: 'ub_delivery',
                    title: 'УБ хот хүргэлт',
                    desc: configuredUbFee !== null ? `${formatMnt(configuredUbFee)}` : 'Тарифыг утсаар тодорхойлно',
                    icon: Truck,
                  },
                  { id: 'pickup', title: 'Өөрөө ирж авах', desc: 'Үнэгүй (Утсаар тохирно)', icon: MapPin },
                  { id: 'countryside', title: 'Орон нутгийн унаа', desc: 'Унаанд дайж илгээнэ', icon: Sparkles },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = deliveryMethod === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDeliveryMethod(opt.id as 'ub_delivery' | 'pickup' | 'countryside')}
                      className={`p-4 rounded-2xl border-2 text-left transition ${
                        active ? 'border-[#5CA8D6] bg-[#EDF7FE]' : 'border-slate-200 bg-white hover:border-[#BFE3F8]'
                      }`}
                    >
                      <Icon className="w-5 h-5 text-[#3E8EC2] mb-1.5" />
                      <p className="font-display font-extrabold text-sm text-[#27364D]">{opt.title}</p>
                      <p className="text-xs text-[#5A6B82] mt-0.5">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>

              {deliveryMethod !== 'pickup' && (
                <div className="space-y-3 pt-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="co-district" className="block text-xs font-bold text-[#4D6078] mb-1">
                        Дүүрэг / Аймаг
                      </label>
                      <select
                        id="co-district"
                        value={deliveryDistrict}
                        onChange={(e) => setDeliveryDistrict(e.target.value)}
                        className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
                      >
                        <option>Хан-Уул дүүрэг</option>
                        <option>Баянзүрх дүүрэг</option>
                        <option>Сүхбаатар дүүрэг</option>
                        <option>Баянгол дүүрэг</option>
                        <option>Чингэлтэй дүүрэг</option>
                        <option>Сонгинохайрхан дүүрэг</option>
                        <option>Орон нутаг</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="co-notes" className="block text-xs font-bold text-[#4D6078] mb-1">
                        Нэмэлт тэмдэглэл
                      </label>
                      <input
                        id="co-notes"
                        type="text"
                        value={deliveryNotes}
                        onChange={(e) => setDeliveryNotes(e.target.value)}
                        placeholder="Орцны код, хүргэх цаг..."
                        className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="co-address" className="block text-xs font-bold text-[#4D6078] mb-1">
                      Дэлгэрэнгүй хаяг *
                    </label>
                    <textarea
                      id="co-address"
                      rows={2}
                      required
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="Хороо, хотхон, байр, орц, тоот..."
                      className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
                    />
                  </div>
                </div>
              )}

              {/* Explicit opt-in consent for remembering delivery info */}
              <label className="flex items-start gap-2.5 text-xs text-[#5A6B82] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={rememberDetails}
                  onChange={(e) => setRememberDetails(e.target.checked)}
                  className="mt-0.5 rounded"
                />
                <span>Дараагийн захиалгад хурдан бөглөхийн тулд нэр, утас, хаягаа энэ хөтөч дээр хадгалах</span>
              </label>
            </section>

            {/* Step 4: Payment Method */}
            <section className="bg-white rounded-[2rem] border-2 border-slate-200/80 p-6 space-y-4">
              <h2 className="font-display font-black text-lg text-[#27364D] flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-[#FFD76A] text-[#27364D] text-xs font-black flex items-center justify-center">
                  3
                </span>
                Төлбөрийн хэлбэр
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('bank_transfer')}
                  className={`p-4 rounded-2xl border-2 text-left transition ${
                    paymentMethod === 'bank_transfer'
                      ? 'border-[#5CA8D6] bg-[#EDF7FE]'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <Building2 className="w-5 h-5 text-[#3E8EC2] mb-1.5" />
                  <p className="font-display font-extrabold text-sm text-[#27364D]">Дансаар шилжүүлэх</p>
                  <p className="text-xs text-[#5A6B82] mt-0.5">Захиалгын дугаараар шилжүүлж баталгаажуулна</p>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('qpay')}
                  className={`p-4 rounded-2xl border-2 text-left transition ${
                    paymentMethod === 'qpay'
                      ? 'border-[#FFB47C] bg-[#FFF5EB]'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <QrCode className="w-5 h-5 text-[#B85626] mb-1.5" />
                  <p className="font-display font-extrabold text-sm text-[#27364D]">
                    QPay {payConfig && !payConfig.qpay.configured ? '(Тохиргоо хүлээгдэж байна)' : ''}
                  </p>
                  <p className="text-xs text-[#5A6B82] mt-0.5">
                    {payConfig?.qpay.configured ? 'Албан ёсны QPay QR төлбөр' : 'Merchant API идэвхжээгүй байна'}
                  </p>
                </button>
              </div>

              {paymentMethod === 'qpay' && payConfig && !payConfig.qpay.configured && (
                <div className="rounded-2xl bg-[#FFF5EB] border border-[#FFB47C] p-4 flex items-start gap-3 text-xs text-[#8A3B12]">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-extrabold">QPay шууд QR төлбөр одоогоор идэвхгүй байна</p>
                    <p className="mt-1">{payConfig.qpay.message} Хуурамч QR код үүсгэхгүй тул түр хугацаанд &ldquo;Дансаар шилжүүлэх&rdquo; сонголтыг ашиглана уу.</p>
                  </div>
                </div>
              )}

              {paymentMethod === 'bank_transfer' && payConfig?.bankTransfer && (
                <div className="rounded-2xl bg-[#F4FAFE] border border-[#BFE3F8] p-4 text-xs text-[#35536E] space-y-1">
                  <p className="font-extrabold text-[#1D4E72]">Шилжүүлгийн мэдээлэл:</p>
                  <p>Банк: {payConfig.bankTransfer.bankName}</p>
                  <p>Данс: {payConfig.bankTransfer.accountNumber} ({payConfig.bankTransfer.accountHolder})</p>
                  <p>{payConfig.bankTransfer.instructions}</p>
                </div>
              )}
            </section>

            {errorMsg && (
              <div className="rounded-2xl bg-[#FDECEA] border border-[#F39A91] p-4 text-sm font-bold text-[#A8382F]">
                {errorMsg}
              </div>
            )}
          </div>

          {/* Right Order Review */}
          <aside className="lg:col-span-4 bg-white rounded-[2rem] border-2 border-[#BFE3F8] p-6 shadow-md space-y-4 sticky top-24">
            <h2 className="font-display font-black text-lg text-[#27364D]">Захиалгын хураангуй</h2>
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {cartItems.map((item) => (
                <div key={item.id} className="flex items-center gap-3 text-xs">
                  <img src={item.image} alt={item.name} className="w-12 h-12 rounded-xl object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-[#27364D] truncate">{item.name}</p>
                    <p className="text-[#5A6B82]">
                      {item.quantity} ш {item.customization.childName ? `· ${item.customization.childName}` : ''}
                    </p>
                  </div>
                  <span className="font-extrabold shrink-0">
                    {item.isQuoteItem ? 'Санал' : formatMnt(item.lineTotalMnt)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-100 pt-3 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#5A6B82]">Барааны дүн</span>
                <span className="font-bold">{subtotalMnt > 0 ? formatMnt(subtotalMnt) : 'Үнийн санал'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5A6B82]">Хүргэлт</span>
                <span className="font-bold">
                  {deliveryMethod === 'ub_delivery'
                    ? configuredUbFee !== null
                      ? formatMnt(configuredUbFee)
                      : 'Баталгаажуулахад тодорхойлно'
                    : '0₮'}
                </span>
              </div>
              <div className="flex justify-between text-base pt-2 border-t border-slate-100">
                <span className="font-display font-extrabold">Нийт дүн</span>
                <span className="font-display font-black text-xl text-[#27364D]">
                  {grandTotalMnt > 0 ? formatMnt(grandTotalMnt) : 'Үнийн санал авах'}
                </span>
              </div>
            </div>

            {hasQuoteItems && (
              <p className="text-[11px] text-[#8F5B00] bg-[#FFF7DA] p-3 rounded-xl">
                Сагсанд үнийн санал авдаг бүтээгдэхүүн багтсан байна.
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || (paymentMethod === 'qpay' && !payConfig?.qpay.configured)}
              className="wonder-btn-primary w-full py-3.5 px-6 text-sm sm:text-base cursor-pointer disabled:opacity-50"
            >
              {submitting ? 'Захиалга илгээж байна...' : 'Захиалга илгээх'}
            </button>

            <p className="text-[11px] text-[#5A6B82] flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#1D7A4C]" /> Сервер талын үнэ, үлдэгдэл баталгаажуулалттай
            </p>
          </aside>
        </form>
      )}
    </div>
  );
}
