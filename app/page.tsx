import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  Camera,
  CheckCircle2,
  Droplets,
  ExternalLink,
  Gift,
  Palette,
  Plane,
  ShieldCheck,
  Sparkles,
  Wand2,
} from 'lucide-react';
import {
  getSetting,
  listProducts,
  STICKER_CATEGORIES,
  STICKER_THEMES,
} from '@/lib/catalog';
import { ProductCard } from '@/components/ProductCard';
import { FaqAccordion } from '@/components/FaqAccordion';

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
    badge: 'THE LITTLE WONDER WORLD',
    headline: 'Хүүхэд бүрийн ертөнц өөр өөр',
    subheadline:
      'Цэцэрлэгийн хүүхдийн 60 төрлийн таних тэмдэг, усны хамгаалалттай нэрийн стикер болон АНУ-ын Gift House USA онцгой бэлгүүд.',
    primaryCtaLabel: 'Таних тэмдэг захиалах',
    primaryCtaHref: '/products/tsetserlegiin-tanih-temdeg',
    secondaryCtaLabel: 'Өөрийн стикер бүтээх',
    secondaryCtaHref: '/create-sticker',
  });

  const faqItems = getSetting<Array<{ q: string; a: string }>>('faq', []);
  const socialGallery = getSetting<
    Array<{ id: string; title: string; image: string; platform: string; url: string; tag: string }>
  >('social_gallery', []);

  const allProducts = listProducts();
  const stickerProducts = allProducts.filter((p) => p.department === 'sticker-house');
  const giftHouseProducts = allProducts.filter((p) => p.department === 'gift-house');
  const featuredProducts = stickerProducts.filter((p) => p.isFeatured).slice(0, 6);
  const newArrivals = allProducts.filter((p) => p.isNew).slice(0, 4);

  // Only show themes that actually have real products
  const activeThemes = STICKER_THEMES.filter((t) => stickerProducts.some((p) => p.theme === t.slug));

  return (
    <div className="overflow-x-clip">
      {/* 1. MAGICAL 3D STORYBOOK HERO */}
      <section className="relative pt-8 pb-14 sm:pt-12 sm:pb-20 overflow-hidden bg-gradient-to-b from-[#E8F6FE] via-[#F4FAFE] to-[#FAFAF7]">
        {/* Decorative floating shapes */}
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
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border-2 border-[#BFE3F8] shadow-sm">
                <Sparkles className="w-4 h-4 text-[#E5A313]" />
                <span className="text-xs font-display font-black tracking-wider uppercase text-[#27364D]">
                  {hero.badge}
                </span>
              </div>

              <h1 className="font-display font-black text-4xl sm:text-5xl lg:text-[54px] leading-[1.08] tracking-tight text-[#27364D]">
                {hero.headline}
                <span className="block text-[#3E8EC2] text-2xl sm:text-3xl lg:text-[32px] mt-2 font-extrabold">
                  Хүүхэд бүрийн өөрийн гэсэн гайхамшигт ертөнц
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
                <Link
                  href={hero.secondaryCtaHref}
                  className="wonder-btn-primary px-6 py-3.5 text-sm sm:text-base inline-flex items-center gap-2"
                >
                  <Wand2 className="w-5 h-5" />
                  {hero.secondaryCtaLabel}
                </Link>
                <Link
                  href="/stickers"
                  className="wonder-btn-outline px-5 py-3.5 text-sm sm:text-base inline-flex items-center gap-1.5"
                >
                  Стикерүүд үзэх
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {/* Verified Trust Highlights */}
              <div className="grid grid-cols-3 gap-3 pt-3 max-w-lg">
                <div className="rounded-2xl bg-white/90 border border-[#BFE3F8] p-3 text-center shadow-sm">
                  <p className="font-display font-black text-xl text-[#3E8EC2]">60+</p>
                  <p className="text-[11px] font-bold text-[#5A6B82] mt-0.5">Таних тэмдгийн дүрс</p>
                </div>
                <div className="rounded-2xl bg-white/90 border border-[#BFE8D0] p-3 text-center shadow-sm">
                  <p className="font-display font-black text-xl text-[#1D7A4C]">100%</p>
                  <p className="text-[11px] font-bold text-[#5A6B82] mt-0.5">Усны хамгаалалт</p>
                </div>
                <div className="rounded-2xl bg-white/90 border border-[#FFD76A] p-3 text-center shadow-sm">
                  <p className="font-display font-black text-xl text-[#B57B00]">-20%</p>
                  <p className="text-[11px] font-bold text-[#5A6B82] mt-0.5">Ангийн бөөн захиалга</p>
                </div>
              </div>
            </div>

            {/* Right Visual Stage: User's Sky-Blue Wonder Window + Real Flagship Product Showcase */}
            <div className="lg:col-span-6 relative">
              <div className="relative rounded-[2.25rem] overflow-hidden border-4 border-white shadow-2xl bg-[#BFE3F8]">
                <img
                  src="/images/hero/hero-stage.png"
                  alt="The Little Wonder World — Sticker House & Gift House USA"
                  className="w-full aspect-[4/3] object-cover"
                />
                {/* Soft bottom scrim for flagship card readability */}
                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#27364D]/65 via-[#27364D]/25 to-transparent" />
                <div className="absolute bottom-4 inset-x-4 flex items-center justify-between gap-3">
                  <div className="bg-white/95 backdrop-blur rounded-2xl p-2.5 pr-4 flex items-center gap-3 shadow-lg border border-[#FFD76A] max-w-xs">
                    <img
                      src="/images/products/tanih-temdeg-60-collection.jpg"
                      alt="Цэцэрлэгийн хүүхдийн 60 таних тэмдэг"
                      className="w-14 h-14 rounded-xl object-cover shrink-0 border border-slate-100"
                    />
                    <div className="min-w-0">
                      <span className="inline-block px-2 py-0.5 rounded-full bg-[#FFD76A] text-[#27364D] text-[11px] font-black">
                        ГОЛ БҮТЭЭГДЭХҮҮН
                      </span>
                      <p className="font-display font-extrabold text-xs sm:text-sm text-[#27364D] truncate mt-0.5">
                        Цэцэрлэгийн таних тэмдэг
                      </p>
                      <p className="text-[11px] text-[#5A6B82]">Усны сав &amp; Хувцас</p>
                    </div>
                  </div>

                  <Link
                    href="/products/tsetserlegiin-tanih-temdeg"
                    className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#FFD76A] text-[#27364D] font-display font-black text-xs shadow-lg hover:scale-105 transition shrink-0"
                  >
                    Үзэх <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* Floating Real Product Mini-Badges */}
              <div className="hidden sm:flex items-center gap-2.5 absolute -top-4 -right-3 bg-white rounded-2xl p-2 pr-3.5 shadow-xl border-2 border-[#BFE8D0] animate-float-slow">
                <img
                  src="/images/products/tanih-temdeg-waterbottle.jpg"
                  alt="Усны савны таних тэмдэг"
                  className="w-11 h-11 rounded-xl object-cover"
                />
                <div>
                  <p className="font-display font-extrabold text-xs text-[#27364D]">Угаахад хуурахгүй</p>
                  <p className="text-[11px] font-bold text-[#1D7A4C]">Усны хамгаалалттай</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TWO DEPARTMENT ENTRANCES: STICKER HOUSE & GIFT HOUSE USA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Sticker House Entrance */}
          <div className="relative rounded-[2rem] overflow-hidden border-2 border-[#BFE3F8] bg-gradient-to-br from-[#EAF6FE] via-white to-[#E9F9F0] p-6 sm:p-8 shadow-lg group">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
              <div className="flex-1 space-y-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#BFE3F8] text-[#1B4F72] text-xs font-extrabold">
                  <Sparkles className="w-3.5 h-3.5" /> STICKER HOUSE MONGOLIA
                </span>
                <h2 className="font-display font-black text-2xl sm:text-3xl text-[#27364D]">
                  Хүүхдийн стикерийн ертөнц
                </h2>
                <p className="text-sm text-[#5A6B82] leading-relaxed">
                  Цэцэрлэгийн 60 төрлийн таних тэмдэг, сургуулийн нэрийн стикер багц, усны сав болон хувцасны
                  индүүддэг стикерүүд.
                </p>
                <div className="pt-2 flex flex-wrap gap-2.5">
                  <Link href="/stickers" className="wonder-btn-primary px-5 py-2.5 text-sm inline-flex items-center gap-1.5">
                    Стикерүүд үзэх <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link href="/create-sticker" className="wonder-btn-outline px-4 py-2.5 text-sm">
                    Өөрөө бүтээх
                  </Link>
                </div>
              </div>
              <div className="w-full sm:w-44 aspect-square rounded-3xl overflow-hidden border-4 border-white shadow-md shrink-0">
                <img
                  src="/images/products/bagts-tom-25000.jpg"
                  alt="Sticker House Mongolia стикер багц"
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
              </div>
            </div>
          </div>

          {/* Gift House USA Entrance */}
          <div className="relative rounded-[2rem] overflow-hidden border-2 border-[#FFB47C] bg-gradient-to-br from-[#FFF4EA] via-white to-[#FFF8E1] p-6 sm:p-8 shadow-lg group">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
              <div className="flex-1 space-y-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFB47C]/40 text-[#9B4316] text-xs font-extrabold">
                  <Plane className="w-3.5 h-3.5" /> GIFT HOUSE USA · LOS ANGELES
                </span>
                <h2 className="font-display font-black text-2xl sm:text-3xl text-[#27364D]">
                  АНУ-аас шууд онцгой бэлгүүд
                </h2>
                <p className="text-sm text-[#5A6B82] leading-relaxed">
                  KIKO MILANO, Victoria&apos;s Secret, Starbucks баярын бэлгийн багц болон Лос Анжелес дэлгүүрээс
                  LIVE захиалга (7–10 хоног).
                </p>
                <div className="pt-2 flex flex-wrap gap-2.5">
                  <Link
                    href="/gift-house"
                    className="wonder-btn-sun px-5 py-2.5 text-sm inline-flex items-center gap-1.5"
                  >
                    <Gift className="w-4 h-4" /> Gift House USA үзэх
                  </Link>
                  <Link href="/gift-house/usa-live-shopping" className="wonder-btn-outline px-4 py-2.5 text-sm">
                    LIVE захиалга
                  </Link>
                </div>
              </div>
              <div className="w-full sm:w-44 aspect-square rounded-3xl overflow-hidden border-4 border-white shadow-md shrink-0">
                <img
                  src="/images/gifthouse/kiko-milano-set.jpg"
                  alt="Gift House USA KIKO MILANO бэлгийн багц"
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. POPULAR STICKER COLLECTIONS — FLAGSHIP TANIH TEMDEG FIRST */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#5CA8D6]">Стикер цуглуулгууд</span>
            <h2 className="font-display font-black text-2xl sm:text-4xl text-[#27364D] mt-1">
              Хамгийн эрэлттэй ангиллууд
            </h2>
          </div>
          <Link
            href="/stickers"
            className="inline-flex items-center gap-1.5 font-display font-extrabold text-sm text-[#3E8EC2] hover:underline"
          >
            Бүх ангилал харах <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Flagship Spotlight Banner for Kindergarten ID Stickers */}
        <div className="mb-8 rounded-[2rem] bg-gradient-to-r from-[#FFF7DA] via-[#FFFDF2] to-[#E9F6FE] border-2 border-[#FFD76A] p-6 sm:p-8 shadow-md">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-[#FFD76A] text-[#27364D] text-xs font-black">
                  ★ ХАМГИЙН ЭРЭЛТТЭЙ ГОЛ БҮТЭЭГДЭХҮҮН
                </span>
                <span className="px-3 py-1 rounded-full bg-[#BFE8D0] text-[#155736] text-xs font-extrabold">
                  Анги хамт олноор -20%
                </span>
              </div>
              <h3 className="font-display font-black text-2xl sm:text-3xl text-[#27364D]">
                Цэцэрлэгийн хүүхдийн таних тэмдэг (60 өнгөлөг дүрс)
              </h3>
              <p className="text-sm sm:text-base text-[#4D6078] leading-relaxed">
                Хүүхэд бүр өөрийн шүүгээ, усны сав, аяга, гутал болон хувцсаа андууралгүй шууд таних долгиолсон
                захтай өнгөлөг таних тэмдэг. Усны хамгаалалттай болон хувцсанд индүүдэж наадаг 2 төрлөөр захиална.
              </p>
              <div className="flex flex-wrap gap-3 text-xs font-bold text-[#27364D]">
                <span className="inline-flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-full border border-slate-200">
                  <Droplets className="w-3.5 h-3.5 text-[#5CA8D6]" /> Усны хамгаалалттай
                </span>
                <span className="inline-flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-full border border-slate-200">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#1D7A4C]" /> Индүүдэж наадаг хувцасны төрөл
                </span>
                <span className="inline-flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-full border border-slate-200">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#E5A313]" /> 60 төрлийн дүрс
                </span>
              </div>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  href="/products/tsetserlegiin-tanih-temdeg"
                  className="wonder-btn-sun px-6 py-3 text-sm inline-flex items-center gap-2"
                >
                  Таних тэмдэг захиалах <ArrowRight className="w-4 h-4" />
                </Link>
                <Link href="/create-sticker?type=tanih-temdeg" className="wonder-btn-outline px-5 py-3 text-sm">
                  60 дүрснээс сонгож турших
                </Link>
              </div>
            </div>
            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              <img
                src="/images/products/tanih-temdeg-60-collection.jpg"
                alt="60 төрлийн таних тэмдэг"
                className="w-full aspect-square object-cover rounded-3xl border-4 border-white shadow-md"
              />
              <img
                src="/images/products/tanih-temdeg-waterbottle.jpg"
                alt="Усны сав дээрх таних тэмдэг"
                className="w-full aspect-square object-cover rounded-3xl border-4 border-white shadow-md"
              />
            </div>
          </div>
        </div>

        {/* Category Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {STICKER_CATEGORIES.slice(0, 8).map((cat) => (
            <Link
              key={cat.slug}
              href={`/stickers/${cat.slug}`}
              className="wonder-card overflow-hidden flex flex-col group"
            >
              <div className="aspect-[16/11] bg-[#F4F8FB] overflow-hidden relative">
                <img
                  src={cat.image}
                  alt={cat.label}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                {cat.isFlagship && (
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#FFD76A] text-[#27364D] text-[11px] font-black">
                    ГОЛ АНГИЛАЛ
                  </span>
                )}
              </div>
              <div className="p-4 flex-1 flex flex-col">
                <h3 className="font-display font-extrabold text-base text-[#27364D] group-hover:text-[#3E8EC2] transition">
                  {cat.label}
                </h3>
                <p className="text-xs text-[#5A6B82] mt-1 leading-relaxed">{cat.shortDesc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. CREATE YOUR OWN STICKER + CUSTOM PHOTO SPOTLIGHT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="rounded-[2.25rem] bg-[#27364D] text-white p-7 sm:p-10 lg:p-12 relative overflow-hidden shadow-xl">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -bottom-20 w-80 h-80 rounded-full bg-[#5CA8D6]/25 blur-3xl"
          />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-extrabold text-[#FFD76A]">
                <Palette className="w-4 h-4" /> ИНТЕРАКТИВ СТИКЕР БҮТЭЭГЧ
              </div>
              <h2 className="font-display font-black text-3xl sm:text-4xl leading-tight">
                Хүүхдийнхээ нэртэй стикерийг өөрөө зохиогоод шууд хараарай!
              </h2>
              <p className="text-sm sm:text-base text-[#CFE0F0] leading-relaxed">
                Дүрс, өнгө, үсгийн хэв маяг, хэмжээгээ сонгож бодит цагийн урьдчилсан харагдацыг шалгаарай. Эсвэл
                өөрийн зураг, хүүхдийнхээ зурсан зураг, байгууллагын логогоо илгээж хувийн стикер хийлгэх боломжтой!
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href="/create-sticker"
                  className="wonder-btn-sun px-6 py-3.5 text-sm sm:text-base inline-flex items-center gap-2"
                >
                  <Wand2 className="w-4 h-4" /> Өөрийн стикер бүтээх
                </Link>
                <Link
                  href="/create-sticker?mode=custom-photo"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white/12 hover:bg-white/20 border border-white/25 font-display font-extrabold text-sm sm:text-base text-white transition"
                >
                  <Camera className="w-4 h-4 text-[#BFE8D0]" /> Өөрийн зурагтай стикер захиалах
                </Link>
              </div>
            </div>
            <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
              <div className="rounded-3xl overflow-hidden border-2 border-white/20 bg-white/10 p-2">
                <img
                  src="/images/hero/decor-space-cats.png"
                  alt="Хүүхдийн стикер загварын санаа"
                  className="w-full aspect-square object-cover rounded-2xl"
                />
              </div>
              <div className="rounded-3xl overflow-hidden border-2 border-white/20 bg-white/10 p-2 mt-4">
                <img
                  src="/images/hero/decor-business-stickers.png"
                  alt="Өөрийн зураг болон лого стикер"
                  className="w-full aspect-square object-cover rounded-2xl"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. BROWSE BY THEME (ONLY THEMES WITH REAL PRODUCTS) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#5CA8D6]">Сэдвээр хайх</span>
          <h2 className="font-display font-black text-2xl sm:text-3xl text-[#27364D] mt-1">
            Хүүхдийнхээ дуртай сэдвийг сонгоорой
          </h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4">
          {activeThemes.map((t) => (
            <Link
              key={t.slug}
              href={`/stickers?theme=${t.slug}`}
              style={{ backgroundColor: t.bg, borderColor: t.border }}
              className="rounded-3xl border-2 p-4 sm:p-5 flex items-center gap-3 hover:-translate-y-1 transition shadow-sm"
            >
              <span className="text-2xl sm:text-3xl shrink-0" aria-hidden="true">
                {t.emoji}
              </span>
              <span className="font-display font-extrabold text-sm sm:text-base text-[#27364D] leading-snug">
                {t.label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 6. FEATURED PRODUCTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#5CA8D6]">Онцлох бүтээгдэхүүн</span>
            <h2 className="font-display font-black text-2xl sm:text-4xl text-[#27364D] mt-1">
              Хамгийн их захиалагддаг стикерүүд
            </h2>
          </div>
          <Link href="/stickers" className="inline-flex items-center gap-1.5 font-display font-extrabold text-sm text-[#3E8EC2] hover:underline">
            Бүх стикер үзэх <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 7. NEW ARRIVALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#1D7A4C]">Шинэ загварууд</span>
            <h2 className="font-display font-black text-2xl sm:text-3xl text-[#27364D] mt-1">Шинээр нэмэгдсэн</h2>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {newArrivals.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 8. GIFT HOUSE USA COLLECTIONS */}
      <section className="py-14 bg-gradient-to-b from-[#FFF6EE] to-[#FAFAF7] border-y border-[#FFB47C]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFB47C]/30 text-[#9B4316] text-xs font-extrabold">
                <Plane className="w-3.5 h-3.5" /> GIFT HOUSE USA BY STICKER HOUSE
              </span>
              <h2 className="font-display font-black text-2xl sm:text-4xl text-[#27364D] mt-2">
                АНУ-аас шууд бэлгийн цуглуулга
              </h2>
              <p className="text-sm text-[#5A6B82] mt-1">
                Лос Анжелес хотоос 7–10 хоногт хүргэгдэх баталгаатай оригинал бэлгүүд · Карго $10/кг
              </p>
            </div>
            <Link
              href="/gift-house"
              className="wonder-btn-sun px-5 py-2.5 text-sm inline-flex items-center gap-1.5 self-start sm:self-auto"
            >
              Gift House USA руу орох <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {giftHouseProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* 9. HOW TO ORDER PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#5CA8D6]">Хялбар захиалга</span>
          <h2 className="font-display font-black text-2xl sm:text-4xl text-[#27364D] mt-1">
            Хэрхэн захиалж, хэрхэн наах вэ?
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              step: '01',
              title: 'Загвар & Нэрээ сонго',
              desc: '60 таних тэмдэг эсвэл нэрийн стикерээс сонгоод хүүхдийн нэрээ бичнэ.',
              img: '/images/products/tanih-temdeg-60-collection.jpg',
              bg: '#E8F6FE',
            },
            {
              step: '02',
              title: 'Сагсанд нэмж захиал',
              desc: 'Бүртгүүлэхгүйгээр зочноор эсвэл бүртгэлээрээ 1 минутад захиална.',
              img: '/images/products/bagts-jijig-15000.jpg',
              bg: '#FFF6D8',
            },
            {
              step: '03',
              title: 'Усанд тэсвэртэй наалт',
              desc: 'Харандаа, усны сав, хоолны саванд наагаад шууд угааж хэрэглэнэ.',
              img: '/images/guides/waterproof-bottle-wash.jpg',
              bg: '#E7F8EF',
            },
            {
              step: '04',
              title: '15 сек индүүдээд бэлэн',
              desc: 'Хувцасны стикерийг гэрийн индүүгээр 10–15 секунд дарж наана.',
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

      {/* 10. OFFICIAL SOCIAL MEDIA GALLERY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#5CA8D6]">
              @stickerhousemongolia
            </span>
            <h2 className="font-display font-black text-2xl sm:text-3xl text-[#27364D] mt-1">
              Албан ёсны сошиал галлерей
            </h2>
          </div>
          <a
            href="https://www.facebook.com/stickerhousemongolia"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-display font-extrabold text-sm text-[#3E8EC2] hover:underline"
          >
            Facebook хуудсаар зочлох <ExternalLink className="w-4 h-4" />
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

      {/* 11. FAQ ACCORDION */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <div className="text-center mb-8">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#5CA8D6]">Түгээмэл асуултууд</span>
          <h2 className="font-display font-black text-2xl sm:text-4xl text-[#27364D] mt-1">
            Эцэг эхчүүдийн хамгийн их асуудаг асуултууд
          </h2>
        </div>
        <FaqAccordion items={faqItems} />
      </section>
    </div>
  );
}
