import React from 'react';
import { listProducts, listStickerDesigns } from '@/lib/catalog';
import { StickerDesignerClient } from '@/components/StickerDesignerClient';

export const dynamic = 'force-dynamic';

export default async function CreateStickerPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; type?: string; preset?: string }>;
}) {
  const sp = await searchParams;
  const designs = listStickerDesigns(true);
  const products = listProducts({ department: 'sticker-house' });
  const initialMode = sp.mode === 'custom-photo' ? 'custom-photo' : 'designer';
  const initialType = sp.type === 'tanih-temdeg' ? 'tanih-temdeg' : 'tanih-temdeg';
  const initialPreset = sp.preset === 'logo' ? 'logo' : 'photo';

  return (
    <StickerDesignerClient
      designs={designs}
      products={products}
      initialMode={initialMode}
      initialType={initialType}
      initialPreset={initialPreset}
    />
  );
}
