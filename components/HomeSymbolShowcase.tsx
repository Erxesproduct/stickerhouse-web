'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Hash, Palette, Search, Sparkles, Tag } from 'lucide-react';
import type { StickerDesignRecord } from '@/lib/constants';
import { SYMBOL_CATEGORY_GROUPS, SYMBOL_COLOR_COMBOS, SYMBOL_THEME_FILTERS } from '@/lib/constants';

interface HomeSymbolShowcaseProps {
  designs: StickerDesignRecord[];
}

export function HomeSymbolShowcase({ designs }: HomeSymbolShowcaseProps) {
  const [themeFilter, setThemeFilter] = useState('mongolian-heritage');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(designs[0]?.id ?? 'sym-01');
  const activePillClass = 'bg-[#27364D] text-white border-[#27364D]';

  // 5. Орчин үед нэмэгдэж буй хэлбэрүүд (live interactive options)
  const [colorComboId, setColorComboId] = useState<(typeof SYMBOL_COLOR_COMBOS)[number]['id']>('default');
  const [letterOrNumber, setLetterOrNumber] = useState('');
  const [previewChildName, setPreviewChildName] = useState('');
  const [stickerFinish, setStickerFinish] = useState<'хуулдаг' | 'индүүддэг' | 'оёдог'>('хуулдаг');

  const filtered = useMemo(() => {
    return designs.filter((d) => {
      if (themeFilter !== 'all' && d.theme !== themeFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const num = String(d.sortOrder).padStart(2, '0');
        return d.name.toLowerCase().includes(q) || num.includes(q) || d.id.toLowerCase().includes(q);
      }
      return true;
    });
  }, [designs, themeFilter, search]);

  const selected = useMemo(
    () => designs.find((d) => d.id === selectedId) ?? designs[0],
    [designs, selectedId]
  );

  const selectedCombo = useMemo(
    () => SYMBOL_COLOR_COMBOS.find((c) => c.id === colorComboId) ?? SYMBOL_COLOR_COMBOS[0],
    [colorComboId]
  );

  const visibleGroups = useMemo(() => {
    if (search.trim()) return [];
    const groups =
      themeFilter === 'all'
        ? SYMBOL_CATEGORY_GROUPS
        : SYMBOL_CATEGORY_GROUPS.filter((g) => g.theme === themeFilter);
    return groups.map((g) => ({
      ...g,
      subgroups: g.subgroups
        .map((sg) => ({
          ...sg,
          items: filtered.filter((d) => d.sortOrder >= sg.from && d.sortOrder <= sg.to),
        }))
        .filter((sg) => sg.items.length > 0),
    }));
  }, [filtered, themeFilter, search]);

  const orderHref = useMemo(() => {
    const params = new URLSearchParams();
    if (selected) params.set('symbol', selected.id);
    if (colorComboId !== 'default') params.set('color', selectedCombo.label);
    if (letterOrNumber.trim()) params.set('code', letterOrNumber.trim());
    if (previewChildName.trim()) params.set('name', previewChildName.trim());
    return `/products/tsetserlegiin-tanih-temdeg?${params.toString()}`;
  }, [selected, colorComboId, selectedCombo.label, letterOrNumber, previewChildName]);

  const renderBadgeCard = (sym: StickerDesignRecord) => {
    const isSelected = selected?.id === sym.id;
    const numStr = String(sym.sortOrder).padStart(2, '0');
    return (
      <button
        key={sym.id}
        type="button"
        onClick={() => setSelectedId(sym.id)}
        className={`group rounded-2xl p-2 text-center border-2 transition cursor-pointer flex flex-col items-center justify-start ${
          isSelected
            ? 'bg-[#FFF8DF] border-[#E5A313] shadow-md -translate-y-0.5'
            : 'bg-white border-slate-200/80 hover:border-[#5CA8D6] hover:bg-[#F5FAFE]'
        }`}
      >
        <img
          src={sym.imageUrl || `/images/symbols/${sym.id}.svg`}
          alt={`${sym.name} (#${numStr})`}
          loading="lazy"
          className="w-14 h-14 sm:w-16 sm:h-16 object-contain group-hover:scale-105 transition shrink-0"
        />
        <span className="text-[11px] font-extrabold text-[#27364D] leading-tight text-center break-words w-full mt-1">
          {sym.name}
        </span>
      </button>
    );
  };

  return (
    <div className="space-y-4">
      {/* Category Filter Bar + Search */}
      <div className="bg-white rounded-3xl border-2 border-[#BFE3F8] p-3.5 sm:p-4 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {SYMBOL_THEME_FILTERS.map((f) => {
            const active = themeFilter === f.slug;
            return (
              <button
                key={f.slug}
                type="button"
                onClick={() => setThemeFilter(f.slug)}
                className={`px-3.5 py-2 rounded-full text-xs font-display font-extrabold border-2 transition cursor-pointer ${
                  active
                    ? activePillClass
                    : 'bg-[#FAFAF7] text-[#27364D] border-slate-200 hover:border-[#5CA8D6]'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-64 shrink-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Дүрс эсвэл дугаар (01–75)..."
            className="w-full pl-9 pr-3.5 py-2 rounded-full bg-[#FAFAF7] border border-slate-200 text-xs font-semibold text-[#27364D] focus:outline-none focus:border-[#5CA8D6]"
          />
        </div>
      </div>

      {/* Selected Symbol Live Action Bar */}
      {selected && (
        <div className="rounded-3xl bg-gradient-to-r from-[#FFF8DF] via-white to-[#E8F6FE] border-2 border-[#FFD76A] p-4 sm:p-5 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              <div
                style={{
                  borderColor: colorComboId === 'default' ? 'transparent' : selectedCombo.hex,
                  backgroundColor: colorComboId === 'default' ? 'transparent' : selectedCombo.bg,
                }}
                className="w-20 h-20 rounded-full border-4 flex items-center justify-center p-0.5 transition"
              >
                <img
                  src={selected.imageUrl || `/images/symbols/${selected.id}.svg`}
                  alt={selected.name}
                  className="w-18 h-18 object-contain drop-shadow-sm"
                />
              </div>
              {letterOrNumber.trim() && (
                <span className="absolute -bottom-1 -right-1 min-w-7 h-7 px-1.5 rounded-full bg-[#27364D] text-[#FFD76A] border-2 border-white text-xs font-black flex items-center justify-center shadow">
                  {letterOrNumber.trim()}
                </span>
              )}
            </div>
            <div>
              <span className="inline-flex items-center gap-1 text-[11px] font-black text-[#B57B00] uppercase">
                <CheckCircle2 className="w-3.5 h-3.5" /> Сонгосон таних тэмдэг #{String(selected.sortOrder).padStart(2, '0')}
              </span>
              <h3 className="font-display font-black text-xl text-[#27364D]">
                {colorComboId !== 'default' ? `${selectedCombo.label} ${selected.name.toLowerCase()}` : selected.name}
                {letterOrNumber.trim() ? ` · ${letterOrNumber.trim()}` : ''}
              </h3>
              <p className="text-xs text-[#5A6B82]">
                {previewChildName.trim()
                  ? `Нэр: "${previewChildName.trim()}" · Төрөл: ${stickerFinish} стикер`
                  : `Төрөл: ${stickerFinish} (усны хамгаалалттай / индүүддэг / оёдог)`}
              </p>
            </div>
          </div>

          <Link
            href={orderHref}
            className="wonder-btn-sun px-5 py-3 text-sm inline-flex items-center gap-1.5 shrink-0 w-full md:w-auto justify-center"
          >
            <Sparkles className="w-4 h-4" />
            Энэ дүрсээр захиалах
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {/* Categorized 75-Symbol Scalloped Grid (matching authentic Mongolian groups) */}
      {search.trim() ? (
        <div
          data-testid="symbols-60-grid"
          className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-10 gap-2.5 sm:gap-3"
        >
          {filtered.map(renderBadgeCard)}
        </div>
      ) : (
        <div data-testid="symbols-60-grid" className="space-y-8">
          {visibleGroups.map((group) => (
            <div key={group.theme} className="space-y-4">
              <div className="flex items-center gap-2 border-b-2 border-[#E6F4FC] pb-2">
                <h3 className="font-display font-black text-lg sm:text-xl text-[#27364D]">{group.title}</h3>
              </div>

              <div className="space-y-4">
                {group.subgroups.map((sg) => (
                  <div key={sg.label} className="space-y-2.5">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#3E8EC2] flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#FFD76A] inline-block" />
                      {sg.label} ({sg.items.length})
                    </p>
                    <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-10 gap-2.5 sm:gap-3">
                      {sg.items.map(renderBadgeCard)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {filtered.length === 0 && (
        <p className="text-center text-sm text-[#5A6B82] py-6">
          Тохирох дүрс олдсонгүй. Хайлтаа цэвэрлээд дахин оролдоно уу.
        </p>
      )}

      {/* 5. Орчин үед нэмэгдэж буй хэлбэрүүд (Ангид дүрс давхцахаас сэргийлэх) */}
      <div className="rounded-[2rem] bg-gradient-to-br from-[#F4FAFE] via-white to-[#FFFDF3] border-2 border-[#BFE3F8] p-5 sm:p-7 space-y-5 shadow-sm">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#3E8EC2]">
            <Sparkles className="w-3.5 h-3.5 text-[#E5A313]" /> 5. Орчин үед нэмэгдэж буй хэлбэрүүд
          </span>
          <h3 className="font-display font-black text-xl sm:text-2xl text-[#27364D] mt-1">
            Олон хүүхэдтэй ангид дүрс давхцахаас сэргийлэх 3 шийдэл
          </h3>
          <p className="text-xs sm:text-sm text-[#5A6B82] mt-1">
            Доорх 3 сонголтыг дээрх сонгосон дүрстэйгээ хослуулан шууд туршиж хараад захиалж болно.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Option A: Үсэг ба тоо */}
          <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-[#E8F6FE] text-[#1D5B85] flex items-center justify-center shrink-0">
                <Hash className="w-4 h-4" />
              </div>
              <h4 className="font-display font-extrabold text-sm text-[#27364D]">Үсэг ба тоо</h4>
            </div>
            <p className="text-xs text-[#5A6B82] leading-relaxed">
              Хүүхдийн нэрний эхний үсэг эсвэл ангийн бүртгэлийн дугаарыг тэмдэг дээр нэмж ялгана.
            </p>
            <input
              type="text"
              maxLength={4}
              value={letterOrNumber}
              onChange={(e) => setLetterOrNumber(e.target.value)}
              placeholder="Жишээ: А, Т, 07, 15"
              className="w-full px-3.5 py-2 rounded-xl bg-[#FAFAF7] border border-slate-200 text-xs font-bold text-[#27364D]"
            />
          </div>

          {/* Option B: Өнгө ба дүрсний хослол */}
          <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-[#FFF6D8] text-[#B57B00] flex items-center justify-center shrink-0">
                <Palette className="w-4 h-4" />
              </div>
              <h4 className="font-display font-extrabold text-sm text-[#27364D]">Өнгө ба дүрсний хослол</h4>
            </div>
            <p className="text-xs text-[#5A6B82] leading-relaxed">
              Жишээ нь: Цэнхэр од, Улаан од, Шар бөмбөг, Ногоон бөмбөг гэх мэтээр өнгөөр ялгана.
            </p>
            <div className="flex flex-wrap gap-1.5">
              {SYMBOL_COLOR_COMBOS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setColorComboId(c.id)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold border-2 transition cursor-pointer inline-flex items-center gap-1 ${
                    colorComboId === c.id
                      ? 'border-[#27364D] bg-[#FAFAF7] text-[#27364D]'
                      : 'border-slate-200 bg-white text-[#5A6B82]'
                  }`}
                >
                  <span style={{ backgroundColor: c.hex }} className="w-3 h-3 rounded-full border border-black/10" />
                  {c.id === 'default' ? 'Энгийн' : c.label}
                </button>
              ))}
            </div>
          </div>

          {/* Option C: Нэртэй стикер */}
          <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-[#E5F7EE] text-[#1D7A4C] flex items-center justify-center shrink-0">
                <Tag className="w-4 h-4" />
              </div>
              <h4 className="font-display font-extrabold text-sm text-[#27364D]">Нэртэй стикер</h4>
            </div>
            <p className="text-xs text-[#5A6B82] leading-relaxed">
              Дүрснийхээ доор хүүхдийн нэрийг шууд хэвлэсэн хуулдаг, хувцсанд индүүддэг болон оёдог тэмдэг.
            </p>
            <input
              type="text"
              maxLength={20}
              value={previewChildName}
              onChange={(e) => setPreviewChildName(e.target.value)}
              placeholder="Хүүхдийн нэр (Жишээ: Б.Мишээл)"
              className="w-full px-3.5 py-2 rounded-xl bg-[#FAFAF7] border border-slate-200 text-xs font-bold text-[#27364D]"
            />
            <div className="flex flex-wrap gap-1.5">
              {(['хуулдаг', 'индүүддэг', 'оёдог'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setStickerFinish(mode)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold border transition cursor-pointer capitalize ${
                    stickerFinish === mode
                      ? activePillClass
                      : 'bg-[#FAFAF7] text-[#4D6078] border-slate-200'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
