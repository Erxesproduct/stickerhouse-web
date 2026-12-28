import type { Metadata } from 'next';
import './globals.css';
import { StoreProvider } from '@/components/StoreProvider';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { getSetting } from '@/lib/catalog';

export const metadata: Metadata = {
  title: 'Sticker House Mongolia & Gift House USA — The Little Wonder World',
  description:
    'Хүүхэд бүрийн өөрийн гэсэн гайхамшигт ертөнц — Цэцэрлэгийн хүүхдийн 60 төрлийн таних тэмдэг, усны хамгаалалттай нэрийн стикер болон АНУ-ын Gift House USA онцгой бэлгүүд.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const notice = getSetting<{ enabled: boolean; badge: string; text: string; subtext?: string }>('operational_notice', {
    enabled: true,
    badge: 'Мэдэгдэл',
    text: 'Sticker House Mongolia & Gift House USA нэгдсэн дэлгүүр.',
  });

  const contact = getSetting<{
    stickerPhone: string;
    giftHousePhone: string;
    email: string;
    location: string;
    facebookUrl: string;
    instagramUrl: string;
    hours: string;
  }>('contact', {
    stickerPhone: '8817-8700',
    giftHousePhone: '7250-1116',
    email: 'stickerhousemongolia@gmail.com',
    location: 'Лос Анжелес (АНУ) & Улаанбаатар (Монгол)',
    facebookUrl: 'https://www.facebook.com/stickerhousemongolia',
    instagramUrl: 'https://www.instagram.com/stickerhousemongolia',
    hours: 'Даваа–Бямба',
  });

  return (
    <html lang="mn">
      <body className="min-h-screen flex flex-col bg-[#FAFAF7] text-[#27364D] antialiased">
        <StoreProvider>
          {notice.enabled && (
            <div className="bg-[#27364D] text-[#FAFAF7] text-xs sm:text-[13px] py-2 px-4">
              <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#FFD76A] text-[#27364D] font-bold text-[11px] shrink-0">
                  {notice.badge || 'Мэдэгдэл'}
                </span>
                <span className="text-[#E9F4FC] leading-snug">{notice.text}</span>
              </div>
            </div>
          )}
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer contact={contact} />
        </StoreProvider>
      </body>
    </html>
  );
}
