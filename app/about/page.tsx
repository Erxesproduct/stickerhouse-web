import React from 'react';
import Link from 'next/link';
import { Award, ExternalLink, Gift, Heart, Plane, Sparkles } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-12">
      {/* Hero */}
      <section className="rounded-[2.25rem] bg-gradient-to-br from-[#E8F6FE] via-white to-[#FFF7DA] border-2 border-[#BFE3F8] p-7 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#BFE3F8] text-xs font-extrabold text-[#3E8EC2]">
            <Sparkles className="w-3.5 h-3.5 text-[#E5A313]" /> THE LITTLE WONDER WORLD
          </span>
          <h1 className="font-display font-black text-3xl sm:text-4xl text-[#27364D]">
            Sticker House Mongolia &amp; Gift House USA
          </h1>
          <p className="text-sm sm:text-base text-[#4D6078] leading-relaxed">
            <strong>Sticker House Mongolia</strong> нь Монголын хүүхэд багачууд болон эцэг эхчүүдэд зориулан
            цэцэрлэгийн хүүхдийн 60 төрлийн таних тэмдэг, усны хамгаалалттай нэрийн стикер, сургуулийн хэрэгслийн
            иж бүрэн багц болон байгууллагын брэнд стикер бүтээдэг албан ёсны брэнд юм.
          </p>
          <p className="text-sm sm:text-base text-[#4D6078] leading-relaxed">
            Үүсгэн байгуулагчдын зүгээс АНУ-ын Лос Анжелес хотоос <strong>Gift House USA by Sticker House</strong>{' '}
            салбар дэлгүүрийг давхар ажиллуулж, АНУ-ын оригинал бэлгийн багц болон LIVE худалдан авалтын үйлчилгээг
            нэгдсэн орчинд хүргэж байна.
          </p>
        </div>
        <div className="lg:col-span-5 grid grid-cols-2 gap-3">
          <img
            src="/images/products/tanih-temdeg-60-collection.jpg"
            alt="Sticker House 60 таних тэмдэг"
            className="w-full aspect-square object-cover rounded-3xl border-4 border-white shadow-md"
          />
          <img
            src="/images/gifthouse/usa-live-shopping.jpg"
            alt="Gift House USA Los Angeles"
            className="w-full aspect-square object-cover rounded-3xl border-4 border-white shadow-md mt-4"
          />
        </div>
      </section>

      {/* Verified Values */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="wonder-card p-6 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#FFF6D8] text-[#B57B00] flex items-center justify-center">
            <Award className="w-6 h-6" />
          </div>
          <h2 className="font-display font-extrabold text-lg text-[#27364D]">Хүүхэд бүрийн онцлогт</h2>
          <p className="text-sm text-[#5A6B82] leading-relaxed">
            Хүү, охин бүх хүүхдэд тохирох 60 төрлийн өнгөлөг таних тэмдэг, трактор, хөлбөмбөг, эрвээхэй, ганц эвэрт,
            амьтад зэрэг олон загвар.
          </p>
        </div>

        <div className="wonder-card p-6 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#E5F7EE] text-[#1D7A4C] flex items-center justify-center">
            <Heart className="w-6 h-6" />
          </div>
          <h2 className="font-display font-extrabold text-lg text-[#27364D]">Бодит туршлага &amp; Чанар</h2>
          <p className="text-sm text-[#5A6B82] leading-relaxed">
            Усны сав угаахад хуурахгүй винил, хувцсанд индүүдэж наадаг бат бөх материал. Мөн Хас Банк, Viral Agency
            зэрэг байгууллагуудтай хамтран ажилласан туршлагатай.
          </p>
        </div>

        <div className="wonder-card p-6 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#FFF0E2] text-[#B85626] flex items-center justify-center">
            <Plane className="w-6 h-6" />
          </div>
          <h2 className="font-display font-extrabold text-lg text-[#27364D]">АНУ-аас шууд бэлэг</h2>
          <p className="text-sm text-[#5A6B82] leading-relaxed">
            Gift House USA салбар нь Лос Анжелес хотоос 7–10 хоногт агаарын каргогоор оригинал гоо сайхан, баярын
            бэлгийн хайрцгуудыг хүргэдэг.
          </p>
        </div>
      </section>

      {/* Official Links */}
      <section className="rounded-[2rem] bg-[#27364D] text-white p-7 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <h2 className="font-display font-black text-2xl">Албан ёсны сувгууд</h2>
          <p className="text-sm text-[#C7D7E8]">
            Манай бүтээгдэхүүний бодит зураг, шинэ загваруудыг албан ёсны Facebook болон Instagram хуудаснаас дагаарай.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a
            href="https://www.facebook.com/stickerhousemongolia"
            target="_blank"
            rel="noopener noreferrer"
            className="wonder-btn-sun px-5 py-3 text-sm inline-flex items-center gap-1.5"
          >
            Facebook <ExternalLink className="w-4 h-4" />
          </a>
          <a
            href="https://www.instagram.com/stickerhousemongolia"
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-3 rounded-full bg-white/15 hover:bg-white/25 font-display font-extrabold text-sm inline-flex items-center gap-1.5 transition"
          >
            Instagram <ExternalLink className="w-4 h-4" />
          </a>
          <Link
            href="/contact"
            className="px-5 py-3 rounded-full bg-[#5CA8D6] font-display font-extrabold text-sm inline-flex items-center gap-1.5"
          >
            <Gift className="w-4 h-4" /> Холбоо барих
          </Link>
        </div>
      </section>
    </div>
  );
}
