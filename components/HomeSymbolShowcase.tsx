'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Search, Sparkles } from 'lucide-react';
import type { StickerDesignRecord } from '@/lib/constants';
import { SYMBOL_THEME_FILTERS } from '@/lib/constants';

interface HomeSymbolShowcaseProps {
  designs: StickerDesignRecord[];
}

export function HomeSymbolShowcase({ designs }: HomeSymbolShowcaseProps) {
  const [themeFilter, setThemeFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(designs[0]?.id ?? 'sym-01');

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

  return (
    <div className="space-y-6">
      {/* Filter Bar + Selected Preview Bar */}
      <div className="bg-white rounded-3xl border-2 border-[#BFE3F8] p-4 sm:p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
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
                    ? 'bg-[#27364D] text-white border-[#27364D]'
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
            placeholder="Дүрс эсвэл дугаар (01–60)..."
            className="w-full pl-9 pr-3.5 py-2 rounded-full bg-[#FAFAF7] border border-slate-200 text-xs font-semibold text-[#27364D] focus:outline-none focus:border-[#5CA8D6]"
          />
        </div>
      </div>

      {/* Selected Symbol Live Action Bar */}
      {selected && (
        <div className="rounded-3xl bg-gradient-to-r from-[#FFF8DF] via-white to-[#E8F6FE] border-2 border-[#FFD76A] p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-4">
            <img
              src={selected.imageUrl || `/images/symbols/${selected.id}.svg`}
              alt={selected.name}
              className="w-16 h-16 sm:w-20 sm:h-20 object-contain shrink-0 drop-shadow-sm"
            />
            <div>
              <span className="inline-flex items-center gap-1 text-[11px] font-black text-[#B57B00] uppercase">
                <CheckCircle2 className="w-3.5 h-3.5" /> Сонгосон таних тэмдэг #{String(selected.sortOrder).padStart(2, '0')}
              </span>
              <h3 className="font-display font-black text-xl text-[#27364D]">{selected.name}</h3>
              <p className="text-xs text-[#5A6B82]">
                Усны хамгаалалттай (усны сав, аяга, шүүгээ) болон хувцасны индүүддэг төрлөөр захиална.
              </p>
            </div>
          </div>

          <Link
            href={`/products/tsetserlegiin-tanih-temdeg?symbol=${encodeURIComponent(selected.id)}`}
            className="wonder-btn-sun px-5 py-3 text-sm inline-flex items-center gap-1.5 shrink-0 w-full sm:w-auto justify-center"
          >
            <Sparkles className="w-4 h-4" />
            Энэ дүрсээр захиалах
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {/* Full 60-Symbol Visual Grid */}
      <div
        data-testid="symbols-60-grid"
        className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-10 gap-2.5 sm:gap-3"
      >
        {filtered.map((sym) => {
          const isSelected = selected?.id === sym.id;
          const numStr = String(sym.sortOrder).padStart(2, '0');
          return (
            <button
              key={sym.id}
              type="button"
              onClick={() => setSelectedId(sym.id)}
              className={`group rounded-2xl p-2 text-center border-2 transition cursor-pointer flex flex-col items-center ${
                isSelected
                  ? 'bg-[#FFF8DF] border-[#E5A313] shadow-md -translate-y-0.5'
                  : 'bg-white border-slate-200/80 hover:border-[#5CA8D6] hover:bg-[#F5FAFE]'
              }`}
            >
              <img
                src={sym.imageUrl || `/images/symbols/${sym.id}.svg`}
                alt={`${sym.name} (#${numStr})`}
                loading="lazy"
                className="w-16 h-16 sm:w-18 sm:h-18 object-contain group-hover:scale-105 transition"
              />
              <span className="text-[11px] font-extrabold text-[#27364D] leading-tight mt-1 line-clamp-1 w-full">
                {sym.name}
              </span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <p className="text-center text-sm text-[#5A6B82] py-6">Тохирох дүрс олдсонгүй. Хайлтаа цэвэрлээд дахин оролдоно уу.</p>
      )}
    </div>
  );
}
