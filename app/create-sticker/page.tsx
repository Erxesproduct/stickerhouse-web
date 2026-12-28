import React from 'react';
import { listStickerDesigns } from '@/lib/catalog';
import { StickerDesignerClient } from '@/components/StickerDesignerClient';

export const dynamic = 'force-dynamic';

export default async function CreateStickerPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; type?: string }>;
}) {
  const sp = await searchParams;
  const designs = listStickerDesigns(true);
  const initialMode = sp.mode === 'custom-photo' ? 'custom-photo' : 'designer';
  const initialType = sp.type === 'tanih-temdeg' ? 'tanih-temdeg' : 'large-pack';

  return <StickerDesignerClient designs={designs} initialMode={initialMode} initialType={initialType} />;
}
