import React from 'react';
import Link from 'next/link';
import { CheckCircle2, CreditCard, Droplets, Flame, Package, Plane, ShieldCheck, Wand2 } from 'lucide-react';

export default function HowToOrderPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-12">
      {/* Header */}
      <div className="rounded-[2.25rem] bg-gradient-to-r from-[#E8F6FE] via-white to-[#FFF7DA] border-2 border-[#BFE3F8] p-7 sm:p-10">
        <span className="text-xs font-extrabold uppercase tracking-wider text-[#5CA8D6]">Бүрэн гарын авлага</span>
        <h1 className="font-display font-black text-3xl sm:text-4xl text-[#27364D] mt-1">
          Захиалгын болон стикер наах заавар
        </h1>
        <p className="text-sm sm:text-base text-[#5A6B82] mt-2 max-w-2xl leading-relaxed">
          Sticker House Mongolia-ийн усны хамгаалалттай нэрийн стикер, хувцасны индүүддэг таних тэмдэг болон Gift
          House USA-ийн бэлгийг хэрхэн захиалж, зөв хэрэглэх 8 хэсэг бүхий дэлгэрэнгүй заавар.
        </p>
      </div>

      {/* Section 1 & 2: Ordering Steps & Customizer */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-white rounded-[2rem] border-2 border-slate-200/80 p-6 sm:p-8 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#E8F6FE] text-[#3E8EC2] flex items-center justify-center">
            <Package className="w-6 h-6" />
          </div>
          <h2 className="font-display font-black text-xl text-[#27364D]">1. Вэбээр захиалах алхмууд</h2>
          <ol className="space-y-2.5 text-sm text-[#4D6078] list-decimal list-inside leading-relaxed">
            <li>Цэцэрлэгийн таних тэмдэг, стикер багц эсвэл Gift House USA бүтээгдэхүүнээ сонгоно.</li>
            <li>Хүүхдийн нэр, анги, хүссэн дүрс болон багцын хэмжээгээ оруулна.</li>
            <li>Сагсанд нэмж, бүртгүүлэхгүйгээр (зочноор) эсвэл бүртгэлээрээ захиалгаа илгээнэ.</li>
            <li>Захиалгын дугаараар төлбөрөө шилжүүлсний дараа захиалга хэвлэлт/хүргэлтэд орно.</li>
          </ol>
        </section>

        <section className="bg-white rounded-[2rem] border-2 border-slate-200/80 p-6 sm:p-8 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#FFF6D8] text-[#B57B00] flex items-center justify-center">
            <Wand2 className="w-6 h-6" />
          </div>
          <h2 className="font-display font-black text-xl text-[#27364D]">2. Өөрийн стикер бүтээх &amp; Зураг илгээх</h2>
          <p className="text-sm text-[#4D6078] leading-relaxed">
            Та <Link href="/create-sticker" className="font-extrabold text-[#3E8EC2] underline">Өөрийн стикер бүтээх</Link>{' '}
            хэсгээр 60 төрлийн дүрс, фонт, өнгө сонгон урьдчилсан харагдацаа шууд шалгах боломжтой. Мөн өөрийн зураг
            эсвэл байгууллагын логогоо илгээж үнийн санал авч болно.
          </p>
        </section>
      </div>

      {/* Section 3, 4, 5: Illustrated Real Photo Guides */}
      <section className="space-y-6">
        <h2 className="font-display font-black text-2xl sm:text-3xl text-[#27364D]">
          3–5. Стикер наах албан ёсны зурагт зааврууд
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Iron-on guide */}
          <div className="bg-white rounded-[2rem] border-2 border-[#FFD76A] overflow-hidden flex flex-col">
            <img
              src="/images/guides/tanih-temdeg-iron-guide.jpg"
              alt="Индүүдэж наадаг хувцасны таних тэмдгийн заавар"
              className="w-full aspect-[4/3] object-cover"
            />
            <div className="p-6 space-y-2.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#B57B00]">
                <Flame className="w-4 h-4" /> Хувцасны индүүддэг стикер
              </span>
              <h3 className="font-display font-extrabold text-lg text-[#27364D]">10–15 секунд индүүдээд бэлэн</h3>
              <ul className="text-xs text-[#5A6B82] space-y-1.5 leading-relaxed">
                <li>• Индүүний уурыг унтрааж, дунд халуун дээр халаана.</li>
                <li>• Хувцасны тэгш хэсэгт стикерээ байрлуулж дээрээс нь цаас/нимгэн даавуу тавина.</li>
                <li>• 10–15 секунд чанга дарж индүүдээд, бүрэн хөрсний дараа дээд хальсыг хуулна.</li>
              </ul>
            </div>
          </div>

          {/* Waterproof bottle guide */}
          <div className="bg-white rounded-[2rem] border-2 border-[#BFE3F8] overflow-hidden flex flex-col">
            <img
              src="/images/guides/waterproof-bottle-wash.jpg"
              alt="Усны сав дээр усны хамгаалалттай стикер шалгах"
              className="w-full aspect-[4/3] object-cover"
            />
            <div className="p-6 space-y-2.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#3E8EC2]">
                <Droplets className="w-4 h-4" /> Усны хамгаалалттай стикер
              </span>
              <h3 className="font-display font-extrabold text-lg text-[#27364D]">Усны сав, аяга, хоолны сав</h3>
              <ul className="text-xs text-[#5A6B82] space-y-1.5 leading-relaxed">
                <li>• Наах гадаргуугаа хуурай, тосгүй, цэвэр байлгана.</li>
                <li>• Стикерээ наагаад хуруугаараа ирмэг дагуу сайтар дарж бэхэлнэ.</li>
                <li>• 12–24 цагийн дараа усны цоргон доор чөлөөтэй угаахад хуурахгүй.</li>
              </ul>
            </div>
          </div>

          {/* Pencil guide */}
          <div className="bg-white rounded-[2rem] border-2 border-[#BFE8D0] overflow-hidden flex flex-col">
            <img
              src="/images/guides/pencil-apply-guide-1.jpg"
              alt="Харандаа, хичээлийн хэрэгсэл дээр наах заавар"
              className="w-full aspect-[4/3] object-cover"
            />
            <div className="p-6 space-y-2.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1D7A4C]">
                <CheckCircle2 className="w-4 h-4" /> Харандаа &amp; Сургуулийн хэрэгсэл
              </span>
              <h3 className="font-display font-extrabold text-lg text-[#27364D]">Харандаа, бал, шугам дээр наах</h3>
              <ul className="text-xs text-[#5A6B82] space-y-1.5 leading-relaxed">
                <li>• 2.5×1.25см жижиг стикерийг харандааны уртын дагуу тэгшлэн наана.</li>
                <li>• Ном, дэвтэр болон цүнхэнд 5.5×2см том стикерийг наахад илүү тод харагдана.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Section 6 & 7: Shipping, Gift House USA & Payments */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-white rounded-[2rem] border-2 border-[#FFB47C]/60 p-6 sm:p-8 space-y-3">
          <h2 className="font-display font-black text-xl text-[#27364D] flex items-center gap-2">
            <Plane className="w-5 h-5 text-[#E57B35]" /> 6. Хүргэлт &amp; Gift House USA карго
          </h2>
          <ul className="space-y-2 text-sm text-[#4D6078] leading-relaxed">
            <li>• <strong>Sticker House (УБ хот):</strong> Хүргэлт 5,000₮ (Буухиа элч түүхэн тариф).</li>
            <li>• <strong>Gift House USA:</strong> Лос Анжелес хотоос Улаанбаатарт 7–10 хоногт агаарын каргогоор ирнэ.</li>
            <li>• <strong>Каргоны тариф:</strong> $10/кг (Монголд ирэхэд төлнө; KIKO багцын карго $10).</li>
            <li>• <strong>USA LIVE захиалга:</strong> Үйлчилгээний хураамж $10 · Утас: 7250-1116.</li>
          </ul>
        </section>

        <section className="bg-white rounded-[2rem] border-2 border-[#BFE3F8] p-6 sm:p-8 space-y-3">
          <h2 className="font-display font-black text-xl text-[#27364D] flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-[#3E8EC2]" /> 7. Төлбөрийн нөхцөл
          </h2>
          <ul className="space-y-2 text-sm text-[#4D6078] leading-relaxed">
            <li>• <strong>Банкны шилжүүлэг:</strong> Захиалгын дугаараа гүйлгээний утгад бичиж шилжүүлнэ.</li>
            <li>• <strong>QPay:</strong> Албан ёсны merchant API тохиргоо идэвхжсэний дараа шууд QR төлбөр ажиллана.</li>
            <li>• <strong>Үнийн саналтай бараа:</strong> Менежер тантай холбогдож баталгаажуулсны дараа төлбөр хийнэ.</li>
          </ul>
        </section>
      </div>

      {/* Section 8: Returns & Privacy Policy */}
      <section id="returns" className="bg-white rounded-[2rem] border-2 border-slate-200/80 p-6 sm:p-8 space-y-4">
        <h2 id="privacy" className="font-display font-black text-xl text-[#27364D] flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#1D7A4C]" /> 8. Буцаалт, солилцоо ба нууцлалын бодлого
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-[#4D6078] leading-relaxed">
          <div className="space-y-2">
            <p className="font-extrabold text-[#27364D]">Буцаалт &amp; Солилцоо</p>
            <p>
              Хүүхдийн хувийн нэр, зурагтай хэвлэгдсэн стикер нь захиалгын дагуу хийгддэг тул үйлдвэрлэлийн алдаа
              гарсан тохиолдолд үнэ төлбөргүй дахин хэвлэж өгнө. Захиалгаа баталгаажуулахаас өмнө нэрийн үсгийн
              алдааг сайтар шалгана уу.
            </p>
          </div>
          <div className="space-y-2">
            <p className="font-extrabold text-[#27364D]">Хэрэглэгчийн нууцлал</p>
            <p>
              Таны нэр, утас, хүргэлтийн хаяг болон байршуулсан зургийг зөвхөн захиалга гүйцэтгэх, хүргэлт хийх
              зорилгоор ашиглана. Бүртгэлийн нууц үгийг сервер дээр аюулгүй шифрлэн хадгална.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
