import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  Briefcase,
  Camera,
  CheckCircle2,
  Droplets,
  ExternalLink,
  Facebook,
  Flame,
  Instagram,
  Mail,
  Palette,
  Phone,
  ShieldCheck,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { getSetting, listProducts, listStickerDesigns } from '@/lib/catalog';
import { FaqAccordion } from '@/components/FaqAccordion';
import { HomeCatalogSection } from '@/components/HomeCatalogSection';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  const hero = getSetting<{
    badge: string;
    headline: string;
    subheadline: string;
    primaryCtaLabel: string;
    primaryCtaHref: string;
    secondaryCtaLabel: string;
    secondaryCtaHref: string;
  }>('hero', {
    badge: 'STICKER HOUSE MONGOLIA · ГОЛ БҮТЭЭГДЭХҮҮН',
    headline: 'Цэцэрлэгийн хүүхдийн таних тэмдэг',
    subheadline:
      '75 өнгөлөг монгол дүрсээс сонгон хүүхдийнхээ усны сав, аяга, гутал, шүүгээ болон хувцсыг андуурахгүй ялгах усны хамгаалалттай, индүүддэг, оёдог таних тэмдэг захиалаарай.',
    primaryCtaLabel: 'Таних тэмдэг захиалах',
    primaryCtaHref: '/products/tsetserlegiin-tanih-temdeg',
    secondaryCtaLabel: '75 дүрс үзэх',
    secondaryCtaHref: '/tanih-temdeg',
  });

  const faqItems = getSetting<Array<{ q: string; a: string }>>('faq', []);
  const socialGallery = getSetting<
    Array<{ id: string; title: string; image: string; platform: string; url: string; tag: string }>
  >('social_gallery', []);
  const contact = getSetting<{
    stickerPhone: string;
    email: string;
    location: string;
    facebookUrl: string;
    instagramUrl: string;
    hours: string;
  }>('contact', {
    stickerPhone: '8817-8700',
    email: 'stickerhousemongolia@gmail.com',
    location: 'Улаанбаатар хот, Монгол Улс',
    facebookUrl: 'https://www.facebook.com/stickerhousemongolia',
    instagramUrl: 'https://www.instagram.com/stickerhousemongolia',
    hours: 'Ажлын цагийг эзэмшигч баталгаажуулна',
  });

  const allProducts = listProducts({ department: 'sticker-house' });
  const designs = listStickerDesigns(true);

  // Compact preview of 8 iconic symbols across all 4 Mongolian categories (links to dedicated /tanih-temdeg page)
  const previewSymbolIds = ['sym-01', 'sym-06', 'sym-07', 'sym-17', 'sym-32', 'sym-42', 'sym-57', 'sym-66'];
  const previewSymbols = previewSymbolIds
    .map((id) => designs.find((d) => d.id === id))
    .filter((d): d is NonNullable<typeof d> => Boolean(d));

  const pricingProductSlugs = [
    'tsetserlegiin-tanih-temdeg',
    'stiker-bagts-jijig',
    'stiker-bagts-tom',
    'usnii-sav-hoolnii-sav-stiker',
    'induuddeg-huvtsasnii-stiker',
    'hosolson-stiker-bagts',
    'neriin-stiker-traktor',
    'uuriin-zuragtai-stiker',
    'baiguullagiin-logo-stiker-b2b',
  ];
  const pricingRows = pricingProductSlugs
    .map((slug) => allProducts.find((p) => p.slug === slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const featuredProducts = allProducts.filter((p) => p.isFeatured).slice(0, 4);
  const secondaryHref = hero.secondaryCtaHref === '#symbols-60' ? '/tanih-temdeg' : hero.secondaryCtaHref;

  return (
    <div className="overflow-x-clip">
      {/* ============================================================
          SECTION 1: COMPACT HERO — STICKER HOUSE MONGOLIA
         ============================================================ */}
      <section className="relative pt-4 pb-8 sm:pt-7 sm:pb-11 overflow-hidden bg-gradient-to-b from-[#E8F6FE] via-[#F4FAFE] to-[#FAFAF7]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 w-52 h-52 rounded-full bg-[#FFD76A]/20 blur-3xl"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border-2 border-[#FFD76A] shadow-sm">
                <Award className="w-3.5 h-3.5 text-[#D99B00]" />
                <span className="text-[11px] font-display font-black tracking-wider uppercase text-[#27364D]">
                  {hero.badge}
                </span>
              </div>

              <h1 className="font-display font-black text-3xl sm:text-4xl lg:text-[46px] leading-[1.08] tracking-tight text-[#27364D]">
                {hero.headline}
                <span className="block text-[#3E8EC2] text-lg sm:text-2xl mt-1.5 font-extrabold">
                  75 монгол дүрс · Усны хамгаалалттай, Индүүддэг &amp; Оёдог
                </span>
              </h1>

              <p className="text-sm sm:text-base text-[#4D6078] leading-relaxed max-w-xl">{hero.subheadline}</p>

              {/* Primary CTAs */}
              <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
                <Link
                  href={hero.primaryCtaHref}
                  className="wonder-btn-sun px-5 py-3 text-sm inline-flex items-center gap-1.5"
                >
                  <Award className="w-4 h-4" />
                  {hero.primaryCtaLabel}
                </Link>
                <Link
                  href={secondaryHref}
                  className="wonder-btn-primary px-5 py-3 text-sm inline-flex items-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4" />
                  {hero.secondaryCtaLabel}
                </Link>
                <Link
                  href="/create-sticker"
                  className="wonder-btn-outline px-4 py-3 text-sm inline-flex items-center gap-1.5"
                >
                  Өөрийн загвараар
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {/* Compact 3 Highlight Chips */}
              <div className="grid grid-cols-3 gap-2.5 pt-1 max-w-md">
                <div className="rounded-2xl bg-white/95 border border-[#FFD76A] py-2 px-2.5 text-center shadow-sm">
                  <p className="font-display font-black text-lg text-[#B57B00]">75</p>
                  <p className="text-[11px] font-bold text-[#5A6B82]">Монгол дүрс</p>
                </div>
                <div className="rounded-2xl bg-white/95 border border-[#BFE3F8] py-2 px-2.5 text-center shadow-sm">
                  <p className="font-display font-black text-lg text-[#1D5B85]">Усны</p>
                  <p className="text-[11px] font-bold text-[#5A6B82]">Хамгаалалттай</p>
                </div>
                <div className="rounded-2xl bg-white/95 border border-[#BFE8D0] py-2 px-2.5 text-center shadow-sm">
                  <p className="font-display font-black text-lg text-[#1D7A4C]">15 сек</p>
                  <p className="text-[11px] font-bold text-[#5A6B82]">Индүүддэг</p>
                </div>
              </div>
            </div>

            {/* Right Visual Stage: Bright Kids Sticker Photo */}
            <div className="lg:col-span-6">
              <div className="relative rounded-[2rem] overflow-hidden border-4 border-white shadow-xl bg-white">
                <img
                  src="/images/hero-kids-stickers.jpg"
                  alt="Sticker House Mongolia — Хүүхдийн өнгөлөг стикер болон цэцэрлэгийн таних тэмдэг"
                  className="w-full aspect-[16/11] object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#27364D]/85 via-[#27364D]/35 to-transparent" />
                <div className="absolute bottom-3.5 inset-x-4 flex items-center justify-between gap-3">
                  <div className="text-white">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FFD76A] text-[#27364D] text-[11px] font-black">
                      STICKER HOUSE MONGOLIA
                    </span>
                    <p className="font-display font-black text-sm sm:text-base mt-0.5 leading-snug">
                      Цэцэрлэгийн хүүхдийн 75 төрлийн таних тэмдэг
                    </p>
                  </div>
                  <Link
                    href="/tanih-temdeg"
                    className="hidden sm:inline-flex items-center gap-1 px-4 py-2 rounded-full bg-[#FFD76A] text-[#27364D] font-display font-black text-xs shadow-lg hover:scale-105 transition shrink-0"
                  >
                    75 дүрс үзэх <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 2: COMPACT LINK BANNER TO DEDICATED /tanih-temdeg PAGE
         ============================================================ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-5">
        <div className="rounded-3xl bg-white border-2 border-[#FFD76A] p-4 sm:p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFF6D8] text-[#B57B00] text-[11px] font-black">
                <Sparkles className="w-3 h-3" /> 5 АНГИЛАЛ · 75 ДҮРС
              </span>
              <h2 className="font-display font-black text-lg sm:text-xl text-[#27364D]">
                Цэцэрлэгийн хүүхдийн таних тэмдгүүд тусдаа хуудсанд
              </h2>
            </div>
            <p className="text-xs text-[#5A6B82]">
              Монгол ахуй, байгаль амьтад, жимс ногоо, тээвэр &amp; тоглоом болон үсэг/тоо, өнгөний хослол, нэртэй
              стикерийн бүрэн сонголтыг тусгай хуудсаас хялбар үзээрэй.
            </p>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {previewSymbols.map((sym) => (
                <Link
                  key={sym.id}
                  href={`/tanih-temdeg`}
                  title={sym.name}
                  className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#FAFAF7] border border-slate-200 hover:border-[#5CA8D6] p-1 flex items-center justify-center shrink-0 transition hover:scale-105"
                >
                  <img
                    src={sym.imageUrl || `/images/symbols/${sym.id}.svg`}
                    alt={sym.name}
                    className="w-full h-full object-contain"
                  />
                </Link>
              ))}
              <Link
                href="/tanih-temdeg"
                className="px-2.5 h-10 sm:h-11 rounded-full bg-[#EAF6FE] text-[#1D5B85] font-display font-black text-xs inline-flex items-center shrink-0 hover:bg-[#D4ECFC] transition"
              >
                +67 дүрс
              </Link>
            </div>
          </div>

          <Link
            href="/tanih-temdeg"
            className="wonder-btn-sun px-5 py-3 text-sm inline-flex items-center justify-center gap-2 shrink-0 w-full lg:w-auto"
          >
            75 таних тэмдэг үзэх
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* ============================================================
          SECTION 3: COMPACT PRODUCTS & PRICING TABS (NO DOUBLE STACK)
         ============================================================ */}
      <section className="py-7 sm:py-9 bg-gradient-to-b from-[#F4FAFE] to-[#FAFAF7] border-y border-[#BFE3F8]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <HomeCatalogSection featuredProducts={featuredProducts} pricingRows={pricingRows} />
        </div>
      </section>

      {/* ============================================================
          SECTION 4: COMPACT MATERIALS + CUSTOM CREATOR + B2B GRID
         ============================================================ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-7 sm:py-9 space-y-5">
        {/* Waterproof & Iron-On Compact 2-Column Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-3xl bg-white border-2 border-[#BFE3F8] p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row items-center gap-4">
            <img
              src="/images/guides/waterproof-bottle-wash.jpg"
              alt="Усны сав дээрх усны хамгаалалттай стикер"
              className="w-full sm:w-32 h-36 sm:h-32 rounded-2xl object-cover shrink-0"
            />
            <div className="space-y-2 min-w-0">
              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#1D5B85]">
                <Droplets className="w-3.5 h-3.5 text-[#5CA8D6]" /> УСНЫ ХАМГААЛАЛТТАЙ
              </span>
              <h3 className="font-display font-black text-lg text-[#27364D] leading-snug">
                Усны сав, аяга, хоолны саванд
              </h3>
              <p className="text-xs text-[#5A6B82] leading-relaxed">
                Өдөр бүр усаар угаахад хуурахгүй, өнгө алдахгүй бат бөх винил стикер.
              </p>
              <Link
                href="/stickers/waterproof-labels"
                className="inline-flex items-center gap-1 text-xs font-extrabold text-[#3E8EC2] hover:underline"
              >
                Дэлгэрэнгүй үзэх <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="rounded-3xl bg-white border-2 border-[#FFD76A] p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row items-center gap-4">
            <img
              src="/images/guides/tanih-temdeg-iron-guide.jpg"
              alt="Хувцсанд индүүдэж наадаг стикер"
              className="w-full sm:w-32 h-36 sm:h-32 rounded-2xl object-cover shrink-0"
            />
            <div className="space-y-2 min-w-0">
              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#B57B00]">
                <Flame className="w-3.5 h-3.5 text-[#E5A313]" /> ХУВЦАСНЫ ИНДҮҮДДЭГ
              </span>
              <h3 className="font-display font-black text-lg text-[#27364D] leading-snug">
                10–15 сек индүүдээд бэлэн
              </h3>
              <p className="text-xs text-[#5A6B82] leading-relaxed">
                Уурыг унтраасан энгийн индүүгээр хувцсанд дарж наана, андуурагдахаас сэргийлнэ.
              </p>
              <Link
                href="/stickers/iron-on-labels"
                className="inline-flex items-center gap-1 text-xs font-extrabold text-[#B57B00] hover:underline"
              >
                Дэлгэрэнгүй үзэх <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Custom Creator + B2B Side-by-Side Compact Banners */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Custom Creator */}
          <div className="rounded-3xl bg-[#27364D] text-white p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-md">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#FFD76A] uppercase">
                <Palette className="w-3.5 h-3.5" /> Өөрийн загвараар бүтээх
              </span>
              <h3 className="font-display font-black text-xl sm:text-2xl leading-snug">
                Өөрийн зураг, нэр эсвэл логогоор стикер бүтээгээрэй
              </h3>
              <p className="text-xs text-[#CFE0F0] leading-relaxed">
                Зургаа байршуулах эсвэл 75 дүрснээс сонгоод урьдчилсан харагдацаа шалгаж шууд илгээнэ.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/create-sticker?mode=custom-photo"
                className="wonder-btn-sun px-4 py-2.5 text-xs inline-flex items-center gap-1.5"
              >
                <Camera className="w-3.5 h-3.5" /> Зурагтай стикер
              </Link>
              <Link
                href="/create-sticker?mode=designer"
                className="wonder-btn-primary px-4 py-2.5 text-xs inline-flex items-center gap-1.5"
              >
                <Wand2 className="w-3.5 h-3.5" /> Нэртэй бүтээгч
              </Link>
            </div>
          </div>

          {/* B2B Corporate */}
          <div className="rounded-3xl bg-[#EEF5FB] border-2 border-[#BFE3F8] p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#27364D] text-[#FFD76A] text-[11px] font-extrabold">
                <Briefcase className="w-3 h-3" /> БАЙГУУЛЛАГАД (B2B)
              </span>
              <h3 className="font-display font-black text-xl text-[#27364D] leading-snug">
                Байгууллагын лого стикер &amp; Савлагааны шошго
              </h3>
              <p className="text-xs text-[#4D6078] leading-relaxed">
                Хас Банк, Viral Agency зэрэг байгууллагуудад A5 стикер хуудас болон бөөн лого хэвлэл хийсэн туршлагатай.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <Link
                  href="/products/baiguullagiin-logo-stiker-b2b#quote-form"
                  className="wonder-btn-sun px-4 py-2 text-xs inline-flex items-center gap-1"
                >
                  Үнийн санал авах <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/products/baiguullagiin-logo-stiker-b2b"
                  className="wonder-btn-outline px-4 py-2 text-xs"
                >
                  Ажлууд үзэх
                </Link>
              </div>
            </div>
            <img
              src="/images/products/b2b-xacbank-a5.jpg"
              alt="Байгууллагын лого стикер гүйцэтгэл"
              className="w-full sm:w-36 h-32 rounded-2xl object-cover border-2 border-white shadow shrink-0"
            />
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 5: COMPACT REAL PHOTOS (SINGLE ROW) + 4-STEP STRIP
         ============================================================ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-5 space-y-6">
        {/* Real Photos Horizontal Strip on Mobile / 6-Col Compact on Desktop */}
        <div>
          <div className="flex items-center justify-between gap-3 mb-3">
            <h2 className="font-display font-black text-lg sm:text-2xl text-[#27364D]">
              Бодит бүтээгдэхүүний зураг
            </h2>
            <a
              href={contact.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-display font-extrabold text-xs text-[#3E8EC2] hover:underline shrink-0"
            >
              Facebook <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
          <div className="flex lg:grid lg:grid-cols-6 gap-3 overflow-x-auto pb-2 lg:pb-0 snap-x">
            {socialGallery.map((post) => (
              <a
                key={post.id}
                href={post.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative w-36 sm:w-44 lg:w-auto aspect-square rounded-2xl overflow-hidden border-2 border-white shadow-sm bg-slate-100 shrink-0 snap-start"
              >
                <img
                  src={post.image}
                  alt={post.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#27364D]/80 via-transparent to-transparent flex flex-col justify-end p-2.5">
                  <span className="text-[11px] font-bold text-[#FFD76A]">{post.tag}</span>
                  <p className="text-[11px] font-bold text-white line-clamp-2 leading-snug">{post.title}</p>
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* Compact 4-Step Ordering & Application Strip */}
        <div className="rounded-3xl bg-white border border-slate-200 p-4 sm:p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h2 className="font-display font-black text-base sm:text-lg text-[#27364D]">
              Хэрхэн захиалж, хэрхэн наах вэ?
            </h2>
            <Link
              href="/how-to-order"
              className="text-xs font-extrabold text-[#3E8EC2] hover:underline inline-flex items-center gap-1"
            >
              Дэлгэрэнгүй заавар <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { step: '01', title: '75 дүрснээс сонго', desc: 'Таних тэмдэг & хүүхдийн нэрээ сонгоно', bg: '#E8F6FE' },
              { step: '02', title: 'Захиалга илгээ', desc: 'Сагсанд нэмэх эсвэл санал авна', bg: '#FFF6D8' },
              { step: '03', title: 'Усанд тэсвэртэй', desc: 'Хуурай сав, аяганд наагаад угаана', bg: '#E7F8EF' },
              { step: '04', title: '15 сек индүүд', desc: 'Уургүй индүүгээр хувцсанд дарна', bg: '#EFEBFD' },
            ].map((s) => (
              <div key={s.step} className="rounded-2xl bg-[#FAFAF7] border border-slate-100 p-3 flex items-start gap-2.5">
                <span
                  style={{ backgroundColor: s.bg }}
                  className="w-7 h-7 rounded-full font-display font-black text-xs text-[#27364D] flex items-center justify-center shrink-0"
                >
                  {s.step}
                </span>
                <div className="min-w-0">
                  <p className="font-display font-extrabold text-xs sm:text-sm text-[#27364D] leading-snug">{s.title}</p>
                  <p className="text-[11px] text-[#5A6B82] mt-0.5 leading-snug">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 6: COMPACT FAQ (TOP 4) + CONTACT STRIP
         ============================================================ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-5 space-y-5">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="font-display font-black text-lg sm:text-2xl text-[#27364D]">Түгээмэл асуултууд</h2>
            <Link
              href="/how-to-order"
              className="text-xs font-extrabold text-[#3E8EC2] hover:underline inline-flex items-center gap-1"
            >
              Бүх заавар <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <FaqAccordion items={faqItems.slice(0, 4)} />
        </div>

        {/* Contact Strip */}
        <div className="rounded-3xl bg-gradient-to-r from-[#E8F6FE] via-white to-[#FFF7DA] border-2 border-[#BFE3F8] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase text-[#3E8EC2]">
              <ShieldCheck className="w-3.5 h-3.5" /> Sticker House Mongolia · Холбоо барих
            </span>
            <h2 className="font-display font-black text-lg sm:text-2xl text-[#27364D]">
              Захиалга болон үнийн саналын талаар асуух зүйл байна уу?
            </h2>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm font-bold text-[#4D6078]">
              <span className="inline-flex items-center gap-1 text-[#27364D]">
                <Phone className="w-3.5 h-3.5 text-[#E5A313]" /> {contact.stickerPhone}
              </span>
              <a
                href={`mailto:${contact.email}`}
                className="inline-flex items-center gap-1 hover:text-[#3E8EC2] transition"
              >
                <Mail className="w-3.5 h-3.5 text-[#5CA8D6]" /> {contact.email}
              </a>
              <a
                href={contact.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#3E8EC2] transition"
              >
                <Facebook className="w-3.5 h-3.5 text-[#3E8EC2]" /> Facebook
              </a>
              <a
                href={contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#D45E53] transition"
              >
                <Instagram className="w-3.5 h-3.5 text-[#D45E53]" /> Instagram
              </a>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              href="/products/tsetserlegiin-tanih-temdeg"
              className="wonder-btn-sun px-5 py-2.5 text-xs sm:text-sm inline-flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" /> Захиалах
            </Link>
            <Link href="/contact" className="wonder-btn-primary px-5 py-2.5 text-xs sm:text-sm inline-flex items-center gap-1.5">
              Холбоо барих <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
