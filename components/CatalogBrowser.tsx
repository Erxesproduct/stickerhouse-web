'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Filter, Search, SlidersHorizontal } from 'lucide-react';
import type { ProductRecord } from '@/lib/constants';
import { ProductCard } from './ProductCard';

interface CategoryTile {
  slug: string;
  label: string;
  shortDesc: string;
  image: string;
  isFlagship?: boolean;
}

interface CatalogBrowserProps {
  department: 'sticker-house';
  basePath: string;
  title: string;
  subtitle: string;
  categories: ReadonlyArray<CategoryTile>;
  products: ProductRecord[];
  initialCategory?: string;
  initialTheme?: string;
}

export function CatalogBrowser({
  department,
  basePath,
  title,
  subtitle,
  categories,
  products,
  initialCategory = 'all',
  initialTheme = 'all',
}: CatalogBrowserProps) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedTheme, setSelectedTheme] = useState(initialTheme);
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | 'orderable' | 'quote'>('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<'popular' | 'newest' | 'price_asc' | 'price_desc'>('popular');

  const filtered = useMemo(() => {
    let list = [...products];
    if (selectedCategory !== 'all') {
      list = list.filter((p) => p.category === selectedCategory);
    }
    if (selectedTheme !== 'all') {
      list = list.filter((p) => p.theme === selectedTheme);
    }
    if (availabilityFilter === 'orderable') {
      list = list.filter((p) => p.availability === 'available' || p.availability === 'limited_stock' || p.availability === 'special_order');
    } else if (availabilityFilter === 'quote') {
      list = list.filter((p) => p.availability === 'quote_only');
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.subtitle.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q)
      );
    }

    if (sort === 'newest') {
      list.sort((a, b) => Number(b.isNew) - Number(a.isNew) || a.sortOrder - b.sortOrder);
    } else if (sort === 'price_asc') {
      list.sort((a, b) => (a.priceMnt ?? 99999999) - (b.priceMnt ?? 99999999));
    } else if (sort === 'price_desc') {
      list.sort((a, b) => (b.priceMnt ?? -1) - (a.priceMnt ?? -1));
    } else {
      list.sort((a, b) => Number(b.isFlagship) - Number(a.isFlagship) || a.sortOrder - b.sortOrder);
    }
    return list;
  }, [products, selectedCategory, selectedTheme, availabilityFilter, search, sort]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      {/* Header Banner */}
      <div className="rounded-[2rem] p-6 sm:p-10 mb-8 border-2 bg-gradient-to-r from-[#E8F6FE] via-white to-[#EAF9F0] border-[#BFE3F8]">
        <span className="text-xs font-extrabold uppercase tracking-wider text-[#5CA8D6]">
          STICKER HOUSE MONGOLIA
        </span>
        <h1 className="font-display font-black text-3xl sm:text-4xl text-[#27364D] mt-1">{title}</h1>
        <p className="text-sm sm:text-base text-[#5A6B82] mt-2 max-w-2xl leading-relaxed">{subtitle}</p>
      </div>

      {/* Visual Category Pills/Cards */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display font-extrabold text-sm uppercase tracking-wider text-[#5A6B82] flex items-center gap-1.5">
            <Filter className="w-4 h-4 text-[#5CA8D6]" /> Ангиллаар шүүх
          </h2>
          {selectedCategory !== 'all' && (
            <Link
              href={basePath}
              onClick={() => setSelectedCategory('all')}
              className="text-xs font-extrabold text-[#3E8EC2] hover:underline"
            >
              Бүх ангилал харах
            </Link>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {(() => {
            const defaultChip = 'bg-white text-[#27364D] border-slate-200 hover:border-[#5CA8D6]';
            return (
              <>
                <Link
                  href={basePath}
                  onClick={(e) => {
                    e.preventDefault();
                    setSelectedCategory('all');
                  }}
                  className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-display font-extrabold whitespace-nowrap border-2 transition ${
                    selectedCategory === 'all' ? 'bg-[#27364D] text-white border-[#27364D]' : defaultChip
                  }`}
                >
                  Бүгд ({products.length})
                </Link>
                {categories.map((cat) => {
                  const count = products.filter((p) => p.category === cat.slug).length;
                  const active = selectedCategory === cat.slug;
                  return (
                    <Link
                      key={cat.slug}
                      href={`${basePath}/${cat.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        setSelectedCategory(cat.slug);
                      }}
                      className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-display font-extrabold whitespace-nowrap border-2 transition inline-flex items-center gap-1.5 ${
                        active
                          ? 'bg-[#5CA8D6] text-white border-[#5CA8D6]'
                          : cat.isFlagship
                            ? 'bg-[#FFF6D6] text-[#27364D] border-[#FFD76A] hover:bg-[#FFEDAD]'
                            : defaultChip
                      }`}
                    >
                      {cat.isFlagship && '★ '}
                      {cat.label} ({count})
                    </Link>
                  );
                })}
              </>
            );
          })()}
        </div>
      </div>

      {/* Filter & Sort Controls */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-4 mb-8 flex flex-col md:flex-row items-stretch md:items-center gap-3 shadow-sm">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Бүтээгдэхүүн хайх..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm text-[#27364D] focus:outline-none focus:border-[#5CA8D6]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Бэлэн байдлаар шүүх"
            value={availabilityFilter}
            onChange={(e) => setAvailabilityFilter(e.target.value as 'all' | 'orderable' | 'quote')}
            className="px-3.5 py-2.5 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-xs sm:text-sm font-bold text-[#27364D]"
          >
            <option value="all">Бүх төлөв</option>
            <option value="orderable">Тогтмол үнэтэй</option>
            <option value="quote">Үнийн санал авдаг</option>
          </select>

          <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-[#FAFAF7] border border-slate-200">
            <SlidersHorizontal className="w-4 h-4 text-[#5CA8D6]" />
            <select
              aria-label="Эрэмбэлэх"
              value={sort}
              onChange={(e) => setSort(e.target.value as 'popular' | 'newest' | 'price_asc' | 'price_desc')}
              className="bg-transparent text-xs sm:text-sm font-bold text-[#27364D] focus:outline-none"
            >
              <option value="popular">Эрэлттэйгээр</option>
              <option value="newest">Шинээр нэмэгдсэн</option>
              <option value="price_asc">Үнэ: Багаас их рүү</option>
              <option value="price_desc">Үнэ: Ихээс бага руу</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl bg-white border border-slate-200 p-12 text-center">
          <p className="font-display font-extrabold text-lg text-[#27364D]">Тохирох бүтээгдэхүүн олдсонгүй</p>
          <p className="text-sm text-[#5A6B82] mt-1">Шүүлтүүрээ цэвэрлээд дахин хайж үзээрэй.</p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setSelectedTheme('all');
              setAvailabilityFilter('all');
              setSearch('');
            }}
            className="mt-4 wonder-btn-primary px-5 py-2.5 text-sm"
          >
            Шүүлтүүр цэвэрлэх
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
