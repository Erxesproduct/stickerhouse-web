'use client';

import React, { useEffect, useRef, useState } from 'react';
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
  Layers,
  Menu,
  Package,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
  User,
  Wand2,
  X,
} from 'lucide-react';
import { useStore } from './StoreProvider';

type DropdownKey = 'products' | 'business' | 'custom' | null;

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
    desc: 'Дүрс, фонт, өнгө сонгон бодит цагаар турших',
    icon: Wand2,
  },
  {
    href: '/create-sticker?mode=custom-photo&preset=logo',
    label: 'Лого болон захиалгат загвар',
    desc: 'Байгууллага, брэндийн файлаа илгээж санал авах',
    icon: Briefcase,
  },
];

export function Navbar() {
  const pathname = usePathname();
  const { cartCount, wishlistIds, user, openSearch } = useStore();
  const [openDropdown, setOpenDropdown] = useState<DropdownKey>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<DropdownKey>('products');
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelClose = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleClose = () => {
    cancelClose();
    closeTimerRef.current = setTimeout(() => setOpenDropdown(null), 150);
  };

  const openMenu = (key: DropdownKey) => {
    cancelClose();
    setOpenDropdown(key);
  };

  useEffect(() => {
    setOpenDropdown(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      cancelClose();
    };
  }, []);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const isProductsActive =
    isActive('/stickers') || (pathname.startsWith('/products/') && !pathname.includes('baiguullagiin-logo-stiker-b2b'));
  const isBusinessActive =
    pathname.includes('corporate-b2b') || pathname.includes('baiguullagiin-logo-stiker-b2b');
  const isCustomActive = isActive('/create-sticker');

  const navLinkClass = (active: boolean) =>
    `px-2 2xl:px-3 py-2 rounded-full text-[12.5px] 2xl:text-[13.5px] font-display font-extrabold whitespace-nowrap inline-flex items-center gap-1 transition ${
      active
        ? 'bg-[#E6F4FC] text-[#1D5B85] border border-[#BFE3F8]'
        : 'text-[#27364D] hover:bg-white hover:text-[#3E8EC2]'
    }`;

  return (
    <header className="sticky top-0 z-40 wonder-glass border-b border-[#27364D]/10 shadow-[0_4px_20px_rgba(39,54,77,0.05)]">
      <div className="max-w-[1380px] mx-auto px-3 sm:px-4 h-16 sm:h-[74px] flex items-center justify-between gap-1.5 2xl:gap-2">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0 group min-w-0">
          <div className="relative w-9 h-9 rounded-2xl overflow-hidden border-2 border-[#BFE3F8] shadow-sm group-hover:scale-105 transition shrink-0">
            <img src="/images/brand-logo.jpg" alt="Sticker House Mongolia" className="w-full h-full object-cover" />
          </div>
          <div className="leading-tight min-w-0">
            <span className="block font-display font-black text-[13.5px] sm:text-[14.5px] tracking-tight text-[#27364D] whitespace-nowrap">
              Sticker House
            </span>
            <span className="block text-[10.5px] font-extrabold tracking-wide text-[#3E8EC2] whitespace-nowrap">
              Mongolia
            </span>
          </div>
        </Link>

        {/* Desktop Main Navigation (7 exact items + hover dropdowns) */}
        <nav aria-label="Үндсэн цэс" className="hidden xl:flex items-center gap-0.5 2xl:gap-1 min-w-0">
          {/* 1. Нүүр */}
          <Link href="/" className={navLinkClass(isActive('/'))}>
            Нүүр
          </Link>

          {/* 2. Бүтээгдэхүүн (Rich Dropdown) */}
          <div
            className="relative"
            onMouseEnter={() => openMenu('products')}
            onMouseLeave={scheduleClose}
          >
            <Link
              href="/stickers"
              aria-expanded={openDropdown === 'products'}
              aria-haspopup="true"
              className={navLinkClass(isProductsActive || openDropdown === 'products')}
            >
              Бүтээгдэхүүн
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  openDropdown === 'products' ? 'rotate-180 text-[#3E8EC2]' : ''
                }`}
              />
            </Link>

            {openDropdown === 'products' && (
              <div
                onMouseEnter={cancelClose}
                onMouseLeave={scheduleClose}
                className="absolute left-0 top-full pt-2.5 z-50 w-[590px]"
              >
                <div className="bg-white rounded-3xl border-2 border-[#BFE3F8] shadow-2xl p-5 grid grid-cols-12 gap-4">
                  {/* Гол бүтээгдэхүүн */}
                  <div className="col-span-5 flex flex-col">
                    <p className="text-[11px] font-black uppercase tracking-wider text-[#B57B00] mb-2.5 flex items-center gap-1">
                      <Award className="w-3.5 h-3.5" /> Гол бүтээгдэхүүн
                    </p>
                    <Link
                      href="/products/tsetserlegiin-tanih-temdeg"
                      onClick={() => setOpenDropdown(null)}
                      className="flex-1 rounded-2xl bg-gradient-to-b from-[#FFF8DF] to-[#FFFDF5] border-2 border-[#FFD76A] p-3 flex flex-col gap-2.5 hover:shadow-md hover:-translate-y-0.5 transition group"
                    >
                      <div className="aspect-[16/11] rounded-xl overflow-hidden border border-white shadow-sm">
                        <img
                          src="/images/products/tanih-temdeg-60-collection.jpg"
                          alt="Цэцэрлэгийн хүүхдийн таних тэмдэг"
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        />
                      </div>
                      <div>
                        <p className="font-display font-black text-sm text-[#27364D] leading-snug group-hover:text-[#1D5B85]">
                          Цэцэрлэгийн хүүхдийн таних тэмдэг
                        </p>
                        <p className="text-xs text-[#5A6B82] mt-1 leading-relaxed">
                          60 өнгөлөг дүрс · Усны хамгаалалттай &amp; Хувцасны индүүддэг төрөл.
                        </p>
                      </div>
                      <span className="mt-auto inline-flex items-center gap-1 text-xs font-extrabold text-[#B57B00]">
                        Дэлгэрэнгүй үзэх <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </Link>
                  </div>

                  {/* Бусад бүтээгдэхүүн */}
                  <div className="col-span-7 flex flex-col">
                    <p className="text-[11px] font-black uppercase tracking-wider text-[#5CA8D6] mb-2.5">
                      Бусад бүтээгдэхүүн
                    </p>
                    <div className="space-y-1.5 flex-1">
                      {OTHER_PRODUCTS.map((item) => {
                        const Icon = item.icon;
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setOpenDropdown(null)}
                            className="flex items-start gap-3 p-2.5 rounded-2xl hover:bg-[#F2F9FE] transition group"
                          >
                            <div className="w-9 h-9 rounded-xl bg-[#E8F6FE] text-[#3E8EC2] flex items-center justify-center shrink-0 group-hover:bg-[#5CA8D6] group-hover:text-white transition">
                              <Icon className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <p className="font-display font-extrabold text-[13.5px] text-[#27364D] group-hover:text-[#1D5B85]">
                                {item.label}
                              </p>
                              <p className="text-xs text-[#5A6B82] leading-snug mt-0.5">{item.desc}</p>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                    <div className="pt-2.5 mt-2 border-t border-slate-100">
                      <Link
                        href="/stickers"
                        onClick={() => setOpenDropdown(null)}
                        className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#3E8EC2] hover:underline"
                      >
                        Бүх бүтээгдэхүүнийг харах <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 3. Байгууллагад (B2B Dropdown) */}
          <div
            className="relative"
            onMouseEnter={() => openMenu('business')}
            onMouseLeave={scheduleClose}
          >
            <Link
              href="/products/baiguullagiin-logo-stiker-b2b"
              aria-expanded={openDropdown === 'business'}
              aria-haspopup="true"
              className={navLinkClass(isBusinessActive || openDropdown === 'business')}
            >
              Байгууллагад
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  openDropdown === 'business' ? 'rotate-180 text-[#3E8EC2]' : ''
                }`}
              />
            </Link>

            {openDropdown === 'business' && (
              <div
                onMouseEnter={cancelClose}
                onMouseLeave={scheduleClose}
                className="absolute left-0 top-full pt-2.5 z-50 w-[370px]"
              >
                <div className="bg-white rounded-3xl border-2 border-[#BFE3F8] shadow-2xl p-4 space-y-2">
                  <p className="text-[11px] font-black uppercase tracking-wider text-[#5CA8D6] px-2 pt-1">
                    Байгууллагын стикер үйлчилгээ (B2B)
                  </p>
                  {BUSINESS_SERVICES.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpenDropdown(null)}
                        className="flex items-start gap-3 p-2.5 rounded-2xl hover:bg-[#F2F9FE] transition group"
                      >
                        <div className="w-9 h-9 rounded-xl bg-[#EAEFF5] text-[#27364D] flex items-center justify-center shrink-0 group-hover:bg-[#27364D] group-hover:text-[#FFD76A] transition">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-display font-extrabold text-[13.5px] text-[#27364D] group-hover:text-[#1D5B85]">
                            {item.label}
                          </p>
                          <p className="text-xs text-[#5A6B82] leading-snug mt-0.5">{item.desc}</p>
                        </div>
                      </Link>
                    );
                  })}
                  <div className="pt-2 border-t border-slate-100">
                    <Link
                      href="/products/baiguullagiin-logo-stiker-b2b#quote-form"
                      onClick={() => setOpenDropdown(null)}
                      className="wonder-btn-sun w-full py-2.5 px-4 text-xs inline-flex items-center justify-center gap-1.5"
                    >
                      Үнийн санал авах <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 4. Өөрийн загвараар (Custom Design Dropdown) */}
          <div
            className="relative"
            onMouseEnter={() => openMenu('custom')}
            onMouseLeave={scheduleClose}
          >
            <Link
              href="/create-sticker"
              aria-expanded={openDropdown === 'custom'}
              aria-haspopup="true"
              className={navLinkClass(isCustomActive || openDropdown === 'custom')}
            >
              Өөрийн загвараар
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  openDropdown === 'custom' ? 'rotate-180 text-[#3E8EC2]' : ''
                }`}
              />
            </Link>

            {openDropdown === 'custom' && (
              <div
                onMouseEnter={cancelClose}
                onMouseLeave={scheduleClose}
                className="absolute left-0 top-full pt-2.5 z-50 w-[350px]"
              >
                <div className="bg-white rounded-3xl border-2 border-[#BFE3F8] shadow-2xl p-4 space-y-1.5">
                  <p className="text-[11px] font-black uppercase tracking-wider text-[#5CA8D6] px-2 pt-1">
                    Захиалгат стикер бүтээгч
                  </p>
                  {CUSTOM_DESIGN_LINKS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpenDropdown(null)}
                        className="flex items-start gap-3 p-2.5 rounded-2xl hover:bg-[#FFFDF2] transition group"
                      >
                        <div className="w-9 h-9 rounded-xl bg-[#FFF6D8] text-[#B57B00] flex items-center justify-center shrink-0 group-hover:bg-[#FFD76A] group-hover:text-[#27364D] transition">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-display font-extrabold text-[13.5px] text-[#27364D] group-hover:text-[#1D5B85]">
                            {item.label}
                          </p>
                          <p className="text-xs text-[#5A6B82] leading-snug mt-0.5">{item.desc}</p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* 5. Захиалгын заавар */}
          <Link href="/how-to-order" className={navLinkClass(isActive('/how-to-order'))}>
            Захиалгын заавар
          </Link>

          {/* 6. Бидний тухай */}
          <Link href="/about" className={navLinkClass(isActive('/about'))}>
            Бидний тухай
          </Link>

          {/* 7. Холбоо барих */}
          <Link href="/contact" className={navLinkClass(isActive('/contact'))}>
            Холбоо барих
          </Link>
        </nav>

        {/* Right Actions + Prominent Flagship CTA */}
        <div className="flex items-center gap-1 2xl:gap-1.5 shrink-0">
          {/* Prominent Flagship Ordering CTA */}
          <Link
            href="/products/tsetserlegiin-tanih-temdeg"
            className="hidden md:inline-flex items-center gap-1.5 h-9 px-3 2xl:px-4 rounded-full wonder-btn-sun text-[12px] 2xl:text-[12.5px] whitespace-nowrap shrink-0"
          >
            <Award className="w-3.5 h-3.5 shrink-0" />
            Таних тэмдэг захиалах
          </Link>

          <button
            type="button"
            onClick={openSearch}
            aria-label="Хайлт"
            className="w-8.5 h-8.5 sm:w-9 sm:h-9 rounded-full bg-white border border-slate-200/80 flex items-center justify-center text-[#27364D] hover:border-[#5CA8D6] hover:text-[#3E8EC2] transition"
          >
            <Search className="w-4 h-4" />
          </button>

          <Link
            href="/wishlist"
            aria-label="Хадгалсан бараа"
            className="hidden sm:flex xl:hidden 2xl:flex relative w-9 h-9 rounded-full bg-white border border-slate-200/80 items-center justify-center text-[#27364D] hover:border-[#F39A91] hover:text-[#D45E53] transition"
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
            className="hidden sm:inline-flex items-center justify-center gap-1 h-8.5 sm:h-9 px-2 2xl:px-2.5 rounded-full bg-white border border-slate-200/80 text-xs font-display font-extrabold text-[#27364D] hover:border-[#5CA8D6] transition"
          >
            {user?.role === 'admin' ? (
              <ShieldCheck className="w-4 h-4 text-[#5CA8D6]" />
            ) : (
              <User className="w-4 h-4 text-[#5CA8D6]" />
            )}
            <span className="hidden 2xl:inline max-w-18 truncate">
              {user ? (user.role === 'admin' ? 'Админ' : user.fullName.split(' ')[0]) : 'Нэвтрэх'}
            </span>
          </Link>

          <Link
            href="/cart"
            aria-label="Сагс"
            className="relative inline-flex items-center gap-1 h-8.5 sm:h-9 px-2 sm:px-2.5 rounded-full bg-[#27364D] text-white font-display font-extrabold text-xs hover:bg-[#1C2A3E] transition shadow-sm"
          >
            <ShoppingBag className="w-4 h-4 text-[#FFD76A]" />
            <span
              data-testid="cart-badge"
              className="min-w-5 h-5 px-1 rounded-full bg-[#FFD76A] text-[#27364D] text-[11px] font-black flex items-center justify-center"
            >
              {cartCount}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Цэс нээх"
            aria-expanded={mobileOpen}
            className="xl:hidden w-9 h-9 rounded-full bg-white border border-slate-200/80 flex items-center justify-center text-[#27364D]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Clean Expandable Accordion Drawer */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-slate-200/80 bg-[#FAFAF7] px-4 py-4 shadow-2xl max-h-[calc(100vh-4.5rem)] overflow-y-auto space-y-3">
          {/* Prominent Flagship CTA at Top of Mobile Menu */}
          <Link
            href="/products/tsetserlegiin-tanih-temdeg"
            onClick={() => setMobileOpen(false)}
            className="wonder-btn-sun w-full py-3 px-4 text-sm inline-flex items-center justify-center gap-2 shadow-sm"
          >
            <Award className="w-4 h-4" />
            Таних тэмдэг захиалах
          </Link>

          <div className="space-y-1.5">
            {/* Нүүр */}
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className={`block px-4 py-2.5 rounded-2xl font-display font-extrabold text-sm ${
                isActive('/') ? 'bg-[#E6F4FC] text-[#1D5B85]' : 'bg-white text-[#27364D] border border-slate-100'
              }`}
            >
              Нүүр
            </Link>

            {/* Accordion 1: Бүтээгдэхүүн */}
            <div className="rounded-2xl bg-white border border-slate-200/70 overflow-hidden">
              <div className="flex items-center justify-between">
                <Link
                  href="/stickers"
                  onClick={() => setMobileOpen(false)}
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
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2.5 p-2 rounded-xl bg-[#FFF8DF] border border-[#FFD76A]"
                  >
                    <img
                      src="/images/products/tanih-temdeg-60-collection.jpg"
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
                      onClick={() => setMobileOpen(false)}
                      className="block px-3 py-2 rounded-xl bg-white text-xs font-bold text-[#27364D] hover:bg-[#E8F6FE]"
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
                  onClick={() => setMobileOpen(false)}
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
                      onClick={() => setMobileOpen(false)}
                      className="block px-3 py-2 rounded-xl bg-white text-xs font-bold text-[#27364D]"
                    >
                      {item.label}
                    </Link>
                  ))}
                  <Link
                    href="/products/baiguullagiin-logo-stiker-b2b#quote-form"
                    onClick={() => setMobileOpen(false)}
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
                  onClick={() => setMobileOpen(false)}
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
                      onClick={() => setMobileOpen(false)}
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
                onClick={() => setMobileOpen(false)}
                className="text-center px-2.5 py-2.5 rounded-2xl bg-white border border-slate-100 font-display font-extrabold text-xs text-[#27364D]"
              >
                Захиалгын заавар
              </Link>
              <Link
                href="/about"
                onClick={() => setMobileOpen(false)}
                className="text-center px-2.5 py-2.5 rounded-2xl bg-white border border-slate-100 font-display font-extrabold text-xs text-[#27364D]"
              >
                Бидний тухай
              </Link>
              <Link
                href="/contact"
                onClick={() => setMobileOpen(false)}
                className="text-center px-2.5 py-2.5 rounded-2xl bg-white border border-slate-100 font-display font-extrabold text-xs text-[#27364D]"
              >
                Холбоо барих
              </Link>
            </div>
          </div>

          {/* Utility Row */}
          <div className="pt-2 border-t border-slate-200/70 grid grid-cols-3 gap-2">
            <Link
              href="/wishlist"
              onClick={() => setMobileOpen(false)}
              className="text-center px-3 py-2 rounded-full bg-white border border-slate-200 text-xs font-extrabold text-[#27364D]"
            >
              Хадгалсан ({wishlistIds.length})
            </Link>
            <Link
              href="/account"
              onClick={() => setMobileOpen(false)}
              className="text-center px-3 py-2 rounded-full bg-white border border-slate-200 text-xs font-extrabold text-[#27364D]"
            >
              {user ? user.fullName.split(' ')[0] : 'Нэвтрэх'}
            </Link>
            <Link
              href="/track-order"
              onClick={() => setMobileOpen(false)}
              className="text-center px-3 py-2 rounded-full bg-[#E8F6FE] border border-[#BFE3F8] text-xs font-extrabold text-[#1D5B85]"
            >
              Шалгах
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
