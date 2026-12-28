'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ArrowRight,
  Award,
  Briefcase,
  Camera,
  ChevronDown,
  Droplets,
  Flame,
  Heart,
  Home,
  Info,
  Layers,
  Menu,
  Package,
  Phone,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
  Truck,
  User,
  Wand2,
  X,
} from 'lucide-react';
import { useStore } from './StoreProvider';

type AccordionKey = 'products' | 'business' | 'custom' | null;

const OTHER_PRODUCTS = [
  {
    href: '/stickers/name-stickers',
    label: 'Хувийн нэртэй стикер',
    desc: 'Хүүхдийн нэр, ангитай олон загвар',
    icon: Tag,
  },
  {
    href: '/stickers/waterproof-labels',
    label: 'Усны хамгаалалттай стикер',
    desc: 'Усны сав, хоолны сав, аяга угаахад хуурахгүй',
    icon: Droplets,
  },
  {
    href: '/stickers/iron-on-labels',
    label: 'Хувцасны индүүддэг стикер',
    desc: 'Гэрийн индүүгээр 10–15 сек дарж наана',
    icon: Flame,
  },
  {
    href: '/stickers/sticker-packs',
    label: 'Бусад стикерийн загвар',
    desc: 'Жижиг/Том багц, Хосолсон багц, Сургуулийн багц',
    icon: Package,
  },
];

const BUSINESS_SERVICES = [
  {
    href: '/products/baiguullagiin-logo-stiker-b2b#logo',
    label: 'Байгууллагын лого стикер',
    desc: 'Хүрээ дагуу зүсэлттэй винил лого стикер',
    icon: Briefcase,
  },
  {
    href: '/products/baiguullagiin-logo-stiker-b2b#packaging',
    label: 'Барааны болон савлагааны шошго',
    desc: 'Бүтээгдэхүүн, хайрцаг, сав баглаа боодлын наалт',
    icon: Layers,
  },
  {
    href: '/products/baiguullagiin-logo-stiker-b2b#custom-print',
    label: 'Захиалгат хэвлэл, стикер',
    desc: 'A5 стикер хуудас, кампанит ажлын бөөн хэвлэл',
    icon: Sparkles,
  },
];

const CUSTOM_DESIGN_LINKS = [
  {
    href: '/create-sticker?mode=custom-photo',
    label: 'Өөрийн зурагтай стикер',
    desc: 'Хүүхдийн зураг, дуртай зургаа оруулж захиалах',
    icon: Camera,
  },
  {
    href: '/create-sticker?mode=designer',
    label: 'Өөрийн нэр, бичвэртэй стикер',
    desc: '75 дүрс, фонт, өнгө сонгон бодит цагаар турших',
    icon: Wand2,
  },
  {
    href: '/create-sticker?mode=custom-photo&preset=logo',
    label: 'Лого болон захиалгат загвар',
    desc: 'Байгууллага, брэндийн файлаа илгээж санал авах',
    icon: Briefcase,
  },
];

const TOP_QUICK_LINKS = [
  { href: '/', label: 'Нүүр', icon: Home },
  { href: '/tanih-temdeg', label: '75 таних тэмдэг', icon: Award },
  { href: '/how-to-order', label: 'Захиалгын заавар', icon: Info },
  { href: '/about', label: 'Бидний тухай', icon: Sparkles },
  { href: '/contact', label: 'Холбоо барих', icon: Phone },
  { href: '/track-order', label: 'Захиалга шалгах', icon: Truck },
];

export function Navbar() {
  const pathname = usePathname();
  const { cartCount, wishlistIds, user, openSearch } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<AccordionKey>('products');

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-40 wonder-glass border-b border-[#27364D]/10 shadow-[0_4px_20px_rgba(39,54,77,0.05)]">
      {/* 3-Column Balanced Header: Brand (Left) | Big Centered Menu Button (Center) | Actions (Right) */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 sm:h-[78px] grid grid-cols-[1fr_auto_1fr] items-center gap-1.5 sm:gap-3">
        {/* LEFT: Brand Logo */}
        <div className="justify-self-start min-w-0 max-w-full overflow-hidden">
          <Link href="/" className="inline-flex items-center gap-1.5 sm:gap-2.5 group min-w-0 max-w-full">
            <div className="relative w-8 h-8 sm:w-11 sm:h-11 rounded-2xl overflow-hidden border-2 border-[#BFE3F8] shadow-sm group-hover:scale-105 transition shrink-0">
              <img src="/images/brand-logo.jpg" alt="Sticker House Mongolia" className="w-full h-full object-cover" />
            </div>
            <div className="leading-[1.1] min-w-0">
              <span className="block font-display font-black text-[12px] min-[400px]:text-[13px] sm:text-base tracking-tight text-[#27364D] sm:whitespace-nowrap">
                Sticker House
              </span>
              <span className="hidden sm:block text-[11px] font-extrabold tracking-wide text-[#3E8EC2] whitespace-nowrap mt-0.5">
                Mongolia
              </span>
            </div>
          </Link>
        </div>

        {/* CENTER: Big, Clean, Prominent Hamburger Menu Button */}
        <div className="justify-self-center shrink-0">
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? 'Цэс хаах' : 'Үндсэн цэс нээх'}
            aria-expanded={menuOpen}
            aria-controls="main-centered-menu"
            className={`inline-flex items-center justify-center gap-2.5 w-11 h-11 sm:w-auto sm:h-13 sm:px-7 rounded-full border-2 font-display font-black text-sm sm:text-base transition-all duration-200 cursor-pointer shadow-sm ${
              menuOpen
                ? 'bg-[#27364D] border-[#27364D] text-white shadow-md scale-[1.02]'
                : 'bg-white border-[#27364D] text-[#27364D] hover:bg-[#EAF6FE] hover:border-[#3E8EC2] hover:text-[#1D5B85]'
            }`}
          >
            {menuOpen ? (
              <X className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2.5]" />
            ) : (
              <Menu className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2.5]" />
            )}
            <span className="hidden sm:inline">{menuOpen ? 'Хаах' : 'Цэс'}</span>
          </button>
        </div>

        {/* RIGHT: Prominent CTA + Utility Actions */}
        <div className="justify-self-end flex items-center gap-1.5 sm:gap-2">
          <Link
            href="/products/tsetserlegiin-tanih-temdeg"
            className="hidden lg:inline-flex items-center gap-1.5 h-10 px-4 rounded-full wonder-btn-sun text-xs sm:text-[13px] whitespace-nowrap shrink-0"
          >
            <Award className="w-4 h-4 shrink-0" />
            Таних тэмдэг захиалах
          </Link>

          <button
            type="button"
            onClick={openSearch}
            aria-label="Хайлт"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white border border-slate-200/80 flex items-center justify-center text-[#27364D] hover:border-[#5CA8D6] hover:text-[#3E8EC2] transition cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>

          <Link
            href="/wishlist"
            aria-label="Хадгалсан бараа"
            className="hidden md:flex relative w-10 h-10 rounded-full bg-white border border-slate-200/80 items-center justify-center text-[#27364D] hover:border-[#F39A91] hover:text-[#D45E53] transition"
          >
            <Heart className="w-4 h-4" />
            {wishlistIds.length > 0 && (
              <span className="absolute -top-1 -right-1 min-w-4.5 h-4.5 px-1 rounded-full bg-[#F39A91] text-white text-[11px] font-extrabold flex items-center justify-center">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          <Link
            href={user?.role === 'admin' ? '/admin' : '/account'}
            aria-label={user ? (user.role === 'admin' ? 'Админ самбар' : 'Миний булан') : 'Нэвтрэх'}
            className="hidden sm:inline-flex items-center justify-center gap-1.5 h-9 sm:h-10 px-2.5 sm:px-3 rounded-full bg-white border border-slate-200/80 text-xs font-display font-extrabold text-[#27364D] hover:border-[#5CA8D6] transition"
          >
            {user?.role === 'admin' ? (
              <ShieldCheck className="w-4 h-4 text-[#5CA8D6]" />
            ) : (
              <User className="w-4 h-4 text-[#5CA8D6]" />
            )}
            <span className="hidden xl:inline max-w-20 truncate">
              {user ? (user.role === 'admin' ? 'Админ' : user.fullName.split(' ')[0]) : 'Нэвтрэх'}
            </span>
          </Link>

          <Link
            href="/cart"
            aria-label="Сагс"
            className="relative inline-flex items-center gap-1.5 h-9 sm:h-10 px-2.5 sm:px-3 rounded-full bg-[#27364D] text-white font-display font-extrabold text-xs hover:bg-[#1C2A3E] transition shadow-sm"
          >
            <ShoppingBag className="w-4 h-4 text-[#FFD76A]" />
            <span
              data-testid="cart-badge"
              className="min-w-5 h-5 px-1 rounded-full bg-[#FFD76A] text-[#27364D] text-[11px] font-black flex items-center justify-center"
            >
              {cartCount}
            </span>
          </Link>
        </div>
      </div>

      {/* CENTERED MEGA-MENU PANEL (Desktop & Tablet) + CLEAN ACCORDION (Mobile) */}
      {menuOpen && (
        <>
          {/* Click-outside backdrop */}
          <div
            onClick={() => setMenuOpen(false)}
            aria-hidden="true"
            className="fixed inset-0 top-16 sm:top-[78px] bg-[#27364D]/35 backdrop-blur-[2px] z-30"
          />

          <nav
            id="main-centered-menu"
            aria-label="Үндсэн цэс"
            className="relative z-40 border-t border-[#BFE3F8]/80 bg-[#FAFAF7] shadow-2xl max-h-[calc(100vh-4.5rem)] overflow-y-auto"
          >
            {/* DESKTOP & TABLET CENTERED MEGA-MENU */}
            <div className="hidden md:block max-w-6xl mx-auto px-6 py-6 space-y-5">
              {/* Top Quick Row */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/80">
                <div className="flex flex-wrap items-center gap-1.5">
                  {TOP_QUICK_LINKS.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMenuOpen(false)}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-display font-extrabold transition ${
                          active
                            ? 'bg-[#27364D] text-white shadow-sm'
                            : 'bg-white border border-slate-200 text-[#27364D] hover:border-[#5CA8D6] hover:text-[#1D5B85]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        {item.label}
                      </Link>
                    );
                  })}
                </div>

                <Link
                  href="/products/tsetserlegiin-tanih-temdeg"
                  onClick={() => setMenuOpen(false)}
                  className="wonder-btn-sun px-5 py-2.5 text-sm inline-flex items-center gap-2 shrink-0"
                >
                  <Award className="w-4 h-4" />
                  Таних тэмдэг захиалах
                </Link>
              </div>

              {/* 3 Organized Category Columns */}
              <div className="grid grid-cols-12 gap-5">
                {/* Column 1 (5 cols): Бүтээгдэхүүн */}
                <div className="col-span-5 bg-white rounded-3xl border-2 border-[#BFE3F8] p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <Link
                      href="/stickers"
                      onClick={() => setMenuOpen(false)}
                      className="font-display font-black text-base text-[#27364D] hover:text-[#3E8EC2] inline-flex items-center gap-1.5"
                    >
                      Бүтээгдэхүүн <ArrowRight className="w-4 h-4 text-[#5CA8D6]" />
                    </Link>
                    <span className="text-[11px] font-black uppercase tracking-wider text-[#B57B00]">
                      Гол &amp; Бусад
                    </span>
                  </div>

                  {/* Flagship Highlight */}
                  <Link
                    href="/tanih-temdeg"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3.5 p-3 rounded-2xl bg-gradient-to-r from-[#FFF8DF] to-[#FFFDF5] border-2 border-[#FFD76A] hover:shadow-md transition group"
                  >
                    <img
                      src="/images/hero-tanih-temdeg-sheet.jpg"
                      alt="Цэцэрлэгийн хүүхдийн 75 төрлийн таних тэмдэг"
                      className="w-20 h-16 rounded-xl object-cover border border-white shadow-sm shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="inline-block text-[11px] font-black uppercase tracking-wider text-[#B57B00]">
                        ★ 75 монгол дүрс · Тусгай хуудас
                      </span>
                      <p className="font-display font-black text-sm text-[#27364D] leading-snug group-hover:text-[#1D5B85]">
                        Цэцэрлэгийн хүүхдийн таних тэмдэг
                      </p>
                      <p className="text-[11px] text-[#5A6B82] mt-0.5">5 ангиллаар 75 дүрс харах &amp; сонгох →</p>
                    </div>
                  </Link>

                  <div className="space-y-1">
                    {OTHER_PRODUCTS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMenuOpen(false)}
                          className="flex items-start gap-2.5 p-2 rounded-2xl hover:bg-[#F2F9FE] transition group"
                        >
                          <div className="w-8 h-8 rounded-xl bg-[#E8F6FE] text-[#3E8EC2] flex items-center justify-center shrink-0 group-hover:bg-[#5CA8D6] group-hover:text-white transition">
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-display font-extrabold text-[13px] text-[#27364D] group-hover:text-[#1D5B85]">
                              {item.label}
                            </p>
                            <p className="text-[11px] text-[#5A6B82] leading-snug">{item.desc}</p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>

                {/* Column 2 (4 cols): Байгууллагад */}
                <div className="col-span-4 bg-white rounded-3xl border-2 border-slate-200/80 p-5 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <Link
                      href="/products/baiguullagiin-logo-stiker-b2b"
                      onClick={() => setMenuOpen(false)}
                      className="font-display font-black text-base text-[#27364D] hover:text-[#3E8EC2] inline-flex items-center gap-1.5"
                    >
                      Байгууллагад (B2B) <ArrowRight className="w-4 h-4 text-[#5CA8D6]" />
                    </Link>

                    <div className="space-y-1.5">
                      {BUSINESS_SERVICES.map((item) => {
                        const Icon = item.icon;
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMenuOpen(false)}
                            className="flex items-start gap-2.5 p-2.5 rounded-2xl hover:bg-[#F2F9FE] transition group"
                          >
                            <div className="w-8 h-8 rounded-xl bg-[#EAEFF5] text-[#27364D] flex items-center justify-center shrink-0 group-hover:bg-[#27364D] group-hover:text-[#FFD76A] transition">
                              <Icon className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <p className="font-display font-extrabold text-[13px] text-[#27364D] group-hover:text-[#1D5B85]">
                                {item.label}
                              </p>
                              <p className="text-[11px] text-[#5A6B82] leading-snug mt-0.5">{item.desc}</p>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>

                  <Link
                    href="/products/baiguullagiin-logo-stiker-b2b#quote-form"
                    onClick={() => setMenuOpen(false)}
                    className="wonder-btn-sun w-full py-2.5 px-4 text-xs inline-flex items-center justify-center gap-1.5"
                  >
                    Үнийн санал авах <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {/* Column 3 (3 cols): Өөрийн загвараар */}
                <div className="col-span-3 bg-white rounded-3xl border-2 border-slate-200/80 p-5 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <Link
                      href="/create-sticker"
                      onClick={() => setMenuOpen(false)}
                      className="font-display font-black text-base text-[#27364D] hover:text-[#3E8EC2] inline-flex items-center gap-1.5"
                    >
                      Өөрийн загвараар <ArrowRight className="w-4 h-4 text-[#E5A313]" />
                    </Link>

                    <div className="space-y-1.5">
                      {CUSTOM_DESIGN_LINKS.map((item) => {
                        const Icon = item.icon;
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMenuOpen(false)}
                            className="flex items-start gap-2.5 p-2.5 rounded-2xl hover:bg-[#FFFDF2] transition group"
                          >
                            <div className="w-8 h-8 rounded-xl bg-[#FFF6D8] text-[#B57B00] flex items-center justify-center shrink-0 group-hover:bg-[#FFD76A] group-hover:text-[#27364D] transition">
                              <Icon className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <p className="font-display font-extrabold text-[13px] text-[#27364D] group-hover:text-[#1D5B85]">
                                {item.label}
                              </p>
                              <p className="text-[11px] text-[#5A6B82] leading-snug mt-0.5">{item.desc}</p>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>

                  <Link
                    href="/create-sticker"
                    onClick={() => setMenuOpen(false)}
                    className="wonder-btn-primary w-full py-2.5 px-4 text-xs inline-flex items-center justify-center gap-1.5"
                  >
                    <Wand2 className="w-3.5 h-3.5" /> Бүтээгч нээх
                  </Link>
                </div>
              </div>
            </div>

            {/* MOBILE CLEAN EXPANDABLE ACCORDION */}
            <div className="md:hidden px-4 py-4 space-y-3">
              <Link
                href="/products/tsetserlegiin-tanih-temdeg"
                onClick={() => setMenuOpen(false)}
                className="wonder-btn-sun w-full py-3 px-4 text-sm inline-flex items-center justify-center gap-2 shadow-sm"
              >
                <Award className="w-4 h-4" />
                Таних тэмдэг захиалах
              </Link>

              <div className="space-y-1.5">
                <div className="grid grid-cols-2 gap-1.5">
                  <Link
                    href="/"
                    onClick={() => setMenuOpen(false)}
                    className={`block text-center px-3 py-2.5 rounded-2xl font-display font-extrabold text-sm ${
                      isActive('/') ? 'bg-[#E6F4FC] text-[#1D5B85]' : 'bg-white text-[#27364D] border border-slate-100'
                    }`}
                  >
                    Нүүр
                  </Link>
                  <Link
                    href="/tanih-temdeg"
                    onClick={() => setMenuOpen(false)}
                    className={`block text-center px-3 py-2.5 rounded-2xl font-display font-extrabold text-sm ${
                      isActive('/tanih-temdeg')
                        ? 'bg-[#FFF4CC] text-[#8F5B00] border border-[#FFD76A]'
                        : 'bg-[#FFFDF2] text-[#27364D] border border-[#FFD76A]/80'
                    }`}
                  >
                    75 таних тэмдэг
                  </Link>
                </div>

                {/* Accordion 1: Бүтээгдэхүүн */}
                <div className="rounded-2xl bg-white border border-slate-200/70 overflow-hidden">
                  <div className="flex items-center justify-between">
                    <Link
                      href="/stickers"
                      onClick={() => setMenuOpen(false)}
                      className="flex-1 px-4 py-2.5 font-display font-extrabold text-sm text-[#27364D]"
                    >
                      Бүтээгдэхүүн
                    </Link>
                    <button
                      type="button"
                      onClick={() => setMobileSection((s) => (s === 'products' ? null : 'products'))}
                      aria-label="Бүтээгдэхүүн дэлгэх"
                      className="px-4 py-2.5 text-[#5CA8D6]"
                    >
                      <ChevronDown className={`w-4 h-4 transition-transform ${mobileSection === 'products' ? 'rotate-180' : ''}`} />
                    </button>
                  </div>
                  {mobileSection === 'products' && (
                    <div className="px-3 pb-3 pt-1 space-y-1.5 border-t border-slate-100 bg-[#FAFAF7]">
                      <Link
                        href="/products/tsetserlegiin-tanih-temdeg"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 p-2 rounded-xl bg-[#FFF8DF] border border-[#FFD76A]"
                      >
                        <img
                          src="/images/hero-tanih-temdeg-sheet.jpg"
                          alt="Цэцэрлэгийн хүүхдийн таних тэмдэг"
                          className="w-10 h-10 rounded-lg object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <span className="block text-[11px] font-black text-[#B57B00]">ГОЛ БҮТЭЭГДЭХҮҮН</span>
                          <span className="block text-xs font-extrabold text-[#27364D] truncate">
                            Цэцэрлэгийн хүүхдийн таних тэмдэг
                          </span>
                        </div>
                      </Link>
                      {OTHER_PRODUCTS.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMenuOpen(false)}
                          className="block px-3 py-2 rounded-xl bg-white text-xs font-bold text-[#27364D]"
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                {/* Accordion 2: Байгууллагад */}
                <div className="rounded-2xl bg-white border border-slate-200/70 overflow-hidden">
                  <div className="flex items-center justify-between">
                    <Link
                      href="/products/baiguullagiin-logo-stiker-b2b"
                      onClick={() => setMenuOpen(false)}
                      className="flex-1 px-4 py-2.5 font-display font-extrabold text-sm text-[#27364D]"
                    >
                      Байгууллагад
                    </Link>
                    <button
                      type="button"
                      onClick={() => setMobileSection((s) => (s === 'business' ? null : 'business'))}
                      aria-label="Байгууллагад дэлгэх"
                      className="px-4 py-2.5 text-[#5CA8D6]"
                    >
                      <ChevronDown className={`w-4 h-4 transition-transform ${mobileSection === 'business' ? 'rotate-180' : ''}`} />
                    </button>
                  </div>
                  {mobileSection === 'business' && (
                    <div className="px-3 pb-3 pt-1 space-y-1.5 border-t border-slate-100 bg-[#FAFAF7]">
                      {BUSINESS_SERVICES.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMenuOpen(false)}
                          className="block px-3 py-2 rounded-xl bg-white text-xs font-bold text-[#27364D]"
                        >
                          {item.label}
                        </Link>
                      ))}
                      <Link
                        href="/products/baiguullagiin-logo-stiker-b2b#quote-form"
                        onClick={() => setMenuOpen(false)}
                        className="block text-center px-3 py-2 rounded-xl bg-[#27364D] text-[#FFD76A] text-xs font-extrabold"
                      >
                        Үнийн санал авах
                      </Link>
                    </div>
                  )}
                </div>

                {/* Accordion 3: Өөрийн загвараар */}
                <div className="rounded-2xl bg-white border border-slate-200/70 overflow-hidden">
                  <div className="flex items-center justify-between">
                    <Link
                      href="/create-sticker"
                      onClick={() => setMenuOpen(false)}
                      className="flex-1 px-4 py-2.5 font-display font-extrabold text-sm text-[#27364D]"
                    >
                      Өөрийн загвараар
                    </Link>
                    <button
                      type="button"
                      onClick={() => setMobileSection((s) => (s === 'custom' ? null : 'custom'))}
                      aria-label="Өөрийн загвараар дэлгэх"
                      className="px-4 py-2.5 text-[#5CA8D6]"
                    >
                      <ChevronDown className={`w-4 h-4 transition-transform ${mobileSection === 'custom' ? 'rotate-180' : ''}`} />
                    </button>
                  </div>
                  {mobileSection === 'custom' && (
                    <div className="px-3 pb-3 pt-1 space-y-1.5 border-t border-slate-100 bg-[#FAFAF7]">
                      {CUSTOM_DESIGN_LINKS.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMenuOpen(false)}
                          className="block px-3 py-2 rounded-xl bg-white text-xs font-bold text-[#27364D]"
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                {/* Static Links */}
                <div className="grid grid-cols-3 gap-1.5">
                  <Link
                    href="/how-to-order"
                    onClick={() => setMenuOpen(false)}
                    className="text-center px-2 py-2.5 rounded-2xl bg-white border border-slate-100 font-display font-extrabold text-xs text-[#27364D]"
                  >
                    Захиалгын заавар
                  </Link>
                  <Link
                    href="/about"
                    onClick={() => setMenuOpen(false)}
                    className="text-center px-2 py-2.5 rounded-2xl bg-white border border-slate-100 font-display font-extrabold text-xs text-[#27364D]"
                  >
                    Бидний тухай
                  </Link>
                  <Link
                    href="/contact"
                    onClick={() => setMenuOpen(false)}
                    className="text-center px-2 py-2.5 rounded-2xl bg-white border border-slate-100 font-display font-extrabold text-xs text-[#27364D]"
                  >
                    Холбоо барих
                  </Link>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200/70 grid grid-cols-3 gap-2">
                <Link
                  href="/wishlist"
                  onClick={() => setMenuOpen(false)}
                  className="text-center px-3 py-2 rounded-full bg-white border border-slate-200 text-xs font-extrabold text-[#27364D]"
                >
                  Хадгалсан ({wishlistIds.length})
                </Link>
                <Link
                  href="/account"
                  onClick={() => setMenuOpen(false)}
                  className="text-center px-3 py-2 rounded-full bg-white border border-slate-200 text-xs font-extrabold text-[#27364D]"
                >
                  {user ? user.fullName.split(' ')[0] : 'Нэвтрэх'}
                </Link>
                <Link
                  href="/track-order"
                  onClick={() => setMenuOpen(false)}
                  className="text-center px-3 py-2 rounded-full bg-[#E8F6FE] border border-[#BFE3F8] text-xs font-extrabold text-[#1D5B85]"
                >
                  Шалгах
                </Link>
              </div>
            </div>
          </nav>
        </>
      )}
    </header>
  );
}
