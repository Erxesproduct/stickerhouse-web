import React from 'react';
import Link from 'next/link';
import { Facebook, Instagram, Mail, MapPin, Phone, Sparkles } from 'lucide-react';

interface FooterProps {
  contact: {
    stickerPhone: string;
    email: string;
    location: string;
    facebookUrl: string;
    instagramUrl: string;
    hours: string;
  };
}

export function Footer({ contact }: FooterProps) {
  return (
    <footer className="mt-10 bg-[#27364D] text-[#E6EFF7] relative overflow-hidden">
      <div className="h-2 w-full bg-gradient-to-r from-[#BFE3F8] via-[#FFD76A] via-50% to-[#BFE8D0]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {/* Brand Column */}
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <img
              src="/images/brand-logo.svg"
              alt="Sticker House Mongolia"
              className="w-11 h-11 rounded-2xl object-contain bg-white border-2 border-[#FFD76A]"
            />
            <div>
              <p className="font-display font-black text-lg text-white leading-tight">Sticker House</p>
              <p className="text-xs font-bold text-[#BFE3F8]">Mongolia</p>
            </div>
          </div>
          <p className="text-sm text-[#C7D7E8] leading-relaxed">
            Цэцэрлэгийн хүүхдийн 75 төрлийн монгол таних тэмдэг, усны хамгаалалттай нэрийн стикер, хувцасны индүүддэг
            стикер болон байгууллагын захиалгат лого хэвлэл.
          </p>
          <div className="flex items-center gap-2.5 pt-1">
            <a
              href={contact.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Sticker House Mongolia Facebook"
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-[#5CA8D6] flex items-center justify-center transition"
            >
              <Facebook className="w-4 h-4 text-white" />
            </a>
            <a
              href={contact.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Sticker House Mongolia Instagram"
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-[#F39A91] flex items-center justify-center transition"
            >
              <Instagram className="w-4 h-4 text-white" />
            </a>
          </div>
        </div>

        {/* Бүтээгдэхүүн */}
        <div>
          <h3 className="font-display font-extrabold text-white text-base mb-4 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#FFD76A]" />
            Бүтээгдэхүүн
          </h3>
          <ul className="space-y-2 text-sm text-[#C7D7E8]">
            <li>
              <Link href="/tanih-temdeg" className="hover:text-[#FFD76A] transition font-bold text-white">
                75 төрлийн таних тэмдэг үзэх
              </Link>
            </li>
            <li>
              <Link href="/products/tsetserlegiin-tanih-temdeg" className="hover:text-[#FFD76A] transition">
                Цэцэрлэгийн таних тэмдэг захиалах
              </Link>
            </li>
            <li>
              <Link href="/stickers/name-stickers" className="hover:text-[#FFD76A] transition">
                Хувийн нэртэй стикер
              </Link>
            </li>
            <li>
              <Link href="/stickers/waterproof-labels" className="hover:text-[#FFD76A] transition">
                Усны хамгаалалттай стикер
              </Link>
            </li>
            <li>
              <Link href="/stickers/iron-on-labels" className="hover:text-[#FFD76A] transition">
                Хувцасны индүүддэг стикер
              </Link>
            </li>
            <li>
              <Link href="/stickers/sticker-packs" className="hover:text-[#FFD76A] transition">
                Бусад стикерийн загвар
              </Link>
            </li>
            <li>
              <Link href="/products/baiguullagiin-logo-stiker-b2b" className="hover:text-[#FFD76A] transition">
                Байгууллагын стикер (B2B)
              </Link>
            </li>
          </ul>
        </div>

        {/* Тусламж & Үйлчилгээ */}
        <div>
          <h3 className="font-display font-extrabold text-white text-base mb-4">Захиалга &amp; Тусламж</h3>
          <ul className="space-y-2.5 text-sm text-[#C7D7E8]">
            <li>
              <Link href="/create-sticker" className="hover:text-[#FFD76A] transition">
                Өөрийн загвараар бүтээх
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
                <p className="text-white font-bold">Утас: {contact.stickerPhone}</p>
                <p className="text-xs text-[#BFE3F8]">{contact.hours}</p>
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
          <p>© {new Date().getFullYear()} Sticker House Mongolia. Бүх эрх хуулиар хамгаалагдсан.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/how-to-order#returns" className="hover:text-white transition">
              Буцаалт &amp; Нөхцөл
            </Link>
            <Link href="/how-to-order#privacy" className="hover:text-white transition">
              Нууцлалын бодлого
            </Link>
            <Link href="/contact" className="hover:text-white transition">
              Холбоо барих
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
