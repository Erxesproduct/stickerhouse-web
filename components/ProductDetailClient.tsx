'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  ExternalLink,
  Heart,
  Info,
  MessageSquarePlus,
  Minus,
  Plane,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Wand2,
} from 'lucide-react';
import type { ProductRecord } from '@/lib/constants';
import { AVAILABILITY_LABELS, formatMnt } from '@/lib/constants';
import { useStore } from './StoreProvider';
import { ProductCard } from './ProductCard';

interface ProductDetailClientProps {
  product: ProductRecord;
  related: ProductRecord[];
}

export function ProductDetailClient({ product, related }: ProductDetailClientProps) {
  const { addToCart, toggleWishlist, wishlistIds, showToast } = useStore();
  const [activeImage, setActiveImage] = useState(0);
  const [selectedPkgId, setSelectedPkgId] = useState(product.packageSizes[0]?.id ?? '');
  const [selectedColor, setSelectedColor] = useState(product.colors[0] ?? '');
  const [childName, setChildName] = useState('');
  const [classOrGroup, setClassOrGroup] = useState('');
  const [symbolPreference, setSymbolPreference] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  // Quote Request form state (for quote_only products like Flagship Kindergarten ID or B2B)
  const [quoteName, setQuoteName] = useState('');
  const [quotePhone, setQuotePhone] = useState('');
  const [quoteEmail, setQuoteEmail] = useState('');
  const [quoteQty, setQuoteQty] = useState(product.category === 'corporate-b2b' ? '100' : '1');
  const [quoteNotes, setQuoteNotes] = useState('');
  const [quoteSubmitting, setQuoteSubmitting] = useState(false);
  const [quoteResult, setQuoteResult] = useState<{ code: string; message: string } | null>(null);

  const isSaved = wishlistIds.includes(product.id);
  const avail = AVAILABILITY_LABELS[product.availability];
  const selectedPkg = product.packageSizes.find((p) => p.id === selectedPkgId);
  const effectivePriceMnt = selectedPkg?.priceMnt !== undefined && selectedPkg?.priceMnt !== null ? selectedPkg.priceMnt : product.priceMnt;

  async function handleAddToCart() {
    setAdding(true);
    try {
      await addToCart({
        productId: product.id,
        quantity,
        allowQuoteItem: product.availability === 'quote_only',
        customization: {
          packageSizeId: selectedPkgId,
          packageSizeLabel: selectedPkg?.label ?? '',
          color: selectedColor,
          childName,
          classOrGroup,
          symbolPreference,
        },
      });
    } finally {
      setAdding(false);
    }
  }

  async function handleSubmitQuote(e: React.FormEvent) {
    e.preventDefault();
    setQuoteSubmitting(true);
    try {
      const res = await fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestType:
            product.category === 'tanih-temdeg'
              ? 'kindergarten_id'
              : product.category === 'corporate-b2b'
                ? 'b2b_corporate'
                : 'product_quote',
          customerName: quoteName,
          customerPhone: quotePhone,
          customerEmail: quoteEmail,
          productName: product.name,
          details: {
            productSlug: product.slug,
            packageLabel: selectedPkg?.label ?? '',
            color: selectedColor,
            childName,
            classOrGroup,
            symbolPreference,
            quantity: quoteQty,
            notes: quoteNotes,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast({ title: data.error || 'Хүсэлт илгээхэд алдаа гарлаа', type: 'error' });
        return;
      }
      setQuoteResult({ code: data.requestCode, message: data.message });
      showToast({ title: `Хүсэлт бүртгэгдлээ (${data.requestCode})`, type: 'info' });
    } finally {
      setQuoteSubmitting(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      {/* Breadcrumb */}
      <nav aria-label="Зам" className="text-xs font-bold text-[#5A6B82] mb-6 flex flex-wrap items-center gap-2">
        <Link href="/" className="hover:text-[#3E8EC2]">
          Нүүр
        </Link>
        <span>/</span>
        <Link
          href={product.department === 'gift-house' ? '/gift-house' : '/stickers'}
          className="hover:text-[#3E8EC2]"
        >
          {product.department === 'gift-house' ? 'Gift House USA' : 'Стикерүүд'}
        </Link>
        <span>/</span>
        <span className="text-[#27364D]">{product.name}</span>
      </nav>

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left Gallery */}
        <div className="lg:col-span-6 space-y-3.5">
          <div className="rounded-[2rem] overflow-hidden border-2 border-[#BFE3F8]/70 bg-white shadow-lg aspect-[4/3]">
            <img
              src={product.images[activeImage] || product.images[0] || '/images/brand-logo.jpg'}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  className={`aspect-square rounded-2xl overflow-hidden border-2 transition ${
                    activeImage === idx ? 'border-[#5CA8D6] ring-2 ring-[#BFE3F8]' : 'border-slate-200 opacity-80 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`${product.name} зураг ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Verified Official Source Note */}
          {product.sourceUrl && (
            <div className="rounded-2xl bg-[#F4F9FD] border border-[#BFE3F8] p-4 flex items-center justify-between gap-3 text-xs text-[#4D6078]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#5CA8D6] shrink-0" />
                <span>Албан ёсны эх сурвалжаас баталгаажсан зураг ({product.sourceDate})</span>
              </div>
              <a
                href={product.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-extrabold text-[#3E8EC2] hover:underline shrink-0"
              >
                Эх пост <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}
        </div>

        {/* Right Info & Ordering */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white rounded-[2rem] border-2 border-slate-200/80 p-6 sm:p-8 shadow-sm space-y-5">
            {/* Badges */}
            <div className="flex flex-wrap items-center gap-2">
              {product.isFlagship && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FFD76A] text-[#27364D] text-xs font-black">
                  <Sparkles className="w-3.5 h-3.5" /> Гол бүтээгдэхүүн
                </span>
              )}
              <span className="px-3 py-1 rounded-full bg-[#E8F6FE] text-[#1D5B85] text-xs font-extrabold">
                {product.categoryLabel}
              </span>
              <span className="px-3 py-1 rounded-full bg-[#E5F7EE] text-[#1C6B45] text-xs font-extrabold">
                {avail.label}
                {product.availability === 'limited_stock' && product.stock > 0 ? ` (${product.stock} ш)` : ''}
              </span>
            </div>

            <div>
              <h1 className="font-display font-black text-2xl sm:text-3xl text-[#27364D] leading-tight">
                {product.name}
              </h1>
              <p className="text-sm text-[#5A6B82] mt-1.5">{product.subtitle}</p>
            </div>

            {/* Price Block */}
            <div className="rounded-2xl bg-[#FAFAF7] border border-slate-200 p-4 space-y-1.5">
              <div className="flex items-baseline gap-2.5 flex-wrap">
                <span className="font-display font-black text-3xl text-[#27364D]">{formatMnt(effectivePriceMnt)}</span>
                {product.priceUsd && (
                  <span className="text-sm font-extrabold text-[#3E8EC2]">(${product.priceUsd} USD)</span>
                )}
              </div>
              {product.cargoNote && (
                <p className="text-xs font-bold text-[#1D5B85] flex items-center gap-1.5">
                  {product.department === 'gift-house' ? (
                    <Plane className="w-3.5 h-3.5 text-[#E57B35]" />
                  ) : (
                    <Info className="w-3.5 h-3.5 text-[#5CA8D6]" />
                  )}
                  {product.cargoNote}
                </p>
              )}
              {product.priceNote && <p className="text-xs text-[#5A6B82]">{product.priceNote}</p>}
            </div>

            <p className="text-sm text-[#4D6078] leading-relaxed">{product.description}</p>

            {/* Package Sizes */}
            {product.packageSizes.length > 0 && (
              <div className="space-y-2">
                <label className="block text-xs font-extrabold uppercase tracking-wider text-[#27364D]">
                  Багцын сонголт
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {product.packageSizes.map((pkg) => (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => setSelectedPkgId(pkg.id)}
                      className={`text-left px-4 py-3 rounded-2xl border-2 text-sm font-bold flex items-center justify-between gap-2 transition ${
                        selectedPkgId === pkg.id
                          ? 'border-[#5CA8D6] bg-[#EDF7FE] text-[#1D4E72]'
                          : 'border-slate-200 bg-white text-[#27364D] hover:border-[#BFE3F8]'
                      }`}
                    >
                      <span>{pkg.label}</span>
                      <span className="font-display font-black shrink-0">
                        {pkg.priceMnt ? formatMnt(pkg.priceMnt) : 'Үнийн санал'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Color Selection */}
            {product.colors.length > 0 && (
              <div className="space-y-2">
                <label className="block text-xs font-extrabold uppercase tracking-wider text-[#27364D]">
                  Өнгө / Хувилбар
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setSelectedColor(c)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold border-2 transition ${
                        selectedColor === c
                          ? 'border-[#5CA8D6] bg-[#E8F6FE] text-[#1D4E72]'
                          : 'border-slate-200 bg-white text-[#5A6B82]'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Personalization Fields for Customizable Stickers */}
            {product.isCustomizable && product.department === 'sticker-house' && (
              <div className="rounded-2xl bg-[#F4FAFE] border border-[#BFE3F8] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display font-extrabold text-sm text-[#27364D]">
                    Хувийн мэдээлэл (Стикер дээр бичигдэх)
                  </p>
                  <Link
                    href={`/create-sticker?type=${product.category === 'tanih-temdeg' ? 'tanih-temdeg' : 'name-sticker'}`}
                    className="text-xs font-extrabold text-[#3E8EC2] inline-flex items-center gap-1 hover:underline"
                  >
                    <Wand2 className="w-3.5 h-3.5" /> Бүтээгчээр нээх
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="pd-child-name" className="block text-xs font-bold text-[#4D6078] mb-1">
                      Хүүхдийн нэр / Овог
                    </label>
                    <input
                      id="pd-child-name"
                      type="text"
                      value={childName}
                      onChange={(e) => setChildName(e.target.value)}
                      placeholder="Жишээ: Б.Тэмүүлэн"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="pd-class" className="block text-xs font-bold text-[#4D6078] mb-1">
                      Анги / Бүлэг (Заавал биш)
                    </label>
                    <input
                      id="pd-class"
                      type="text"
                      value={classOrGroup}
                      onChange={(e) => setClassOrGroup(e.target.value)}
                      placeholder="Жишээ: Дунд Б бүлэг"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="pd-symbol" className="block text-xs font-bold text-[#4D6078] mb-1">
                    Хүссэн дүрс / Таних тэмдгийн тэмдэглэл
                  </label>
                  <input
                    id="pd-symbol"
                    type="text"
                    value={symbolPreference}
                    onChange={(e) => setSymbolPreference(e.target.value)}
                    placeholder="Жишээ: Арслан, Трактор, Пуужин эсвэл 60 загвараас..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm"
                  />
                </div>
              </div>
            )}

            {/* Quantity + Cart / Wishlist Actions */}
            {product.availability !== 'sold_out' && product.availability !== 'discontinued' && (
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <div className="inline-flex items-center rounded-full border-2 border-slate-200 bg-white p-1">
                  <button
                    type="button"
                    aria-label="Тоо багасгах"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-slate-100"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center font-display font-black text-base">{quantity}</span>
                  <button
                    type="button"
                    aria-label="Тоо нэмэх"
                    onClick={() =>
                      setQuantity((q) =>
                        product.availability === 'limited_stock' && product.stock > 0
                          ? Math.min(product.stock, q + 1)
                          : Math.min(50, q + 1)
                      )
                    }
                    className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-slate-100"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {avail.canAddToCart ? (
                  <button
                    type="button"
                    disabled={adding}
                    onClick={handleAddToCart}
                    className="flex-1 wonder-btn-primary py-3.5 px-6 text-sm sm:text-base inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ShoppingBag className="w-5 h-5" />
                    {adding ? 'Сагсанд нэмж байна...' : 'Сагсанд нэмэх'}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={adding}
                    onClick={handleAddToCart}
                    className="flex-1 wonder-btn-sun py-3.5 px-6 text-sm sm:text-base inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ShoppingBag className="w-5 h-5" />
                    {adding ? 'Нэмж байна...' : 'Сагсанд нэмж үнийн санал авах'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-label="Хадгалах"
                  className={`w-12 h-12 rounded-full border-2 flex items-center justify-center transition ${
                    isSaved
                      ? 'bg-[#F39A91] border-[#F39A91] text-white'
                      : 'bg-white border-slate-200 text-[#27364D] hover:border-[#F39A91]'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`} />
                </button>
              </div>
            )}

            {product.availability === 'sold_out' && (
              <div className="rounded-2xl bg-[#FDECEA] border border-[#F39A91] p-4 text-sm font-bold text-[#A8382F]">
                Энэ бүтээгдэхүүн одоогоор зарагдаж дууссан байна. Дараагийн АНУ-ын нийлүүлэлтээр дахин захиалах бол
                7250-1116 утсаар эсвэл доорх хүсэлтийн маягтаар бүртгүүлээрэй.
              </div>
            )}
          </div>

          {/* Direct Quote / Bulk Order Request Form (shown for quote_only or sold_out products) */}
          {(product.availability === 'quote_only' || product.availability === 'sold_out') && (
            <div className="bg-white rounded-[2rem] border-2 border-[#FFD76A] p-6 sm:p-8 shadow-sm">
              <h2 className="font-display font-black text-xl text-[#27364D] flex items-center gap-2">
                <MessageSquarePlus className="w-5 h-5 text-[#E5A313]" />
                {product.category === 'tanih-temdeg'
                  ? 'Таних тэмдгийн үнийн санал / Ангийн захиалга өгөх'
                  : 'Үнийн санал болон захиалгын хүсэлт илгээх'}
              </h2>
              <p className="text-xs sm:text-sm text-[#5A6B82] mt-1">
                Албан ёсны эх сурвалжид одоогийн үнэ баталгаажаагүй тул хүсэлтээ илгээнэ үү — менежер тантай
                холбогдож яг үнийн мэдээллийг өгнө (Утас: 8817-8700).
              </p>

              {quoteResult ? (
                <div className="mt-4 rounded-2xl bg-[#E5F7EE] border border-[#BFE8D0] p-4 space-y-1">
                  <p className="font-display font-extrabold text-sm text-[#155736] flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> Хүсэлт бүртгэгдлээ · Код: {quoteResult.code}
                  </p>
                  <p className="text-xs text-[#1C6B45]">{quoteResult.message}</p>
                </div>
              ) : (
                <form onSubmit={handleSubmitQuote} className="mt-4 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={quoteName}
                      onChange={(e) => setQuoteName(e.target.value)}
                      placeholder="Таны нэр *"
                      className="px-4 py-2.5 rounded-xl bg-[#FAFAF7] border border-slate-200 text-sm"
                    />
                    <input
                      type="tel"
                      required
                      value={quotePhone}
                      onChange={(e) => setQuotePhone(e.target.value)}
                      placeholder="Утасны дугаар (8 орон) *"
                      className="px-4 py-2.5 rounded-xl bg-[#FAFAF7] border border-slate-200 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="email"
                      value={quoteEmail}
                      onChange={(e) => setQuoteEmail(e.target.value)}
                      placeholder="И-мэйл (заавал биш)"
                      className="px-4 py-2.5 rounded-xl bg-[#FAFAF7] border border-slate-200 text-sm"
                    />
                    <input
                      type="text"
                      value={quoteQty}
                      onChange={(e) => setQuoteQty(e.target.value)}
                      placeholder="Тоо ширхэг (жишээ: 1 багц эсвэл 25 хүүхэд)"
                      className="px-4 py-2.5 rounded-xl bg-[#FAFAF7] border border-slate-200 text-sm"
                    />
                  </div>
                  <textarea
                    rows={3}
                    value={quoteNotes}
                    onChange={(e) => setQuoteNotes(e.target.value)}
                    placeholder="Нэмэлт тайлбар (ангийн тоо, хүссэн дүрсүүд, хугацаа г.м.)"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAFAF7] border border-slate-200 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={quoteSubmitting}
                    className="wonder-btn-sun px-6 py-3 text-sm w-full sm:w-auto cursor-pointer"
                  >
                    {quoteSubmitting ? 'Илгээж байна...' : 'Үнийн санал авах хүсэлт илгээх'}
                  </button>
                </form>
              )}
            </div>
          )}

          {/* Specs Table */}
          {product.specs.length > 0 && (
            <div className="bg-white rounded-[2rem] border border-slate-200/80 p-6 shadow-sm">
              <h2 className="font-display font-extrabold text-lg text-[#27364D] mb-4">Бүтээгдэхүүний мэдээлэл</h2>
              <dl className="divide-y divide-slate-100 text-sm">
                {product.specs.map((sp) => (
                  <div key={sp.label} className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
                    <dt className="font-bold text-[#5A6B82]">{sp.label}</dt>
                    <dd className="sm:col-span-2 font-semibold text-[#27364D]">{sp.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="font-display font-black text-2xl text-[#27364D] mb-6">Төстэй бүтээгдэхүүнүүд</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
