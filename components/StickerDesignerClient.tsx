'use client';

import React, { useMemo, useState } from 'react';
import {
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
import type { StickerDesignRecord } from '@/lib/constants';
import { formatMnt } from '@/lib/constants';
import { useStore } from './StoreProvider';

interface StickerDesignerClientProps {
  designs: StickerDesignRecord[];
  initialMode?: 'designer' | 'custom-photo';
  initialType?: string;
}

const STICKER_TYPES = [
  {
    id: 'tanih-temdeg',
    productId: 'prod-tanih-temdeg',
    label: 'Цэцэрлэгийн таних тэмдэг (60 дүрс)',
    desc: 'Долгиолсон захтай дугуй · Ангид -20%',
    priceMnt: null as number | null,
    badge: 'ГОЛ БҮТЭЭГДЭХҮҮН',
  },
  {
    id: 'small-pack',
    productId: 'prod-bagts-jijig',
    label: 'Жижиг багц (34 ширхэг)',
    desc: '28 усны хамгаалалттай + 6 индүүддэг',
    priceMnt: 15000,
    badge: '2022 суурь үнэ',
  },
  {
    id: 'large-pack',
    productId: 'prod-bagts-tom',
    label: 'Том багц (64 ширхэг)',
    desc: '58 усны хамгаалалттай + 6 индүүддэг',
    priceMnt: 25000,
    badge: 'Хамгийн ашигтай',
  },
  {
    id: 'waterproof',
    productId: 'prod-waterproof-labels',
    label: 'Усны сав & Хоолны савны багц',
    desc: 'Усанд тэсвэртэй бат бөх винил',
    priceMnt: 15000,
    badge: 'Угаалгад тэсвэртэй',
  },
];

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
  { id: 'waterproof', label: 'Усны хамгаалалттай винил (Аяга, сав, ном)' },
  { id: 'iron-on', label: 'Индүүдэж наадаг хувцасны стикер' },
  { id: 'combo', label: 'Хосолсон (Усны хамгаалалттай + Индүүддэг)' },
];

export function StickerDesignerClient({
  designs,
  initialMode = 'designer',
  initialType = 'large-pack',
}: StickerDesignerClientProps) {
  const { addToCart, showToast } = useStore();
  const [activeTab, setActiveTab] = useState<'designer' | 'custom-photo'>(initialMode);

  // 8-step designer state
  const [stickerTypeId, setStickerTypeId] = useState(
    STICKER_TYPES.some((t) => t.id === initialType) ? initialType : 'large-pack'
  );
  const [shape, setShape] = useState<'circle' | 'pill' | 'square'>(initialType === 'tanih-temdeg' ? 'circle' : 'pill');
  const [selectedDesignId, setSelectedDesignId] = useState(designs[0]?.id ?? '');
  const [childName, setChildName] = useState('Б.Тэмүүлэн');
  const [secondLine, setSecondLine] = useState('Дунд Б бүлэг');
  const [fontId, setFontId] = useState('rounded');
  const [colorIdx, setColorIdx] = useState(0);
  const [materialId, setMaterialId] = useState('combo');
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  // Custom photo / artwork tab state
  const [uploadedUrl, setUploadedUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [photoShape, setPhotoShape] = useState<'die-cut' | 'circle' | 'square' | 'a5-sheet'>('die-cut');
  const [photoSize, setPhotoSize] = useState('5 × 5 см');
  const [photoQty, setPhotoQty] = useState('50 ширхэг');
  const [photoFinish, setPhotoFinish] = useState('Гялгар усны хамгаалалттай');
  const [photoCustomerName, setPhotoCustomerName] = useState('');
  const [photoCustomerPhone, setPhotoCustomerPhone] = useState('');
  const [photoCustomerEmail, setPhotoCustomerEmail] = useState('');
  const [photoNotes, setPhotoNotes] = useState('');
  const [photoSubmitting, setPhotoSubmitting] = useState(false);
  const [photoResult, setPhotoResult] = useState<{ code: string; message: string } | null>(null);

  const selectedType = useMemo(
    () => STICKER_TYPES.find((t) => t.id === stickerTypeId) ?? STICKER_TYPES[0],
    [stickerTypeId]
  );
  const selectedDesign = useMemo(
    () => designs.find((d) => d.id === selectedDesignId) ?? designs[0],
    [designs, selectedDesignId]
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
        allowQuoteItem: selectedType.priceMnt === null,
        customization: {
          stickerType: selectedType.label,
          shape: SHAPES.find((s) => s.id === shape)?.label ?? shape,
          designName: selectedDesign ? `${selectedDesign.emoji} ${selectedDesign.name}` : '',
          childName: childName.trim(),
          classOrGroup: secondLine.trim(),
          fontStyle: selectedFont.label,
          color: selectedColor.name,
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
      showToast({ title: 'Зураг амжилттай байршуулагдлаа!', type: 'info' });
    } finally {
      setUploading(false);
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
          requestType: 'custom_photo',
          customerName: photoCustomerName,
          customerPhone: photoCustomerPhone,
          customerEmail: photoCustomerEmail,
          productName: 'Өөрийн зурагтай / Хувийн загвартай стикер',
          uploadedFileUrl: uploadedUrl,
          details: {
            shape: photoShape,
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
      showToast({ title: `Хувийн стикерийн хүсэлт бүртгэгдлээ (${data.requestCode})`, type: 'info' });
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
            <Sparkles className="w-3.5 h-3.5 text-[#E5A313]" /> THE LITTLE WONDER STUDIO
          </span>
          <h1 className="font-display font-black text-3xl sm:text-4xl text-[#27364D]">Өөрийн стикер бүтээх</h1>
          <p className="text-sm sm:text-base text-[#5A6B82]">
            Хүүхдийнхээ нэртэй стикер эсвэл цэцэрлэгийн таних тэмдгийг бодит цагаар угсарч үзээрэй — эсвэл өөрийн
            зураг, логогоо илгээж хувийн стикер захиалаарай.
          </p>
        </div>

        <div className="inline-flex p-1.5 rounded-full bg-white border-2 border-[#BFE3F8] shadow-sm self-start lg:self-center">
          <button
            type="button"
            onClick={() => setActiveTab('designer')}
            className={`px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-display font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer ${
              activeTab === 'designer' ? 'bg-[#5CA8D6] text-white shadow' : 'text-[#27364D]'
            }`}
          >
            <Wand2 className="w-4 h-4" /> Стикер бүтээгч
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('custom-photo')}
            className={`px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-display font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer ${
              activeTab === 'custom-photo' ? 'bg-[#FFD76A] text-[#27364D] shadow' : 'text-[#27364D]'
            }`}
          >
            <Camera className="w-4 h-4" /> Өөрийн зурагтай стикер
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
              <div className="min-h-64 rounded-3xl bg-white/80 border-2 border-dashed border-[#BFE3F8] flex flex-col items-center justify-center p-6 relative overflow-hidden">
                {shape === 'circle' ? (
                  <div
                    data-testid="sticker-live-preview"
                    style={{
                      backgroundColor: selectedColor.bg,
                      color: selectedColor.text,
                      borderColor: selectedColor.ring,
                    }}
                    className="w-48 h-48 rounded-full border-4 sticker-scallop flex flex-col items-center justify-center p-4 text-center transition-all duration-300"
                  >
                    <span className="text-5xl mb-1.5 drop-shadow-sm">{selectedDesign?.emoji ?? '🦁'}</span>
                    <p className={`${selectedFont.className} text-lg leading-tight break-words max-w-full`}>
                      {childName || 'Таны нэр'}
                    </p>
                    {secondLine && <p className="text-[11px] font-bold opacity-85 mt-0.5 truncate max-w-full">{secondLine}</p>}
                  </div>
                ) : (
                  <div
                    data-testid="sticker-live-preview"
                    style={{
                      backgroundColor: selectedColor.bg,
                      color: selectedColor.text,
                      borderColor: selectedColor.ring,
                    }}
                    className={`w-full max-w-xs border-4 sticker-scallop px-5 py-4 flex items-center gap-4 transition-all duration-300 ${
                      shape === 'pill' ? 'rounded-full' : 'rounded-3xl'
                    }`}
                  >
                    <div className="w-14 h-14 rounded-2xl bg-white/85 flex items-center justify-center text-3xl shrink-0 shadow-sm">
                      {selectedDesign?.emoji ?? '🚜'}
                    </div>
                    <div className="min-w-0 text-left">
                      <p className={`${selectedFont.className} text-lg sm:text-xl leading-tight truncate`}>
                        {childName || 'Таны нэр'}
                      </p>
                      {secondLine && <p className="text-xs font-bold opacity-85 truncate mt-0.5">{secondLine}</p>}
                    </div>
                  </div>
                )}

                <p className="text-[11px] text-[#5A6B82] text-center mt-5 max-w-xs flex items-center gap-1">
                  <Info className="w-3.5 h-3.5 text-[#5CA8D6] shrink-0" />
                  Урьдчилсан харагдац нь жишээ бөгөөд эцсийн хэвлэлийн өнгө, зүсэлтийг дизайнер баталгаажуулна.
                </p>
              </div>

              {/* Price & Add to Cart Summary */}
              <div className="mt-5 bg-white rounded-3xl p-5 border border-slate-200/80 space-y-4">
                <div className="flex items-baseline justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-[#5A6B82]">{selectedType.label}</p>
                    <p className="font-display font-black text-2xl text-[#27364D]">
                      {selectedType.priceMnt ? formatMnt(selectedType.priceMnt * quantity) : 'Үнийн санал авна'}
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
                    : selectedType.priceMnt
                      ? 'Загвараа сагсанд нэмэх'
                      : 'Сагсанд нэмж үнийн санал авах'}
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT: 8-STEP CONTROLS */}
          <div className="lg:col-span-7 space-y-6">
            {/* Step 1: Sticker Type */}
            <section className="bg-white rounded-[2rem] border-2 border-slate-200/80 p-6 space-y-3">
              <h2 className="font-display font-black text-lg text-[#27364D]">1. Стикерийн төрөл &amp; Багц сонгох</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {STICKER_TYPES.map((t) => {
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
                      <span className="inline-block px-2 py-0.5 rounded-full bg-[#FFD76A]/60 text-[#27364D] text-[11px] font-black mb-1">
                        {t.badge}
                      </span>
                      <p className="font-display font-extrabold text-sm text-[#27364D]">{t.label}</p>
                      <p className="text-xs text-[#5A6B82] mt-0.5">{t.desc}</p>
                      <p className="font-display font-black text-sm text-[#3E8EC2] mt-1.5">
                        {t.priceMnt ? formatMnt(t.priceMnt) : 'Үнийн санал'}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Step 2: Shape */}
            <section className="bg-white rounded-[2rem] border-2 border-slate-200/80 p-6 space-y-3">
              <h2 className="font-display font-black text-lg text-[#27364D]">2. Хэлбэр сонгох</h2>
              <div className="flex flex-wrap gap-2.5">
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
            </section>

            {/* Step 3: Design / Symbol Picker */}
            <section className="bg-white rounded-[2rem] border-2 border-slate-200/80 p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-black text-lg text-[#27364D]">3. Дүрс / Таних тэмдэг сонгох</h2>
                <span className="text-xs font-bold text-[#5CA8D6]">{designs.length} жишээ дүрс (Нийт 60 загвартай)</span>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                {designs.map((d) => {
                  const active = selectedDesign?.id === d.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setSelectedDesignId(d.id)}
                      className={`p-2.5 rounded-2xl border-2 text-center transition cursor-pointer ${
                        active
                          ? 'border-[#5CA8D6] bg-[#E8F6FE] scale-105 shadow-sm'
                          : 'border-slate-200 bg-[#FAFAF7] hover:border-[#BFE3F8]'
                      }`}
                    >
                      <span className="text-2xl block">{d.emoji}</span>
                      <span className="text-[11px] font-bold text-[#27364D] block truncate mt-1">{d.name}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Step 4 & 5: Name + Font */}
            <section className="bg-white rounded-[2rem] border-2 border-slate-200/80 p-6 space-y-4">
              <h2 className="font-display font-black text-lg text-[#27364D]">4–5. Хүүхдийн нэр &amp; Үсгийн хэв маяг</h2>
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

            {/* Step 6 & 7: Colors + Material */}
            <section className="bg-white rounded-[2rem] border-2 border-slate-200/80 p-6 space-y-4">
              <h2 className="font-display font-black text-lg text-[#27364D] flex items-center gap-2">
                <Palette className="w-5 h-5 text-[#5CA8D6]" /> 6–7. Өнгө &amp; Материал сонгох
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
        /* TAB 2: CUSTOM PHOTO / OWN ARTWORK STICKER ORDER & QUOTE */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Upload Preview */}
          <div className="lg:col-span-5 bg-white rounded-[2.25rem] border-2 border-[#FFD76A] p-6 sm:p-8 shadow-lg space-y-5">
            <h2 className="font-display font-black text-xl text-[#27364D] flex items-center gap-2">
              <Camera className="w-5 h-5 text-[#E5A313]" /> Зураг байршуулж шалгах
            </h2>

            <div className="aspect-square rounded-3xl bg-[#FAFAF7] border-2 border-dashed border-[#5CA8D6] flex flex-col items-center justify-center p-6 text-center overflow-hidden relative">
              {uploadedUrl ? (
                <div
                  className={`w-56 h-56 overflow-hidden border-8 border-white shadow-xl bg-white flex items-center justify-center ${
                    photoShape === 'circle'
                      ? 'rounded-full'
                      : photoShape === 'square'
                        ? 'rounded-3xl'
                        : 'rounded-[2rem]'
                  }`}
                >
                  <img src={uploadedUrl} alt="Байршуулсан стикерийн зураг" className="w-full h-full object-cover" />
                </div>
              ) : (
                <div className="space-y-2">
                  <Upload className="w-10 h-10 text-[#5CA8D6] mx-auto" />
                  <p className="font-display font-extrabold text-sm text-[#27364D]">
                    Хүүхдийн зураг, лого эсвэл дуртай зургаа оруулна уу
                  </p>
                  <p className="text-xs text-[#5A6B82]">PNG, JPG, WEBP, SVG (8MB хүртэл)</p>
                </div>
              )}
            </div>

            <label className="wonder-btn-sun w-full py-3 px-5 text-sm inline-flex items-center justify-center gap-2 cursor-pointer">
              <Upload className="w-4 h-4" />
              {uploading ? 'Зураг байршуулж байна...' : uploadedUrl ? 'Өөр зураг солих' : 'Зураг сонгох'}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            <div className="rounded-2xl bg-[#F4FAFE] border border-[#BFE3F8] p-4 text-xs text-[#35536E] space-y-1">
              <p className="font-extrabold text-[#1D4E72]">Үнийн ил тод мэдээлэл:</p>
              <p>
                Хувийн зураг болон байгууллагын B2B стикерийн үнэ нь хэмжээ, зүсэлт болон тоо ширхэгээс хамаардаг
                тул хуурамч үнэ тооцохгүйгээр таны зурагтай хүсэлтийг хүлээн авч бодит үнийн санал илгээнэ.
              </p>
            </div>
          </div>

          {/* Right Form */}
          <div className="lg:col-span-7 bg-white rounded-[2.25rem] border-2 border-slate-200/80 p-6 sm:p-8 shadow-sm">
            <h2 className="font-display font-black text-2xl text-[#27364D] mb-2">
              Өөрийн зурагтай / Хувийн загвартай стикер захиалах
            </h2>
            <p className="text-sm text-[#5A6B82] mb-6">
              Хүүхдийн зураг, төрсөн өдрийн бэлэг, эсвэл байгууллагын лого стикерийн мэдээллээ бөглөж илгээнэ үү.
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
                  placeholder="Хүссэн текст, өнгө, хүргэх хугацаа гэх мэт нэмэлт тайлбар..."
                  className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
                />

                <button
                  type="submit"
                  disabled={photoSubmitting}
                  className="wonder-btn-primary px-7 py-3.5 text-sm sm:text-base cursor-pointer"
                >
                  {photoSubmitting ? 'Илгээж байна...' : 'Зурагтай үнийн санал авах хүсэлт илгээх'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
