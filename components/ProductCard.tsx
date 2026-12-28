'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Eye, Heart, ShoppingBag, Sparkles, X } from 'lucide-react';
import type { ProductRecord } from '@/lib/constants';
import { AVAILABILITY_LABELS, formatMnt } from '@/lib/constants';
import { useStore } from './StoreProvider';

interface ProductCardProps {
  product: ProductRecord;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart, toggleWishlist, wishlistIds } = useStore();
  const [quickOpen, setQuickOpen] = useState(false);
  const [adding, setAdding] = useState(false);

  const isSaved = wishlistIds.includes(product.id);
  const avail = AVAILABILITY_LABELS[product.availability];
  const detailHref =
    product.department === 'gift-house' ? `/gift-house/products/${product.slug}` : `/products/${product.slug}`;

  const badgeStyles: Record<string, string> = {
    green: 'bg-[#E5F7EE] text-[#1C6B45] border-[#BFE8D0]',
    amber: 'bg-[#FFF5D6] text-[#8F5B00] border-[#FFD76A]',
    blue: 'bg-[#E6F4FC] text-[#1D5B85] border-[#BFE3F8]',
    slate: 'bg-slate-100 text-slate-600 border-slate-200',
    red: 'bg-[#FDECEA] text-[#A8382F] border-[#F39A91]',
  };

  async function handleQuickAdd(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!avail.canAddToCart) return;
    setAdding(true);
    try {
      await addToCart({
        productId: product.id,
        quantity: 1,
        customization: product.packageSizes[0] ? { packageSizeId: product.packageSizes[0].id } : {},
      });
    } finally {
      setAdding(false);
    }
  }

  return (
    <>
      <article className="wonder-card flex flex-col overflow-hidden group h-full">
        {/* Image Container */}
        <div className="relative aspect-[4/3] bg-[#F5F8FB] overflow-hidden">
          <Link href={detailHref} className="block w-full h-full">
            <img
              src={product.images[0] || '/images/brand-logo.jpg'}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
            />
          </Link>

          {/* Top Left Badges */}
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            {product.isFlagship && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFD76A] text-[#27364D] text-[11px] font-black shadow-sm">
                <Sparkles className="w-3 h-3" /> Гол бүтээгдэхүүн
              </span>
            )}
            <span className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold border ${badgeStyles[avail.tone]}`}>
              {avail.label}
            </span>
          </div>

          {/* Top Right Quick Actions */}
          <div className="absolute top-3 right-3 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={isSaved ? 'Хадгалснаас хасах' : 'Хадгалах'}
              className={`w-9 h-9 rounded-full flex items-center justify-center shadow-sm border transition ${
                isSaved
                  ? 'bg-[#F39A91] text-white border-[#F39A91]'
                  : 'bg-white/95 text-[#27364D] border-slate-200 hover:text-[#D45E53]'
              }`}
            >
              <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => setQuickOpen(true)}
              aria-label="Шууд харах"
              className="w-9 h-9 rounded-full bg-white/95 text-[#27364D] border border-slate-200 flex items-center justify-center shadow-sm hover:text-[#3E8EC2] transition"
            >
              <Eye className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 flex-1 flex flex-col">
          <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wide text-[#5CA8D6] mb-1">
            <span className="truncate">{product.categoryLabel}</span>
            {product.department === 'gift-house' && (
              <span className="px-2 py-0.5 rounded-full bg-[#FFF0E2] text-[#B85626] shrink-0">USA</span>
            )}
          </div>

          <Link href={detailHref} className="group/title">
            <h3 className="font-display font-extrabold text-[15.5px] sm:text-base text-[#27364D] group-hover/title:text-[#3E8EC2] transition line-clamp-2 leading-snug">
              {product.name}
            </h3>
          </Link>

          <p className="text-xs text-[#5A6B82] line-clamp-2 mt-1.5 leading-relaxed">{product.subtitle}</p>

          <div className="mt-auto pt-4 space-y-3">
            {/* Price Row */}
            <div>
              <div className="flex items-baseline gap-2 flex-wrap">
                <span className="font-display font-black text-lg text-[#27364D]">
                  {formatMnt(product.priceMnt)}
                </span>
                {product.priceUsd && (
                  <span className="text-xs font-bold text-[#5A6B82]">(${product.priceUsd})</span>
                )}
              </div>
              {product.priceStatus === 'historical' && (
                <p className="text-[11px] text-[#7A8A9E]">2022 албан ёсны суурь үнэ</p>
              )}
              {product.cargoNote && (
                <p className="text-[11px] text-[#3E8EC2] font-semibold line-clamp-1 mt-0.5">{product.cargoNote}</p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2">
              {avail.canAddToCart ? (
                <button
                  type="button"
                  disabled={adding}
                  onClick={handleQuickAdd}
                  className="flex-1 wonder-btn-primary py-2.5 px-3 text-xs sm:text-[13px] inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  {adding ? 'Нэмж байна...' : 'Сагсанд нэмэх'}
                </button>
              ) : (
                <Link
                  href={detailHref}
                  className={`flex-1 py-2.5 px-3 text-center text-xs sm:text-[13px] rounded-full font-display font-extrabold transition ${
                    product.availability === 'sold_out'
                      ? 'bg-slate-100 text-slate-500'
                      : 'wonder-btn-sun'
                  }`}
                >
                  {product.availability === 'sold_out' ? 'Зарагдсан' : 'Дэлгэрэнгүй / Үнийн санал'}
                </Link>
              )}
            </div>
          </div>
        </div>
      </article>

      {/* Quick View Modal */}
      {quickOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#27364D]/55 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setQuickOpen(false)}
        >
          <div
            className="w-full max-w-2xl bg-white rounded-3xl border-2 border-[#BFE3F8] shadow-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="aspect-square sm:aspect-auto bg-[#F5F8FB] relative">
              <img
                src={product.images[0] || '/images/brand-logo.jpg'}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#5CA8D6] uppercase">{product.categoryLabel}</span>
                  <button
                    type="button"
                    onClick={() => setQuickOpen(false)}
                    aria-label="Хаах"
                    className="p-1.5 rounded-full hover:bg-slate-100"
                  >
                    <X className="w-4 h-4 text-[#5A6B82]" />
                  </button>
                </div>
                <h3 className="font-display font-black text-xl text-[#27364D] mt-1">{product.name}</h3>
                <p className="text-sm text-[#5A6B82] mt-2 leading-relaxed line-clamp-4">{product.description}</p>
                <div className="mt-4">
                  <p className="font-display font-black text-2xl text-[#27364D]">{formatMnt(product.priceMnt)}</p>
                  {product.priceNote && <p className="text-xs text-[#5A6B82] mt-1">{product.priceNote}</p>}
                </div>
              </div>
              <div className="flex flex-col gap-2">
                {avail.canAddToCart && (
                  <button
                    type="button"
                    onClick={async (e) => {
                      await handleQuickAdd(e);
                      setQuickOpen(false);
                    }}
                    className="wonder-btn-primary py-3 px-4 text-sm w-full"
                  >
                    Сагсанд нэмэх
                  </button>
                )}
                <Link
                  href={detailHref}
                  onClick={() => setQuickOpen(false)}
                  className="wonder-btn-outline py-2.5 px-4 text-sm text-center w-full"
                >
                  Бүтээгдэхүүний хуудас үзэх
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
