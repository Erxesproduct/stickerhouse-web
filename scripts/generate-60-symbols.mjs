import fs from 'node:fs';
import path from 'node:path';

// Custom clean storybook vector artwork for unique Mongolian heritage & symbols
const CUSTOM_SVG_ART = {
  // Монгол гэр (Traditional Mongolian Ger)
  'sym-06': `
    <g stroke="#27364D" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">
      <ellipse cx="100" cy="134" rx="46" ry="9" fill="#BFE8D0"/>
      <rect x="60" y="96" width="80" height="36" rx="4" fill="#FFFFFF"/>
      <path d="M56 97 Q100 58 144 97 Z" fill="#F8FAFC"/>
      <path d="M88 67 Q100 56 112 67 Z" fill="#5CA8D6"/>
      <line x1="60" y1="112" x2="140" y2="112" stroke="#D97706" stroke-width="2.5"/>
      <rect x="89" y="102" width="22" height="30" rx="3" fill="#EA580C"/>
      <circle cx="106" cy="117" r="2.2" fill="#FFD76A" stroke="none"/>
      <path d="M94 111 L100 107 L106 111" fill="none" stroke="#FFD76A" stroke-width="2.2"/>
    </g>
  `,
  // Морин хуур (Morin Khuur)
  'sym-07': `
    <g stroke="#27364D" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
      <path d="M97 48 C93 40, 107 38, 109 47 C110 52, 105 56, 103 57 L97 57 Z" fill="#D97706"/>
      <circle cx="104" cy="46" r="1.6" fill="#27364D" stroke="none"/>
      <rect x="96" y="57" width="8" height="46" rx="2" fill="#B45309"/>
      <polygon points="80,101 120,101 126,138 74,138" fill="#F59E0B"/>
      <path d="M92 114 Q100 108 108 114" fill="none" stroke="#78350F" stroke-width="2.5"/>
      <line x1="98" y1="59" x2="96" y2="136" stroke="#FEF3C7" stroke-width="1.6"/>
      <line x1="102" y1="59" x2="104" y2="136" stroke="#FEF3C7" stroke-width="1.6"/>
      <line x1="72" y1="126" x2="132" y2="104" stroke="#78350F" stroke-width="2.8"/>
    </g>
  `,
  // Домбо (Traditional Mongolian Dombo Pitcher)
  'sym-08': `
    <g stroke="#27364D" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
      <path d="M84 62 L114 62 L120 134 L78 134 Z" fill="#B45309"/>
      <rect x="81" y="79" width="36" height="8" rx="2" fill="#FFD76A"/>
      <rect x="79" y="108" width="40" height="8" rx="2" fill="#FFD76A"/>
      <path d="M115 74 C133 74, 134 118, 118 122" fill="none" stroke="#D97706" stroke-width="5"/>
      <path d="M84 68 L68 78 L82 86" fill="#FFD76A"/>
      <ellipse cx="99" cy="60" rx="16" ry="5" fill="#FFD76A"/>
      <circle cx="99" cy="52" r="5" fill="#F59E0B"/>
    </g>
  `,
  // Эмээл (Mongolian Saddle)
  'sym-09': `
    <g stroke="#27364D" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
      <path d="M62 112 Q100 102 138 112 L134 132 Q100 124 66 132 Z" fill="#DC2626"/>
      <path d="M68 88 C68 68, 86 68, 88 88 Q100 98 114 88 C116 72, 132 72, 132 90 L130 112 Q100 104 70 112 Z" fill="#92400E"/>
      <circle cx="78" cy="84" r="5" fill="#FFD76A"/>
      <circle cx="123" cy="86" r="5" fill="#FFD76A"/>
      <line x1="100" y1="112" x2="100" y2="132" stroke="#78350F" stroke-width="3"/>
      <path d="M93 132 C93 141, 107 141, 107 132 Z" fill="#CBD5E1"/>
    </g>
  `,
  // Шагай (Shagai Ankle Bone)
  'sym-10': `
    <g stroke="#27364D" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">
      <path d="M68 84 C62 72, 80 62, 92 72 C100 76, 106 72, 114 68 C128 62, 140 76, 132 92 C128 100, 132 108, 134 116 C138 130, 120 138, 108 128 C100 122, 92 126, 84 130 C70 136, 58 122, 66 108 C70 100, 72 92, 68 84 Z" fill="#FEF3C7"/>
      <path d="M78 88 Q100 100 122 86" fill="none" stroke="#D97706" stroke-width="2.8"/>
      <path d="M80 114 Q100 104 120 116" fill="none" stroke="#D97706" stroke-width="2.5"/>
    </g>
  `,
  // Аргамж (Traditional Rope Coil)
  'sym-11': `
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <ellipse cx="100" cy="108" rx="38" ry="26" stroke="#27364D" stroke-width="11"/>
      <ellipse cx="100" cy="108" rx="38" ry="26" stroke="#D97706" stroke-width="6"/>
      <ellipse cx="100" cy="102" rx="28" ry="18" stroke="#27364D" stroke-width="10"/>
      <ellipse cx="100" cy="102" rx="28" ry="18" stroke="#F59E0B" stroke-width="5.5"/>
      <path d="M126 88 C142 74, 132 56, 114 62 C98 66, 98 84, 114 86" stroke="#27364D" stroke-width="8"/>
      <path d="M126 88 C142 74, 132 56, 114 62 C98 66, 98 84, 114 86" stroke="#FBBF24" stroke-width="4"/>
    </g>
  `,
  // Монгол гутал (Traditional Mongolian Boots)
  'sym-12': `
    <g stroke="#27364D" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
      <path d="M78 58 L108 58 L108 112 L134 114 C144 114, 146 104, 138 100 C142 122, 134 134, 116 134 L76 134 L76 112 Z" fill="#92400E"/>
      <path d="M76 126 L128 126 C135 126, 138 122, 140 116 L138 128 C134 134, 126 136, 116 136 L76 136 Z" fill="#F8FAFC"/>
      <rect x="78" y="64" width="30" height="10" fill="#DC2626"/>
      <path d="M84 88 Q93 80 102 88 Q93 96 84 88 Z" fill="#FFD76A"/>
      <path d="M84 106 Q93 98 102 106" fill="none" stroke="#FFD76A" stroke-width="2.5"/>
    </g>
  `,
  // Лоовууз малгай (Mongolian Traditional Hat)
  'sym-13': `
    <g stroke="#27364D" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
      <path d="M68 96 L100 54 L132 96 Z" fill="#2563EB"/>
      <circle cx="100" cy="52" r="5" fill="#FFD76A"/>
      <path d="M100 54 C114 62, 126 78, 128 96" fill="none" stroke="#EF4444" stroke-width="3"/>
      <path d="M62 96 C62 84, 78 86, 100 86 C122 86, 138 84, 138 96 L142 128 C134 134, 124 132, 120 120 L118 108 L82 108 L80 120 C76 132, 66 134, 58 128 Z" fill="#F59E0B"/>
      <path d="M74 96 Q100 92 126 96" fill="none" stroke="#FEF3C7" stroke-width="2.5"/>
    </g>
  `,
  // Дээл (Mongolian Deel)
  'sym-14': `
    <g stroke="#27364D" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
      <path d="M84 56 L116 56 L138 76 L130 92 L116 82 L122 138 L78 138 L84 82 L70 92 L62 76 Z" fill="#0EA5E9"/>
      <path d="M88 56 L108 66 L108 138" fill="none" stroke="#FFD76A" stroke-width="3.2"/>
      <rect x="82" y="94" width="36" height="10" rx="3" fill="#FFD76A"/>
      <circle cx="100" cy="99" r="3" fill="#EA580C" stroke="none"/>
      <rect x="88" y="51" width="24" height="8" rx="3" fill="#0284C7"/>
    </g>
  `,
  // Боорцог (Mongolian Boortsog)
  'sym-15': `
    <g stroke="#27364D" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
      <rect x="64" y="76" width="72" height="48" rx="18" fill="#F59E0B" transform="rotate(-8 100 100)"/>
      <path d="M76 92 C86 84, 96 112, 106 96 C112 88, 120 96, 124 102" fill="none" stroke="#92400E" stroke-width="3"/>
      <ellipse cx="88" cy="88" rx="7" ry="4" fill="#FEF3C7" stroke="none" opacity="0.7"/>
      <ellipse cx="114" cy="108" rx="8" ry="4" fill="#FEF3C7" stroke="none" opacity="0.6"/>
    </g>
  `,
  // Ааруул (Mongolian Aaruul)
  'sym-16': `
    <g stroke="#27364D" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
      <rect x="64" y="84" width="54" height="42" rx="12" fill="#FFFBEB"/>
      <rect x="86" y="68" width="52" height="40" rx="12" fill="#FEF3C7"/>
      <path d="M98 84 Q112 76 126 84" fill="none" stroke="#D97706" stroke-width="2.5"/>
      <path d="M98 94 Q112 100 126 94" fill="none" stroke="#D97706" stroke-width="2.5"/>
      <circle cx="80" cy="106" r="3" fill="#F59E0B" stroke="none"/>
      <circle cx="92" cy="112" r="2.5" fill="#F59E0B" stroke="none"/>
    </g>
  `,
  // Бөөрөлзгөнө (Raspberry)
  'sym-50': `
    <g stroke="#27364D" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round">
      <path d="M84 68 Q100 54 116 68 Q108 76 100 72 Q92 76 84 68 Z" fill="#16A34A"/>
      <circle cx="86" cy="86" r="11" fill="#E11D48"/>
      <circle cx="100" cy="84" r="11" fill="#F43F5E"/>
      <circle cx="114" cy="86" r="11" fill="#E11D48"/>
      <circle cx="82" cy="102" r="11" fill="#F43F5E"/>
      <circle cx="96" cy="102" r="11" fill="#E11D48"/>
      <circle cx="110" cy="102" r="11" fill="#F43F5E"/>
      <circle cx="89" cy="117" r="10" fill="#E11D48"/>
      <circle cx="105" cy="117" r="10" fill="#E11D48"/>
      <circle cx="97" cy="128" r="9" fill="#F43F5E"/>
    </g>
  `,
  // Хонин нүдэн цэцэг (Daisy)
  'sym-40': `
    <g stroke="#27364D" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round">
      <line x1="100" y1="104" x2="100" y2="142" stroke="#16A34A" stroke-width="5"/>
      <ellipse cx="100" cy="70" rx="10" ry="18" fill="#FFFFFF"/>
      <ellipse cx="100" cy="122" rx="10" ry="18" fill="#FFFFFF"/>
      <ellipse cx="74" cy="96" rx="18" ry="10" fill="#FFFFFF"/>
      <ellipse cx="126" cy="96" rx="18" ry="10" fill="#FFFFFF"/>
      <ellipse cx="81" cy="77" rx="14" ry="9" fill="#FFFFFF" transform="rotate(45 81 77)"/>
      <ellipse cx="119" cy="77" rx="14" ry="9" fill="#FFFFFF" transform="rotate(-45 119 77)"/>
      <ellipse cx="81" cy="115" rx="14" ry="9" fill="#FFFFFF" transform="rotate(-45 81 115)"/>
      <ellipse cx="119" cy="115" rx="14" ry="9" fill="#FFFFFF" transform="rotate(45 119 115)"/>
      <circle cx="100" cy="96" r="16" fill="#FACC15"/>
    </g>
  `,
  // Байцаа (Cabbage)
  'sym-54': `
    <g stroke="#27364D" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
      <circle cx="100" cy="100" r="36" fill="#4ADE80"/>
      <path d="M70 96 C78 72, 118 70, 128 96 C122 126, 78 128, 70 96 Z" fill="#86EFAC"/>
      <path d="M84 96 C90 82, 112 82, 116 98 C112 114, 88 114, 84 96 Z" fill="#DCFCE7"/>
      <path d="M100 134 L100 94 M100 112 L84 100 M100 108 L116 98" fill="none" stroke="#16A34A" stroke-width="2.5"/>
    </g>
  `,
};

export const MONGOLIAN_SYMBOLS = [
  // ======================================================
  // 1. Монгол ахуй, үндэсний онцлогтой тэмдэгтүүд (1–16)
  // ======================================================
  { num: 1, id: 'sym-01', name: 'Хурга', theme: 'mongolian-heritage', emoji: '🐑', ring: '#10B981', tint: '#ECFDF5' },
  { num: 2, id: 'sym-02', name: 'Ишиг', theme: 'mongolian-heritage', emoji: '🐐', ring: '#F59E0B', tint: '#FFFBEB' },
  { num: 3, id: 'sym-03', name: 'Тугал', theme: 'mongolian-heritage', emoji: '🐄', ring: '#0EA5E9', tint: '#F0F9FF' },
  { num: 4, id: 'sym-04', name: 'Унага', theme: 'mongolian-heritage', emoji: '🐴', ring: '#D97706', tint: '#FEF3C7' },
  { num: 5, id: 'sym-05', name: 'Ботго', theme: 'mongolian-heritage', emoji: '🐪', ring: '#EA580C', tint: '#FFF7ED' },
  { num: 6, id: 'sym-06', name: 'Монгол гэр', theme: 'mongolian-heritage', emoji: '⛺', ring: '#2563EB', tint: '#EFF6FF' },
  { num: 7, id: 'sym-07', name: 'Морин хуур', theme: 'mongolian-heritage', emoji: '🎻', ring: '#B45309', tint: '#FEF3C7' },
  { num: 8, id: 'sym-08', name: 'Домбо', theme: 'mongolian-heritage', emoji: '🏺', ring: '#D97706', tint: '#FFFBEB' },
  { num: 9, id: 'sym-09', name: 'Эмээл', theme: 'mongolian-heritage', emoji: '🐎', ring: '#DC2626', tint: '#FEF2F2' },
  { num: 10, id: 'sym-10', name: 'Шагай', theme: 'mongolian-heritage', emoji: '🎲', ring: '#EAB308', tint: '#FEFCE8' },
  { num: 11, id: 'sym-11', name: 'Аргамж', theme: 'mongolian-heritage', emoji: '🪢', ring: '#CA8A04', tint: '#FEFCE8' },
  { num: 12, id: 'sym-12', name: 'Монгол гутал', theme: 'mongolian-heritage', emoji: '👢', ring: '#B45309', tint: '#FFF7ED' },
  { num: 13, id: 'sym-13', name: 'Лоовууз малгай', theme: 'mongolian-heritage', emoji: '🧢', ring: '#2563EB', tint: '#EFF6FF' },
  { num: 14, id: 'sym-14', name: 'Дээл', theme: 'mongolian-heritage', emoji: '👘', ring: '#0284C7', tint: '#F0F9FF' },
  { num: 15, id: 'sym-15', name: 'Боорцог', theme: 'mongolian-heritage', emoji: '🥐', ring: '#F59E0B', tint: '#FFFBEB' },
  { num: 16, id: 'sym-16', name: 'Ааруул', theme: 'mongolian-heritage', emoji: '🧀', ring: '#EAB308', tint: '#FEFCE8' },

  // ======================================================
  // 2. Байгаль, амьтны ертөнц (17–41)
  // ======================================================
  { num: 17, id: 'sym-17', name: 'Туулай', theme: 'nature-animals', emoji: '🐰', ring: '#8B5CF6', tint: '#F5F3FF' },
  { num: 18, id: 'sym-18', name: 'Баавгай', theme: 'nature-animals', emoji: '🐻', ring: '#D97706', tint: '#FEF3C7' },
  { num: 19, id: 'sym-19', name: 'Үнэг', theme: 'nature-animals', emoji: '🦊', ring: '#F97316', tint: '#FFF7ED' },
  { num: 20, id: 'sym-20', name: 'Хэрэм', theme: 'nature-animals', emoji: '🐿️', ring: '#EA580C', tint: '#FFF7ED' },
  { num: 21, id: 'sym-21', name: 'Зараа', theme: 'nature-animals', emoji: '🦔', ring: '#65A30D', tint: '#F7FEE7' },
  { num: 22, id: 'sym-22', name: 'Буга', theme: 'nature-animals', emoji: '🦌', ring: '#B45309', tint: '#FFFBEB' },
  { num: 23, id: 'sym-23', name: 'Янзага', theme: 'nature-animals', emoji: '🦌', ring: '#F59E0B', tint: '#FEFCE8' },
  { num: 24, id: 'sym-24', name: 'Чоно', theme: 'nature-animals', emoji: '🐺', ring: '#475569', tint: '#F8FAFC' },
  { num: 25, id: 'sym-25', name: 'Тагтаа', theme: 'nature-animals', emoji: '🕊️', ring: '#0EA5E9', tint: '#F0F9FF' },
  { num: 26, id: 'sym-26', name: 'Тогоруу', theme: 'nature-animals', emoji: '🦢', ring: '#38BDF8', tint: '#F0F9FF' },
  { num: 27, id: 'sym-27', name: 'Шар шувуу', theme: 'nature-animals', emoji: '🦉', ring: '#92400E', tint: '#FFFBEB' },
  { num: 28, id: 'sym-28', name: 'Зөгий', theme: 'nature-animals', emoji: '🐝', ring: '#EAB308', tint: '#FEFCE8' },
  { num: 29, id: 'sym-29', name: 'Эрвээхий', theme: 'nature-animals', emoji: '🦋', ring: '#A855F7', tint: '#FAF5FF' },
  { num: 30, id: 'sym-30', name: 'Шоргоолж', theme: 'nature-animals', emoji: '🐜', ring: '#DC2626', tint: '#FEF2F2' },
  { num: 31, id: 'sym-31', name: 'Цох', theme: 'nature-animals', emoji: '🐞', ring: '#EF4444', tint: '#FEF2F2' },
  { num: 32, id: 'sym-32', name: 'Нар', theme: 'nature-animals', emoji: '☀️', ring: '#F59E0B', tint: '#FEFCE8' },
  { num: 33, id: 'sym-33', name: 'Сар', theme: 'nature-animals', emoji: '🌙', ring: '#6366F1', tint: '#EEF2FF' },
  { num: 34, id: 'sym-34', name: 'Од', theme: 'nature-animals', emoji: '⭐', ring: '#EAB308', tint: '#FEFCE8' },
  { num: 35, id: 'sym-35', name: 'Үүл', theme: 'nature-animals', emoji: '☁️', ring: '#38BDF8', tint: '#F0F9FF' },
  { num: 36, id: 'sym-36', name: 'Солонго', theme: 'nature-animals', emoji: '🌈', ring: '#0EA5E9', tint: '#F0F9FF' },
  { num: 37, id: 'sym-37', name: 'Гацуур мод', theme: 'nature-animals', emoji: '🌲', ring: '#15803D', tint: '#F0FDF4' },
  { num: 38, id: 'sym-38', name: 'Навч', theme: 'nature-animals', emoji: '🍃', ring: '#16A34A', tint: '#ECFDF5' },
  { num: 39, id: 'sym-39', name: 'Мөөг', theme: 'nature-animals', emoji: '🍄', ring: '#EF4444', tint: '#FEF2F2' },
  { num: 40, id: 'sym-40', name: 'Хонин нүдэн цэцэг', theme: 'nature-animals', emoji: '🌼', ring: '#F59E0B', tint: '#FEFCE8' },
  { num: 41, id: 'sym-41', name: 'Алтанзул', theme: 'nature-animals', emoji: '🌷', ring: '#EC4899', tint: '#FDF2F8' },

  // ======================================================
  // 3. Жимс, хүнсний ногоо (42–56)
  // ======================================================
  { num: 42, id: 'sym-42', name: 'Алим', theme: 'fruits-veggies', emoji: '🍎', ring: '#DC2626', tint: '#FEF2F2' },
  { num: 43, id: 'sym-43', name: 'Банана', theme: 'fruits-veggies', emoji: '🍌', ring: '#EAB308', tint: '#FEFCE8' },
  { num: 44, id: 'sym-44', name: 'Гүзээлзгэнэ', theme: 'fruits-veggies', emoji: '🍓', ring: '#F43F5E', tint: '#FFF1F2' },
  { num: 45, id: 'sym-45', name: 'Усан үзэм', theme: 'fruits-veggies', emoji: '🍇', ring: '#7C3AED', tint: '#F5F3FF' },
  { num: 46, id: 'sym-46', name: 'Лийр', theme: 'fruits-veggies', emoji: '🍐', ring: '#65A30D', tint: '#F7FEE7' },
  { num: 47, id: 'sym-47', name: 'Жүрж', theme: 'fruits-veggies', emoji: '🍊', ring: '#F97316', tint: '#FFF7ED' },
  { num: 48, id: 'sym-48', name: 'Интоор', theme: 'fruits-veggies', emoji: '🍒', ring: '#E11D48', tint: '#FFF1F2' },
  { num: 49, id: 'sym-49', name: 'Тарвас', theme: 'fruits-veggies', emoji: '🍉', ring: '#EF4444', tint: '#FEF2F2' },
  { num: 50, id: 'sym-50', name: 'Бөөрөлзгөнө', theme: 'fruits-veggies', emoji: '🫐', ring: '#E11D48', tint: '#FFF1F2' },
  { num: 51, id: 'sym-51', name: 'Лууван', theme: 'fruits-veggies', emoji: '🥕', ring: '#EA580C', tint: '#FFF7ED' },
  { num: 52, id: 'sym-52', name: 'Улаан лооль', theme: 'fruits-veggies', emoji: '🍅', ring: '#DC2626', tint: '#FEF2F2' },
  { num: 53, id: 'sym-53', name: 'Өргөст хэмх', theme: 'fruits-veggies', emoji: '🥒', ring: '#16A34A', tint: '#F0FDF4' },
  { num: 54, id: 'sym-54', name: 'Байцаа', theme: 'fruits-veggies', emoji: '🥬', ring: '#22C55E', tint: '#F0FDF4' },
  { num: 55, id: 'sym-55', name: 'Төмс', theme: 'fruits-veggies', emoji: '🥔', ring: '#B45309', tint: '#FFFBEB' },
  { num: 56, id: 'sym-56', name: 'Хулуу', theme: 'fruits-veggies', emoji: '🎃', ring: '#F97316', tint: '#FFF7ED' },

  // ======================================================
  // 4. Тээврийн хэрэгсэл ба тоглоом (57–75)
  // ======================================================
  { num: 57, id: 'sym-57', name: 'Машин', theme: 'vehicles-toys', emoji: '🚗', ring: '#EF4444', tint: '#FEF2F2' },
  { num: 58, id: 'sym-58', name: 'Автобус', theme: 'vehicles-toys', emoji: '🚌', ring: '#EAB308', tint: '#FEFCE8' },
  { num: 59, id: 'sym-59', name: 'Галт тэрэг', theme: 'vehicles-toys', emoji: '🚂', ring: '#2563EB', tint: '#EFF6FF' },
  { num: 60, id: 'sym-60', name: 'Онгоц', theme: 'vehicles-toys', emoji: '✈️', ring: '#0EA5E9', tint: '#F0F9FF' },
  { num: 61, id: 'sym-61', name: 'Нисдэг тэрэг', theme: 'vehicles-toys', emoji: '🚁', ring: '#14B8A6', tint: '#F0FDFA' },
  { num: 62, id: 'sym-62', name: 'Завь', theme: 'vehicles-toys', emoji: '⛵', ring: '#0284C7', tint: '#F0F9FF' },
  { num: 63, id: 'sym-63', name: 'Пуужин', theme: 'vehicles-toys', emoji: '🚀', ring: '#3B82F6', tint: '#EFF6FF' },
  { num: 64, id: 'sym-64', name: 'Дугуй', theme: 'vehicles-toys', emoji: '🚲', ring: '#F97316', tint: '#FFF7ED' },
  { num: 65, id: 'sym-65', name: 'Трактор', theme: 'vehicles-toys', emoji: '🚜', ring: '#16A34A', tint: '#F0FDF4' },
  { num: 66, id: 'sym-66', name: 'Бөмбөг', theme: 'vehicles-toys', emoji: '⚽', ring: '#16A34A', tint: '#F0FDF4' },
  { num: 67, id: 'sym-67', name: 'Агаарын бөмбөлөг', theme: 'vehicles-toys', emoji: '🎈', ring: '#EF4444', tint: '#FEF2F2' },
  { num: 68, id: 'sym-68', name: 'Хүүхэлдэй', theme: 'vehicles-toys', emoji: '🧸', ring: '#EC4899', tint: '#FDF2F8' },
  { num: 69, id: 'sym-69', name: 'Робот', theme: 'vehicles-toys', emoji: '🤖', ring: '#6366F1', tint: '#EEF2FF' },
  { num: 70, id: 'sym-70', name: 'Шүхэр', theme: 'vehicles-toys', emoji: '☂️', ring: '#8B5CF6', tint: '#F5F3FF' },
  { num: 71, id: 'sym-71', name: 'Титэм', theme: 'vehicles-toys', emoji: '👑', ring: '#D97706', tint: '#FFFBEB' },
  { num: 72, id: 'sym-72', name: 'Хонх', theme: 'vehicles-toys', emoji: '🔔', ring: '#F59E0B', tint: '#FEFCE8' },
  { num: 73, id: 'sym-73', name: 'Туг', theme: 'vehicles-toys', emoji: '🚩', ring: '#DC2626', tint: '#FEF2F2' },
  { num: 74, id: 'sym-74', name: 'Харандаа', theme: 'vehicles-toys', emoji: '✏️', ring: '#F59E0B', tint: '#FFFBEB' },
  { num: 75, id: 'sym-75', name: 'Ном', theme: 'vehicles-toys', emoji: '📚', ring: '#2563EB', tint: '#EFF6FF' },
];

function buildScallopPath(cx, cy, rOuter, rInner, lobes) {
  const pts = [];
  const total = lobes * 2;
  for (let i = 0; i < total; i++) {
    const a = (i * Math.PI * 2) / total - Math.PI / 2;
    const r = i % 2 === 0 ? rOuter : rInner;
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  let d = '';
  for (let i = 0; i < pts.length; i++) {
    const prev = pts[(i - 1 + pts.length) % pts.length];
    const curr = pts[i];
    const next = pts[(i + 1) % pts.length];
    const mx1 = (prev[0] + curr[0]) / 2;
    const my1 = (prev[1] + curr[1]) / 2;
    const mx2 = (curr[0] + next[0]) / 2;
    const my2 = (curr[1] + next[1]) / 2;
    if (i === 0) d += `M ${mx1.toFixed(1)} ${my1.toFixed(1)} `;
    d += `Q ${curr[0].toFixed(1)} ${curr[1].toFixed(1)} ${mx2.toFixed(1)} ${my2.toFixed(1)} `;
  }
  return d + 'Z';
}

const outDir = path.join(process.cwd(), 'public', 'images', 'symbols');
fs.mkdirSync(outDir, { recursive: true });

const scallopOuter = buildScallopPath(100, 100, 95, 84, 18);
const scallopInner = buildScallopPath(100, 100, 82, 74, 18);

for (const sym of MONGOLIAN_SYMBOLS) {
  const numStr = String(sym.num).padStart(2, '0');
  const innerArt = CUSTOM_SVG_ART[sym.id]
    ? CUSTOM_SVG_ART[sym.id]
    : `<text x="100" y="116" text-anchor="middle" font-size="68" font-family="Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif">${sym.emoji}</text>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img" aria-label="${sym.name} (#${numStr})">
  <defs>
    <filter id="s${numStr}" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#27364D" flood-opacity="0.16"/>
    </filter>
  </defs>
  <path d="${scallopOuter}" fill="#FFFFFF" filter="url(#s${numStr})"/>
  <path d="${scallopInner}" fill="${sym.ring}"/>
  <circle cx="100" cy="100" r="64" fill="${sym.tint}" stroke="#FFFFFF" stroke-width="5"/>
  ${innerArt}
  <circle cx="152" cy="48" r="17" fill="#27364D" stroke="#FFFFFF" stroke-width="3"/>
  <text x="152" y="53" text-anchor="middle" font-size="13" font-weight="800" fill="#FFD76A" font-family="system-ui, -apple-system, sans-serif">${numStr}</text>
</svg>
`;
  fs.writeFileSync(path.join(outDir, `${sym.id}.svg`), svg, 'utf8');
}

console.log(`Generated ${MONGOLIAN_SYMBOLS.length} authentic Mongolian scalloped symbol SVG files in ${outDir}`);
