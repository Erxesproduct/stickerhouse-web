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
  department: 'sticker-house';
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
    label: 'Цэцэрлэгийн хүүхдийн таних тэмдэг',
    shortDesc: '60 өнгөлөг дүрс · Усны хамгаалалттай & Индүүддэг хувцасны төрөл',
    image: '/images/products/tanih-temdeg-60-collection.jpg',
    accent: '#FFD76A',
    isFlagship: true,
  },
  {
    slug: 'name-stickers',
    label: 'Хувийн нэртэй стикер',
    shortDesc: 'Трактор, Хөлбөмбөг, Эрвээхэй, Ганц эвэрт болон хүүхдийн нэртэй загварууд',
    image: '/images/products/name-tractor-pair.jpg',
    accent: '#BFE8D0',
    isFlagship: false,
  },
  {
    slug: 'waterproof-labels',
    label: 'Усны хамгаалалттай стикер',
    shortDesc: 'Усны сав, хоолны сав, аяга угаахад хуурахгүй бат бөх винил',
    image: '/images/products/lunchbox-waterproof-uyanga.jpg',
    accent: '#5CA8D6',
    isFlagship: false,
  },
  {
    slug: 'iron-on-labels',
    label: 'Хувцасны индүүддэг стикер',
    shortDesc: 'Хувцасны таних тэмдэг & нэр — гэрийн индүүгээр 10–15 сек дарж наана',
    image: '/images/guides/tanih-temdeg-iron-guide.jpg',
    accent: '#D9D1F2',
    isFlagship: false,
  },
  {
    slug: 'sticker-packs',
    label: 'Бусад стикерийн загвар',
    shortDesc: 'Жижиг & Том багц, Хосолсон багц, Сургуулийн иж бүрдэл, Хуанли & Стикер ном',
    image: '/images/products/bagts-tom-25000.jpg',
    accent: '#BFE3F8',
    isFlagship: false,
  },
  {
    slug: 'corporate-b2b',
    label: 'Байгууллагын стикер (B2B)',
    shortDesc: 'Лого стикер, савлагааны шошго, A5 хуудас (Хас Банк, Viral Agency г.м.)',
    image: '/images/products/b2b-xacbank-a5.jpg',
    accent: '#27364D',
    isFlagship: false,
  },
] as const;

export const SYMBOL_THEME_FILTERS = [
  { slug: 'all', label: 'Бүх 75 дүрс' },
  { slug: 'mongolian-heritage', label: '1. Монгол ахуй, үндэсний (16)' },
  { slug: 'nature-animals', label: '2. Байгаль, амьтны ертөнц (25)' },
  { slug: 'fruits-veggies', label: '3. Жимс, хүнсний ногоо (15)' },
  { slug: 'vehicles-toys', label: '4. Тээврийн хэрэгсэл ба тоглоом (19)' },
] as const;

export const SYMBOL_CATEGORY_GROUPS = [
  {
    theme: 'mongolian-heritage',
    title: '1. Монгол ахуй, үндэсний онцлогтой тэмдэгтүүд',
    subgroups: [
      { label: 'Таван хошуу малын төл', from: 1, to: 5 },
      { label: 'Үндэсний хэрэглэл', from: 6, to: 11 },
      { label: 'Монгол хувцас, гоёл', from: 12, to: 14 },
      { label: 'Уламжлалт хүнс', from: 15, to: 16 },
    ],
  },
  {
    theme: 'nature-animals',
    title: '2. Байгаль, амьтны ертөнц',
    subgroups: [
      { label: 'Зэрлэг амьтад', from: 17, to: 24 },
      { label: 'Шувуу, шавж', from: 25, to: 31 },
      { label: 'Ургамал, байгалийн үзэгдэл', from: 32, to: 41 },
    ],
  },
  {
    theme: 'fruits-veggies',
    title: '3. Жимс, хүнсний ногоо',
    subgroups: [
      { label: 'Жимс', from: 42, to: 50 },
      { label: 'Хүнсний ногоо', from: 51, to: 56 },
    ],
  },
  {
    theme: 'vehicles-toys',
    title: '4. Тээврийн хэрэгсэл ба тоглоом',
    subgroups: [
      { label: 'Тээврийн хэрэгсэл', from: 57, to: 65 },
      { label: 'Тоглоом, эд зүйлс', from: 66, to: 75 },
    ],
  },
] as const;

export const SYMBOL_COLOR_COMBOS = [
  { id: 'default', label: 'Анхдагч өнгө', hex: '#FFD76A', bg: '#FFFBEB', text: '#27364D' },
  { id: 'blue', label: 'Цэнхэр', hex: '#2563EB', bg: '#EFF6FF', text: '#1D4ED8' },
  { id: 'red', label: 'Улаан', hex: '#DC2626', bg: '#FEF2F2', text: '#B91C1C' },
  { id: 'yellow', label: 'Шар', hex: '#EAB308', bg: '#FEFCE8', text: '#A16207' },
  { id: 'green', label: 'Ногоон', hex: '#16A34A', bg: '#F0FDF4', text: '#15803D' },
  { id: 'purple', label: 'Нил ягаан', hex: '#7C3AED', bg: '#F5F3FF', text: '#6D28D9' },
  { id: 'orange', label: 'Улбар шар', hex: '#EA580C', bg: '#FFF7ED', text: '#C2410C' },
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
  available: { label: 'Тогтмол үнээр захиална', tone: 'green', canAddToCart: true },
  limited_stock: { label: 'Хязгаарлагдмал үлдэгдэл', tone: 'amber', canAddToCart: true },
  quote_only: { label: 'Үнийн санал авах', tone: 'blue', canAddToCart: false },
  preorder: { label: 'Урьдчилсан захиалга', tone: 'blue', canAddToCart: true },
  special_order: { label: 'Тусгай захиалга', tone: 'blue', canAddToCart: true },
  temporarily_unavailable: { label: 'Түр захиалга хаалттай', tone: 'slate', canAddToCart: false },
  sold_out: { label: 'Дууссан', tone: 'red', canAddToCart: false },
  discontinued: { label: 'Худалдаанаас гарсан', tone: 'slate', canAddToCart: false },
};

export const ORDER_STATUS_LABELS: Record<string, { label: string; stepIndex: number; desc: string }> = {
  received: { label: 'Захиалга бүртгэгдсэн', stepIndex: 0, desc: 'Таны захиалга системд амжилттай бүртгэгдлээ.' },
  confirming: { label: 'Баталгаажуулж байна', stepIndex: 1, desc: 'Менежер төлбөр болон захиалгын мэдээллийг шалгаж байна.' },
  preparing: { label: 'Бэлтгэж / Хэвлэж байна', stepIndex: 2, desc: 'Таны стикерийг бэлтгэж, хэвлэж байна.' },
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
  if (amount === null || amount === undefined) return 'Үнийн санал авах';
  return `${new Intl.NumberFormat('mn-MN').format(Math.round(amount))}₮`;
}

export function isFixedPriceProduct(product: Pick<ProductRecord, 'priceMnt' | 'availability'>): boolean {
  return (
    product.priceMnt !== null &&
    product.priceMnt > 0 &&
    product.availability !== 'quote_only' &&
    product.availability !== 'sold_out' &&
    product.availability !== 'discontinued' &&
    product.availability !== 'temporarily_unavailable'
  );
}
