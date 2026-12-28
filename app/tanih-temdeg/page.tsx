import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Award, Sparkles } from 'lucide-react';
import { listStickerDesigns } from '@/lib/catalog';
import { HomeSymbolShowcase } from '@/components/HomeSymbolShowcase';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: '75 төрлийн цэцэрлэгийн таних тэмдэг | Sticker House Mongolia',
  description:
    'Монгол ахуй, байгаль амьтан, жимс хүнсний ногоо, тээврийн хэрэгсэл ба тоглоомын 75 төрлийн цэцэрлэгийн хүүхдийн таних тэмдгийн дүрсүүд болон орчин үеийн нэртэй стикер.',
};

export default function TanihTemdegPage() {
  const designs = listStickerDesigns(true);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-9 space-y-6">
      {/* Compact Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-[#E8F6FE] via-white to-[#FFF7DA] border-2 border-[#BFE3F8] p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs font-extrabold text-[#3E8EC2] hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Нүүр хуудас
            </Link>
            <span className="text-slate-300">·</span>
            <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider text-[#B57B00]">
              <Sparkles className="w-3.5 h-3.5" /> 01–75 · 5 ангилал
            </span>
          </div>
          <h1 className="font-display font-black text-2xl sm:text-3xl lg:text-4xl text-[#27364D] leading-tight">
            Цэцэрлэгийн хүүхдийн 75 төрлийн таних тэмдэг
          </h1>
          <p className="text-xs sm:text-sm text-[#4D6078] max-w-2xl">
            Монгол ахуй, байгаль амьтан, жимс ногоо, тээврийн хэрэгсэл ба тоглоомын дүрсүүдээс сонгож үсэг/тоо, өнгөний
            хослол эсвэл хүүхдийн нэртэйгээр шууд захиалаарай.
          </p>
        </div>

        <Link
          href="/products/tsetserlegiin-tanih-temdeg"
          className="wonder-btn-sun px-5 py-3 text-sm inline-flex items-center justify-center gap-2 shrink-0 self-start lg:self-center"
        >
          <Award className="w-4 h-4" />
          Шууд захиалах
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Interactive 75-Symbol Showcase + Section 5 Modern Options */}
      <HomeSymbolShowcase designs={designs} />
    </div>
  );
}
