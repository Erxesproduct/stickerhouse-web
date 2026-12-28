import React from 'react';
import { notFound } from 'next/navigation';
import { getProductBySlug, listProducts, listStickerDesigns } from '@/lib/catalog';
import { ProductDetailClient } from '@/components/ProductDetailClient';

export const dynamic = 'force-dynamic';

export default async function ProductDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ symbol?: string; name?: string; code?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const related = listProducts({ department: 'sticker-house' })
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  const designs = listStickerDesigns(true);

  return (
    <ProductDetailClient
      product={product}
      related={related}
      designs={designs}
      initialSymbolId={sp.symbol || designs[0]?.id || 'sym-01'}
      initialChildName={sp.name || ''}
      initialCode={sp.code || ''}
    />
  );
}
