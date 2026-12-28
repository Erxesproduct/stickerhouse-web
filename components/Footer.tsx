import React from 'react';
import Link from 'next/link';
import { Facebook, Instagram, Mail, MapPin, Phone, Sparkles } from 'lucide-react';

interface FooterProps {
  contact: {
    stickerPhone: string;
    giftHousePhone: string;
    email: string;
    location: string;
    facebookUrl: string;
    instagramUrl: string;
    hours: string;
  };
}

export function Footer({ contact }: FooterProps) {
  return (
    <footer className="mt-20 bg-[#27364D] text-[#E6EFF7] relative overflow-hidden">
      {/* Playful colorful top wave bar */}
      <div className="h-2 w-full bg-gradient-to-r from-[#BFE3F8] via-[#FFD76A] via-50% to-[#BFE8D0]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand Column */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <img
              src="/images/brand-logo.jpg"
              alt="Sticker House Mongolia"
              className="w-12 h-12 rounded-2xl object-cover border-2 border-[#FFD76A]"
            />
            <div>
              <p className="font-display font-black text-lg text-white leading-tight">Sticker House</p>
              <p className="text-xs font-bold text-[#BFE3F8]">The Little Wonder World</p>
            </div>
          </div>
          <p className="text-sm text-[#C7D7E8] leading-relaxed">
            “Хүүхэд бүрийн өөрийн гэсэн гайхамшигт ертөнц” — Цэцэрлэгийн хүүхдийн 60 төрлийн таних тэмдэг, усны
            хамгаалалттай нэрийн стикер болон АНУ-аас шууд хүргэх Gift House USA онцгой бэлгүүд.
          </p>
          <div className="flex items-center gap-2.5 pt-1">
            <a
              href={contact.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Sticker House Facebook"
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-[#5CA8D6] flex items-center justify-center transition"
            >
              <Facebook className="w-4 h-4 text-white" />
            </a>
            <a
              href={contact.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Sticker House Instagram"
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-[#F39A91] flex items-center justify-center transition"
            >
              <Instagram className="w-4 h-4 text-white" />
            </a>
          </div>
        </div>

        {/* Sticker House Links */}
        <div>
          <h3 className="font-display font-extrabold text-white text-base mb-4 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#FFD76A]" />
            Sticker House
          </h3>
          <ul className="space-y-2.5 text-sm text-[#C7D7E8]">
            <li>
              <Link href="/stickers/tanih-temdeg" className="hover:text-[#FFD76A] transition">
                Цэцэрлэгийн таних тэмдэг (60 загвар)
              </Link>
            </li>
            <li>
              <Link href="/stickers/sticker-packs" className="hover:text-[#FFD76A] transition">
                Стикер багц (Том &amp; Жижиг)
              </Link>
            </li>
            <li>
              <Link href="/stickers/name-stickers" className="hover:text-[#FFD76A] transition">
                Нэрийн стикерүүд
              </Link>
            </li>
            <li>
              <Link href="/create-sticker" className="hover:text-[#FFD76A] transition">
                Өөрийн стикер бүтээх
              </Link>
            </li>
            <li>
              <Link href="/stickers/corporate-b2b" className="hover:text-[#FFD76A] transition">
                Байгууллагын B2B стикер
              </Link>
            </li>
          </ul>
        </div>

        {/* Gift House & Customer Links */}
        <div>
          <h3 className="font-display font-extrabold text-white text-base mb-4">Gift House &amp; Тусламж</h3>
          <ul className="space-y-2.5 text-sm text-[#C7D7E8]">
            <li>
              <Link href="/gift-house" className="hover:text-[#FFB47C] transition">
                Gift House USA дэлгүүр
              </Link>
            </li>
            <li>
              <Link href="/how-to-order" className="hover:text-[#BFE3F8] transition">
                Захиалгын болон наах заавар
              </Link>
            </li>
            <li>
              <Link href="/track-order" className="hover:text-[#BFE3F8] transition">
                Захиалга шалгах
              </Link>
            </li>
            <li>
              <Link href="/account" className="hover:text-[#BFE3F8] transition">
                Миний булан &amp; Захиалгын түүх
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-[#BFE3F8] transition">
                Бидний тухай
              </Link>
            </li>
            <li>
              <Link href="/admin" className="hover:text-[#BFE8D0] transition">
                Админ удирдлага
              </Link>
            </li>
          </ul>
        </div>

        {/* Verified Contacts */}
        <div>
          <h3 className="font-display font-extrabold text-white text-base mb-4">Холбоо барих</h3>
          <ul className="space-y-3 text-sm text-[#C7D7E8]">
            <li className="flex items-start gap-2.5">
              <Phone className="w-4 h-4 text-[#FFD76A] shrink-0 mt-0.5" />
              <div>
                <p className="text-white font-bold">Стикер захиалга: {contact.stickerPhone}</p>
                <p className="text-xs text-[#BFE3F8]">Gift House USA LIVE: {contact.giftHousePhone}</p>
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <Mail className="w-4 h-4 text-[#BFE8D0] shrink-0 mt-0.5" />
              <a href={`mailto:${contact.email}`} className="hover:text-white transition break-all">
                {contact.email}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#FFB47C] shrink-0 mt-0.5" />
              <span>{contact.location}</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Policy Strip */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#9BB0C8]">
          <p>© {new Date().getFullYear()} Sticker House Mongolia &amp; Gift House USA. Бүх эрх хуулиар хамгаалагдсан.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/how-to-order#returns" className="hover:text-white transition">
              Буцаалт &amp; Нөхцөл
            </Link>
            <Link href="/how-to-order#privacy" className="hover:text-white transition">
              Нууцлалын бодлого
            </Link>
            <Link href="/contact" className="hover:text-white transition">
              Санал хүсэлт
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
