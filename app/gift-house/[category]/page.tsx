import React from 'react';
import { GIFT_HOUSE_CATEGORIES, listProducts } from '@/lib/catalog';
import { CatalogBrowser } from '@/components/CatalogBrowser';

export const dynamic = 'force-dynamic';

export default async function GiftHouseCategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const products = listProducts({ department: 'gift-house' });
  const matched = GIFT_HOUSE_CATEGORIES.find((c) => c.slug === category);

  return (
    <CatalogBrowser
      department="gift-house"
      basePath="/gift-house"
      title={matched ? `Gift House USA — ${matched.label}` : 'Gift House USA'}
      subtitle={
        matched
          ? matched.shortDesc
          : 'АНУ-аас шууд захиалах оригинал бэлгийн багцууд болон LIVE худалдан авалт.'
      }
      categories={GIFT_HOUSE_CATEGORIES}
      products={products}
      initialCategory={matched ? matched.slug : 'all'}
    />
  );
}
