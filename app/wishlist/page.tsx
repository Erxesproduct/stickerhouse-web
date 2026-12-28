'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import type { ProductRecord } from '@/lib/constants';
import { ProductCard } from '@/components/ProductCard';
import { useStore } from '@/components/StoreProvider';

export default function WishlistPage() {
  const { wishlistIds } = useStore();
  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch('/api/wishlist', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => setProducts(d.products ?? []))
      .finally(() => setLoading(false));
  }, [wishlistIds.length]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="mb-8">
        <span className="text-xs font-extrabold uppercase tracking-wider text-[#D45E53]">Хадгалсан</span>
        <h1 className="font-display font-black text-3xl sm:text-4xl text-[#27364D] mt-1">Таалагдсан бүтээгдэхүүнүүд</h1>
      </div>

      {loading ? (
        <p className="text-sm text-[#5A6B82] py-10">Ачааллаж байна...</p>
      ) : products.length === 0 ? (
        <div className="rounded-[2rem] bg-white border-2 border-slate-200 p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-3xl bg-[#FDECEA] text-[#D45E53] flex items-center justify-center mx-auto">
            <Heart className="w-8 h-8" />
          </div>
          <h2 className="font-display font-black text-xl text-[#27364D]">Хадгалсан бүтээгдэхүүн алга</h2>
          <p className="text-sm text-[#5A6B82]">Дуртай стикер болон бэлэг дээрээ зүрх дарж хадгалаарай.</p>
          <Link href="/stickers" className="wonder-btn-primary inline-block px-6 py-3 text-sm">
            Стикерүүд үзэх
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
