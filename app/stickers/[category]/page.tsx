import React from 'react';
import { listProducts, STICKER_CATEGORIES } from '@/lib/catalog';
import { CatalogBrowser } from '@/components/CatalogBrowser';

export const dynamic = 'force-dynamic';

export default async function StickerCategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const products = listProducts({ department: 'sticker-house' });
  const matched = STICKER_CATEGORIES.find((c) => c.slug === category);

  return (
    <CatalogBrowser
      department="sticker-house"
      basePath="/stickers"
      title={matched ? matched.label : 'Стикерийн ангилал'}
      subtitle={
        matched
          ? matched.shortDesc
          : 'Sticker House Mongolia-ийн бүх ангиллын усны хамгаалалттай болон индүүддэг стикерүүд.'
      }
      categories={STICKER_CATEGORIES}
      products={products}
      initialCategory={matched ? matched.slug : 'all'}
    />
  );
}
