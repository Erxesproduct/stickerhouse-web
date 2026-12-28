'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export function FaqAccordion({ items }: { items: Array<{ q: string; a: string }> }) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {items.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div
            key={item.q}
            className={`rounded-3xl border-2 bg-white transition ${
              isOpen ? 'border-[#5CA8D6] shadow-md' : 'border-slate-200/80 hover:border-[#BFE3F8]'
            }`}
          >
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="w-full px-5 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-4 text-left"
            >
              <span className="font-display font-extrabold text-sm sm:text-base text-[#27364D]">{item.q}</span>
              <span
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition ${
                  isOpen ? 'bg-[#E6F4FC] text-[#3E8EC2] rotate-180' : 'bg-[#FAFAF7] text-[#5A6B82]'
                }`}
              >
                <ChevronDown className="w-4 h-4" />
              </span>
            </button>
            {isOpen && (
              <div className="px-5 sm:px-6 pb-5 text-sm text-[#5A6B82] leading-relaxed border-t border-slate-100 pt-3">
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
