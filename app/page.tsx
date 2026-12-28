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
  Layers,
  Mail,
  Palette,
  Phone,
  ShieldCheck,
  Sparkles,
  Wand2,
} from 'lucide-react';
import {
  formatMnt,
  getSetting,
  isFixedPriceProduct,
  listProducts,
  listStickerDesigns,
} from '@/lib/catalog';
import { ProductCard } from '@/components/ProductCard';
import { FaqAccordion } from '@/components/FaqAccordion';
import { HomeSymbolShowcase } from '@/components/HomeSymbolShowcase';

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
      '60 өнгөлөг дүрсээс сонгон хүүхдийнхээ усны сав, аяга, гутал, шүүгээ болон хувцсыг андуурахгүй ялгах усны хамгаалалттай ба индүүдэж наадаг таних тэмдэг захиалаарай.',
    primaryCtaLabel: 'Таних тэмдэг захиалах',
    primaryCtaHref: '/products/tsetserlegiin-tanih-temdeg',
    secondaryCtaLabel: '60 дүрс үзэх',
    secondaryCtaHref: '#symbols-60',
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

  // Core 9 pricing/package lines ordered clearly for Section 3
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

  const featuredProducts = allProducts.filter((p) => p.isFeatured).slice(0, 6);

  return (
    <div className="overflow-x-clip">
      {/* ============================================================
          SECTION 1: MAIN HERO — KINDERGARTEN IDENTIFICATION STICKERS
         ============================================================ */}
      <section className="relative pt-8 pb-14 sm:pt-12 sm:pb-20 overflow-hidden bg-gradient-to-b from-[#E8F6FE] via-[#F4FAFE] to-[#FAFAF7]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 w-60 h-60 rounded-full bg-[#FFD76A]/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-10 right-0 w-64 h-64 rounded-full bg-[#BFE8D0]/30 blur-3xl"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border-2 border-[#FFD76A] shadow-sm">
                <Award className="w-4 h-4 text-[#D99B00]" />
                <span className="text-xs font-display font-black tracking-wider uppercase text-[#27364D]">
                  {hero.badge}
                </span>
              </div>

              <h1 className="font-display font-black text-4xl sm:text-5xl lg:text-[52px] leading-[1.08] tracking-tight text-[#27364D]">
                {hero.headline}
                <span className="block text-[#3E8EC2] text-2xl sm:text-3xl mt-2.5 font-extrabold">
                  75 монгол дүрс · Усны хамгаалалттай, Индүүддэг &amp; Оёдог
                </span>
              </h1>

              <p className="text-base sm:text-lg text-[#4D6078] leading-relaxed max-w-xl">{hero.subheadline}</p>

              {/* Primary CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href={hero.primaryCtaHref}
                  className="wonder-btn-sun px-6 py-3.5 text-sm sm:text-base inline-flex items-center gap-2"
                >
                  <Award className="w-5 h-5" />
                  {hero.primaryCtaLabel}
                </Link>
                <a
                  href={hero.secondaryCtaHref}
                  className="wonder-btn-primary px-6 py-3.5 text-sm sm:text-base inline-flex items-center gap-2"
                >
                  <Sparkles className="w-5 h-5" />
                  {hero.secondaryCtaLabel}
                </a>
                <Link
                  href="/create-sticker"
                  className="wonder-btn-outline px-5 py-3.5 text-sm sm:text-base inline-flex items-center gap-1.5"
                >
                  Өөрийн загвараар
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {/* Verified Flagship Highlights (No unverified discounts) */}
              <div className="grid grid-cols-3 gap-3 pt-2 max-w-lg">
                <div className="rounded-2xl bg-white/95 border border-[#FFD76A] p-3 text-center shadow-sm">
                  <p className="font-display font-black text-xl text-[#B57B00]">75</p>
                  <p className="text-[11px] font-bold text-[#5A6B82] mt-0.5">Монгол таних тэмдэг</p>
                </div>
                <div className="rounded-2xl bg-white/95 border border-[#BFE3F8] p-3 text-center shadow-sm">
                  <p className="font-display font-black text-xl text-[#1D5B85]">Усны</p>
                  <p className="text-[11px] font-bold text-[#5A6B82] mt-0.5">Хамгаалалттай винил</p>
                </div>
                <div className="rounded-2xl bg-white/95 border border-[#BFE8D0] p-3 text-center shadow-sm">
                  <p className="font-display font-black text-xl text-[#1D7A4C]">15 сек</p>
                  <p className="text-[11px] font-bold text-[#5A6B82] mt-0.5">Индүүддэг &amp; Оёдог</p>
                </div>
              </div>
            </div>

            {/* Right Visual Stage: Bright User-Selected Sticker Showcase + Mongolian Symbols */}
            <div className="lg:col-span-6 space-y-3.5">
              <div className="relative rounded-[2.25rem] overflow-hidden border-4 border-white shadow-2xl bg-white">
                <img
                  src="/images/hero-kids-stickers.jpg"
                  alt="Sticker House Mongolia — Хүүхдийн өнгөлөг стикер болон цэцэрлэгийн таних тэмдэг"
                  className="w-full aspect-[4/3] object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#27364D]/85 via-[#27364D]/35 to-transparent" />
                <div className="absolute bottom-4 inset-x-4 flex items-center justify-between gap-3">
                  <div className="text-white">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FFD76A] text-[#27364D] text-[11px] font-black">
                      STICKER HOUSE MONGOLIA
                    </span>
                    <p className="font-display font-black text-base sm:text-lg mt-1 leading-snug">
                      Цэцэрлэгийн хүүхдийн 75 төрлийн таних тэмдэг
                    </p>
                  </div>
                  <Link
                    href="/products/tsetserlegiin-tanih-temdeg"
                    className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#FFD76A] text-[#27364D] font-display font-black text-xs shadow-lg hover:scale-105 transition shrink-0"
                  >
                    Захиалах <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <a
                  href="#symbols-60"
                  className="rounded-3xl overflow-hidden border-2 border-white shadow-md bg-white flex items-center gap-2.5 p-2.5 hover:border-[#FFD76A] transition"
                >
                  <img
                    src="/images/hero-tanih-temdeg-sheet.jpg"
                    alt="Монгол цэцэрлэгийн таних тэмдгийн дүрсүүд"
                    className="w-14 h-14 rounded-2xl object-cover shrink-0 border border-slate-100"
                  />
                  <div className="min-w-0">
                    <p className="font-display font-extrabold text-xs text-[#27364D] leading-snug">
                      75 монгол дүрс
                    </p>
                    <p className="text-[11px] font-semibold text-[#B57B00] mt-0.5">5 ангиллаар үзэх</p>
                  </div>
                </a>
                <div className="rounded-3xl overflow-hidden border-2 border-white shadow-md bg-white flex items-center gap-2.5 p-2.5">
                  <img
                    src="/images/products/tanih-temdeg-waterbottle.jpg"
                    alt="Усны сав дээрх таних тэмдэг"
                    className="w-14 h-14 rounded-2xl object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-display font-extrabold text-xs text-[#27364D] leading-snug">
                      Усны сав &amp; Аяга
                    </p>
                    <p className="text-[11px] font-semibold text-[#1D7A4C] mt-0.5">Угаахад хуурахгүй</p>
                  </div>
                </div>
                <div className="rounded-3xl overflow-hidden border-2 border-white shadow-md bg-white flex items-center gap-2.5 p-2.5">
                  <img
                    src="/images/guides/tanih-temdeg-iron-guide.jpg"
                    alt="Хувцсанд индүүдэж наадаг таних тэмдэг"
                    className="w-14 h-14 rounded-2xl object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-display font-extrabold text-xs text-[#27364D] leading-snug">
                      Хувцасны индүүддэг
                    </p>
                    <p className="text-[11px] font-semibold text-[#3E8EC2] mt-0.5">10–15 сек дарж наана</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 2: AUTHENTIC 75 MONGOLIAN IDENTIFICATION SYMBOLS + 5 CATEGORIES
         ============================================================ */}
      <section id="symbols-60" className="max-w-7xl mx-auto px-4 sm:px-6 py-14 scroll-mt-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#B57B00]">
              <Sparkles className="w-3.5 h-3.5" /> Монгол цэцэрлэгийн бүрэн цуглуулга · 01–75
            </span>
            <h2 className="font-display font-black text-2xl sm:text-4xl text-[#27364D] mt-1">
              75 төрлийн цэцэрлэгийн таних тэмдгийн дүрсүүд
            </h2>
            <p className="text-sm text-[#5A6B82] mt-1.5 max-w-2xl">
              Монгол ахуй, байгаль амьтан, жимс хүнсний ногоо, тээврийн хэрэгсэл ба тоглоомын 75 дүрсээс сонгон үсэг/тоо,
              өнгөний хослол болон хүүхдийн нэртэйгээр захиалаарай.
            </p>
          </div>
          <Link
            href="/products/tsetserlegiin-tanih-temdeg"
            className="wonder-btn-sun px-5 py-2.5 text-sm inline-flex items-center gap-1.5 self-start md:self-auto"
          >
            Бүгдийг харж захиалах <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <HomeSymbolShowcase designs={designs} />
      </section>

      {/* ============================================================
          SECTION 3: PRODUCT PACKAGE OPTIONS AND PRICING
         ============================================================ */}
      <section className="py-14 bg-gradient-to-b from-[#F4FAFE] to-[#FAFAF7] border-y border-[#BFE3F8]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#5CA8D6]">
                Бүтээгдэхүүн &amp; Үнийн бүтэц
              </span>
              <h2 className="font-display font-black text-2xl sm:text-4xl text-[#27364D] mt-1">
                Багцын сонголтууд ба үнийн мэдээлэл
              </h2>
              <p className="text-sm text-[#5A6B82] mt-1 max-w-2xl">
                Тогтмол үнэ баталгаажаагүй бүх бүтээгдэхүүн &ldquo;Үнийн санал авах&rdquo; төлөвтэй бөгөөд эзэмшигч
                админ самбараас шинэчилснээр шууд харагдана.
              </p>
            </div>
            <Link
              href="/stickers"
              className="inline-flex items-center gap-1.5 font-display font-extrabold text-sm text-[#3E8EC2] hover:underline"
            >
              Бүх бүтээгдэхүүн үзэх <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Transparent 9-Line Package & Pricing Table */}
          <div className="bg-white rounded-[2rem] border-2 border-[#BFE3F8] overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#EAF6FE] text-[#1D4E72] font-display font-extrabold text-xs uppercase tracking-wider">
                    <th className="py-3.5 px-5">Бүтээгдэхүүн / Багцын төрөл</th>
                    <th className="py-3.5 px-5">Тайлбар</th>
                    <th className="py-3.5 px-5">Үнэ / Төлөв</th>
                    <th className="py-3.5 px-5 text-right">Үйлдэл</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pricingRows.map((item) => {
                    const fixed = isFixedPriceProduct(item);
                    return (
                      <tr key={item.id} className="hover:bg-[#FAFAF7] transition">
                        <td className="py-3.5 px-5 font-display font-extrabold text-[#27364D]">
                          <div className="flex items-center gap-2.5">
                            {item.isFlagship && (
                              <span className="px-2 py-0.5 rounded-full bg-[#FFD76A] text-[#27364D] text-[11px] font-black shrink-0">
                                ГОЛ
                              </span>
                            )}
                            <span>{item.name}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-5 text-xs text-[#5A6B82] max-w-md">{item.subtitle}</td>
                        <td className="py-3.5 px-5 whitespace-nowrap">
                          {fixed ? (
                            <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#E5F7EE] text-[#155736] font-display font-black text-xs">
                              {formatMnt(item.priceMnt)}
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#FFF7DA] text-[#8F5B00] font-display font-extrabold text-xs">
                              Үнийн санал авах
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-5 text-right whitespace-nowrap">
                          <Link
                            href={`/products/${item.slug}`}
                            className="inline-flex items-center gap-1 text-xs font-extrabold text-[#3E8EC2] hover:underline"
                          >
                            {fixed ? 'Захиалах' : 'Үзэх / Санал авах'} <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Featured Product Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 4: PERSONALIZED / PHOTO STICKER CREATOR
         ============================================================ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="rounded-[2.25rem] bg-[#27364D] text-white p-7 sm:p-10 lg:p-12 relative overflow-hidden shadow-xl">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -bottom-20 w-80 h-80 rounded-full bg-[#5CA8D6]/25 blur-3xl"
          />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-extrabold text-[#FFD76A]">
                <Palette className="w-4 h-4" /> ӨӨРИЙН ЗАГВАРААР СТИКЕР БҮТЭЭХ
              </div>
              <h2 className="font-display font-black text-3xl sm:text-4xl leading-tight">
                Өөрийн зураг, нэр эсвэл логогоор стикер бүтээгээд шууд хараарай
              </h2>
              <p className="text-sm sm:text-base text-[#CFE0F0] leading-relaxed">
                Хүүхдийнхээ дуртай зураг, нэр бичвэр эсвэл байгууллагын логогоо оруулж хэлбэр, хэмжээ, өнгөө сонгон
                урьдчилсан харагдацаа шалгаад үнийн санал эсвэл захиалгаа шууд илгээгээрэй.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href="/create-sticker?mode=custom-photo"
                  className="wonder-btn-sun px-6 py-3.5 text-sm inline-flex items-center gap-2"
                >
                  <Camera className="w-4 h-4" /> Өөрийн зурагтай стикер
                </Link>
                <Link
                  href="/create-sticker?mode=designer"
                  className="wonder-btn-primary px-6 py-3.5 text-sm inline-flex items-center gap-2"
                >
                  <Wand2 className="w-4 h-4" /> Нэр, бичвэртэй стикер
                </Link>
                <Link
                  href="/create-sticker?mode=custom-photo&preset=logo"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-white/12 hover:bg-white/20 border border-white/25 font-display font-extrabold text-sm text-white transition"
                >
                  <Briefcase className="w-4 h-4 text-[#BFE8D0]" /> Лого &amp; Захиалгат загвар
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
              <div className="rounded-3xl overflow-hidden border-2 border-white/20 bg-white/10 p-2">
                <img
                  src="/images/products/name-tractor-pair.jpg"
                  alt="Хувийн нэртэй стикерийн жишээ — Трактор"
                  className="w-full aspect-square object-cover rounded-2xl"
                />
              </div>
              <div className="rounded-3xl overflow-hidden border-2 border-white/20 bg-white/10 p-2 mt-4">
                <img
                  src="/images/products/name-unicorn-enkhbolor.jpg"
                  alt="Хувийн нэртэй стикерийн жишээ — Ганц эвэрт"
                  className="w-full aspect-square object-cover rounded-2xl"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 5: WATERPROOF AND IRON-ON STICKER OPTIONS
         ============================================================ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#5CA8D6]">
            Материалын сонголт
          </span>
          <h2 className="font-display font-black text-2xl sm:text-4xl text-[#27364D] mt-1">
            Усны хамгаалалттай &amp; Хувцасны индүүддэг стикер
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Waterproof */}
          <div className="rounded-[2rem] bg-white border-2 border-[#BFE3F8] overflow-hidden shadow-md flex flex-col">
            <div className="grid grid-cols-2 gap-1 bg-[#E8F6FE]">
              <img
                src="/images/guides/waterproof-bottle-wash.jpg"
                alt="Усны сав дээр угааж шалгасан туршилт"
                className="w-full aspect-[4/3] object-cover"
              />
              <img
                src="/images/products/lunchbox-waterproof-uyanga.jpg"
                alt="Хоолны сав дээрх усны хамгаалалттай стикер"
                className="w-full aspect-[4/3] object-cover"
              />
            </div>
            <div className="p-6 sm:p-7 flex-1 flex flex-col space-y-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1D5B85]">
                <Droplets className="w-4 h-4 text-[#5CA8D6]" /> УСНЫ ХАМГААЛАЛТТАЙ ВИНИЛ
              </span>
              <h3 className="font-display font-black text-2xl text-[#27364D]">
                Усны сав, аяга, хоолны сав болон хичээлийн хэрэгсэлд
              </h3>
              <p className="text-sm text-[#5A6B82] leading-relaxed">
                Өдөр бүр усаар угаадаг аяга, усны сав, хоолны сав, харандаа, ном дэвтэрт зориулагдсан бат бөх винил
                стикер. Усанд норж хуурахгүй, өнгө алдахгүй.
              </p>
              <div className="pt-2 mt-auto">
                <Link
                  href="/stickers/waterproof-labels"
                  className="wonder-btn-primary px-5 py-2.5 text-sm inline-flex items-center gap-1.5"
                >
                  Усны хамгаалалттай стикер үзэх <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>

          {/* Iron-on */}
          <div className="rounded-[2rem] bg-white border-2 border-[#FFD76A] overflow-hidden shadow-md flex flex-col">
            <div className="grid grid-cols-2 gap-1 bg-[#FFF8DF]">
              <img
                src="/images/guides/tanih-temdeg-iron-guide.jpg"
                alt="Хувцсанд индүүдэж наах заавар"
                className="w-full aspect-[4/3] object-cover"
              />
              <img
                src="/images/products/tanih-temdeg-waterbottle.jpg"
                alt="Индүүдэж наадаг таних тэмдэг багц"
                className="w-full aspect-[4/3] object-cover"
              />
            </div>
            <div className="p-6 sm:p-7 flex-1 flex flex-col space-y-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#B57B00]">
                <Flame className="w-4 h-4 text-[#E5A313]" /> ИНДҮҮДЭЖ НААДАГ ХУВЦАСНЫ СТИКЕР
              </span>
              <h3 className="font-display font-black text-2xl text-[#27364D]">
                Цэцэрлэг, сургуулийн хувцсанд 10–15 секунд индүүдээд бэлэн
              </h3>
              <p className="text-sm text-[#5A6B82] leading-relaxed">
                Гэрийн энгийн индүүний уурыг унтраан 10–15 секунд дарж хувцасны дотор болон гадна талд наана.
                Хүүхдийн хувцас андуурагдахаас найдвартай сэргийлнэ.
              </p>
              <div className="pt-2 mt-auto">
                <Link
                  href="/stickers/iron-on-labels"
                  className="wonder-btn-sun px-5 py-2.5 text-sm inline-flex items-center gap-1.5"
                >
                  Хувцасны индүүддэг стикер үзэх <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 6: BUSINESS AND CORPORATE STICKER SERVICES (SECONDARY)
         ============================================================ */}
      <section className="py-14 bg-[#F2F6FA] border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#27364D] text-[#FFD76A] text-xs font-extrabold">
                <Briefcase className="w-3.5 h-3.5" /> БАЙГУУЛЛАГАД (B2B)
              </span>
              <h2 className="font-display font-black text-2xl sm:text-4xl text-[#27364D]">
                Байгууллагын лого стикер &amp; Захиалгат хэвлэл
              </h2>
              <p className="text-sm sm:text-base text-[#4D6078] leading-relaxed">
                Хас Банк, Viral Agency / Save the Children зэрэг байгууллагуудад A5 стикер хуудас болон бөөнөөр
                зүсэлттэй лого стикер амжилттай хийж гүйцэтгэсэн бодит туршлагатай.
              </p>

              <div className="space-y-2.5">
                {[
                  { title: 'Байгууллагын лого стикер', desc: 'Хүрээ дагуу зүсэлттэй усны хамгаалалттай винил стикер', icon: Briefcase },
                  { title: 'Барааны болон савлагааны шошго', desc: 'Хайрцаг, уут, сав баглаа боодлын брэндийн шошго', icon: Layers },
                  { title: 'Захиалгат хэвлэл, стикер', desc: 'A5 kiss-cut хуудас болон кампанит ажлын бөөн хэвлэл', icon: Sparkles },
                ].map((srv) => {
                  const Icon = srv.icon;
                  return (
                    <div key={srv.title} className="flex items-start gap-3 bg-white rounded-2xl p-3.5 border border-slate-200/80">
                      <div className="w-9 h-9 rounded-xl bg-[#EAF6FE] text-[#1D5B85] flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-display font-extrabold text-sm text-[#27364D]">{srv.title}</p>
                        <p className="text-xs text-[#5A6B82]">{srv.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-1 flex flex-wrap gap-3">
                <Link
                  href="/products/baiguullagiin-logo-stiker-b2b#quote-form"
                  className="wonder-btn-sun px-6 py-3 text-sm inline-flex items-center gap-2"
                >
                  Үнийн санал авах <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/products/baiguullagiin-logo-stiker-b2b"
                  className="wonder-btn-outline px-5 py-3 text-sm"
                >
                  Гүйцэтгэсэн ажлууд үзэх
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-2 gap-3.5">
              <div className="col-span-2 rounded-3xl overflow-hidden border-4 border-white shadow-lg bg-white">
                <img
                  src="/images/products/b2b-xacbank-a5.jpg"
                  alt="Хас Банк — A5 байгууллагын стикер хуудас гүйцэтгэл"
                  className="w-full aspect-[16/10] object-cover"
                />
              </div>
              <div className="rounded-3xl overflow-hidden border-4 border-white shadow-md bg-white">
                <img
                  src="/images/products/b2b-viral-agency-a5.jpg"
                  alt="Viral Agency / Save the Children — A5 стикер гүйцэтгэл"
                  className="w-full aspect-[4/3] object-cover"
                />
              </div>
              <div className="rounded-3xl overflow-hidden border-4 border-white shadow-md bg-white">
                <img
                  src="/images/products/b2b-xacbank-700.jpg"
                  alt="Хас Банк — 700 ширхэг лого стикер гүйцэтгэл"
                  className="w-full aspect-[4/3] object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 7: REAL PRODUCT PHOTOS & VERIFIED CUSTOMER EXAMPLES
         ============================================================ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#5CA8D6]">
              @stickerhousemongolia · Бодит гүйцэтгэл
            </span>
            <h2 className="font-display font-black text-2xl sm:text-4xl text-[#27364D] mt-1">
              Бодит бүтээгдэхүүний зураг &amp; Жишээнүүд
            </h2>
          </div>
          <a
            href={contact.facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-display font-extrabold text-sm text-[#3E8EC2] hover:underline"
          >
            Албан ёсны Facebook хуудас <ExternalLink className="w-4 h-4" />
          </a>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {socialGallery.map((post) => (
            <a
              key={post.id}
              href={post.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative aspect-square rounded-3xl overflow-hidden border-2 border-white shadow-md bg-slate-100"
            >
              <img
                src={post.image}
                alt={post.title}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#27364D]/80 via-transparent to-transparent flex flex-col justify-end p-3">
                <span className="text-[11px] font-bold text-[#FFD76A]">{post.tag}</span>
                <p className="text-xs font-bold text-white line-clamp-2 leading-snug">{post.title}</p>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* ============================================================
          SECTION 8: ORDERING AND APPLICATION INSTRUCTIONS
         ============================================================ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#5CA8D6]">Хялбар заавар</span>
          <h2 className="font-display font-black text-2xl sm:text-4xl text-[#27364D] mt-1">
            Хэрхэн захиалж, хэрхэн наах вэ?
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              step: '01',
              title: '60 дүрснээс сонго',
              desc: 'Цэцэрлэгийн таних тэмдэг эсвэл нэрийн стикерээ сонгоод хүүхдийн нэрээ бичнэ.',
              img: '/images/products/tanih-temdeg-60-collection.jpg',
              bg: '#E8F6FE',
            },
            {
              step: '02',
              title: 'Захиалга эсвэл санал илгээ',
              desc: 'Сагсанд нэмэх эсвэл үнийн санал авах хүсэлтээ 1 минутад илгээнэ.',
              img: '/images/products/bagts-jijig-15000.jpg',
              bg: '#FFF6D8',
            },
            {
              step: '03',
              title: 'Усанд тэсвэртэй наалт',
              desc: 'Усны сав, аяга, хоолны саванд хуурай цэвэр гадаргуу дээр наагаад угааж хэрэглэнэ.',
              img: '/images/guides/waterproof-bottle-wash.jpg',
              bg: '#E7F8EF',
            },
            {
              step: '04',
              title: '15 сек индүүдээд бэлэн',
              desc: 'Хувцасны стикерийг уургүй индүүгээр 10–15 секунд дарж наагаад хөргөж хуулна.',
              img: '/images/guides/tanih-temdeg-iron-guide.jpg',
              bg: '#EFEBFD',
            },
          ].map((s) => (
            <div key={s.step} className="wonder-card overflow-hidden flex flex-col">
              <div className="aspect-[16/10] overflow-hidden relative">
                <img src={s.img} alt={s.title} className="w-full h-full object-cover" />
                <span
                  style={{ backgroundColor: s.bg }}
                  className="absolute top-3 left-3 px-3 py-1 rounded-full font-display font-black text-xs text-[#27364D] shadow-sm"
                >
                  Алхам {s.step}
                </span>
              </div>
              <div className="p-5">
                <h3 className="font-display font-extrabold text-base text-[#27364D]">{s.title}</h3>
                <p className="text-xs text-[#5A6B82] mt-1.5 leading-relaxed">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="text-center mt-8">
          <Link href="/how-to-order" className="wonder-btn-outline px-6 py-3 text-sm inline-flex items-center gap-2">
            Дэлгэрэнгүй заавар унших <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* ============================================================
          SECTION 9: FREQUENTLY ASKED QUESTIONS
         ============================================================ */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <div className="text-center mb-8">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#5CA8D6]">Түгээмэл асуултууд</span>
          <h2 className="font-display font-black text-2xl sm:text-4xl text-[#27364D] mt-1">
            Эцэг эхчүүд болон байгууллагуудын асуултууд
          </h2>
        </div>
        <FaqAccordion items={faqItems} />
      </section>

      {/* ============================================================
          SECTION 10: CONTACT STRIP (LEADING INTO COMPLETE FOOTER)
         ============================================================ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-4">
        <div className="rounded-[2.25rem] bg-gradient-to-r from-[#E8F6FE] via-white to-[#FFF7DA] border-2 border-[#BFE3F8] p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-md">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase text-[#3E8EC2]">
              <ShieldCheck className="w-4 h-4" /> Sticker House Mongolia · Холбоо барих
            </span>
            <h2 className="font-display font-black text-2xl sm:text-3xl text-[#27364D]">
              Захиалга болон үнийн саналын талаар асуух зүйл байна уу?
            </h2>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-bold text-[#4D6078] pt-1">
              <span className="inline-flex items-center gap-1.5 text-[#27364D]">
                <Phone className="w-4 h-4 text-[#E5A313]" /> {contact.stickerPhone}
              </span>
              <a
                href={`mailto:${contact.email}`}
                className="inline-flex items-center gap-1.5 hover:text-[#3E8EC2] transition"
              >
                <Mail className="w-4 h-4 text-[#5CA8D6]" /> {contact.email}
              </a>
              <a
                href={contact.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-[#3E8EC2] transition"
              >
                <Facebook className="w-4 h-4 text-[#3E8EC2]" /> Facebook
              </a>
              <a
                href={contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-[#D45E53] transition"
              >
                <Instagram className="w-4 h-4 text-[#D45E53]" /> Instagram
              </a>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/products/tsetserlegiin-tanih-temdeg"
              className="wonder-btn-sun px-6 py-3.5 text-sm inline-flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" /> Таних тэмдэг захиалах
            </Link>
            <Link href="/contact" className="wonder-btn-primary px-6 py-3.5 text-sm inline-flex items-center gap-2">
              Холбоо барих <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
