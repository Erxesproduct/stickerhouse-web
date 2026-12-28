'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, LayoutGrid, Table2 } from 'lucide-react';
import type { ProductRecord } from '@/lib/constants';
import { formatMnt, isFixedPriceProduct } from '@/lib/constants';
import { ProductCard } from '@/components/ProductCard';

interface HomeCatalogSectionProps {
  featuredProducts: ProductRecord[];
  pricingRows: ProductRecord[];
}

export function HomeCatalogSection({ featuredProducts, pricingRows }: HomeCatalogSectionProps) {
  const [view, setView] = useState<'cards' | 'table'>('cards');
  const tabClass = (active: boolean) =>
    `inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-display font-extrabold border-2 transition cursor-pointer ${
      active
        ? 'bg-[#27364D] text-white border-[#27364D]'
        : 'bg-white text-[#27364D] border-slate-200 hover:border-[#5CA8D6]'
    }`;

  return (
    <div className="space-y-5">
      {/* Compact Header + Tab Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#5CA8D6]">
            Бүтээгдэхүүн &amp; Багцын сонголт
          </span>
          <h2 className="font-display font-black text-2xl sm:text-3xl text-[#27364D] mt-0.5">
            Онцлох бүтээгдэхүүн ба үнийн мэдээлэл
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setView('cards')} className={tabClass(view === 'cards')}>
            <LayoutGrid className="w-3.5 h-3.5" /> Онцлох ({featuredProducts.length})
          </button>
          <button type="button" onClick={() => setView('table')} className={tabClass(view === 'table')}>
            <Table2 className="w-3.5 h-3.5" /> Бүх {pricingRows.length} багцын хүснэгт
          </button>
          <Link
            href="/stickers"
            className="inline-flex items-center gap-1 font-display font-extrabold text-xs sm:text-sm text-[#3E8EC2] hover:underline ml-1"
          >
            Бүгдийг үзэх <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* View 1: Compact 4-Card Featured Grid */}
      {view === 'cards' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {featuredProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        /* View 2: Clean 9-Line Pricing Table */
        <div className="bg-white rounded-3xl border-2 border-[#BFE3F8] overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#EAF6FE] text-[#1D4E72] font-display font-extrabold text-xs uppercase tracking-wider">
                  <th className="py-3 px-4">Бүтээгдэхүүн / Багцын төрөл</th>
                  <th className="py-3 px-4 hidden md:table-cell">Тайлбар</th>
                  <th className="py-3 px-4">Үнэ / Төлөв</th>
                  <th className="py-3 px-4 text-right">Үйлдэл</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pricingRows.map((item) => {
                  const fixed = isFixedPriceProduct(item);
                  return (
                    <tr key={item.id} className="hover:bg-[#FAFAF7] transition">
                      <td className="py-3 px-4 font-display font-extrabold text-[#27364D] text-xs sm:text-sm">
                        <div className="flex items-center gap-2">
                          {item.isFlagship && (
                            <span className="px-2 py-0.5 rounded-full bg-[#FFD76A] text-[#27364D] text-[11px] font-black shrink-0">
                              ГОЛ
                            </span>
                          )}
                          <span>{item.name}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs text-[#5A6B82] max-w-md hidden md:table-cell">
                        {item.subtitle}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {fixed ? (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#E5F7EE] text-[#155736] font-display font-black text-xs">
                            {formatMnt(item.priceMnt)}
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#FFF7DA] text-[#8F5B00] font-display font-extrabold text-xs">
                            Үнийн санал авах
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <Link
                          href={`/products/${item.slug}`}
                          className="inline-flex items-center gap-1 text-xs font-extrabold text-[#3E8EC2] hover:underline"
                        >
                          {fixed ? 'Захиалах' : 'Үзэх'} <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
