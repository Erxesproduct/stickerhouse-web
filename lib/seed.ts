import crypto from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';

function hashPasswordSync(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function seedDatabase(db: DatabaseSync) {
  const existingAdmin = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'admin'").get() as { count: number };
  if (existingAdmin.count === 0) {
    db.prepare(
      `INSERT OR IGNORE INTO users (id, full_name, phone, email, password_hash, role, addresses_json)
       VALUES (?, ?, ?, ?, ?, 'admin', '[]')`
    ).run(
      'admin-stickerhouse-001',
      'Sticker House Админ',
      '88178700',
      'admin@stickerhouse.mn',
      hashPasswordSync('StickerAdmin2026!')
    );
  }

  const migrated = db.prepare("SELECT value_json FROM site_settings WHERE key = 'stickerhouse_v3_mongolian_75'").get() as
    | { value_json: string }
    | undefined;

  if (!migrated) {
    // Clean any legacy Gift House USA products & upgrade to 75 authentic Mongolian kindergarten symbols
    db.prepare("DELETE FROM products WHERE department = 'gift-house'").run();
    db.prepare('DELETE FROM sticker_designs').run();
    seedProducts(db, true);
    seedDesigns(db);
    seedSettings(db, true);
    db.prepare("INSERT OR REPLACE INTO site_settings (key, value_json) VALUES ('stickerhouse_v3_mongolian_75', ?)").run(
      JSON.stringify({ migratedAt: new Date().toISOString(), version: 3 })
    );
    return;
  }

  const existingProducts = db.prepare('SELECT COUNT(*) as count FROM products').get() as { count: number };
  if (existingProducts.count === 0) {
    seedProducts(db, false);
  }

  const existingDesigns = db.prepare('SELECT COUNT(*) as count FROM sticker_designs').get() as { count: number };
  if (existingDesigns.count === 0) {
    seedDesigns(db);
  }

  const existingSettings = db.prepare('SELECT COUNT(*) as count FROM site_settings').get() as { count: number };
  if (existingSettings.count <= 1) {
    seedSettings(db, false);
  }
}

function seedProducts(db: DatabaseSync, replaceExisting: boolean) {
  const products = [
    {
      id: 'prod-tanih-temdeg',
      slug: 'tsetserlegiin-tanih-temdeg',
      name: 'Цэцэрлэгийн хүүхдийн таних тэмдэг (75 монгол дүрс)',
      subtitle: 'Монгол ахуй, байгаль, жимс ногоо, тээвэр & орчин үеийн хосолсон хэлбэр',
      department: 'sticker-house',
      category: 'tanih-temdeg',
      category_label: 'Цэцэрлэгийн хүүхдийн таних тэмдэг',
      theme: 'kindergarten',
      brand: 'Sticker House Mongolia',
      description:
        'Sticker House Mongolia-ийн гол бүтээгдэхүүн! Монгол ахуй, таван хошуу малын төл, байгаль амьтан, жимс ногоо, тээврийн хэрэгсэл ба тоглоомын 75 төрлийн таних тэмдэг. Мөн олон хүүхэдтэй ангид дүрс давхцахаас сэргийлсэн Үсэг ба тоо, Өнгө ба дүрсний хослол (жишээ нь Цэнхэр од, Улаан од), Нэртэй хуулдаг / индүүддэг / оёдог тэмдгээр захиална.',
      price_mnt: null,
      price_usd: null,
      cargo_note: 'Анги хамт олны болон ганцаарчилсан захиалга — үнийн санал авна',
      price_status: 'unverified',
      price_note: 'Одоогийн үнийг админ самбараас тохируулна — хүсэлт илгээхэд менежер 8817-8700 дугаараар баталгаажуулна.',
      availability: 'quote_only',
      stock: 0,
      is_featured: 1,
      is_new: 0,
      is_flagship: 1,
      is_customizable: 1,
      sort_order: 1,
      images: [
        '/images/hero-tanih-temdeg-sheet.jpg',
        '/images/products/tanih-temdeg-60-collection.jpg',
        '/images/products/tanih-temdeg-waterbottle.jpg',
        '/images/guides/tanih-temdeg-iron-guide.jpg',
      ],
      package_sizes: [
        { id: 'waterproof-pack', label: 'Хуулдаг усны хамгаалалттай багц (Усны сав, аяга, шүүгээ, гутал)', priceMnt: null },
        { id: 'iron-on-pack', label: 'Хувцасны индүүдэж наадаг багц (Хувцас, дотуур хувцас)', priceMnt: null },
        { id: 'sew-on-pack', label: 'Хувцсанд оёдог нэр ба дүрстэй тэмдэг', priceMnt: null },
        { id: 'combo-pack', label: 'Хосолсон багц (Усны хамгаалалттай + Индүүдэж наадаг)', priceMnt: null },
        { id: 'class-group', label: 'Цэцэрлэгийн анги хамт олны бөөн захиалга', priceMnt: null },
      ],
      colors: ['Тэнгэрийн цэнхэр', 'Нарны шар', 'Гаа ногоон', 'Зөөлөн улбар шар', 'Лаванда', 'Шүрэн улаан'],
      specs: [
        { label: 'Дүрсний ангилал', value: 'Монгол ахуй (16), Байгаль ба амьтад (25), Жимс ногоо (15), Тээвэр ба тоглоом (19) — нийт 75 дүрс' },
        { label: 'Давхцлаас сэргийлэх', value: 'Үсэг ба тоо, Өнгө+Дүрсний хослол (Цэнхэр од, Улаан од г.м.), Дүрсний доор нэртэй стикер' },
        { label: 'Төрөл', value: 'Хуулдаг усны хамгаалалттай винил, хувцсанд индүүдэж наадаг, оёдог тэмдэг' },
        { label: 'Угаалгад тэсвэртэй эсэх', value: 'Тийм — усны сав, аяга угаахад хуурахгүй, өнгө алдахгүй' },
        { label: 'Бөөн захиалга', value: 'Цэцэрлэгийн анги хамт олноор захиалга авна (тусгай үнийн санал)' },
      ],
      source_url: 'https://www.facebook.com/stickerhousemongolia',
      source_date: 'Албан ёсны FB Reels & Photos',
    },
    {
      id: 'prod-bagts-jijig',
      slug: 'stiker-bagts-jijig',
      name: 'Жижиг стикер багц (34 ширхэг)',
      subtitle: '28 усны хамгаалалттай харандааны + 6 индүүддэг хувцасны стикер',
      department: 'sticker-house',
      category: 'sticker-packs',
      category_label: 'Бусад стикерийн загвар',
      theme: 'school',
      brand: 'Sticker House Mongolia',
      description:
        'Өдөр тутмын хэрэглээнд хамгийн тохиромжтой Жижиг стикер багц. 28 ширхэг усны хамгаалалттай харандаа, балны стикер (2.5×1.25см) болон 6 ширхэг хувцсанд индүүдэж наадаг стикер (5см) багтана.',
      price_mnt: null,
      price_usd: null,
      cargo_note: 'Үнийн санал авах · Админ самбараас тогтмол үнэ тохируулах боломжтой',
      price_status: 'unverified',
      price_note: 'Одоогийн баталгаажсан үнийг админ самбараас оруулна — одоогоор үнийн санал авч байна.',
      availability: 'quote_only',
      stock: 0,
      is_featured: 1,
      is_new: 0,
      is_flagship: 0,
      is_customizable: 1,
      sort_order: 2,
      images: ['/images/products/bagts-jijig-15000.jpg', '/images/products/school-pencils-temuge.jpg'],
      package_sizes: [
        { id: 'small-34', label: 'Жижиг багц — 34 ширхэг (28 усны хамгаалалттай + 6 индүүддэг)', priceMnt: null },
      ],
      colors: ['Тэнгэрийн цэнхэр', 'Гаа ногоон', 'Нарны шар', 'Улбар шар', 'Лаванда'],
      specs: [
        { label: 'Усны хамгаалалттай стикер', value: '28 ширхэг (2.5 × 1.25 см)' },
        { label: 'Индүүддэг хувцасны стикер', value: '6 ширхэг (5 см дугуй)' },
        { label: 'Нийт тоо ширхэг', value: '34 ширхэг хувийн нэртэй стикер' },
      ],
      source_url: 'https://www.facebook.com/photo/?fbid=654083089384780&set=a.654083179384771',
      source_date: 'Албан ёсны FB Стикер Багц альбом',
    },
    {
      id: 'prod-bagts-tom',
      slug: 'stiker-bagts-tom',
      name: 'Том стикер багц (64 ширхэг)',
      subtitle: '58 усны хамгаалалттай + 6 индүүддэг хувцасны стикер',
      department: 'sticker-house',
      category: 'sticker-packs',
      category_label: 'Бусад стикерийн загвар',
      theme: 'school',
      brand: 'Sticker House Mongolia',
      description:
        'Сургууль болон цэцэрлэгийн бүх хэрэгсэлд хүрэлцэхүйц Том стикер багц. 28 ширхэг харандааны жижиг стикер (2.5×1.25см), 18 ширхэг хичээлийн хэрэгслийн стикер (3×1.7см), 12 ширхэг ном дэвтрийн том стикер (5.5×2см) болон 6 ширхэг индүүдэж наадаг хувцасны стикер (5см) багтсан.',
      price_mnt: null,
      price_usd: null,
      cargo_note: 'Үнийн санал авах · 4 төрлийн хэмжээ бүхий иж бүрэн багц',
      price_status: 'unverified',
      price_note: 'Одоогийн баталгаажсан үнийг админ самбараас оруулна — одоогоор үнийн санал авч байна.',
      availability: 'quote_only',
      stock: 0,
      is_featured: 1,
      is_new: 0,
      is_flagship: 0,
      is_customizable: 1,
      sort_order: 3,
      images: ['/images/products/bagts-tom-25000.jpg', '/images/products/school-supplies-zolboo.jpg'],
      package_sizes: [
        { id: 'large-64', label: 'Том багц — 64 ширхэг (58 усны хамгаалалттай + 6 индүүддэг)', priceMnt: null },
      ],
      colors: ['Тэнгэрийн цэнхэр', 'Гаа ногоон', 'Нарны шар', 'Лаванда', 'Улбар шар'],
      specs: [
        { label: 'Харандааны стикер', value: '28 ширхэг (2.5 × 1.25 см, усны хамгаалалттай)' },
        { label: 'Хичээлийн хэрэгсэл', value: '18 ширхэг (3 × 1.7 см, усны хамгаалалттай)' },
        { label: 'Ном, дэвтэр, цүнх', value: '12 ширхэг (5.5 × 2 см, усны хамгаалалттай)' },
        { label: 'Хувцасны индүүддэг', value: '6 ширхэг (5 см дугуй)' },
        { label: 'Нийт тоо ширхэг', value: '64 ширхэг хувийн нэртэй стикер' },
      ],
      source_url: 'https://www.facebook.com/photo/?fbid=654083159384773&set=a.654083179384771',
      source_date: 'Албан ёсны FB Стикер Багц альбом',
    },
    {
      id: 'prod-waterproof-labels',
      slug: 'usnii-sav-hoolnii-sav-stiker',
      name: 'Усны хамгаалалттай стикер (Усны сав & Хоолны сав)',
      subtitle: 'Усаар угаахад хуурахгүй, зурагдахгүй бат бөх винил',
      department: 'sticker-house',
      category: 'waterproof-labels',
      category_label: 'Усны хамгаалалттай стикер',
      theme: 'animals',
      brand: 'Sticker House Mongolia',
      description:
        'Өдөр бүр угаадаг усны сав, хоолны сав, халуун сав, аяганд тусгайлан бүтээсэн усны хамгаалалттай нэрийн стикер болон таних тэмдэг. Албан ёсны туршилтаар усны цоргон доор угаахад ч өнгө алдахгүй, хуурахгүй.',
      price_mnt: null,
      price_usd: null,
      cargo_note: '100% усны хамгаалалттай · Үнийн санал авна',
      price_status: 'unverified',
      price_note: 'Одоогийн үнийг админ самбараас тохируулна — одоогоор үнийн санал авч байна.',
      availability: 'quote_only',
      stock: 0,
      is_featured: 1,
      is_new: 1,
      is_flagship: 0,
      is_customizable: 1,
      sort_order: 4,
      images: [
        '/images/products/lunchbox-waterproof-uyanga.jpg',
        '/images/guides/waterproof-bottle-wash.jpg',
        '/images/products/tanih-temdeg-waterbottle.jpg',
      ],
      package_sizes: [
        { id: 'wp-standard', label: 'Усны сав, хоолны савны усны хамгаалалттай багц', priceMnt: null },
        { id: 'wp-large', label: 'Иж бүрэн усны хамгаалалттай багц', priceMnt: null },
      ],
      colors: ['Тэнгэрийн цэнхэр', 'Гаа ногоон', 'Шүрэн улаан', 'Нарны шар'],
      specs: [
        { label: 'Усны тэсвэр', value: 'Усны хамгаалалттай винил бүрээс (FB Reel туршилттай)' },
        { label: 'Хэрэглээ', value: 'Усны сав, хоолны сав, аяга, хуванцар болон төмөр гадаргуу' },
      ],
      source_url: 'https://www.facebook.com/reel/764153602760716',
      source_date: 'Албан ёсны FB Reel',
    },
    {
      id: 'prod-iron-on',
      slug: 'induuddeg-huvtsasnii-stiker',
      name: 'Хувцасны индүүддэг стикер (Таних тэмдэг & Нэр)',
      subtitle: 'Гэрийн индүүгээр 10–15 сек дарж наана · Угаалгад тэсвэртэй',
      department: 'sticker-house',
      category: 'iron-on-labels',
      category_label: 'Хувцасны индүүддэг стикер',
      theme: 'kindergarten',
      brand: 'Sticker House Mongolia',
      description:
        'Гэрийн энгийн индүүгээр 10–15 секунд дарж хувцасны дотор эсвэл гадна талд наах зориулалттай таних тэмдэг болон нэрийн стикер. Цэцэрлэг, сургуулийн дүрэмт хувцас, дотуур хувцас, оймс, малгайг андуурахгүй ялгахад төгс тохирно.',
      price_mnt: null,
      price_usd: null,
      cargo_note: 'Индүүдэж наадаг хувцасны стикер · Үнийн санал авна',
      price_status: 'unverified',
      price_note: 'Одоогийн үнийг админ самбараас тохируулна — одоогоор үнийн санал авч байна.',
      availability: 'quote_only',
      stock: 0,
      is_featured: 1,
      is_new: 0,
      is_flagship: 0,
      is_customizable: 1,
      sort_order: 5,
      images: ['/images/guides/tanih-temdeg-iron-guide.jpg', '/images/products/tanih-temdeg-waterbottle.jpg'],
      package_sizes: [
        { id: 'iron-only', label: 'Зөвхөн хувцасны индүүддэг багц', priceMnt: null },
        { id: 'iron-class', label: 'Ангийн бөөн захиалга', priceMnt: null },
      ],
      colors: ['Тэнгэрийн цэнхэр', 'Нарны шар', 'Гаа ногоон', 'Лаванда'],
      specs: [
        { label: 'Наах арга', value: 'Уурыг унтраасан дунд халуун индүүгээр 10–15 сек дарж наана' },
        { label: 'Хэмжээ', value: '5 см дугуй таних тэмдэг эсвэл нэрийн шошго' },
      ],
      source_url: 'https://www.facebook.com/stickerhousemongolia',
      source_date: 'Албан ёсны FB заавар зураг',
    },
    {
      id: 'prod-combo-pack',
      slug: 'hosolson-stiker-bagts',
      name: 'Хосолсон стикер багц (Усны хамгаалалттай + Индүүддэг)',
      subtitle: 'Усны сав, эд зүйлс болон хувцасны бүх хэрэгцээг нэг дор',
      department: 'sticker-house',
      category: 'sticker-packs',
      category_label: 'Бусад стикерийн загвар',
      theme: 'kindergarten',
      brand: 'Sticker House Mongolia',
      description:
        'Цэцэрлэг, сургуулийн хүүхдийн усны сав, хоолны сав, хичээлийн хэрэгсэлд наах усны хамгаалалттай стикер болон хувцсанд индүүдэж наадаг стикерийг нэг дор хослуулсан иж бүрэн багц.',
      price_mnt: null,
      price_usd: null,
      cargo_note: 'Усны хамгаалалттай + Хувцасны индүүддэг хосолсон багц',
      price_status: 'unverified',
      price_note: 'Одоогийн үнийг админ самбараас тохируулна — одоогоор үнийн санал авч байна.',
      availability: 'quote_only',
      stock: 0,
      is_featured: 1,
      is_new: 1,
      is_flagship: 0,
      is_customizable: 1,
      sort_order: 6,
      images: ['/images/products/tanih-temdeg-waterbottle.jpg', '/images/products/school-supplies-zolboo.jpg'],
      package_sizes: [
        { id: 'combo-kg', label: 'Цэцэрлэгийн хосолсон багц (Таних тэмдэг + Хувцасны)', priceMnt: null },
        { id: 'combo-school', label: 'Сургуулийн хосолсон багц (Нэрийн + Хувцасны)', priceMnt: null },
      ],
      colors: ['Тэнгэрийн цэнхэр', 'Нарны шар', 'Гаа ногоон', 'Лаванда'],
      specs: [
        { label: 'Бүрдэл', value: 'Усны хамгаалалттай стикер + Хувцасны индүүддэг стикер' },
        { label: 'Тохирох нас', value: 'Цэцэрлэг болон бага ангийн хүүхдүүдэд' },
      ],
      source_url: 'https://www.facebook.com/stickerhousemongolia',
      source_date: 'Албан ёсны FB хуудас',
    },
    {
      id: 'prod-name-tractor',
      slug: 'neriin-stiker-traktor',
      name: 'Хувийн нэртэй стикер — Трактор загвар',
      subtitle: 'Хүүхдийн нэр, ангитай · Усны хамгаалалттай + Индүүддэг сонголт',
      department: 'sticker-house',
      category: 'name-stickers',
      category_label: 'Хувийн нэртэй стикер',
      theme: 'vehicles',
      brand: 'Sticker House Mongolia',
      description:
        'Машин, техник сонирхдог хүүхдүүдийн хамгийн дуртай Трактор дүрстэй хувийн нэртэй стикер. Ном, дэвтэр, шугам, харандаа, усны сав болон дүрэмт хувцсанд наах олон хэмжээтэй багцаар хийнэ.',
      price_mnt: null,
      price_usd: null,
      cargo_note: 'Хүүхдийн нэр, ангийн бичвэртэй · Үнийн санал авна',
      price_status: 'unverified',
      price_note: 'Одоогийн үнийг админ самбараас тохируулна — одоогоор үнийн санал авч байна.',
      availability: 'quote_only',
      stock: 0,
      is_featured: 1,
      is_new: 0,
      is_flagship: 0,
      is_customizable: 1,
      sort_order: 7,
      images: [
        '/images/products/name-tractor-pair.jpg',
        '/images/products/name-tractor-ruler-v.jpg',
        '/images/products/name-tractor-ruler-h.jpg',
      ],
      package_sizes: [
        { id: 'small-34', label: 'Жижиг багц (34 ш)', priceMnt: null },
        { id: 'large-64', label: 'Том багц (64 ш)', priceMnt: null },
      ],
      colors: ['Далайн цэнхэр', 'Нарны шар', 'Гаа ногоон'],
      specs: [
        { label: 'Загвар', value: 'Трактор ба барилгын машин (Албан ёсны FB альбом)' },
        { label: 'Хэрэглээ', value: 'Ном дэвтэр, харандаа, усны сав, гутал, хувцас' },
        { label: 'Хувийн бичвэр', value: 'Хүүхдийн нэр, овог эсвэл ангийн нэр бичнэ' },
      ],
      source_url: 'https://www.facebook.com/stickerhousemongolia/photos',
      source_date: 'Албан ёсны FB Нэрийн стикер альбом',
    },
    {
      id: 'prod-name-soccer',
      slug: 'neriin-stiker-hulbumbug',
      name: 'Хувийн нэртэй стикер — Хөлбөмбөг загвар',
      subtitle: 'Спорт сонирхогч хүүхдүүдэд · Усны хамгаалалттай винил',
      department: 'sticker-house',
      category: 'name-stickers',
      category_label: 'Хувийн нэртэй стикер',
      theme: 'sports',
      brand: 'Sticker House Mongolia',
      description:
        'Хөлбөмбөг болон спортод дуртай хүүхдүүдэд зориулсан нэрийн стикерийн загвар. Усны сав, спортын хэрэгсэл, сургуулийн цүнх, хичээлийн хэрэгсэлд бат бөх наалдана.',
      price_mnt: null,
      price_usd: null,
      cargo_note: 'Хүүхдийн нэртэй · Усны хамгаалалттай винил',
      price_status: 'unverified',
      price_note: 'Одоогийн үнийг админ самбараас тохируулна — одоогоор үнийн санал авч байна.',
      availability: 'quote_only',
      stock: 0,
      is_featured: 0,
      is_new: 0,
      is_flagship: 0,
      is_customizable: 1,
      sort_order: 8,
      images: ['/images/products/name-soccer-pair.jpg', '/images/products/school-supplies-zolboo.jpg'],
      package_sizes: [
        { id: 'small-34', label: 'Жижиг багц (34 ш)', priceMnt: null },
        { id: 'large-64', label: 'Том багц (64 ш)', priceMnt: null },
      ],
      colors: ['Гаа ногоон', 'Далайн цэнхэр', 'Гүн хөх'],
      specs: [
        { label: 'Загвар', value: 'Хөлбөмбөг (Албан ёсны FB альбом)' },
        { label: 'Усны хамгаалалт', value: 'Бүрэн усны хамгаалалттай, өнгө гандахгүй' },
        { label: 'Багцын сонголт', value: 'Жижиг (34ш) эсвэл Том (64ш)' },
      ],
      source_url: 'https://www.facebook.com/stickerhousemongolia/photos',
      source_date: 'Албан ёсны FB Нэрийн стикер альбом',
    },
    {
      id: 'prod-name-butterfly',
      slug: 'neriin-stiker-erveehei',
      name: 'Хувийн нэртэй стикер — Эрвээхэй загвар',
      subtitle: 'Байгаль, эрвээхэйн дүрстэй · Ном дэвтэр, хэрэгсэлд',
      department: 'sticker-house',
      category: 'name-stickers',
      category_label: 'Хувийн нэртэй стикер',
      theme: 'animals',
      brand: 'Sticker House Mongolia',
      description:
        'Өнгөлөг эрвээхэйн дүрстэй хүүхдийн нэрийн стикер. Сурагчийн хичээлийн хэрэгсэл, ном дэвтэр, харандаа, усны савыг ялгах хамгийн цэвэрхэн шийдэл.',
      price_mnt: null,
      price_usd: null,
      cargo_note: 'Хүүхдийн нэртэй · Үнийн санал авна',
      price_status: 'unverified',
      price_note: 'Одоогийн үнийг админ самбараас тохируулна — одоогоор үнийн санал авч байна.',
      availability: 'quote_only',
      stock: 0,
      is_featured: 0,
      is_new: 0,
      is_flagship: 0,
      is_customizable: 1,
      sort_order: 9,
      images: ['/images/products/name-butterfly-school.jpg'],
      package_sizes: [
        { id: 'small-34', label: 'Жижиг багц (34 ш)', priceMnt: null },
        { id: 'large-64', label: 'Том багц (64 ш)', priceMnt: null },
      ],
      colors: ['Лаванда', 'Тэнгэрийн цэнхэр', 'Нарны шар'],
      specs: [
        { label: 'Загвар', value: 'Эрвээхэй ба байгаль (Албан ёсны FB альбом)' },
        { label: 'Хэрэглээ', value: 'Ном, дэвтэр, харандаа, усны сав' },
      ],
      source_url: 'https://www.facebook.com/stickerhousemongolia/photos',
      source_date: 'Албан ёсны FB Нэрийн стикер альбом',
    },
    {
      id: 'prod-name-unicorn',
      slug: 'neriin-stiker-gants-evert',
      name: 'Хувийн нэртэй стикер — Ганц эвэрт загвар',
      subtitle: 'Үлгэрийн ертөнц · Олон хэмжээтэй сургуулийн стикер',
      department: 'sticker-house',
      category: 'name-stickers',
      category_label: 'Хувийн нэртэй стикер',
      theme: 'fantasy',
      brand: 'Sticker House Mongolia',
      description:
        'Үлгэрийн Ганц эвэрт болон солонгон өнгийн дүрстэй хувийн нэртэй стикер. Харандаа, шугам, хоолны сав, усны сав болон дэвтэрт гайхалтай зохицно.',
      price_mnt: null,
      price_usd: null,
      cargo_note: 'Хүүхдийн нэртэй · Усны хамгаалалттай',
      price_status: 'unverified',
      price_note: 'Одоогийн үнийг админ самбараас тохируулна — одоогоор үнийн санал авч байна.',
      availability: 'quote_only',
      stock: 0,
      is_featured: 0,
      is_new: 1,
      is_flagship: 0,
      is_customizable: 1,
      sort_order: 10,
      images: ['/images/products/name-unicorn-enkhbolor.jpg', '/images/products/stationery-unicorn-suvdan.jpg'],
      package_sizes: [
        { id: 'small-34', label: 'Жижиг багц (34 ш)', priceMnt: null },
        { id: 'large-64', label: 'Том багц (64 ш)', priceMnt: null },
      ],
      colors: ['Лаванда', 'Тэнгэрийн цэнхэр', 'Гаа ногоон'],
      specs: [
        { label: 'Загвар', value: 'Ганц эвэрт (Албан ёсны FB альбом)' },
        { label: 'Усны хамгаалалт', value: 'Тийм — угаахад хуурахгүй' },
      ],
      source_url: 'https://www.facebook.com/stickerhousemongolia/photos',
      source_date: 'Албан ёсны FB Нэрийн стикер альбом',
    },
    {
      id: 'prod-custom-photo',
      slug: 'uuriin-zuragtai-stiker',
      name: 'Өөрийн зурагтай / Хувийн загвартай стикер',
      subtitle: 'Хүүхдийн зураг, зураасан бүтээл эсвэл тусгай захиалгаар хэвлэх',
      department: 'sticker-house',
      category: 'sticker-packs',
      category_label: 'Бусад стикерийн загвар',
      theme: 'kindergarten',
      brand: 'Sticker House Mongolia',
      description:
        'Өөрийн дуртай зураг, хүүхдийнхээ зурсан бүтээл эсвэл тусгай загвараа байршуулж хүссэн хэлбэр, хэмжээгээр захиалгат стикер хэвлүүлэх үйлчилгээ.',
      price_mnt: null,
      price_usd: null,
      cargo_note: 'Хэмжээ, тоо ширхэгээс хамааран үнийн санал гаргана',
      price_status: 'unverified',
      price_note: 'Зураг, хэмжээ болон тоо ширхэгээс хамааран үнийн санал өгнө.',
      availability: 'quote_only',
      stock: 0,
      is_featured: 0,
      is_new: 1,
      is_flagship: 0,
      is_customizable: 1,
      sort_order: 11,
      images: ['/images/products/school-pencils-temuge.jpg', '/images/products/sticker-book-gift.jpg'],
      package_sizes: [
        { id: 'photo-diecut', label: 'Хүрээ дагуу зүсэлттэй (Die-cut)', priceMnt: null },
        { id: 'photo-circle', label: 'Дугуй / Долгиолсон хэлбэр', priceMnt: null },
        { id: 'photo-a5', label: 'A5 стикер хуудас', priceMnt: null },
      ],
      colors: ['Бүрэн өнгөт хэвлэл'],
      specs: [
        { label: 'Зураг оруулах', value: 'PNG, JPG, WEBP, SVG файлаар илгээх боломжтой' },
        { label: 'Материал', value: 'Гялгар / Матт усны хамгаалалттай винил эсвэл индүүддэг' },
      ],
      source_url: 'https://www.facebook.com/stickerhousemongolia',
      source_date: 'Албан ёсны FB хуудас',
    },
    {
      id: 'prod-school-set',
      slug: 'surguuliin-heregsliin-bagts',
      name: 'Сургуулийн хичээлийн хэрэгслийн нэрийн багц',
      subtitle: 'Харандаа, бал, шугам, ном дэвтэрт зориулсан иж бүрдэл',
      department: 'sticker-house',
      category: 'sticker-packs',
      category_label: 'Бусад стикерийн загвар',
      theme: 'school',
      brand: 'Sticker House Mongolia',
      description:
        'Хичээлийн шинэ жилд хүүхдийнхээ харандаа, бал, гортиг, шугам, ном дэвтэр бүрийг алдахгүй, андуурахгүй болгох иж бүрэн нэрийн стикер багц. Үсгийн хэв маяг болон дуртай дүрсээ өөрөө сонгоно.',
      price_mnt: null,
      price_usd: null,
      cargo_note: 'Сургуулийн иж бүрдэл · Үнийн санал авна',
      price_status: 'unverified',
      price_note: 'Одоогийн үнийг админ самбараас тохируулна — одоогоор үнийн санал авч байна.',
      availability: 'quote_only',
      stock: 0,
      is_featured: 0,
      is_new: 0,
      is_flagship: 0,
      is_customizable: 1,
      sort_order: 12,
      images: [
        '/images/products/school-supplies-zolboo.jpg',
        '/images/products/school-pencils-temuge.jpg',
        '/images/guides/pencil-apply-guide-1.jpg',
      ],
      package_sizes: [
        { id: 'large-64', label: 'Иж бүрэн багц (64 ш)', priceMnt: null },
        { id: 'small-34', label: 'Жижиг багц (34 ш)', priceMnt: null },
      ],
      colors: ['Далайн цэнхэр', 'Нарны шар', 'Гаа ногоон', 'Улбар шар'],
      specs: [
        { label: 'Хэрэглэх гадаргуу', value: 'Харандаа, бал, баллуур, шугам, ном дэвтэр, цүнх' },
        { label: 'Наах заавар', value: 'Харандааны дагуу ороож наахад хялбар 2.5×1.25см хэмжээтэй' },
      ],
      source_url: 'https://www.facebook.com/stickerhousemongolia',
      source_date: 'Албан ёсны FB хуудас',
    },
    {
      id: 'prod-donut-pack',
      slug: 'donut-surguuliin-bagts',
      name: 'Donut Багц — Сургуулийн нэрийн стикер & Хуваарь',
      subtitle: '29 нэрийн стикер + 10 дэвтрийн хаяг + Хичээлийн хуваарь',
      department: 'sticker-house',
      category: 'sticker-packs',
      category_label: 'Бусад стикерийн загвар',
      theme: 'cute-food',
      brand: 'Sticker House Mongolia',
      description:
        'Амтлаг донатын дүрстэй сургуулийн тусгай багц! Дотор нь 29 ширхэг олон хэмжээтэй нэрийн стикер, 10 ширхэг дэвтрийн хаяг болон хичээлийн хуваарь дагалдана.',
      price_mnt: null,
      price_usd: null,
      cargo_note: 'Үнийн санал авах боломжтой',
      price_status: 'unverified',
      price_note: 'Одоогийн үнийг админ самбараас тохируулна — одоогоор үнийн санал авч байна.',
      availability: 'quote_only',
      stock: 0,
      is_featured: 0,
      is_new: 1,
      is_flagship: 0,
      is_customizable: 1,
      sort_order: 13,
      images: ['/images/products/donut-pack-school.jpg'],
      package_sizes: [
        { id: 'donut-full', label: 'Donut багц (29 стикер + 10 дэвтрийн хаяг + хуваарь)', priceMnt: null },
      ],
      colors: ['Зөөлөн улбар шар', 'Тэнгэрийн цэнхэр', 'Нарны шар'],
      specs: [
        { label: 'Багцын бүрдэл', value: '29 нэрийн стикер + 10 дэвтрийн хаяг + Хичээлийн хуваарь' },
        { label: 'Загвар', value: 'Donut & Амттан цуврал' },
      ],
      source_url: 'https://www.facebook.com/stickerhousemongolia/photos',
      source_date: 'Албан ёсны FB Photos',
    },
    {
      id: 'prod-calendar-book',
      slug: 'huuhdiin-huanli-stiker-nom',
      name: 'Хүүхдийн ширээний хуанли & Стикер ном',
      subtitle: 'Бүтээлч хөгжүүлэх бэлэг · Хүүхдэд ээлтэй өнгөлөг загвар',
      department: 'sticker-house',
      category: 'sticker-packs',
      category_label: 'Бусад стикерийн загвар',
      theme: 'animals',
      brand: 'Sticker House Mongolia',
      description:
        'Хүүхдийн бүтээлч сэтгэлгээг хөгжүүлэх ширээний зурагт хуанли болон стикерийн ном. Төрсөн өдөр, хүүхдийн баярын бэлэгт тохиромжтой.',
      price_mnt: null,
      price_usd: null,
      cargo_note: 'Бэлэн байдал болон үнийг захиалгаар баталгаажуулна',
      price_status: 'unverified',
      price_note: 'Үнийн мэдээллийг админ эсвэл 8817-8700 утсаар тодруулна.',
      availability: 'quote_only',
      stock: 0,
      is_featured: 0,
      is_new: 0,
      is_flagship: 0,
      is_customizable: 0,
      sort_order: 14,
      images: [
        '/images/products/sticker-book-gift.jpg',
        '/images/products/kids-desk-calendar.jpg',
        '/images/products/kids-calendar-2024.jpg',
      ],
      package_sizes: [
        { id: 'sticker-book', label: 'Стикер ном', priceMnt: null },
        { id: 'desk-calendar', label: 'Хүүхдийн ширээний хуанли', priceMnt: null },
      ],
      colors: ['Олон өнгөт'],
      specs: [{ label: 'Зориулалт', value: 'Хүүхдийн бүтээлч тоглоом, өрөөний чимэглэл, бэлэг' }],
      source_url: 'https://www.facebook.com/stickerhousemongolia/photos',
      source_date: 'Албан ёсны FB Photos',
    },
    {
      id: 'prod-b2b-corporate',
      slug: 'baiguullagiin-logo-stiker-b2b',
      name: 'Байгууллагын лого стикер & Савлагааны шошго (B2B)',
      subtitle: 'Хас Банк, Viral Agency зэрэг байгууллагуудад хийж гүйцэтгэсэн туршлагатай',
      department: 'sticker-house',
      category: 'corporate-b2b',
      category_label: 'Байгууллагын стикер (B2B)',
      theme: 'b2b',
      brand: 'Sticker House Mongolia',
      description:
        'Байгууллагын лого стикер, барааны болон савлагааны шошго, кампанит ажлын A5 стикер хуудас, бөөнөөр зүсэлттэй захиалгат хэвлэл. Хас Банк (A5 болон 700 ширхэг), Viral Agency / Save the Children зэрэг байгууллагуудад амжилттай хийж гүйцэтгэсэн.',
      price_mnt: null,
      price_usd: null,
      cargo_note: 'Тоо ширхэг, хэмжээнээс хамаарч үнийн санал гаргана',
      price_status: 'unverified',
      price_note: 'B2B үнийн саналыг лого болон тоо ширхэгийн хамт илгээж авна.',
      availability: 'quote_only',
      stock: 0,
      is_featured: 1,
      is_new: 0,
      is_flagship: 0,
      is_customizable: 1,
      sort_order: 15,
      images: [
        '/images/products/b2b-xacbank-a5.jpg',
        '/images/products/b2b-viral-agency-a5.jpg',
        '/images/products/b2b-xacbank-700.jpg',
      ],
      package_sizes: [
        { id: 'b2b-logo', label: 'Байгууллагын лого стикер (Зүсэлттэй / Die-cut)', priceMnt: null },
        { id: 'b2b-packaging', label: 'Барааны болон савлагааны шошго', priceMnt: null },
        { id: 'b2b-a5', label: 'Захиалгат хэвлэл & A5 стикер хуудас', priceMnt: null },
      ],
      colors: ['Байгууллагын брэнд өнгө'],
      specs: [
        { label: 'Гүйцэтгэсэн байгууллагууд', value: 'Хас Банк (A5 & 700ш), Viral Agency / Save the Children' },
        { label: 'Үйлчилгээний төрөл', value: 'Байгууллагын лого стикер, савлагааны шошго, A5 захиалгат хэвлэл' },
      ],
      source_url: 'https://www.facebook.com/stickerhousemongolia/photos_albums',
      source_date: 'Албан ёсны FB "Хийж гүйцэтгэв" альбом',
    },
  ];

  const verb = replaceExisting ? 'INSERT OR REPLACE' : 'INSERT OR IGNORE';
  const stmt = db.prepare(`
    ${verb} INTO products (
      id, slug, name, subtitle, department, category, category_label, theme, brand,
      description, price_mnt, price_usd, cargo_note, price_status, price_note,
      availability, stock, is_featured, is_new, is_flagship, is_customizable, sort_order,
      images_json, package_sizes_json, colors_json, specs_json, source_url, source_date
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?
    )
  `);

  for (const p of products) {
    stmt.run(
      p.id,
      p.slug,
      p.name,
      p.subtitle,
      p.department,
      p.category,
      p.category_label,
      p.theme,
      p.brand,
      p.description,
      p.price_mnt,
      p.price_usd,
      p.cargo_note,
      p.price_status,
      p.price_note,
      p.availability,
      p.stock,
      p.is_featured,
      p.is_new,
      p.is_flagship,
      p.is_customizable,
      p.sort_order,
      JSON.stringify(p.images),
      JSON.stringify(p.package_sizes),
      JSON.stringify(p.colors),
      JSON.stringify(p.specs),
      p.source_url,
      p.source_date
    );
  }
}

function seedDesigns(db: DatabaseSync) {
  // Full 75 Authentic Mongolian Kindergarten Identification Symbols across 4 traditional categories
  const designs = [
    // 1. Монгол ахуй, үндэсний онцлогтой тэмдэгтүүд (1–16)
    { id: 'sym-01', name: 'Хурга', theme: 'mongolian-heritage', emoji: '🐑', color_hex: '#10B981', sort: 1 },
    { id: 'sym-02', name: 'Ишиг', theme: 'mongolian-heritage', emoji: '🐐', color_hex: '#F59E0B', sort: 2 },
    { id: 'sym-03', name: 'Тугал', theme: 'mongolian-heritage', emoji: '🐄', color_hex: '#0EA5E9', sort: 3 },
    { id: 'sym-04', name: 'Унага', theme: 'mongolian-heritage', emoji: '🐴', color_hex: '#D97706', sort: 4 },
    { id: 'sym-05', name: 'Ботго', theme: 'mongolian-heritage', emoji: '🐪', color_hex: '#EA580C', sort: 5 },
    { id: 'sym-06', name: 'Монгол гэр', theme: 'mongolian-heritage', emoji: '⛺', color_hex: '#2563EB', sort: 6 },
    { id: 'sym-07', name: 'Морин хуур', theme: 'mongolian-heritage', emoji: '🎻', color_hex: '#B45309', sort: 7 },
    { id: 'sym-08', name: 'Домбо', theme: 'mongolian-heritage', emoji: '🏺', color_hex: '#D97706', sort: 8 },
    { id: 'sym-09', name: 'Эмээл', theme: 'mongolian-heritage', emoji: '🐎', color_hex: '#DC2626', sort: 9 },
    { id: 'sym-10', name: 'Шагай', theme: 'mongolian-heritage', emoji: '🎲', color_hex: '#EAB308', sort: 10 },
    { id: 'sym-11', name: 'Аргамж', theme: 'mongolian-heritage', emoji: '🪢', color_hex: '#CA8A04', sort: 11 },
    { id: 'sym-12', name: 'Монгол гутал', theme: 'mongolian-heritage', emoji: '👢', color_hex: '#B45309', sort: 12 },
    { id: 'sym-13', name: 'Лоовууз малгай', theme: 'mongolian-heritage', emoji: '🧢', color_hex: '#2563EB', sort: 13 },
    { id: 'sym-14', name: 'Дээл', theme: 'mongolian-heritage', emoji: '👘', color_hex: '#0284C7', sort: 14 },
    { id: 'sym-15', name: 'Боорцог', theme: 'mongolian-heritage', emoji: '🥐', color_hex: '#F59E0B', sort: 15 },
    { id: 'sym-16', name: 'Ааруул', theme: 'mongolian-heritage', emoji: '🧀', color_hex: '#EAB308', sort: 16 },

    // 2. Байгаль, амьтны ертөнц (17–41)
    { id: 'sym-17', name: 'Туулай', theme: 'nature-animals', emoji: '🐰', color_hex: '#8B5CF6', sort: 17 },
    { id: 'sym-18', name: 'Баавгай', theme: 'nature-animals', emoji: '🐻', color_hex: '#D97706', sort: 18 },
    { id: 'sym-19', name: 'Үнэг', theme: 'nature-animals', emoji: '🦊', color_hex: '#F97316', sort: 19 },
    { id: 'sym-20', name: 'Хэрэм', theme: 'nature-animals', emoji: '🐿️', color_hex: '#EA580C', sort: 20 },
    { id: 'sym-21', name: 'Зараа', theme: 'nature-animals', emoji: '🦔', color_hex: '#65A30D', sort: 21 },
    { id: 'sym-22', name: 'Буга', theme: 'nature-animals', emoji: '🦌', color_hex: '#B45309', sort: 22 },
    { id: 'sym-23', name: 'Янзага', theme: 'nature-animals', emoji: '🦌', color_hex: '#F59E0B', sort: 23 },
    { id: 'sym-24', name: 'Чоно', theme: 'nature-animals', emoji: '🐺', color_hex: '#475569', sort: 24 },
    { id: 'sym-25', name: 'Тагтаа', theme: 'nature-animals', emoji: '🕊️', color_hex: '#0EA5E9', sort: 25 },
    { id: 'sym-26', name: 'Тогоруу', theme: 'nature-animals', emoji: '🦢', color_hex: '#38BDF8', sort: 26 },
    { id: 'sym-27', name: 'Шар шувуу', theme: 'nature-animals', emoji: '🦉', color_hex: '#92400E', sort: 27 },
    { id: 'sym-28', name: 'Зөгий', theme: 'nature-animals', emoji: '🐝', color_hex: '#EAB308', sort: 28 },
    { id: 'sym-29', name: 'Эрвээхий', theme: 'nature-animals', emoji: '🦋', color_hex: '#A855F7', sort: 29 },
    { id: 'sym-30', name: 'Шоргоолж', theme: 'nature-animals', emoji: '🐜', color_hex: '#DC2626', sort: 30 },
    { id: 'sym-31', name: 'Цох', theme: 'nature-animals', emoji: '🐞', color_hex: '#EF4444', sort: 31 },
    { id: 'sym-32', name: 'Нар', theme: 'nature-animals', emoji: '☀️', color_hex: '#F59E0B', sort: 32 },
    { id: 'sym-33', name: 'Сар', theme: 'nature-animals', emoji: '🌙', color_hex: '#6366F1', sort: 33 },
    { id: 'sym-34', name: 'Од', theme: 'nature-animals', emoji: '⭐', color_hex: '#EAB308', sort: 34 },
    { id: 'sym-35', name: 'Үүл', theme: 'nature-animals', emoji: '☁️', color_hex: '#38BDF8', sort: 35 },
    { id: 'sym-36', name: 'Солонго', theme: 'nature-animals', emoji: '🌈', color_hex: '#0EA5E9', sort: 36 },
    { id: 'sym-37', name: 'Гацуур мод', theme: 'nature-animals', emoji: '🌲', color_hex: '#15803D', sort: 37 },
    { id: 'sym-38', name: 'Навч', theme: 'nature-animals', emoji: '🍃', color_hex: '#16A34A', sort: 38 },
    { id: 'sym-39', name: 'Мөөг', theme: 'nature-animals', emoji: '🍄', color_hex: '#EF4444', sort: 39 },
    { id: 'sym-40', name: 'Хонин нүдэн цэцэг', theme: 'nature-animals', emoji: '🌼', color_hex: '#F59E0B', sort: 40 },
    { id: 'sym-41', name: 'Алтанзул', theme: 'nature-animals', emoji: '🌷', color_hex: '#EC4899', sort: 41 },

    // 3. Жимс, хүнсний ногоо (42–56)
    { id: 'sym-42', name: 'Алим', theme: 'fruits-veggies', emoji: '🍎', color_hex: '#DC2626', sort: 42 },
    { id: 'sym-43', name: 'Банана', theme: 'fruits-veggies', emoji: '🍌', color_hex: '#EAB308', sort: 43 },
    { id: 'sym-44', name: 'Гүзээлзгэнэ', theme: 'fruits-veggies', emoji: '🍓', color_hex: '#F43F5E', sort: 44 },
    { id: 'sym-45', name: 'Усан үзэм', theme: 'fruits-veggies', emoji: '🍇', color_hex: '#7C3AED', sort: 45 },
    { id: 'sym-46', name: 'Лийр', theme: 'fruits-veggies', emoji: '🍐', color_hex: '#65A30D', sort: 46 },
    { id: 'sym-47', name: 'Жүрж', theme: 'fruits-veggies', emoji: '🍊', color_hex: '#F97316', sort: 47 },
    { id: 'sym-48', name: 'Интоор', theme: 'fruits-veggies', emoji: '🍒', color_hex: '#E11D48', sort: 48 },
    { id: 'sym-49', name: 'Тарвас', theme: 'fruits-veggies', emoji: '🍉', color_hex: '#EF4444', sort: 49 },
    { id: 'sym-50', name: 'Бөөрөлзгөнө', theme: 'fruits-veggies', emoji: '🫐', color_hex: '#E11D48', sort: 50 },
    { id: 'sym-51', name: 'Лууван', theme: 'fruits-veggies', emoji: '🥕', color_hex: '#EA580C', sort: 51 },
    { id: 'sym-52', name: 'Улаан лооль', theme: 'fruits-veggies', emoji: '🍅', color_hex: '#DC2626', sort: 52 },
    { id: 'sym-53', name: 'Өргөст хэмх', theme: 'fruits-veggies', emoji: '🥒', color_hex: '#16A34A', sort: 53 },
    { id: 'sym-54', name: 'Байцаа', theme: 'fruits-veggies', emoji: '🥬', color_hex: '#22C55E', sort: 54 },
    { id: 'sym-55', name: 'Төмс', theme: 'fruits-veggies', emoji: '🥔', color_hex: '#B45309', sort: 55 },
    { id: 'sym-56', name: 'Хулуу', theme: 'fruits-veggies', emoji: '🎃', color_hex: '#F97316', sort: 56 },

    // 4. Тээврийн хэрэгсэл ба тоглоом (57–75)
    { id: 'sym-57', name: 'Машин', theme: 'vehicles-toys', emoji: '🚗', color_hex: '#EF4444', sort: 57 },
    { id: 'sym-58', name: 'Автобус', theme: 'vehicles-toys', emoji: '🚌', color_hex: '#EAB308', sort: 58 },
    { id: 'sym-59', name: 'Галт тэрэг', theme: 'vehicles-toys', emoji: '🚂', color_hex: '#2563EB', sort: 59 },
    { id: 'sym-60', name: 'Онгоц', theme: 'vehicles-toys', emoji: '✈️', color_hex: '#0EA5E9', sort: 60 },
    { id: 'sym-61', name: 'Нисдэг тэрэг', theme: 'vehicles-toys', emoji: '🚁', color_hex: '#14B8A6', sort: 61 },
    { id: 'sym-62', name: 'Завь', theme: 'vehicles-toys', emoji: '⛵', color_hex: '#0284C7', sort: 62 },
    { id: 'sym-63', name: 'Пуужин', theme: 'vehicles-toys', emoji: '🚀', color_hex: '#3B82F6', sort: 63 },
    { id: 'sym-64', name: 'Дугуй', theme: 'vehicles-toys', emoji: '🚲', color_hex: '#F97316', sort: 64 },
    { id: 'sym-65', name: 'Трактор', theme: 'vehicles-toys', emoji: '🚜', color_hex: '#16A34A', sort: 65 },
    { id: 'sym-66', name: 'Бөмбөг', theme: 'vehicles-toys', emoji: '⚽', color_hex: '#16A34A', sort: 66 },
    { id: 'sym-67', name: 'Агаарын бөмбөлөг', theme: 'vehicles-toys', emoji: '🎈', color_hex: '#EF4444', sort: 67 },
    { id: 'sym-68', name: 'Хүүхэлдэй', theme: 'vehicles-toys', emoji: '🧸', color_hex: '#EC4899', sort: 68 },
    { id: 'sym-69', name: 'Робот', theme: 'vehicles-toys', emoji: '🤖', color_hex: '#6366F1', sort: 69 },
    { id: 'sym-70', name: 'Шүхэр', theme: 'vehicles-toys', emoji: '☂️', color_hex: '#8B5CF6', sort: 70 },
    { id: 'sym-71', name: 'Титэм', theme: 'vehicles-toys', emoji: '👑', color_hex: '#D97706', sort: 71 },
    { id: 'sym-72', name: 'Хонх', theme: 'vehicles-toys', emoji: '🔔', color_hex: '#F59E0B', sort: 72 },
    { id: 'sym-73', name: 'Туг', theme: 'vehicles-toys', emoji: '🚩', color_hex: '#DC2626', sort: 73 },
    { id: 'sym-74', name: 'Харандаа', theme: 'vehicles-toys', emoji: '✏️', color_hex: '#F59E0B', sort: 74 },
    { id: 'sym-75', name: 'Ном', theme: 'vehicles-toys', emoji: '📚', color_hex: '#2563EB', sort: 75 },
  ];

  const stmt = db.prepare(`
    INSERT OR REPLACE INTO sticker_designs (id, name, category, theme, emoji, color_hex, image_url, is_kindergarten_symbol, active, sort_order)
    VALUES (?, ?, 'tanih-temdeg', ?, ?, ?, ?, 1, 1, ?)
  `);

  for (const d of designs) {
    stmt.run(d.id, d.name, d.theme, d.emoji, d.color_hex, `/images/symbols/${d.id}.svg`, d.sort);
  }
}

function seedSettings(db: DatabaseSync, replaceExisting: boolean) {
  const settings: Record<string, unknown> = {
    operational_notice: {
      enabled: true,
      badge: 'Sticker House Mongolia',
      text: 'Цэцэрлэгийн хүүхдийн 75 төрлийн монгол таних тэмдэг, усны хамгаалалттай & хувцасны индүүддэг стикер, байгууллагын захиалгат хэвлэл · Утас: 8817-8700',
      subtext:
        'Одоогийн багцын үнэ болон хүргэлтийн хуваарийг админ самбараас тохируулна — үнийн санал авч баталгаажуулна.',
    },
    hero: {
      badge: 'STICKER HOUSE MONGOLIA · ГОЛ БҮТЭЭГДЭХҮҮН',
      headline: 'Цэцэрлэгийн хүүхдийн таних тэмдэг',
      subheadline:
        'Монгол ахуй, байгаль амьтан, жимс ногоо, тээвэр ба тоглоомын 75 өнгөлөг дүрсээс сонгон хүүхдийнхээ усны сав, аяга, шүүгээ, хувцсыг андуурахгүй ялгах усны хамгаалалттай, индүүддэг, оёдог таних тэмдэг захиалаарай.',
      primaryCtaLabel: 'Таних тэмдэг захиалах',
      primaryCtaHref: '/products/tsetserlegiin-tanih-temdeg',
      secondaryCtaLabel: '75 дүрс үзэх',
      secondaryCtaHref: '/tanih-temdeg',
    },
    shipping: {
      ubDeliveryFeeMnt: null,
      ubDeliveryLabel: 'Улаанбаатар хот дотор хүргэлт (Захиалга баталгаажуулахад тодорхой болно)',
      pickupLabel: 'Өөрөө ирж авах (Цэг болон цагийг утсаар тохирно)',
      countrysideLabel: 'Орон нутгийн унаанд дайж илгээх (Төлбөр хүлээн авагч тал)',
    },
    bank_transfer: {
      bankName: 'Эзэмшигч баталгаажуулах (Админ хэсгээс дансаа оруулна уу)',
      accountNumber: 'Баталгаажуулаагүй байна',
      accountHolder: 'Sticker House Mongolia',
      instructions:
        'Гүйлгээний утга хэсэгт зөвхөн захиалгын дугаараа (SH-...) бичнэ үү. Төлбөр шалгагдсаны дараа захиалга баталгаажна.',
      isConfigured: false,
    },
    contact: {
      stickerPhone: '8817-8700',
      email: 'stickerhousemongolia@gmail.com',
      location: 'Улаанбаатар хот, Монгол Улс (Салбарын дэлгэрэнгүй хаягийг эзэмшигч админаас шинэчилнэ)',
      facebookUrl: 'https://www.facebook.com/stickerhousemongolia',
      instagramUrl: 'https://www.instagram.com/stickerhousemongolia',
      hours: 'Ажлын цагийг эзэмшигч баталгаажуулна (8817-8700 болон албан ёсны чатаар)',
    },
    faq: [
      {
        q: 'Цэцэрлэгийн хүүхдийн таних тэмдэг хэдэн төрлийн дүрстэй вэ?',
        a: 'Монгол ахуй, байгаль амьтан, жимс хүнсний ногоо, тээврийн хэрэгсэл ба тоглоомын нийт 75 төрлийн өнгөлөг дүрсээс сонгох боломжтой. Усны хамгаалалттай, хувцсанд индүүддэг болон оёдог төрлөөр гарна.',
      },
      {
        q: 'Стикер усаар угаахад хуурч унах уу?',
        a: 'Үгүй. Манай усны хамгаалалттай нэрийн стикер болон таних тэмдэг нь усны сав, аяга, хоолны савыг өдөр бүр угаахад хуурахгүй, өнгө алдахгүй бат бөх винил материалаар хийгддэг.',
      },
      {
        q: 'Хувцасны индүүддэг стикерийг хэрхэн наах вэ?',
        a: 'Индүүний уурыг унтрааж дунд халуун дээр тавиад, стикерийг хувцсан дээр байрлуулж дээрээс нь цаас эсвэл нимгэн даавуу тавьж 10–15 секунд чанга дарж индүүднэ. Бүрэн хөрсний дараа дээд хальсыг зөөлөн хуулна.',
      },
      {
        q: 'Анги хамт олноороо болон байгууллагаараа бөөн захиалга өгч болох уу?',
        a: 'Тийм! Цэцэрлэгийн анги хамт олны бөөн захиалга болон байгууллагын лого стикер, савлагааны шошго, A5 хуудасны захиалгыг тоо ширхэгт тохирсон тусгай үнийн саналаар гүйцэтгэнэ.',
      },
      {
        q: 'Одоогийн үнийн мэдээлэл яагаад "Үнийн санал авах" гэж харагдаж байна вэ?',
        a: 'Бид хуучирсан үнийг буруу харуулахгүйн тулд эзэмшигч админ самбараас баталгаажуулаагүй бүтээгдэхүүнүүдийг "Үнийн санал авах" төлөвт байршуулсан. Та хүсэлт илгээхэд эсвэл 8817-8700 дугаараар холбогдоход одоогийн бодит үнийг шууд өгнө.',
      },
      {
        q: 'Өөрийн дуртай зураг, байгууллагын логогоор стикер хийлгэж болох уу?',
        a: 'Тийм! "Өөрийн загвараар" хуудаснаас зураг эсвэл логогоо байршуулж хэлбэр, хэмжээ, тоо ширхэгээ сонгоод урьдчилсан харагдацтайгаар захиалга болон үнийн санал илгээх боломжтой.',
      },
    ],
    social_gallery: [
      {
        id: 'soc-1',
        title: '75 төрлийн цэцэрлэгийн таних тэмдэг',
        image: '/images/hero-tanih-temdeg-sheet.jpg',
        platform: 'Facebook',
        url: 'https://www.facebook.com/stickerhousemongolia',
        tag: 'Таних тэмдэг',
      },
      {
        id: 'soc-2',
        title: 'Усны сав дээр угааж шалгасан туршилт',
        image: '/images/guides/waterproof-bottle-wash.jpg',
        platform: 'Facebook Reel',
        url: 'https://www.facebook.com/reel/764153602760716',
        tag: 'Усны хамгаалалттай',
      },
      {
        id: 'soc-3',
        title: 'Хувцасны индүүддэг таних тэмдгийн заавар',
        image: '/images/guides/tanih-temdeg-iron-guide.jpg',
        platform: 'Facebook',
        url: 'https://www.facebook.com/stickerhousemongolia',
        tag: 'Заавар',
      },
      {
        id: 'soc-4',
        title: 'Трактор загварын нэрийн стикер',
        image: '/images/products/name-tractor-pair.jpg',
        platform: 'Facebook',
        url: 'https://www.facebook.com/stickerhousemongolia/photos',
        tag: 'Нэрийн стикер',
      },
      {
        id: 'soc-5',
        title: 'Сургуулийн хэрэгслийн иж бүрэн нэрийн багц',
        image: '/images/products/school-supplies-zolboo.jpg',
        platform: 'Facebook',
        url: 'https://www.facebook.com/stickerhousemongolia/photos',
        tag: 'Стикер багц',
      },
      {
        id: 'soc-6',
        title: 'Хас Банк A5 корпорацийн стикер гүйцэтгэл',
        image: '/images/products/b2b-xacbank-a5.jpg',
        platform: 'Facebook',
        url: 'https://www.facebook.com/stickerhousemongolia/photos_albums',
        tag: 'Хийж гүйцэтгэв',
      },
    ],
  };

  const verb = replaceExisting ? 'INSERT OR REPLACE' : 'INSERT OR IGNORE';
  const stmt = db.prepare(`${verb} INTO site_settings (key, value_json) VALUES (?, ?)`);
  for (const [key, value] of Object.entries(settings)) {
    stmt.run(key, JSON.stringify(value));
  }
}
