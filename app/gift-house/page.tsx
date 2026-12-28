import React from 'react';
import { GIFT_HOUSE_CATEGORIES, listProducts } from '@/lib/catalog';
import { CatalogBrowser } from '@/components/CatalogBrowser';

export const dynamic = 'force-dynamic';

export default function GiftHousePage() {
  const products = listProducts({ department: 'gift-house' });

  return (
    <CatalogBrowser
      department="gift-house"
      basePath="/gift-house"
      title="Gift House USA by Sticker House"
      subtitle="АНУ-ын Лос Анжелес хотоос шууд сонгосон оригинал бэлгийн багцууд (KIKO MILANO, Victoria's Secret, Starbucks) болон USA LIVE захиалгын үйлчилгээ. Хүргэлт 7–10 хоног, карго $10/кг · LIVE утас: 7250-1116."
      categories={GIFT_HOUSE_CATEGORIES}
      products={products}
    />
  );
}
