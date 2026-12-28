'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  LayoutDashboard,
  MessageSquare,
  Package,
  Palette,
  Plus,
  RefreshCw,
  Save,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import type { AvailabilityStatus, ProductRecord, StickerDesignRecord } from '@/lib/constants';
import { AVAILABILITY_LABELS, formatMnt, isFixedPriceProduct, ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS, STICKER_CATEGORIES } from '@/lib/constants';
import { useStore } from '@/components/StoreProvider';

interface AdminOverview {
  stats: {
    productsCount: number;
    fixedPriceCount: number;
    quoteOnlyCount: number;
    ordersCount: number;
    pendingOrdersCount: number;
    quotesCount: number;
    contactsCount: number;
    totalRevenueMnt: number;
  };
  products: ProductRecord[];
  designs: StickerDesignRecord[];
  orders: Array<{
    id: string;
    orderNumber: string;
    customerName: string;
    customerPhone: string;
    deliveryAddress: string;
    deliveryMethod: string;
    paymentMethod: string;
    paymentStatus: string;
    orderStatus: string;
    totalMnt: number;
    hasQuoteItems: boolean;
    adminNotes: string;
    createdAt: string;
    items: Array<{
      id: string;
      productName: string;
      quantity: number;
      lineTotalMnt: number;
      customization: Record<string, string>;
    }>;
  }>;
  quotes: Array<{
    id: string;
    requestCode: string;
    requestType: string;
    customerName: string;
    customerPhone: string;
    productName: string;
    uploadedFileUrl: string;
    details: Record<string, unknown>;
    status: string;
    createdAt: string;
  }>;
  contacts: Array<{
    id: string;
    full_name: string;
    phone: string;
    email: string;
    topic: string;
    message: string;
    created_at: string;
  }>;
  settings: Record<string, Record<string, unknown>>;
  qpay: { configured: boolean; message: string };
}

type AdminTab = 'overview' | 'orders' | 'products' | 'quotes' | 'designs' | 'settings';

export default function AdminPage() {
  const { user, authLoaded, refreshUser, showToast } = useStore();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [data, setData] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(false);

  // Admin login form
  const [email, setEmail] = useState('admin@stickerhouse.mn');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // New Product form (Sticker House Mongolia only)
  const [newProdName, setNewProdName] = useState('');
  const [newProdSlug, setNewProdSlug] = useState('');
  const [newProdCat, setNewProdCat] = useState('name-stickers');
  const [newProdPrice, setNewProdPrice] = useState('');

  // Inline price drafts map for explicit Save button per product
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});

  // New Design form
  const [newDesName, setNewDesName] = useState('');
  const [newDesEmoji, setNewDesEmoji] = useState('🦖');
  const [newDesColor, setNewDesColor] = useState('#BFE8D0');

  // Editable Settings state
  const [noticeText, setNoticeText] = useState('');
  const [noticeEnabled, setNoticeEnabled] = useState(true);
  const [bankName, setBankName] = useState('');
  const [bankAccount, setBankAccount] = useState('');
  const [bankHolder, setBankHolder] = useState('');
  const [heroHeadline, setHeroHeadline] = useState('');
  const [ubFee, setUbFee] = useState('');

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/overview', { cache: 'no-store' });
      if (!res.ok) return;
      const json = (await res.json()) as AdminOverview;
      setData(json);

      const drafts: Record<string, string> = {};
      for (const p of json.products) {
        drafts[p.id] = p.priceMnt !== null ? String(p.priceMnt) : '';
      }
      setPriceDrafts(drafts);

      const notice = json.settings.operational_notice ?? {};
      setNoticeText(String(notice.text ?? ''));
      setNoticeEnabled(Boolean(notice.enabled ?? true));

      const bank = json.settings.bank_transfer ?? {};
      setBankName(String(bank.bankName ?? ''));
      setBankAccount(String(bank.accountNumber ?? ''));
      setBankHolder(String(bank.accountHolder ?? ''));

      const hero = json.settings.hero ?? {};
      setHeroHeadline(String(hero.headline ?? ''));

      const ship = json.settings.shipping ?? {};
      setUbFee(ship.ubDeliveryFeeMnt !== null && ship.ubDeliveryFeeMnt !== undefined ? String(ship.ubDeliveryFeeMnt) : '');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === 'admin') {
      loadOverview();
    }
  }, [user, loadOverview]);

  async function handleAdminLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError('');
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: email, password }),
    });
    const json = await res.json();
    if (!res.ok) {
      setLoginError(json.error || 'Нэвтрэх мэдээлэл буруу байна.');
      return;
    }
    if (json.user?.role !== 'admin') {
      setLoginError('Энэ бүртгэл админ эрхгүй байна.');
      return;
    }
    await refreshUser();
  }

  async function updateOrder(orderNumber: string, patch: { orderStatus?: string; paymentStatus?: string }) {
    const res = await fetch(`/api/orders/${orderNumber}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      showToast({ title: `${orderNumber} шинэчлэгдлээ`, type: 'info' });
      await loadOverview();
    }
  }

  async function updateProductQuick(id: string, patch: Record<string, unknown>) {
    const res = await fetch(`/api/products/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      showToast({ title: 'Бүтээгдэхүүний үнэ / төлөв шинэчлэгдлээ', type: 'info' });
      await loadOverview();
    }
  }

  async function saveProductPrice(product: ProductRecord) {
    const raw = (priceDrafts[product.id] ?? '').trim();
    if (raw === '') {
      await updateProductQuick(product.id, {
        priceMnt: null,
        priceStatus: 'unverified',
        availability: 'quote_only',
      });
    } else {
      const num = Number(raw);
      if (Number.isNaN(num) || num <= 0) {
        showToast({ title: 'Зөв эерэг тоо оруулна уу', type: 'error' });
        return;
      }
      await updateProductQuick(product.id, {
        priceMnt: num,
        priceStatus: 'verified',
        availability: product.availability === 'quote_only' ? 'available' : product.availability,
      });
    }
  }

  async function createProduct(e: React.FormEvent) {
    e.preventDefault();
    const cat = STICKER_CATEGORIES.find((c) => c.slug === newProdCat);
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: newProdName,
        slug: newProdSlug,
        department: 'sticker-house',
        category: newProdCat,
        categoryLabel: cat?.label ?? 'Бусад стикерийн загвар',
        priceMnt: newProdPrice ? Number(newProdPrice) : null,
        priceStatus: newProdPrice ? 'verified' : 'unverified',
        stock: newProdPrice ? 50 : 0,
        availability: newProdPrice ? 'available' : 'quote_only',
        description: newProdName,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      showToast({ title: json.error || 'Алдаа гарлаа', type: 'error' });
      return;
    }
    setNewProdName('');
    setNewProdSlug('');
    setNewProdPrice('');
    showToast({ title: 'Шинэ бүтээгдэхүүн нэмэгдлээ', type: 'info' });
    await loadOverview();
  }

  async function addDesign(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/designs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newDesName, emoji: newDesEmoji, colorHex: newDesColor, isKindergartenSymbol: true }),
    });
    if (res.ok) {
      setNewDesName('');
      showToast({ title: 'Шинэ дүрс нэмэгдлээ', type: 'info' });
      await loadOverview();
    }
  }

  async function saveSetting(key: string, value: unknown) {
    const res = await fetch('/api/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key, value }),
    });
    if (res.ok) {
      showToast({ title: 'Тохиргоо хадгалагдлаа!', type: 'info' });
      await loadOverview();
    }
  }

  if (!authLoaded) {
    return <div className="max-w-5xl mx-auto p-12 text-center text-sm text-[#5A6B82]">Ачааллаж байна...</div>;
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="max-w-md mx-auto px-4 py-14">
        <div className="bg-white rounded-[2.25rem] border-2 border-[#BFE3F8] p-7 shadow-xl space-y-5">
          <div className="text-center space-y-1">
            <div className="w-14 h-14 rounded-2xl bg-[#27364D] text-[#FFD76A] flex items-center justify-center mx-auto mb-2">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <h1 className="font-display font-black text-2xl text-[#27364D]">Админ нэвтрэх</h1>
            <p className="text-xs text-[#5A6B82]">Sticker House Mongolia удирдлагын самбар</p>
          </div>

          {loginError && (
            <div className="rounded-2xl bg-[#FDECEA] border border-[#F39A91] p-3 text-xs font-bold text-[#A8382F]">
              {loginError}
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-3.5">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Админ и-мэйл"
              className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
            />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Нууц үг"
              className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
            />
            <button type="submit" className="wonder-btn-primary w-full py-3.5 text-sm cursor-pointer">
              Админ самбарт нэвтрэх
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold uppercase text-[#5CA8D6]">Sticker House Mongolia · Удирдлага</span>
          <h1 className="font-display font-black text-3xl text-[#27364D]">Админ самбар</h1>
        </div>
        <button
          type="button"
          onClick={loadOverview}
          className="wonder-btn-outline px-4 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Шинэчлэх
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {[
          { id: 'overview', label: 'Ерөнхий', icon: LayoutDashboard },
          { id: 'orders', label: `Захиалгууд (${data?.stats.ordersCount ?? 0})`, icon: ShoppingCart },
          { id: 'products', label: `Бүтээгдэхүүн & Үнэ (${data?.stats.productsCount ?? 0})`, icon: Package },
          {
            id: 'quotes',
            label: `Үнийн санал & Зурвас (${(data?.stats.quotesCount ?? 0) + (data?.stats.contactsCount ?? 0)})`,
            icon: MessageSquare,
          },
          { id: 'designs', label: `60 дүрс (${data?.designs.length ?? 0})`, icon: Palette },
          { id: 'settings', label: 'CMS & Тохиргоо', icon: Settings },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as AdminTab)}
              className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-display font-extrabold whitespace-nowrap inline-flex items-center gap-1.5 border-2 transition cursor-pointer ${
                active
                  ? 'bg-[#27364D] text-white border-[#27364D]'
                  : 'bg-white text-[#27364D] border-slate-200 hover:border-[#5CA8D6]'
              }`}
            >
              <Icon className="w-4 h-4" /> {t.label}
            </button>
          );
        })}
      </div>

      {!data ? (
        <div className="p-10 text-center text-sm text-[#5A6B82]">Мэдээлэл ачааллаж байна...</div>
      ) : (
        <>
          {/* TAB: OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-3xl border-2 border-[#BFE3F8] p-5">
                  <p className="text-xs font-bold text-[#5A6B82]">Нийт захиалга</p>
                  <p className="font-display font-black text-3xl text-[#27364D] mt-1">{data.stats.ordersCount}</p>
                  <p className="text-xs text-[#3E8EC2] font-bold mt-1">Хүлээгдэж буй: {data.stats.pendingOrdersCount}</p>
                </div>
                <div className="bg-white rounded-3xl border-2 border-[#BFE8D0] p-5">
                  <p className="text-xs font-bold text-[#5A6B82]">Баталгаажсан орлого</p>
                  <p className="font-display font-black text-2xl sm:text-3xl text-[#155736] mt-1">
                    {formatMnt(data.stats.totalRevenueMnt)}
                  </p>
                  <p className="text-xs text-[#5A6B82] mt-1">Зөвхөн &ldquo;Төлөгдсөн&rdquo; захиалгууд</p>
                </div>
                <div className="bg-white rounded-3xl border-2 border-[#FFD76A] p-5">
                  <p className="text-xs font-bold text-[#5A6B82]">Бүтээгдэхүүн &amp; Үнийн төлөв</p>
                  <p className="font-display font-black text-3xl text-[#27364D] mt-1">{data.stats.productsCount}</p>
                  <p className="text-xs text-[#5A6B82] mt-1">
                    Тогтмол үнэтэй: {data.stats.fixedPriceCount} · Үнийн санал: {data.stats.quoteOnlyCount}
                  </p>
                </div>
                <div className="bg-white rounded-3xl border-2 border-[#FFB47C] p-5">
                  <p className="text-xs font-bold text-[#5A6B82]">Үнийн санал &amp; Зурвас</p>
                  <p className="font-display font-black text-3xl text-[#27364D] mt-1">
                    {data.stats.quotesCount + data.stats.contactsCount}
                  </p>
                  <p className="text-xs text-[#5A6B82] mt-1">
                    Санал: {data.stats.quotesCount} · Зурвас: {data.stats.contactsCount}
                  </p>
                </div>
              </div>

              <div className="rounded-3xl bg-white border border-slate-200 p-5 text-sm">
                <p className="font-display font-extrabold text-[#27364D]">QPay төлбөрийн системийн төлөв:</p>
                <p className="text-xs text-[#5A6B82] mt-1">{data.qpay.message}</p>
              </div>
            </div>
          )}

          {/* TAB: ORDERS */}
          {tab === 'orders' && (
            <div className="space-y-4">
              {data.orders.length === 0 ? (
                <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center text-sm text-[#5A6B82]">
                  Одоогоор бүртгэгдсэн захиалга алга байна.
                </div>
              ) : (
                data.orders.map((ord) => (
                  <div key={ord.id} className="bg-white rounded-3xl border-2 border-slate-200 p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                      <div>
                        <p className="font-display font-black text-lg text-[#27364D]">{ord.orderNumber}</p>
                        <p className="text-xs text-[#5A6B82]">
                          {ord.customerName} · {ord.customerPhone} · {ord.deliveryAddress}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          aria-label="Захиалгын төлөв"
                          value={ord.orderStatus}
                          onChange={(e) => updateOrder(ord.orderNumber, { orderStatus: e.target.value })}
                          className="px-3 py-1.5 rounded-xl bg-[#FAFAF7] border border-slate-200 text-xs font-bold"
                        >
                          {Object.entries(ORDER_STATUS_LABELS).map(([k, v]) => (
                            <option key={k} value={k}>
                              {v.label}
                            </option>
                          ))}
                        </select>
                        <select
                          aria-label="Төлбөрийн төлөв"
                          value={ord.paymentStatus}
                          onChange={(e) => updateOrder(ord.orderNumber, { paymentStatus: e.target.value })}
                          className="px-3 py-1.5 rounded-xl bg-[#FFF7DA] border border-[#FFD76A] text-xs font-bold"
                        >
                          {Object.entries(PAYMENT_STATUS_LABELS).map(([k, v]) => (
                            <option key={k} value={k}>
                              Төлбөр: {v.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="space-y-2 text-xs">
                      {ord.items.map((it) => (
                        <div key={it.id} className="flex items-start justify-between gap-3 bg-[#FAFAF7] rounded-xl px-3 py-2.5">
                          <div className="flex items-start gap-3">
                            {it.customization.uploadedFileUrl && (
                              <img
                                src={it.customization.uploadedFileUrl}
                                alt="Хавсаргасан зураг"
                                className="w-14 h-14 rounded-xl object-cover border border-[#5CA8D6] shrink-0"
                              />
                            )}
                            <div>
                              <strong className="text-[#27364D]">{it.productName}</strong> × {it.quantity}
                              {Object.keys(it.customization).length > 0 && (
                                <p className="text-[#5A6B82] mt-0.5">
                                  {Object.entries(it.customization)
                                    .filter(([k, v]) => v && k !== 'uploadedFileUrl' && k !== 'symbolImage')
                                    .map(([k, v]) => `${k}: ${v}`)
                                    .join(' · ')}
                                </p>
                              )}
                            </div>
                          </div>
                          <span className="font-extrabold shrink-0">
                            {it.lineTotalMnt ? formatMnt(it.lineTotalMnt) : 'Үнийн санал'}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-between items-center text-xs text-[#5A6B82]">
                      <span>Үүссэн: {ord.createdAt}</span>
                      <span className="font-display font-black text-base text-[#27364D]">
                        Нийт: {ord.totalMnt > 0 ? formatMnt(ord.totalMnt) : 'Үнийн саналаар'}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB: PRODUCTS & PRICING MANAGEMENT */}
          {tab === 'products' && (
            <div className="space-y-6">
              <div className="rounded-2xl bg-[#FFF8DF] border border-[#FFD76A] p-4 text-xs text-[#6B4A00]">
                <strong>Үнийн удирдлагын заавар:</strong> Үнийн талбарт баталгаажсан үнэ (₮) оруулаад{' '}
                <strong>Хадгалах</strong> дарахад тухайн бүтээгдэхүүн автоматаар &ldquo;Тогтмол үнэтэй&rdquo; болж
                дэлгүүр дээр харагдана. Хоосон орхиод хадгалбал &ldquo;Үнийн санал авах&rdquo; төлөв рүү шилжинэ.
              </div>

              <form
                onSubmit={createProduct}
                className="bg-white rounded-3xl border-2 border-[#BFE3F8] p-5 grid grid-cols-1 sm:grid-cols-6 gap-3"
              >
                <input
                  type="text"
                  required
                  value={newProdName}
                  onChange={(e) => setNewProdName(e.target.value)}
                  placeholder="Шинэ бүтээгдэхүүний нэр"
                  className="sm:col-span-2 px-3.5 py-2.5 rounded-xl bg-[#FAFAF7] border border-slate-200 text-xs"
                />
                <input
                  type="text"
                  required
                  value={newProdSlug}
                  onChange={(e) => setNewProdSlug(e.target.value)}
                  placeholder="slug (жишээ: dino-pack)"
                  className="px-3.5 py-2.5 rounded-xl bg-[#FAFAF7] border border-slate-200 text-xs"
                />
                <select
                  value={newProdCat}
                  onChange={(e) => setNewProdCat(e.target.value)}
                  className="px-3 py-2.5 rounded-xl bg-[#FAFAF7] border border-slate-200 text-xs font-bold"
                >
                  {STICKER_CATEGORIES.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  value={newProdPrice}
                  onChange={(e) => setNewProdPrice(e.target.value)}
                  placeholder="Үнэ (₮, хоосон=санал)"
                  className="px-3.5 py-2.5 rounded-xl bg-[#FAFAF7] border border-slate-200 text-xs"
                />
                <button
                  type="submit"
                  className="wonder-btn-primary py-2.5 px-4 text-xs inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Нэмэх
                </button>
              </form>

              <div className="space-y-3">
                {data.products.map((p) => {
                  const fixed = isFixedPriceProduct(p);
                  return (
                    <div
                      key={p.id}
                      className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={p.images[0] || '/images/brand-logo.svg'}
                          alt={p.name}
                          className="w-14 h-14 rounded-xl object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="font-display font-extrabold text-sm text-[#27364D] truncate">{p.name}</p>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
                                fixed ? 'bg-[#E5F7EE] text-[#155736]' : 'bg-[#FFF7DA] text-[#8F5B00]'
                              }`}
                            >
                              {fixed ? formatMnt(p.priceMnt) : 'Үнийн санал авах'}
                            </span>
                          </div>
                          <p className="text-xs text-[#5A6B82] mt-0.5">
                            {p.categoryLabel} · Үлдэгдэл: {p.stock}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="number"
                          value={priceDrafts[p.id] ?? ''}
                          onChange={(e) => setPriceDrafts((prev) => ({ ...prev, [p.id]: e.target.value }))}
                          placeholder="Үнэ ₮ (хоосон=санал)"
                          className="w-36 px-3 py-1.5 rounded-xl bg-[#FAFAF7] border border-slate-200 text-xs font-bold"
                        />
                        <button
                          type="button"
                          onClick={() => saveProductPrice(p)}
                          className="px-3.5 py-1.5 rounded-xl bg-[#5CA8D6] text-white text-xs font-extrabold hover:bg-[#3E8EC2] transition cursor-pointer inline-flex items-center gap-1"
                        >
                          <Save className="w-3.5 h-3.5" /> Хадгалах
                        </button>
                        <select
                          aria-label="Төлөв"
                          value={p.availability}
                          onChange={(e) =>
                            updateProductQuick(p.id, { availability: e.target.value as AvailabilityStatus })
                          }
                          className="px-3 py-1.5 rounded-xl bg-[#FAFAF7] border border-slate-200 text-xs font-bold"
                        >
                          {Object.entries(AVAILABILITY_LABELS).map(([k, v]) => (
                            <option key={k} value={k}>
                              {v.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB: QUOTES & CONTACTS */}
          {tab === 'quotes' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h2 className="font-display font-black text-lg text-[#27364D]">Үнийн санал &amp; Хувийн зураг хүсэлтүүд</h2>
                {data.quotes.length === 0 ? (
                  <p className="text-xs text-[#5A6B82] bg-white p-6 rounded-2xl border border-slate-200">Хүсэлт алга.</p>
                ) : (
                  data.quotes.map((q) => (
                    <div key={q.id} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2 text-xs">
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <span className="font-display font-black text-sm text-[#27364D]">{q.requestCode}</span> ·{' '}
                          <span className="font-bold text-[#3E8EC2]">{q.productName}</span>
                          <p className="text-[#5A6B82]">
                            {q.customerName} · {q.customerPhone}
                          </p>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-[#FFF7DA] text-[#8F5B00] font-bold">{q.status}</span>
                      </div>
                      {q.uploadedFileUrl && (
                        <img
                          src={q.uploadedFileUrl}
                          alt="Хавсаргасан зураг"
                          className="w-24 h-24 rounded-xl object-cover border border-slate-200"
                        />
                      )}
                      <pre className="bg-[#FAFAF7] p-2.5 rounded-xl overflow-x-auto text-[11px] text-[#4D6078]">
                        {JSON.stringify(q.details, null, 2)}
                      </pre>
                    </div>
                  ))
                )}
              </div>

              <div className="space-y-3">
                <h2 className="font-display font-black text-lg text-[#27364D]">Холбоо барих зурвасууд</h2>
                {data.contacts.length === 0 ? (
                  <p className="text-xs text-[#5A6B82] bg-white p-6 rounded-2xl border border-slate-200">Зурвас алга.</p>
                ) : (
                  data.contacts.map((c) => (
                    <div key={c.id} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-1 text-xs">
                      <p className="font-extrabold text-[#27364D]">
                        {c.full_name} · {c.phone} ({c.topic})
                      </p>
                      <p className="text-[#4D6078]">{c.message}</p>
                      <p className="text-[11px] text-slate-400">{c.created_at}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB: DESIGNS */}
          {tab === 'designs' && (
            <div className="space-y-5">
              <form onSubmit={addDesign} className="bg-white rounded-3xl border-2 border-[#BFE3F8] p-5 flex flex-wrap gap-3">
                <input
                  type="text"
                  required
                  value={newDesName}
                  onChange={(e) => setNewDesName(e.target.value)}
                  placeholder="Шинэ дүрсийн нэр"
                  className="flex-1 min-w-40 px-4 py-2.5 rounded-xl bg-[#FAFAF7] border border-slate-200 text-xs"
                />
                <input
                  type="text"
                  value={newDesEmoji}
                  onChange={(e) => setNewDesEmoji(e.target.value)}
                  placeholder="Emoji"
                  className="w-20 px-3 py-2.5 rounded-xl bg-[#FAFAF7] border border-slate-200 text-center text-sm"
                />
                <input
                  type="color"
                  value={newDesColor}
                  onChange={(e) => setNewDesColor(e.target.value)}
                  className="w-12 h-10 rounded-xl border border-slate-200"
                />
                <button type="submit" className="wonder-btn-primary px-5 py-2.5 text-xs cursor-pointer">
                  Дүрс нэмэх
                </button>
              </form>

              <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-8 gap-3">
                {data.designs.map((d) => (
                  <div key={d.id} className="bg-white rounded-2xl border border-slate-200 p-3 text-center space-y-1.5">
                    {d.imageUrl ? (
                      <img src={d.imageUrl} alt={d.name} className="w-14 h-14 object-contain mx-auto" />
                    ) : (
                      <span className="text-3xl block">{d.emoji}</span>
                    )}
                    <p className="font-display font-extrabold text-xs text-[#27364D] truncate">{d.name}</p>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/designs/${d.id}`, { method: 'DELETE' });
                        await loadOverview();
                      }}
                      className="text-[11px] text-[#D45E53] hover:underline inline-flex items-center gap-0.5"
                    >
                      <Trash2 className="w-3 h-3" /> Устгах
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: CMS & SETTINGS */}
          {tab === 'settings' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-3xl border-2 border-slate-200 p-6 space-y-4">
                <h2 className="font-display font-black text-lg text-[#27364D]">Үйл ажиллагааны мэдэгдэл &amp; Hero</h2>
                <label className="flex items-center gap-2 text-xs font-bold">
                  <input
                    type="checkbox"
                    checked={noticeEnabled}
                    onChange={(e) => setNoticeEnabled(e.target.checked)}
                  />
                  Дээд мэдэгдлийн зурвас харуулах
                </label>
                <textarea
                  rows={3}
                  value={noticeText}
                  onChange={(e) => setNoticeText(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    saveSetting('operational_notice', {
                      ...(data.settings.operational_notice ?? {}),
                      enabled: noticeEnabled,
                      text: noticeText,
                    })
                  }
                  className="wonder-btn-primary px-5 py-2.5 text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" /> Мэдэгдэл хадгалах
                </button>

                <div className="pt-4 border-t border-slate-100 space-y-2">
                  <label className="block text-xs font-bold text-[#4D6078]">Нүүр хуудасны гарчиг (Hero Headline)</label>
                  <input
                    type="text"
                    value={heroHeadline}
                    onChange={(e) => setHeroHeadline(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => saveSetting('hero', { ...(data.settings.hero ?? {}), headline: heroHeadline })}
                    className="wonder-btn-sun px-5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Hero хадгалах
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-3xl border-2 border-slate-200 p-6 space-y-4">
                <h2 className="font-display font-black text-lg text-[#27364D]">Дансны мэдээлэл &amp; Хүргэлтийн үнэ</h2>
                <input
                  type="text"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  placeholder="Банкны нэр"
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
                />
                <input
                  type="text"
                  value={bankAccount}
                  onChange={(e) => setBankAccount(e.target.value)}
                  placeholder="Дансны дугаар"
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
                />
                <input
                  type="text"
                  value={bankHolder}
                  onChange={(e) => setBankHolder(e.target.value)}
                  placeholder="Данс эзэмшигч"
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
                />
                <button
                  type="button"
                  onClick={() =>
                    saveSetting('bank_transfer', {
                      ...(data.settings.bank_transfer ?? {}),
                      bankName,
                      accountNumber: bankAccount,
                      accountHolder: bankHolder,
                      isConfigured: Boolean(bankAccount && !bankAccount.includes('Баталгаажуулаагүй')),
                    })
                  }
                  className="wonder-btn-primary px-5 py-2.5 text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" /> Данс хадгалах
                </button>

                <div className="pt-4 border-t border-slate-100 space-y-2">
                  <label className="block text-xs font-bold text-[#4D6078]">
                    УБ хот доторх хүргэлтийн тариф (₮ — хоосон үлдээвэл захиалгаар тодруулна)
                  </label>
                  <input
                    type="number"
                    value={ubFee}
                    onChange={(e) => setUbFee(e.target.value)}
                    placeholder="Жишээ: 5000 (эсвэл хоосон)"
                    className="w-full px-4 py-2.5 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      saveSetting('shipping', {
                        ...(data.settings.shipping ?? {}),
                        ubDeliveryFeeMnt: ubFee.trim() === '' ? null : Number(ubFee),
                      })
                    }
                    className="wonder-btn-sun px-5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" /> Хүргэлт хадгалах
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
