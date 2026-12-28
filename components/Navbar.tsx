'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Heart, Menu, Search, ShieldCheck, ShoppingBag, Sparkles, User, X } from 'lucide-react';
import { useStore } from './StoreProvider';

const NAV_LINKS = [
  { href: '/', label: 'Нүүр' },
  { href: '/stickers', label: 'Стикерүүд' },
  { href: '/create-sticker', label: 'Өөрийн стикер бүтээх' },
  { href: '/gift-house', label: 'Gift House USA' },
  { href: '/how-to-order', label: 'Захиалгын заавар' },
  { href: '/about', label: 'Бидний тухай' },
  { href: '/contact', label: 'Холбоо барих' },
];

export function Navbar() {
  const pathname = usePathname();
  const { cartCount, wishlistIds, user, openSearch } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-40 wonder-glass border-b border-[#27364D]/8">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 sm:h-18 flex items-center justify-between gap-2">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0 group min-w-0">
          <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-2xl overflow-hidden border-2 border-[#BFE3F8] shadow-sm group-hover:scale-105 transition shrink-0">
            <img src="/images/brand-logo.jpg" alt="Sticker House Mongolia" className="w-full h-full object-cover" />
          </div>
          <div className="leading-tight min-w-0">
            <span className="block font-display font-black text-sm sm:text-base tracking-tight text-[#27364D] whitespace-nowrap">
              Sticker House
            </span>
            <span className="block text-[11px] font-bold tracking-wide text-[#5CA8D6] whitespace-nowrap">
              &amp; Gift House USA
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Үндсэн цэс" className="hidden xl:flex items-center gap-0.5 2xl:gap-1">
          {NAV_LINKS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-2.5 2xl:px-3.5 py-2 rounded-full text-[12.5px] 2xl:text-[13.5px] font-display font-extrabold whitespace-nowrap transition ${
                  active
                    ? item.href === '/gift-house'
                      ? 'bg-[#FFF0E2] text-[#B85626] border border-[#FFB47C]'
                      : 'bg-[#E6F4FC] text-[#1E5C86] border border-[#BFE3F8]'
                    : 'text-[#27364D] hover:bg-white hover:text-[#3E8EC2]'
                }`}
              >
                {item.href === '/create-sticker' && <Sparkles className="w-3.5 h-3.5 inline mr-1 -mt-0.5 text-[#E5A313]" />}
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={openSearch}
            aria-label="Хайлт"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white border border-slate-200/80 flex items-center justify-center text-[#27364D] hover:border-[#5CA8D6] hover:text-[#3E8EC2] transition"
          >
            <Search className="w-4 h-4" />
          </button>

          <Link
            href="/wishlist"
            aria-label="Хадгалсан бараа"
            className="hidden sm:flex relative w-10 h-10 rounded-full bg-white border border-slate-200/80 items-center justify-center text-[#27364D] hover:border-[#F39A91] hover:text-[#D45E53] transition"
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
            aria-label="Хэрэглэгчийн булан"
            className="hidden sm:inline-flex items-center gap-1.5 h-10 px-3 rounded-full bg-white border border-slate-200/80 text-xs font-display font-extrabold text-[#27364D] hover:border-[#5CA8D6] transition"
          >
            {user?.role === 'admin' ? (
              <ShieldCheck className="w-4 h-4 text-[#5CA8D6]" />
            ) : (
              <User className="w-4 h-4 text-[#5CA8D6]" />
            )}
            <span className="max-w-20 truncate">
              {user ? (user.role === 'admin' ? 'Админ' : user.fullName.split(' ')[0]) : 'Нэвтрэх'}
            </span>
          </Link>

          <Link
            href="/cart"
            aria-label="Сагс"
            className="relative inline-flex items-center gap-1.5 h-9 sm:h-10 px-2.5 sm:px-3.5 rounded-full bg-[#27364D] text-white font-display font-extrabold text-xs sm:text-sm hover:bg-[#1C2A3E] transition shadow-sm"
          >
            <ShoppingBag className="w-4 h-4 text-[#FFD76A]" />
            <span className="hidden md:inline">Сагс</span>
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
            className="xl:hidden w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white border border-slate-200/80 flex items-center justify-center text-[#27364D]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Drawer */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-slate-200/70 bg-[#FAFAF7] px-4 py-4 shadow-xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`px-4 py-3 rounded-2xl font-display font-extrabold text-sm transition ${
                  isActive(item.href)
                    ? 'bg-[#E6F4FC] text-[#1E5C86] border border-[#BFE3F8]'
                    : 'bg-white text-[#27364D] border border-slate-100'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="mt-3 pt-3 border-t border-slate-200/70 flex flex-wrap gap-2">
            <Link
              href="/wishlist"
              onClick={() => setMobileOpen(false)}
              className="flex-1 text-center px-3 py-2.5 rounded-full bg-white border border-slate-200 text-xs font-extrabold text-[#27364D]"
            >
              Хадгалсан ({wishlistIds.length})
            </Link>
            <Link
              href="/account"
              onClick={() => setMobileOpen(false)}
              className="flex-1 text-center px-3 py-2.5 rounded-full bg-white border border-slate-200 text-xs font-extrabold text-[#27364D]"
            >
              {user ? user.fullName.split(' ')[0] : 'Нэвтрэх'}
            </Link>
            <Link
              href="/track-order"
              onClick={() => setMobileOpen(false)}
              className="w-full text-center px-4 py-2.5 rounded-full bg-[#FFD76A] text-xs font-extrabold text-[#27364D]"
            >
              Захиалга шалгах
            </Link>
            {user?.role === 'admin' && (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="w-full text-center px-4 py-2.5 rounded-full bg-[#27364D] text-white text-xs font-extrabold"
              >
                Админ самбар
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
