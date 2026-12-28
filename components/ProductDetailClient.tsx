'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Briefcase,
  CheckCircle2,
  ExternalLink,
  Heart,
  Info,
  Layers,
  MessageSquarePlus,
  Minus,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Upload,
  Wand2,
} from 'lucide-react';
import type { ProductRecord, StickerDesignRecord } from '@/lib/constants';
import { AVAILABILITY_LABELS, formatMnt, isFixedPriceProduct, SYMBOL_THEME_FILTERS } from '@/lib/constants';
import { useStore } from './StoreProvider';
import { ProductCard } from './ProductCard';

interface ProductDetailClientProps {
  product: ProductRecord;
  related: ProductRecord[];
  designs: StickerDesignRecord[];
  initialSymbolId?: string;
  initialChildName?: string;
  initialCode?: string;
}

export function ProductDetailClient({
  product,
  related,
  designs,
  initialSymbolId = 'sym-01',
  initialChildName = '',
  initialCode = '',
}: ProductDetailClientProps) {
  const { addToCart, toggleWishlist, wishlistIds, showToast } = useStore();
  const [activeImage, setActiveImage] = useState(0);
  const [selectedPkgId, setSelectedPkgId] = useState(product.packageSizes[0]?.id ?? '');
  const [selectedColor, setSelectedColor] = useState(product.colors[0] ?? '');
  const [childName, setChildName] = useState(initialChildName);
  const [classOrGroup, setClassOrGroup] = useState(initialCode ? `Дугаар/Үсэг: ${initialCode}` : '');
  const [symbolPreference, setSymbolPreference] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  // Flagship 60-symbol interactive selector state
  const isKindergartenFlagship = product.slug === 'tsetserlegiin-tanih-temdeg';
  const isB2BProduct = product.slug === 'baiguullagiin-logo-stiker-b2b';
  const [symbolFilter, setSymbolFilter] = useState('all');
  const [symbolSearch, setSymbolSearch] = useState('');
  const [selectedSymbolId, setSelectedSymbolId] = useState(
    designs.some((d) => d.id === initialSymbolId) ? initialSymbolId : designs[0]?.id ?? 'sym-01'
  );

  // Quote Request form state
  const [quoteName, setQuoteName] = useState('');
  const [quotePhone, setQuotePhone] = useState('');
  const [quoteEmail, setQuoteEmail] = useState('');
  const [quoteQty, setQuoteQty] = useState(isB2BProduct ? '100' : '1');
  const [quoteNotes, setQuoteNotes] = useState('');
  const [quoteUploadUrl, setQuoteUploadUrl] = useState('');
  const [quoteUploading, setQuoteUploading] = useState(false);
  const [quoteSubmitting, setQuoteSubmitting] = useState(false);
  const [quoteResult, setQuoteResult] = useState<{ code: string; message: string } | null>(null);

  const selectedSymbol = useMemo(
    () => designs.find((d) => d.id === selectedSymbolId) ?? designs[0],
    [designs, selectedSymbolId]
  );

  const filteredSymbols = useMemo(() => {
    return designs.filter((d) => {
      if (symbolFilter !== 'all' && d.theme !== symbolFilter) return false;
      if (symbolSearch.trim()) {
        const q = symbolSearch.trim().toLowerCase();
        const num = String(d.sortOrder).padStart(2, '0');
        return d.name.toLowerCase().includes(q) || num.includes(q);
      }
      return true;
    });
  }, [designs, symbolFilter, symbolSearch]);

  const isSaved = wishlistIds.includes(product.id);
  const avail = AVAILABILITY_LABELS[product.availability];
  const fixedPrice = isFixedPriceProduct(product);
  const selectedPkg = product.packageSizes.find((p) => p.id === selectedPkgId);
  const effectivePriceMnt =
    selectedPkg?.priceMnt !== undefined && selectedPkg?.priceMnt !== null ? selectedPkg.priceMnt : product.priceMnt;

  const activeSymbolLabel = selectedSymbol
    ? `#${String(selectedSymbol.sortOrder).padStart(2, '0')} ${selectedSymbol.name}`
    : symbolPreference;

  async function handleAddToCart() {
    setAdding(true);
    try {
      await addToCart({
        productId: product.id,
        quantity,
        allowQuoteItem: !fixedPrice,
        customization: {
          packageSizeId: selectedPkgId,
          packageSizeLabel: selectedPkg?.label ?? '',
          color: selectedColor,
          childName,
          classOrGroup,
          symbolPreference: isKindergartenFlagship ? activeSymbolLabel : symbolPreference,
          symbolImage: isKindergartenFlagship && selectedSymbol ? selectedSymbol.imageUrl : '',
          uploadedFileUrl: quoteUploadUrl,
        },
      });
    } finally {
      setAdding(false);
    }
  }

  async function handleQuoteUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setQuoteUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        showToast({ title: data.error || 'Файл байршуулахад алдаа гарлаа', type: 'error' });
        return;
      }
      setQuoteUploadUrl(data.url);
      showToast({ title: 'Зураг / Лого амжилттай хавсаргагдлаа!', type: 'info' });
    } finally {
      setQuoteUploading(false);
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
          uploadedFileUrl: quoteUploadUrl,
          details: {
            productSlug: product.slug,
            packageLabel: selectedPkg?.label ?? '',
            color: selectedColor,
            childName,
            classOrGroup,
            symbolPreference: isKindergartenFlagship ? activeSymbolLabel : symbolPreference,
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-12">
      {/* Breadcrumb */}
      <nav aria-label="Зам" className="text-xs font-bold text-[#5A6B82] flex flex-wrap items-center gap-2">
        <Link href="/" className="hover:text-[#3E8EC2]">
          Нүүр
        </Link>
        <span>/</span>
        <Link href="/stickers" className="hover:text-[#3E8EC2]">
          Бүтээгдэхүүн
        </Link>
        <span>/</span>
        <span className="text-[#27364D]">{product.name}</span>
      </nav>

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left Gallery + Flagship Live Preview */}
        <div className="lg:col-span-6 space-y-4">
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
                  className={`aspect-square rounded-2xl overflow-hidden border-2 transition cursor-pointer ${
                    activeImage === idx
                      ? 'border-[#5CA8D6] ring-2 ring-[#BFE3F8]'
                      : 'border-slate-200 opacity-80 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`${product.name} зураг ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Flagship Interactive Live Preview Card */}
          {isKindergartenFlagship && selectedSymbol && (
            <div
              data-testid="flagship-live-preview"
              className="rounded-[2rem] bg-gradient-to-br from-[#FFF8DF] via-white to-[#E8F6FE] border-2 border-[#FFD76A] p-6 shadow-md space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-[#B57B00]">
                  Шууд урьдчилсан харагдац
                </span>
                <span className="px-2.5 py-1 rounded-full bg-white text-[11px] font-bold text-[#27364D] border border-slate-200">
                  {activeSymbolLabel}
                </span>
              </div>

              <div className="rounded-3xl bg-white/90 border-2 border-dashed border-[#BFE3F8] p-6 flex flex-col sm:flex-row items-center justify-center gap-6">
                <div className="relative flex flex-col items-center">
                  <img
                    src={selectedSymbol.imageUrl || `/images/symbols/${selectedSymbol.id}.svg`}
                    alt={selectedSymbol.name}
                    className="w-36 h-36 object-contain drop-shadow-md"
                  />
                  <div className="mt-2 px-4 py-1 rounded-full bg-[#27364D] text-white text-xs font-display font-black max-w-44 truncate">
                    {childName.trim() || 'Хүүхдийн нэр'}
                  </div>
                  {classOrGroup.trim() && (
                    <span className="text-[11px] font-bold text-[#3E8EC2] mt-1">{classOrGroup.trim()}</span>
                  )}
                </div>

                <div className="text-xs text-[#4D6078] space-y-1.5 text-center sm:text-left max-w-xs">
                  <p className="font-display font-extrabold text-sm text-[#27364D]">Сонгосон тохиргоо:</p>
                  <p>
                    <strong>Дүрс:</strong> {activeSymbolLabel}
                  </p>
                  <p>
                    <strong>Хүүхдийн нэр:</strong> {childName.trim() || 'Оруулаагүй'}
                  </p>
                  <p>
                    <strong>Төрөл / Багц:</strong> {selectedPkg?.label || 'Сонгоогүй'}
                  </p>
                  <p>
                    <strong>Өнгө:</strong> {selectedColor}
                  </p>
                  <p className="text-[11px] text-[#7A8A9E] pt-1">
                    * Энэ нь сонголтын жишээ харагдац бөгөөд эцсийн хэвлэлийн өнгө, хэмжээг дизайнер баталгаажуулна.
                  </p>
                </div>
              </div>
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
                {fixedPrice ? 'Тогтмол үнэтэй' : avail.label}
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
                <span className="font-display font-black text-3xl text-[#27364D]">
                  {fixedPrice ? formatMnt(effectivePriceMnt) : 'Үнийн санал авах'}
                </span>
              </div>
              {product.cargoNote && (
                <p className="text-xs font-bold text-[#1D5B85] flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-[#5CA8D6]" />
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
                  Төрөл / Багцын сонголт
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {product.packageSizes.map((pkg) => (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => setSelectedPkgId(pkg.id)}
                      className={`text-left px-4 py-3 rounded-2xl border-2 text-sm font-bold flex items-center justify-between gap-2 transition cursor-pointer ${
                        selectedPkgId === pkg.id
                          ? 'border-[#5CA8D6] bg-[#EDF7FE] text-[#1D4E72]'
                          : 'border-slate-200 bg-white text-[#27364D] hover:border-[#BFE3F8]'
                      }`}
                    >
                      <span>{pkg.label}</span>
                      <span className="font-display font-black text-xs shrink-0">
                        {fixedPrice && pkg.priceMnt ? formatMnt(pkg.priceMnt) : 'Үнийн санал'}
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
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold border-2 transition cursor-pointer ${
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

            {/* Personalization Fields */}
            {product.isCustomizable && !isB2BProduct && (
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
                {!isKindergartenFlagship && (
                  <div>
                    <label htmlFor="pd-symbol" className="block text-xs font-bold text-[#4D6078] mb-1">
                      Хүссэн дүрс / Загварын тэмдэглэл
                    </label>
                    <input
                      id="pd-symbol"
                      type="text"
                      value={symbolPreference}
                      onChange={(e) => setSymbolPreference(e.target.value)}
                      placeholder="Жишээ: Арслан, Трактор, Пуужин..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm"
                    />
                  </div>
                )}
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

                {fixedPrice ? (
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
                  className={`w-12 h-12 rounded-full border-2 flex items-center justify-center transition cursor-pointer ${
                    isSaved
                      ? 'bg-[#F39A91] border-[#F39A91] text-white'
                      : 'bg-white border-slate-200 text-[#27364D] hover:border-[#F39A91]'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`} />
                </button>
              </div>
            )}
          </div>

          {/* Direct Quote Request Form */}
          {!fixedPrice && (
            <div id="quote-form" className="bg-white rounded-[2rem] border-2 border-[#FFD76A] p-6 sm:p-8 shadow-sm scroll-mt-24">
              <h2 className="font-display font-black text-xl text-[#27364D] flex items-center gap-2">
                <MessageSquarePlus className="w-5 h-5 text-[#E5A313]" />
                {isKindergartenFlagship
                  ? 'Таних тэмдгийн үнийн санал / Захиалгын хүсэлт'
                  : isB2BProduct
                    ? 'Байгууллагын үнийн санал авах'
                    : 'Үнийн санал авах хүсэлт илгээх'}
              </h2>
              <p className="text-xs sm:text-sm text-[#5A6B82] mt-1">
                Таны сонгосон тохиргоотой хамт хүсэлтийг хүлээн авч менежер 8817-8700 дугаараар одоогийн бодит үнийн
                саналыг илгээнэ.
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
                      placeholder={isB2BProduct ? 'Байгууллага / Хариуцсан ажилтны нэр *' : 'Таны нэр *'}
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
                      placeholder={isB2BProduct ? 'Тоо ширхэг (жишээ: 500 ш эсвэл 50 A5)' : 'Тоо ширхэг (жишээ: 1 багц эсвэл 25 хүүхэд)'}
                      className="px-4 py-2.5 rounded-xl bg-[#FAFAF7] border border-slate-200 text-sm"
                    />
                  </div>

                  {/* Logo / Artwork upload inside B2B or custom quote form */}
                  {isB2BProduct && (
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#EAF6FE] border border-[#BFE3F8] text-xs font-extrabold text-[#1D5B85] cursor-pointer hover:bg-[#D8EEFC] transition">
                        <Upload className="w-3.5 h-3.5" />
                        {quoteUploading ? 'Байршуулж байна...' : quoteUploadUrl ? 'Лого солих' : 'Лого / Файл хавсаргах'}
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/svg+xml"
                          onChange={handleQuoteUpload}
                          className="hidden"
                        />
                      </label>
                      {quoteUploadUrl && (
                        <span className="text-xs font-bold text-[#1D7A4C] inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Файл амжилттай хавсаргагдлаа
                        </span>
                      )}
                    </div>
                  )}

                  <textarea
                    rows={3}
                    value={quoteNotes}
                    onChange={(e) => setQuoteNotes(e.target.value)}
                    placeholder="Нэмэлт тайлбар (хэмжээ, тоо ширхэг, хугацаа, ангийн мэдээлэл г.м.)"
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

      {/* FULL 75-SYMBOL INTERACTIVE PICKER ON FLAGSHIP PRODUCT PAGE */}
      {isKindergartenFlagship && (
        <section className="rounded-[2.25rem] bg-white border-2 border-[#BFE3F8] p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#B57B00]">
                Бүрэн 75 монгол дүрсний сонголт
              </span>
              <h2 className="font-display font-black text-2xl sm:text-3xl text-[#27364D] mt-1">
                75 таних тэмдгээс хүүхдийнхээ дүрсийг сонгоорой
              </h2>
              <p className="text-xs sm:text-sm text-[#5A6B82] mt-1">
                Монгол ахуй, байгаль амьтан, жимс ногоо, тээвэр ба тоглоомын дүрс дээр дарахад урьдчилсан харагдац ба
                захиалгад шууд орно.
              </p>
            </div>

            <div className="relative w-full lg:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={symbolSearch}
                onChange={(e) => setSymbolSearch(e.target.value)}
                placeholder="Дүрс эсвэл дугаар (01–75)..."
                className="w-full pl-9 pr-3.5 py-2.5 rounded-full bg-[#FAFAF7] border border-slate-200 text-xs font-semibold"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {SYMBOL_THEME_FILTERS.map((f) => (
              <button
                key={f.slug}
                type="button"
                onClick={() => setSymbolFilter(f.slug)}
                className={`px-3.5 py-2 rounded-full text-xs font-display font-extrabold border-2 transition cursor-pointer ${
                  symbolFilter === f.slug
                    ? 'bg-[#27364D] text-white border-[#27364D]'
                    : 'bg-[#FAFAF7] text-[#27364D] border-slate-200 hover:border-[#5CA8D6]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div
            data-testid="flagship-60-symbols"
            className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-10 gap-2.5"
          >
            {filteredSymbols.map((sym) => {
              const active = selectedSymbol?.id === sym.id;
              const numStr = String(sym.sortOrder).padStart(2, '0');
              return (
                <button
                  key={sym.id}
                  type="button"
                  onClick={() => setSelectedSymbolId(sym.id)}
                  className={`rounded-2xl p-2 text-center border-2 transition cursor-pointer flex flex-col items-center justify-start ${
                    active
                      ? 'bg-[#FFF8DF] border-[#E5A313] shadow-md scale-[1.03]'
                      : 'bg-[#FAFAF7] border-slate-200/80 hover:border-[#5CA8D6] hover:bg-white'
                  }`}
                >
                  <img
                    src={sym.imageUrl || `/images/symbols/${sym.id}.svg`}
                    alt={`${sym.name} (#${numStr})`}
                    loading="lazy"
                    className="w-16 h-16 object-contain shrink-0"
                  />
                  <span className="text-[11px] font-extrabold text-[#27364D] leading-tight text-center break-words mt-1 w-full">
                    {sym.name}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* B2B VERIFIED SERVICES ANCHORS SECTION */}
      {isB2BProduct && (
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div id="logo" className="bg-white rounded-3xl border-2 border-[#BFE3F8] p-6 space-y-2.5 scroll-mt-24">
            <div className="w-11 h-11 rounded-2xl bg-[#EAF6FE] text-[#1D5B85] flex items-center justify-center">
              <Briefcase className="w-5 h-5" />
            </div>
            <h2 className="font-display font-black text-lg text-[#27364D]">Байгууллагын лого стикер</h2>
            <p className="text-xs text-[#5A6B82] leading-relaxed">
              Байгууллагын албан ёсны логог хүрээ дагуу зүсэлттэй (die-cut) усны хамгаалалттай винил дээр өндөр
              нарийвчлалтай хэвлэнэ. (Жишээ: Хас Банк 700 ширхэг)
            </p>
          </div>
          <div id="packaging" className="bg-white rounded-3xl border-2 border-[#BFE8D0] p-6 space-y-2.5 scroll-mt-24">
            <div className="w-11 h-11 rounded-2xl bg-[#E5F7EE] text-[#1D7A4C] flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <h2 className="font-display font-black text-lg text-[#27364D]">Барааны болон савлагааны шошго</h2>
            <p className="text-xs text-[#5A6B82] leading-relaxed">
              Бүтээгдэхүүний хайрцаг, сав, уут болон бэлгийн баглаа боодолд наах брэнд шошго, наалт.
            </p>
          </div>
          <div id="custom-print" className="bg-white rounded-3xl border-2 border-[#FFD76A] p-6 space-y-2.5 scroll-mt-24">
            <div className="w-11 h-11 rounded-2xl bg-[#FFF6D8] text-[#B57B00] flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <h2 className="font-display font-black text-lg text-[#27364D]">Захиалгат хэвлэл, стикер</h2>
            <p className="text-xs text-[#5A6B82] leading-relaxed">
              Кампанит ажил, арга хэмжээ болон байгууллагын бэлгийн A5 kiss-cut стикер хуудас. (Жишээ: Хас Банк,
              Viral Agency / Save the Children)
            </p>
          </div>
        </section>
      )}

      {/* Related Products */}
      {related.length > 0 && (
        <section>
          <h2 className="font-display font-black text-2xl text-[#27364D] mb-6">Бусад бүтээгдэхүүнүүд</h2>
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
