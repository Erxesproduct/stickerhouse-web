'use client';

import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  Camera,
  CheckCircle2,
  Droplets,
  Info,
  Palette,
  ShoppingBag,
  Sparkles,
  Upload,
  Wand2,
} from 'lucide-react';
import type { ProductRecord, StickerDesignRecord } from '@/lib/constants';
import { formatMnt, isFixedPriceProduct, SYMBOL_THEME_FILTERS } from '@/lib/constants';
import { useStore } from './StoreProvider';

interface StickerDesignerClientProps {
  designs: StickerDesignRecord[];
  products: ProductRecord[];
  initialMode?: 'designer' | 'custom-photo';
  initialType?: string;
  initialPreset?: 'photo' | 'logo';
}

const PALETTE = [
  { name: 'Тэнгэрийн цэнхэр', bg: '#BFE3F8', text: '#1D4363', ring: '#5CA8D6' },
  { name: 'Далайн цэнхэр', bg: '#5CA8D6', text: '#FFFFFF', ring: '#27364D' },
  { name: 'Нарны шар', bg: '#FFD76A', text: '#27364D', ring: '#E5A313' },
  { name: 'Гаа ногоон', bg: '#BFE8D0', text: '#164E32', ring: '#4CAF7A' },
  { name: 'Зөөлөн улбар шар', bg: '#FFB47C', text: '#572408', ring: '#E57B35' },
  { name: 'Лаванда', bg: '#D9D1F2', text: '#35256B', ring: '#8C7AD6' },
  { name: 'Шүрэн улаан', bg: '#F39A91', text: '#5B1A14', ring: '#D45E53' },
  { name: 'Гүн хөх', bg: '#27364D', text: '#FFFFFF', ring: '#FFD76A' },
];

const FONTS = [
  { id: 'rounded', label: 'Бөөрөнхий хөгжилтэй', className: 'font-display font-black tracking-normal' },
  { id: 'clean', label: 'Цэвэрхэн уншигдахуйц', className: 'font-sans font-extrabold tracking-tight' },
  { id: 'bold-caps', label: 'Том тод бичиг', className: 'font-display font-black uppercase tracking-wider' },
];

const SHAPES = [
  { id: 'circle', label: 'Дугуй (Таних тэмдэг)' },
  { id: 'pill', label: 'Тэгш өнцөгт булан дугуй' },
  { id: 'square', label: 'Дөрвөлжин' },
];

const MATERIALS = [
  { id: 'waterproof', label: 'Усны хамгаалалттай винил (Аяга, усны сав, ном)' },
  { id: 'iron-on', label: 'Индүүдэж наадаг хувцасны стикер' },
  { id: 'combo', label: 'Хосолсон (Усны хамгаалалттай + Индүүддэг)' },
];

export function StickerDesignerClient({
  designs,
  products,
  initialMode = 'designer',
  initialType = 'tanih-temdeg',
  initialPreset = 'photo',
}: StickerDesignerClientProps) {
  const { addToCart, showToast } = useStore();
  const [activeTab, setActiveTab] = useState<'designer' | 'custom-photo'>(initialMode);

  // Build sticker types dynamically from live DB products (NEVER hardcode historical 2022 prices!)
  const stickerTypes = useMemo(() => {
    const findProd = (id: string) => products.find((p) => p.id === id);
    const defs = [
      {
        id: 'tanih-temdeg',
        productId: 'prod-tanih-temdeg',
        fallbackLabel: 'Цэцэрлэгийн хүүхдийн таних тэмдэг (75 дүрс)',
        desc: 'Долгиолсон захтай дугуй · Усны хамгаалалттай & Индүүддэг',
        badge: 'ГОЛ БҮТЭЭГДЭХҮҮН',
      },
      {
        id: 'small-pack',
        productId: 'prod-bagts-jijig',
        fallbackLabel: 'Жижиг стикер багц (34 ширхэг)',
        desc: '28 усны хамгаалалттай + 6 индүүддэг',
        badge: 'Жижиг багц',
      },
      {
        id: 'large-pack',
        productId: 'prod-bagts-tom',
        fallbackLabel: 'Том стикер багц (64 ширхэг)',
        desc: '58 усны хамгаалалттай + 6 индүүддэг',
        badge: 'Том багц',
      },
      {
        id: 'waterproof',
        productId: 'prod-waterproof-labels',
        fallbackLabel: 'Усны хамгаалалттай стикер',
        desc: 'Усны сав, хоолны сав, аяга угаахад хуурахгүй',
        badge: 'Угаалгад тэсвэртэй',
      },
    ];
    return defs.map((d) => {
      const p = findProd(d.productId);
      const fixed = p ? isFixedPriceProduct(p) : false;
      return {
        ...d,
        label: p?.name ?? d.fallbackLabel,
        priceMnt: fixed && p?.priceMnt ? p.priceMnt : null,
        isFixed: fixed,
      };
    });
  }, [products]);

  // Tab 1: Name/Symbol Designer State
  const [stickerTypeId, setStickerTypeId] = useState(
    stickerTypes.some((t) => t.id === initialType) ? initialType : 'tanih-temdeg'
  );
  const [shape, setShape] = useState<'circle' | 'pill' | 'square'>(initialType === 'tanih-temdeg' ? 'circle' : 'pill');
  const [symbolFilter, setSymbolFilter] = useState('all');
  const [selectedDesignId, setSelectedDesignId] = useState(designs[0]?.id ?? 'sym-01');
  const [childName, setChildName] = useState('Б.Тэмүүлэн');
  const [secondLine, setSecondLine] = useState('Дунд Б бүлэг');
  const [fontId, setFontId] = useState('rounded');
  const [colorIdx, setColorIdx] = useState(0);
  const [materialId, setMaterialId] = useState('combo');
  const [sizeOption, setSizeOption] = useState('5 см дугуй / Багцын стандарт');
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  // Tab 2: Custom Photo / Company Logo State
  const [isLogoPreset, setIsLogoPreset] = useState(initialPreset === 'logo');
  const [uploadedUrl, setUploadedUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [photoShape, setPhotoShape] = useState<'die-cut' | 'circle' | 'square' | 'a5-sheet'>('die-cut');
  const [photoText, setPhotoText] = useState('');
  const [photoBorderColor, setPhotoBorderColor] = useState('#FFFFFF');
  const [photoSize, setPhotoSize] = useState('5 × 5 см');
  const [photoQty, setPhotoQty] = useState(initialPreset === 'logo' ? '100 ширхэг' : '50 ширхэг');
  const [photoFinish, setPhotoFinish] = useState('Гялгар усны хамгаалалттай винил');
  const [photoCustomerName, setPhotoCustomerName] = useState('');
  const [photoCustomerPhone, setPhotoCustomerPhone] = useState('');
  const [photoCustomerEmail, setPhotoCustomerEmail] = useState('');
  const [photoNotes, setPhotoNotes] = useState('');
  const [photoSubmitting, setPhotoSubmitting] = useState(false);
  const [photoAddingCart, setPhotoAddingCart] = useState(false);
  const [photoResult, setPhotoResult] = useState<{ code: string; message: string } | null>(null);

  const selectedType = useMemo(
    () => stickerTypes.find((t) => t.id === stickerTypeId) ?? stickerTypes[0],
    [stickerTypes, stickerTypeId]
  );
  const selectedDesign = useMemo(
    () => designs.find((d) => d.id === selectedDesignId) ?? designs[0],
    [designs, selectedDesignId]
  );
  const filteredDesigns = useMemo(
    () => (symbolFilter === 'all' ? designs : designs.filter((d) => d.theme === symbolFilter)),
    [designs, symbolFilter]
  );
  const selectedColor = PALETTE[colorIdx] ?? PALETTE[0];
  const selectedFont = FONTS.find((f) => f.id === fontId) ?? FONTS[0];
  const selectedMaterial = MATERIALS.find((m) => m.id === materialId) ?? MATERIALS[0];

  async function handleAddDesignedSticker() {
    if (!childName.trim()) {
      showToast({ title: 'Стикер дээр бичигдэх нэрээ оруулна уу', type: 'error' });
      return;
    }
    setAdding(true);
    try {
      await addToCart({
        productId: selectedType.productId,
        quantity,
        allowQuoteItem: !selectedType.isFixed,
        customization: {
          stickerType: selectedType.label,
          shape: SHAPES.find((s) => s.id === shape)?.label ?? shape,
          designName: selectedDesign
            ? `#${String(selectedDesign.sortOrder).padStart(2, '0')} ${selectedDesign.name}`
            : '',
          symbolImage: selectedDesign?.imageUrl ?? '',
          childName: childName.trim(),
          classOrGroup: secondLine.trim(),
          fontStyle: selectedFont.label,
          color: selectedColor.name,
          size: sizeOption,
          material: selectedMaterial.label,
        },
      });
    } finally {
      setAdding(false);
    }
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        showToast({ title: data.error || 'Зураг байршуулахад алдаа гарлаа', type: 'error' });
        return;
      }
      setUploadedUrl(data.url);
      showToast({ title: 'Зураг / Лого амжилттай байршуулагдлаа!', type: 'info' });
    } finally {
      setUploading(false);
    }
  }

  async function handleAddPhotoToCart() {
    if (!uploadedUrl) {
      showToast({ title: 'Эхлээд зураг эсвэл логогоо байршуулна уу', type: 'error' });
      return;
    }
    setPhotoAddingCart(true);
    try {
      await addToCart({
        productId: isLogoPreset ? 'prod-b2b-corporate' : 'prod-custom-photo',
        quantity: 1,
        allowQuoteItem: true,
        customization: {
          customKind: isLogoPreset ? 'Байгууллагын лого / Захиалгат загвар' : 'Өөрийн зурагтай стикер',
          shape: photoShape,
          size: photoSize,
          requestedQuantity: photoQty,
          material: photoFinish,
          childName: photoText.trim(),
          notes: photoNotes.trim(),
          uploadedFileUrl: uploadedUrl,
        },
      });
    } finally {
      setPhotoAddingCart(false);
    }
  }

  async function handlePhotoQuoteSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPhotoSubmitting(true);
    try {
      const res = await fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestType: isLogoPreset ? 'b2b_corporate' : 'custom_photo',
          customerName: photoCustomerName,
          customerPhone: photoCustomerPhone,
          customerEmail: photoCustomerEmail,
          productName: isLogoPreset
            ? 'Лого болон захиалгат загвартай стикер'
            : 'Өөрийн зурагтай / Хувийн загвартай стикер',
          uploadedFileUrl: uploadedUrl,
          details: {
            preset: isLogoPreset ? 'logo' : 'photo',
            shape: photoShape,
            customText: photoText.trim(),
            size: photoSize,
            quantity: photoQty,
            finish: photoFinish,
            notes: photoNotes,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast({ title: data.error || 'Хүсэлт илгээхэд алдаа гарлаа', type: 'error' });
        return;
      }
      setPhotoResult({ code: data.requestCode, message: data.message });
      showToast({ title: `Хүсэлт бүртгэгдлээ (${data.requestCode})`, type: 'info' });
    } finally {
      setPhotoSubmitting(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      {/* Header + Mode Switch */}
      <div className="rounded-[2.25rem] bg-gradient-to-r from-[#E8F6FE] via-white to-[#FFF7DA] border-2 border-[#BFE3F8] p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#BFE3F8] text-xs font-extrabold text-[#3E8EC2]">
            <Sparkles className="w-3.5 h-3.5 text-[#E5A313]" /> STICKER HOUSE STUDIO
          </span>
          <h1 className="font-display font-black text-3xl sm:text-4xl text-[#27364D]">Өөрийн загвараар стикер бүтээх</h1>
          <p className="text-sm sm:text-base text-[#5A6B82]">
            75 төрлийн монгол таних тэмдэг болон нэрээр стикер угсарч хараарай — эсвэл өөрийн зураг, байгууллагын логогоо байршуулан
            хэлбэр, хэмжээгээ сонгоод захиалга, үнийн санал илгээгээрэй.
          </p>
        </div>

        <div className="inline-flex flex-wrap p-1.5 rounded-3xl sm:rounded-full bg-white border-2 border-[#BFE3F8] shadow-sm self-start lg:self-center gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('designer')}
            className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-display font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer ${
              activeTab === 'designer' ? 'bg-[#5CA8D6] text-white shadow' : 'text-[#27364D]'
            }`}
          >
            <Wand2 className="w-4 h-4" /> Нэр &amp; 75 дүрс
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('custom-photo');
              setIsLogoPreset(false);
            }}
            className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-display font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer ${
              activeTab === 'custom-photo' && !isLogoPreset ? 'bg-[#FFD76A] text-[#27364D] shadow' : 'text-[#27364D]'
            }`}
          >
            <Camera className="w-4 h-4" /> Өөрийн зурагтай
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('custom-photo');
              setIsLogoPreset(true);
            }}
            className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-display font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer ${
              activeTab === 'custom-photo' && isLogoPreset ? 'bg-[#27364D] text-[#FFD76A] shadow' : 'text-[#27364D]'
            }`}
          >
            <Briefcase className="w-4 h-4" /> Лого &amp; Захиалгат
          </button>
        </div>
      </div>

      {activeTab === 'designer' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: STICKY LIVE PREVIEW STAGE */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
            <div className="rounded-[2.25rem] bg-gradient-to-br from-[#EAF6FE] via-[#FAFAF7] to-[#FFF7E0] border-2 border-[#BFE3F8] p-6 sm:p-8 shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#3E8EC2]">
                  Шууд урьдчилсан харагдац
                </span>
                <span className="px-2.5 py-1 rounded-full bg-white text-[11px] font-bold text-[#27364D] border border-slate-200">
                  {selectedColor.name}
                </span>
              </div>

              {/* Live Sticker Preview Canvas */}
              <div className="min-h-64 rounded-3xl bg-white/85 border-2 border-dashed border-[#BFE3F8] flex flex-col items-center justify-center p-6 relative overflow-hidden">
                {shape === 'circle' ? (
                  <div
                    data-testid="sticker-live-preview"
                    style={{
                      backgroundColor: selectedColor.bg,
                      color: selectedColor.text,
                      borderColor: selectedColor.ring,
                    }}
                    className="w-52 h-52 rounded-full border-4 sticker-scallop flex flex-col items-center justify-center p-4 text-center transition-all duration-300"
                  >
                    {selectedDesign?.imageUrl ? (
                      <img
                        src={selectedDesign.imageUrl}
                        alt={selectedDesign.name}
                        className="w-20 h-20 object-contain mb-1 drop-shadow-sm"
                      />
                    ) : (
                      <span className="text-5xl mb-1">{selectedDesign?.emoji ?? '🦁'}</span>
                    )}
                    <p className={`${selectedFont.className} text-base leading-tight break-words max-w-full`}>
                      {childName || 'Таны нэр'}
                    </p>
                    {secondLine && (
                      <p className="text-[11px] font-bold opacity-85 mt-0.5 truncate max-w-full">{secondLine}</p>
                    )}
                  </div>
                ) : (
                  <div
                    data-testid="sticker-live-preview"
                    style={{
                      backgroundColor: selectedColor.bg,
                      color: selectedColor.text,
                      borderColor: selectedColor.ring,
                    }}
                    className={`w-full max-w-xs border-4 sticker-scallop px-5 py-4 flex items-center gap-3.5 transition-all duration-300 ${
                      shape === 'pill' ? 'rounded-full' : 'rounded-3xl'
                    }`}
                  >
                    <div className="w-16 h-16 rounded-2xl bg-white/90 flex items-center justify-center shrink-0 shadow-sm p-1">
                      {selectedDesign?.imageUrl ? (
                        <img src={selectedDesign.imageUrl} alt={selectedDesign.name} className="w-full h-full object-contain" />
                      ) : (
                        <span className="text-3xl">{selectedDesign?.emoji ?? '🚜'}</span>
                      )}
                    </div>
                    <div className="min-w-0 text-left">
                      <p className={`${selectedFont.className} text-lg leading-tight truncate`}>
                        {childName || 'Таны нэр'}
                      </p>
                      {secondLine && <p className="text-xs font-bold opacity-85 truncate mt-0.5">{secondLine}</p>}
                    </div>
                  </div>
                )}

                <div className="mt-4 flex flex-wrap justify-center gap-1.5 text-[11px] font-bold text-[#4D6078]">
                  <span className="px-2.5 py-0.5 rounded-full bg-white border border-slate-200">{sizeOption}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white border border-slate-200">{selectedMaterial.label.split('(')[0].trim()}</span>
                </div>

                <p className="text-[11px] text-[#5A6B82] text-center mt-4 max-w-xs flex items-start gap-1">
                  <Info className="w-3.5 h-3.5 text-[#5CA8D6] shrink-0 mt-0.5" />
                  Энэ нь дэлгэцийн урьдчилсан жишээ бөгөөд хэвлэлийн эцсийн эхийг дизайнер шалгаж баталгаажуулна.
                </p>
              </div>

              {/* Price & Add to Cart Summary */}
              <div className="mt-5 bg-white rounded-3xl p-5 border border-slate-200/80 space-y-4">
                <div className="flex items-baseline justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-[#5A6B82]">{selectedType.label}</p>
                    <p className="font-display font-black text-2xl text-[#27364D]">
                      {selectedType.priceMnt ? formatMnt(selectedType.priceMnt * quantity) : 'Үнийн санал авах'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <label htmlFor="des-qty" className="text-xs font-bold text-[#5A6B82]">
                      Тоо:
                    </label>
                    <input
                      id="des-qty"
                      type="number"
                      min={1}
                      max={30}
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, Math.min(30, Number(e.target.value) || 1)))}
                      className="w-16 px-2.5 py-1.5 rounded-xl bg-[#FAFAF7] border border-slate-200 text-center font-black text-sm"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  disabled={adding}
                  onClick={handleAddDesignedSticker}
                  className="wonder-btn-primary w-full py-3.5 px-6 text-sm sm:text-base inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShoppingBag className="w-5 h-5" />
                  {adding
                    ? 'Сагсанд нэмж байна...'
                    : selectedType.isFixed
                      ? 'Загвараа сагсанд нэмэх'
                      : 'Сагсанд нэмж үнийн санал авах'}
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT: CONTROLS */}
          <div className="lg:col-span-7 space-y-6">
            {/* Step 1: Sticker Type */}
            <section className="bg-white rounded-[2rem] border-2 border-slate-200/80 p-6 space-y-3">
              <h2 className="font-display font-black text-lg text-[#27364D]">1. Стикерийн төрөл &amp; Багц сонгох</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {stickerTypes.map((t) => {
                  const active = stickerTypeId === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setStickerTypeId(t.id);
                        if (t.id === 'tanih-temdeg') setShape('circle');
                      }}
                      className={`p-4 rounded-2xl border-2 text-left transition cursor-pointer ${
                        active ? 'border-[#5CA8D6] bg-[#EDF7FE]' : 'border-slate-200 hover:border-[#BFE3F8]'
                      }`}
                    >
                      <span className="inline-block px-2 py-0.5 rounded-full bg-[#FFD76A]/70 text-[#27364D] text-[11px] font-black mb-1">
                        {t.badge}
                      </span>
                      <p className="font-display font-extrabold text-sm text-[#27364D]">{t.label}</p>
                      <p className="text-xs text-[#5A6B82] mt-0.5">{t.desc}</p>
                      <p className="font-display font-black text-xs text-[#3E8EC2] mt-1.5">
                        {t.priceMnt ? formatMnt(t.priceMnt) : 'Үнийн санал авах'}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Step 2: Shape & Size */}
            <section className="bg-white rounded-[2rem] border-2 border-slate-200/80 p-6 space-y-4">
              <h2 className="font-display font-black text-lg text-[#27364D]">2. Хэлбэр &amp; Хэмжээ сонгох</h2>
              <div className="flex flex-wrap gap-2">
                {SHAPES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setShape(s.id as 'circle' | 'pill' | 'square')}
                    className={`px-4 py-2.5 rounded-full border-2 text-xs sm:text-sm font-extrabold transition cursor-pointer ${
                      shape === s.id ? 'border-[#5CA8D6] bg-[#5CA8D6] text-white' : 'border-slate-200 bg-[#FAFAF7] text-[#27364D]'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {['5 см дугуй / Багцын стандарт', '3 × 1.7 см (Хэрэгсэл)', '5.5 × 2 см (Ном дэвтэр)'].map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSizeOption(sz)}
                    className={`px-3.5 py-2 rounded-full border text-xs font-bold transition cursor-pointer ${
                      sizeOption === sz ? 'border-[#27364D] bg-[#27364D] text-white' : 'border-slate-200 bg-white text-[#4D6078]'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </section>

            {/* Step 3: Full 60-Symbol Picker */}
            <section className="bg-white rounded-[2rem] border-2 border-slate-200/80 p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display font-black text-lg text-[#27364D]">3. Дүрс / Таних тэмдэг сонгох (75 дүрс)</h2>
                <span className="text-xs font-bold text-[#5CA8D6]">Нийт {designs.length} дүрс</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {SYMBOL_THEME_FILTERS.map((f) => (
                  <button
                    key={f.slug}
                    type="button"
                    onClick={() => setSymbolFilter(f.slug)}
                    className={`px-3 py-1.5 rounded-full text-xs font-extrabold border transition cursor-pointer ${
                      symbolFilter === f.slug
                        ? 'bg-[#27364D] text-white border-[#27364D]'
                        : 'bg-[#FAFAF7] text-[#27364D] border-slate-200'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2 max-h-80 overflow-y-auto pr-1">
                {filteredDesigns.map((d) => {
                  const active = selectedDesign?.id === d.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setSelectedDesignId(d.id)}
                      className={`p-2 rounded-2xl border-2 text-center transition cursor-pointer flex flex-col items-center justify-start ${
                        active
                          ? 'border-[#5CA8D6] bg-[#E8F6FE] shadow-sm'
                          : 'border-slate-200 bg-[#FAFAF7] hover:border-[#BFE3F8]'
                      }`}
                    >
                      {d.imageUrl ? (
                        <img src={d.imageUrl} alt={d.name} loading="lazy" className="w-12 h-12 object-contain shrink-0" />
                      ) : (
                        <span className="text-2xl">{d.emoji}</span>
                      )}
                      <span className="text-[11px] font-bold text-[#27364D] leading-tight text-center break-words w-full mt-1">
                        {d.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Step 4: Name + Font */}
            <section className="bg-white rounded-[2rem] border-2 border-slate-200/80 p-6 space-y-4">
              <h2 className="font-display font-black text-lg text-[#27364D]">4. Хүүхдийн нэр &amp; Үсгийн хэв маяг</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="des-name" className="block text-xs font-bold text-[#4D6078] mb-1">
                    Хүүхдийн нэр (1-р мөр) *
                  </label>
                  <input
                    id="des-name"
                    type="text"
                    maxLength={24}
                    value={childName}
                    onChange={(e) => setChildName(e.target.value)}
                    placeholder="Жишээ: Б.Тэмүүлэн"
                    className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm font-bold"
                  />
                </div>
                <div>
                  <label htmlFor="des-line2" className="block text-xs font-bold text-[#4D6078] mb-1">
                    Анги / Утас (2-р мөр, заавал биш)
                  </label>
                  <input
                    id="des-line2"
                    type="text"
                    maxLength={28}
                    value={secondLine}
                    onChange={(e) => setSecondLine(e.target.value)}
                    placeholder="Жишээ: Дунд Б бүлэг"
                    className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm font-bold"
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {FONTS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFontId(f.id)}
                    className={`px-4 py-2 rounded-full border-2 text-xs font-extrabold transition cursor-pointer ${
                      fontId === f.id ? 'border-[#5CA8D6] bg-[#E8F6FE] text-[#1D4E72]' : 'border-slate-200 bg-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </section>

            {/* Step 5: Colors + Material */}
            <section className="bg-white rounded-[2rem] border-2 border-slate-200/80 p-6 space-y-4">
              <h2 className="font-display font-black text-lg text-[#27364D] flex items-center gap-2">
                <Palette className="w-5 h-5 text-[#5CA8D6]" /> 5. Өнгө &amp; Материал сонгох
              </h2>
              <div className="flex flex-wrap gap-2.5">
                {PALETTE.map((c, idx) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setColorIdx(idx)}
                    aria-label={c.name}
                    className={`inline-flex items-center gap-2 px-3 py-2 rounded-full border-2 text-xs font-bold transition cursor-pointer ${
                      colorIdx === idx ? 'border-[#27364D] bg-[#FAFAF7] shadow-sm' : 'border-slate-200 bg-white'
                    }`}
                  >
                    <span
                      style={{ backgroundColor: c.bg }}
                      className="w-5 h-5 rounded-full border border-black/15 shrink-0"
                    />
                    {c.name}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-2 pt-2">
                {MATERIALS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMaterialId(m.id)}
                    className={`px-4 py-3 rounded-2xl border-2 text-left text-xs sm:text-sm font-bold flex items-center gap-2.5 transition cursor-pointer ${
                      materialId === m.id
                        ? 'border-[#5CA8D6] bg-[#EDF7FE] text-[#1D4E72]'
                        : 'border-slate-200 bg-white text-[#27364D]'
                    }`}
                  >
                    <Droplets className="w-4 h-4 text-[#5CA8D6] shrink-0" />
                    {m.label}
                  </button>
                ))}
              </div>
            </section>
          </div>
        </div>
      ) : (
        /* TAB 2: CUSTOM PHOTO / OWN ARTWORK / COMPANY LOGO STICKER CREATOR */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Upload Live Preview */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 bg-white rounded-[2.25rem] border-2 border-[#FFD76A] p-6 sm:p-8 shadow-lg space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display font-black text-xl text-[#27364D] flex items-center gap-2">
                {isLogoPreset ? (
                  <Briefcase className="w-5 h-5 text-[#27364D]" />
                ) : (
                  <Camera className="w-5 h-5 text-[#E5A313]" />
                )}
                Шууд урьдчилсан харагдац
              </h2>
              <span className="px-2.5 py-1 rounded-full bg-[#EAF6FE] text-[#1D5B85] text-[11px] font-extrabold">
                {photoSize}
              </span>
            </div>

            <div
              data-testid="custom-photo-preview"
              className="aspect-square rounded-3xl bg-[#FAFAF7] border-2 border-dashed border-[#5CA8D6] flex flex-col items-center justify-center p-6 text-center overflow-hidden relative"
            >
              {uploadedUrl ? (
                <div className="flex flex-col items-center gap-2">
                  <div
                    style={{ borderColor: photoBorderColor }}
                    className={`w-52 h-52 overflow-hidden border-[8px] shadow-xl bg-white flex items-center justify-center transition-all duration-300 ${
                      photoShape === 'circle'
                        ? 'rounded-full'
                        : photoShape === 'square'
                          ? 'rounded-2xl'
                          : photoShape === 'a5-sheet'
                            ? 'rounded-xl aspect-[3/4] w-44 h-56'
                            : 'rounded-[2.5rem] sticker-scallop'
                    }`}
                  >
                    <img src={uploadedUrl} alt="Байршуулсан стикерийн зураг" className="w-full h-full object-cover" />
                  </div>
                  {photoText.trim() && (
                    <span className="px-3.5 py-1 rounded-full bg-[#27364D] text-white font-display font-black text-xs shadow">
                      {photoText.trim()}
                    </span>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  <Upload className="w-10 h-10 text-[#5CA8D6] mx-auto" />
                  <p className="font-display font-extrabold text-sm text-[#27364D]">
                    {isLogoPreset
                      ? 'Байгууллагын лого эсвэл загварын файлаа оруулна уу'
                      : 'Хүүхдийн зураг эсвэл дуртай зургаа оруулна уу'}
                  </p>
                  <p className="text-xs text-[#5A6B82]">PNG, JPG, WEBP, SVG</p>
                </div>
              )}
            </div>

            <label className="wonder-btn-sun w-full py-3 px-5 text-sm inline-flex items-center justify-center gap-2 cursor-pointer">
              <Upload className="w-4 h-4" />
              {uploading ? 'Байршуулж байна...' : uploadedUrl ? 'Өөр зураг / лого солих' : 'Зураг эсвэл лого сонгох'}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            {/* Border Accent Selector */}
            <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#4D6078]">
              <span>Хүрээний өнгө:</span>
              <div className="flex items-center gap-1.5">
                {['#FFFFFF', '#FFD76A', '#BFE3F8', '#BFE8D0', '#F39A91', '#27364D'].map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Хүрээ ${hex}`}
                    onClick={() => setPhotoBorderColor(hex)}
                    style={{ backgroundColor: hex }}
                    className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                      photoBorderColor === hex ? 'border-[#27364D] scale-110' : 'border-slate-300'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Attach uploaded artwork directly to Cart/Order */}
            <button
              type="button"
              disabled={photoAddingCart || !uploadedUrl}
              onClick={handleAddPhotoToCart}
              className="wonder-btn-outline w-full py-3 px-5 text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <ShoppingBag className="w-4 h-4" />
              {photoAddingCart ? 'Сагсанд нэмж байна...' : 'Зурагтай загвараа сагсанд нэмэх (Захиалгад хавсаргах)'}
            </button>

            <div className="rounded-2xl bg-[#F4FAFE] border border-[#BFE3F8] p-4 text-xs text-[#35536E] space-y-1">
              <p className="font-extrabold text-[#1D4E72]">Урьдчилсан харагдац ба үнийн мэдээлэл:</p>
              <p>
                Дэлгэц дээрх харагдац нь жишээ бөгөөд хэвлэлийн өмнөх зүсэлт, өнгөний эхийг дизайнер шалгаж
                баталгаажуулна. Үнийн саналыг таны сонгосон хэмжээ, тоо ширхэгээр гаргана.
              </p>
            </div>
          </div>

          {/* Right Form */}
          <div className="lg:col-span-7 bg-white rounded-[2.25rem] border-2 border-slate-200/80 p-6 sm:p-8 shadow-sm">
            <h2 className="font-display font-black text-2xl text-[#27364D] mb-2">
              {isLogoPreset
                ? 'Лого болон байгууллагын захиалгат стикер'
                : 'Өөрийн зурагтай / Хувийн загвартай стикер захиалах'}
            </h2>
            <p className="text-sm text-[#5A6B82] mb-6">
              Зураг эсвэл логогоо дээрх хэсэгт оруулсны дараа мэдээллээ бөглөж үнийн санал авах эсвэл сагсанд нэмж
              захиалга илгээнэ үү.
            </p>

            {photoResult ? (
              <div className="rounded-3xl bg-[#E5F7EE] border-2 border-[#BFE8D0] p-6 space-y-2 text-center">
                <CheckCircle2 className="w-10 h-10 text-[#1D7A4C] mx-auto" />
                <p className="font-display font-black text-xl text-[#155736]">
                  Хүсэлт амжилттай бүртгэгдлээ! ({photoResult.code})
                </p>
                <p className="text-sm text-[#1C6B45]">{photoResult.message}</p>
              </div>
            ) : (
              <form onSubmit={handlePhotoQuoteSubmit} className="space-y-4">
                <div>
                  <label htmlFor="photo-text" className="block text-xs font-bold text-[#4D6078] mb-1">
                    Стикер дээр нэмэх бичвэр (Заавал биш)
                  </label>
                  <input
                    id="photo-text"
                    type="text"
                    maxLength={30}
                    value={photoText}
                    onChange={(e) => setPhotoText(e.target.value)}
                    placeholder="Жишээ: Б.Анужин эсвэл байгууллагын нэр"
                    className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#4D6078] mb-1">Зүсэлтийн хэлбэр</label>
                    <select
                      value={photoShape}
                      onChange={(e) => setPhotoShape(e.target.value as 'die-cut' | 'circle' | 'square' | 'a5-sheet')}
                      className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
                    >
                      <option value="die-cut">Хүрээ дагуу зүсэлттэй (Die-cut)</option>
                      <option value="circle">Дугуй</option>
                      <option value="square">Дөрвөлжин / Булан дугуй</option>
                      <option value="a5-sheet">A5 стикер хуудас (Kiss-cut)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#4D6078] mb-1">Хэмжээ</label>
                    <select
                      value={photoSize}
                      onChange={(e) => setPhotoSize(e.target.value)}
                      className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
                    >
                      <option>4 × 4 см</option>
                      <option>5 × 5 см</option>
                      <option>7 × 7 см</option>
                      <option>A5 хуудас (14.8 × 21 см)</option>
                      <option>Өөр хэмжээ (тайлбарт бичнэ)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#4D6078] mb-1">Тоо ширхэг</label>
                    <input
                      type="text"
                      value={photoQty}
                      onChange={(e) => setPhotoQty(e.target.value)}
                      placeholder="Жишээ: 50 ширхэг эсвэл 10 хуудас"
                      className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#4D6078] mb-1">Гадаргуу / Материал</label>
                    <select
                      value={photoFinish}
                      onChange={(e) => setPhotoFinish(e.target.value)}
                      className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
                    >
                      <option>Гялгар усны хамгаалалттай винил</option>
                      <option>Матт (бүрсгэр) усны хамгаалалттай</option>
                      <option>Индүүдэж наадаг хувцасны</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    value={photoCustomerName}
                    onChange={(e) => setPhotoCustomerName(e.target.value)}
                    placeholder="Таны нэр / Байгууллагын нэр *"
                    className="px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
                  />
                  <input
                    type="tel"
                    required
                    value={photoCustomerPhone}
                    onChange={(e) => setPhotoCustomerPhone(e.target.value)}
                    placeholder="Утасны дугаар (8 орон) *"
                    className="px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
                  />
                </div>

                <input
                  type="email"
                  value={photoCustomerEmail}
                  onChange={(e) => setPhotoCustomerEmail(e.target.value)}
                  placeholder="И-мэйл (заавал биш)"
                  className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
                />

                <textarea
                  rows={3}
                  value={photoNotes}
                  onChange={(e) => setPhotoNotes(e.target.value)}
                  placeholder="Хүссэн өнгө, наах гадаргуу, хүргэх хугацаа гэх мэт нэмэлт тайлбар..."
                  className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
                />

                <button
                  type="submit"
                  disabled={photoSubmitting}
                  className="wonder-btn-primary px-7 py-3.5 text-sm sm:text-base cursor-pointer"
                >
                  {photoSubmitting ? 'Илгээж байна...' : 'Үнийн санал авах хүсэлт илгээх'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
