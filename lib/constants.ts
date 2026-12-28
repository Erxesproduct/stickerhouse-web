export type AvailabilityStatus =
  | 'available'
  | 'limited_stock'
  | 'quote_only'
  | 'preorder'
  | 'special_order'
  | 'temporarily_unavailable'
  | 'sold_out'
  | 'discontinued';

export interface PackageSizeOption {
  id: string;
  label: string;
  priceMnt: number | null;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductRecord {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  department: 'sticker-house' | 'gift-house';
  category: string;
  categoryLabel: string;
  theme: string;
  brand: string;
  description: string;
  priceMnt: number | null;
  priceUsd: number | null;
  cargoNote: string;
  priceStatus: 'verified' | 'historical' | 'unverified';
  priceNote: string;
  availability: AvailabilityStatus;
  stock: number;
  isFeatured: boolean;
  isNew: boolean;
  isFlagship: boolean;
  isCustomizable: boolean;
  sortOrder: number;
  images: string[];
  packageSizes: PackageSizeOption[];
  colors: string[];
  specs: ProductSpec[];
  sourceUrl: string;
  sourceDate: string;
}

export interface StickerDesignRecord {
  id: string;
  name: string;
  category: string;
  theme: string;
  emoji: string;
  colorHex: string;
  imageUrl: string;
  isKindergartenSymbol: boolean;
  active: boolean;
  sortOrder: number;
}

export const STICKER_CATEGORIES = [
  {
    slug: 'tanih-temdeg',
    label: 'Цэцэрлэгийн таних тэмдэг',
    shortDesc: '60 өнгөлөг дүрс · Усны хамгаалалттай + Индүүддэг · Ангид -20%',
    image: '/images/products/tanih-temdeg-60-collection.jpg',
    accent: '#FFD76A',
    isFlagship: true,
  },
  {
    slug: 'sticker-packs',
    label: 'Стикер багц (Том & Жижиг)',
    shortDesc: '34–64 ширхэгтэй иж бүрэн багцууд · 15,000₮–25,000₮*',
    image: '/images/products/bagts-tom-25000.jpg',
    accent: '#BFE3F8',
    isFlagship: false,
  },
  {
    slug: 'name-stickers',
    label: 'Нэрийн стикер',
    shortDesc: 'Трактор, Хөлбөмбөг, Эрвээхэй, Ганц эвэрт гэх мэт',
    image: '/images/products/name-tractor-pair.jpg',
    accent: '#BFE8D0',
    isFlagship: false,
  },
  {
    slug: 'school-sets',
    label: 'Сургуулийн багц',
    shortDesc: 'Харандаа, ном, дэвтэр, шугам, Donut багц',
    image: '/images/products/school-supplies-zolboo.jpg',
    accent: '#FFB47C',
    isFlagship: false,
  },
  {
    slug: 'waterproof-labels',
    label: 'Усны хамгаалалттай стикер',
    shortDesc: 'Усны сав, хоолны сав, аяга угаахад хуурахгүй',
    image: '/images/products/lunchbox-waterproof-uyanga.jpg',
    accent: '#5CA8D6',
    isFlagship: false,
  },
  {
    slug: 'iron-on-labels',
    label: 'Индүүддэг хувцасны стикер',
    shortDesc: 'Хувцасны таних тэмдэг & нэр — 15 сек индүүдээд бэлэн',
    image: '/images/guides/tanih-temdeg-iron-guide.jpg',
    accent: '#D9D1F2',
    isFlagship: false,
  },
  {
    slug: 'calendars-books',
    label: 'Хуанли & Стикер ном',
    shortDesc: 'Хүүхдийн ширээний хуанли ба стикерийн бэлгийн ном',
    image: '/images/products/sticker-book-gift.jpg',
    accent: '#F39A91',
    isFlagship: false,
  },
  {
    slug: 'corporate-b2b',
    label: 'Байгууллагын B2B стикер',
    shortDesc: 'A5 хуудас & лого стикер (Хас Банк, Viral Agency г.м.)',
    image: '/images/products/b2b-xacbank-a5.jpg',
    accent: '#27364D',
    isFlagship: false,
  },
] as const;

export const GIFT_HOUSE_CATEGORIES = [
  {
    slug: 'beauty-cosmetics',
    label: 'Гоо сайхан & Арчилгаа',
    shortDesc: 'KIKO MILANO болон АНУ-ын оригинал гоо сайхны багцууд',
    image: '/images/gifthouse/kiko-milano-set.jpg',
    accent: '#F39A91',
  },
  {
    slug: 'holiday-gift-boxes',
    label: 'Баярын бэлгийн багц',
    shortDesc: "Victoria's Secret, Starbucks, Бельги шоколадтай багц",
    image: '/images/gifthouse/vs-holiday-box.jpg',
    accent: '#FFD76A',
  },
  {
    slug: 'usa-live-shopping',
    label: 'АНУ LIVE Захиалга',
    shortDesc: 'Лос Анжелес дэлгүүрүүдээс шууд захиалах ($10 хураамж)',
    image: '/images/gifthouse/usa-live-shopping.jpg',
    accent: '#5CA8D6',
  },
] as const;

export const STICKER_THEMES = [
  { slug: 'kindergarten', label: 'Цэцэрлэг', emoji: '🎒', bg: '#FFF4CC', border: '#FFD76A' },
  { slug: 'school', label: 'Сургууль', emoji: '✏️', bg: '#E6F4FC', border: '#BFE3F8' },
  { slug: 'vehicles', label: 'Машин & Техник', emoji: '🚜', bg: '#FFE8D6', border: '#FFB47C' },
  { slug: 'sports', label: 'Спорт', emoji: '⚽', bg: '#E3F7EC', border: '#BFE8D0' },
  { slug: 'animals', label: 'Амьтад & Байгаль', emoji: '🦋', bg: '#EEEAFE', border: '#D9D1F2' },
  { slug: 'fantasy', label: 'Үлгэрийн ертөнц', emoji: '🦄', bg: '#FDE9E6', border: '#F39A91' },
  { slug: 'cute-food', label: 'Амттан', emoji: '🍩', bg: '#FFF4CC', border: '#FFB47C' },
  { slug: 'b2b', label: 'Байгууллага (B2B)', emoji: '🏢', bg: '#EAEFF5', border: '#5CA8D6' },
] as const;

export const AVAILABILITY_LABELS: Record<
  AvailabilityStatus,
  { label: string; tone: 'green' | 'amber' | 'blue' | 'slate' | 'red'; canAddToCart: boolean }
> = {
  available: { label: 'Захиалга авна', tone: 'green', canAddToCart: true },
  limited_stock: { label: 'Хязгаарлагдмал үлдэгдэл', tone: 'amber', canAddToCart: true },
  quote_only: { label: 'Үнийн санал авна', tone: 'blue', canAddToCart: false },
  preorder: { label: 'Урьдчилсан захиалга', tone: 'blue', canAddToCart: true },
  special_order: { label: 'Тусгай захиалга (АНУ)', tone: 'blue', canAddToCart: true },
  temporarily_unavailable: { label: 'Түр захиалга хаалттай', tone: 'slate', canAddToCart: false },
  sold_out: { label: 'Зарагдсан', tone: 'red', canAddToCart: false },
  discontinued: { label: 'Худалдаанаас гарсан', tone: 'slate', canAddToCart: false },
};

export const ORDER_STATUS_LABELS: Record<string, { label: string; stepIndex: number; desc: string }> = {
  received: { label: 'Захиалга бүртгэгдсэн', stepIndex: 0, desc: 'Таны захиалга системд амжилттай бүртгэгдлээ.' },
  confirming: { label: 'Баталгаажуулж байна', stepIndex: 1, desc: 'Менежер төлбөр болон захиалгын мэдээллийг шалгаж байна.' },
  preparing: { label: 'Бэлтгэж / Хэвлэж байна', stepIndex: 2, desc: 'Таны стикер эсвэл бэлгийн багцыг бэлтгэж байна.' },
  out_for_delivery: { label: 'Хүргэлтэд гарсан', stepIndex: 3, desc: 'Хүргэлтийн ажилтан таны хаяг руу гарсан байна.' },
  delivered: { label: 'Хүргэгдсэн', stepIndex: 4, desc: 'Захиалга амжилттай хүлээлгэн өгөгдлөө.' },
  cancelled: { label: 'Цуцлагдсан', stepIndex: -1, desc: 'Захиалга цуцлагдсан байна.' },
};

export const PAYMENT_STATUS_LABELS: Record<string, { label: string; tone: 'green' | 'amber' | 'red' | 'slate' }> = {
  unpaid: { label: 'Төлөгдөөгүй', tone: 'amber' },
  pending_verification: { label: 'Шалгагдаж байна', tone: 'amber' },
  paid: { label: 'Төлөгдсөн', tone: 'green' },
  failed: { label: 'Амжилтгүй', tone: 'red' },
  cancelled: { label: 'Цуцлагдсан', tone: 'slate' },
};

export function formatMnt(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) return 'Үнийн мэдээлэл авах';
  return `${new Intl.NumberFormat('mn-MN').format(Math.round(amount))}₮`;
}
