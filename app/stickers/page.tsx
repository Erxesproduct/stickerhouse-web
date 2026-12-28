import React from 'react';
import { listProducts, STICKER_CATEGORIES } from '@/lib/catalog';
import { CatalogBrowser } from '@/components/CatalogBrowser';

export const dynamic = 'force-dynamic';

export default async function StickersPage({
  searchParams,
}: {
  searchParams: Promise<{ theme?: string; category?: string }>;
}) {
  const sp = await searchParams;
  const products = listProducts({ department: 'sticker-house' });

  return (
    <CatalogBrowser
      department="sticker-house"
      basePath="/stickers"
      title="Sticker House — Хүүхдийн стикерийн дэлгүүр"
      subtitle="Цэцэрлэгийн хүүхдийн 60 төрлийн таних тэмдэг (гол бүтээгдэхүүн), усны хамгаалалттай нэрийн стикер, сургуулийн иж бүрэн багц болон байгууллагын B2B стикерүүд."
      categories={STICKER_CATEGORIES}
      products={products}
      initialCategory={sp.category || 'all'}
      initialTheme={sp.theme || 'all'}
    />
  );
}
