import fs from 'node:fs';
import path from 'node:path';

export const SIXTY_SYMBOLS = [
  // 1-16: Амьтад (animals)
  { num: 1, id: 'sym-01', name: 'Арслан', theme: 'animals', emoji: '🦁', ring: '#F59E0B', tint: '#FFFBEB' },
  { num: 2, id: 'sym-02', name: 'Баавгай', theme: 'animals', emoji: '🐻', ring: '#D97706', tint: '#FEF3C7' },
  { num: 3, id: 'sym-03', name: 'Панда', theme: 'animals', emoji: '🐼', ring: '#10B981', tint: '#ECFDF5' },
  { num: 4, id: 'sym-04', name: 'Туулай', theme: 'animals', emoji: '🐰', ring: '#8B5CF6', tint: '#F5F3FF' },
  { num: 5, id: 'sym-05', name: 'Үнэг', theme: 'animals', emoji: '🦊', ring: '#F97316', tint: '#FFF7ED' },
  { num: 6, id: 'sym-06', name: 'Динозавр', theme: 'animals', emoji: '🦕', ring: '#22C55E', tint: '#F0FDF4' },
  { num: 7, id: 'sym-07', name: 'Халим', theme: 'animals', emoji: '🐳', ring: '#0EA5E9', tint: '#F0F9FF' },
  { num: 8, id: 'sym-08', name: 'Эрвээхэй', theme: 'animals', emoji: '🦋', ring: '#A855F7', tint: '#FAF5FF' },
  { num: 9, id: 'sym-09', name: 'Оцон шувуу', theme: 'animals', emoji: '🐧', ring: '#3B82F6', tint: '#EFF6FF' },
  { num: 10, id: 'sym-10', name: 'Нугас', theme: 'animals', emoji: '🐥', ring: '#EAB308', tint: '#FEFCE8' },
  { num: 11, id: 'sym-11', name: 'Муур', theme: 'animals', emoji: '🐱', ring: '#EC4899', tint: '#FDF2F8' },
  { num: 12, id: 'sym-12', name: 'Гөлөг', theme: 'animals', emoji: '🐶', ring: '#F59E0B', tint: '#FFFBEB' },
  { num: 13, id: 'sym-13', name: 'Заан', theme: 'animals', emoji: '🐘', ring: '#0284C7', tint: '#F0F9FF' },
  { num: 14, id: 'sym-14', name: 'Анааш', theme: 'animals', emoji: '🦒', ring: '#EAB308', tint: '#FEFCE8' },
  { num: 15, id: 'sym-15', name: 'Яст мэлхий', theme: 'animals', emoji: '🐢', ring: '#16A34A', tint: '#F0FDF4' },
  { num: 16, id: 'sym-16', name: 'Зөгий', theme: 'animals', emoji: '🐝', ring: '#F59E0B', tint: '#FEFCE8' },

  // 17-30: Жимс & Байгаль (fruits-nature)
  { num: 17, id: 'sym-17', name: 'Тарвас', theme: 'fruits-nature', emoji: '🍉', ring: '#EF4444', tint: '#FEF2F2' },
  { num: 18, id: 'sym-18', name: 'Алим', theme: 'fruits-nature', emoji: '🍎', ring: '#DC2626', tint: '#FEF2F2' },
  { num: 19, id: 'sym-19', name: 'Гүзээлзгэнэ', theme: 'fruits-nature', emoji: '🍓', ring: '#F43F5E', tint: '#FFF1F2' },
  { num: 20, id: 'sym-20', name: 'Гадил', theme: 'fruits-nature', emoji: '🍌', ring: '#EAB308', tint: '#FEFCE8' },
  { num: 21, id: 'sym-21', name: 'Усан үзэм', theme: 'fruits-nature', emoji: '🍇', ring: '#7C3AED', tint: '#F5F3FF' },
  { num: 22, id: 'sym-22', name: 'Жүрж', theme: 'fruits-nature', emoji: '🍊', ring: '#F97316', tint: '#FFF7ED' },
  { num: 23, id: 'sym-23', name: 'Интоор', theme: 'fruits-nature', emoji: '🍒', ring: '#E11D48', tint: '#FFF1F2' },
  { num: 24, id: 'sym-24', name: 'Хан боргоцой', theme: 'fruits-nature', emoji: '🍍', ring: '#D97706', tint: '#FFFBEB' },
  { num: 25, id: 'sym-25', name: 'Нар', theme: 'fruits-nature', emoji: '☀️', ring: '#F59E0B', tint: '#FEFCE8' },
  { num: 26, id: 'sym-26', name: 'Наранцэцэг', theme: 'fruits-nature', emoji: '🌻', ring: '#EAB308', tint: '#FEFCE8' },
  { num: 27, id: 'sym-27', name: 'Алтан зул', theme: 'fruits-nature', emoji: '🌷', ring: '#EC4899', tint: '#FDF2F8' },
  { num: 28, id: 'sym-28', name: 'Мөөг', theme: 'fruits-nature', emoji: '🍄', ring: '#EF4444', tint: '#FEF2F2' },
  { num: 29, id: 'sym-29', name: 'Гацуур мод', theme: 'fruits-nature', emoji: '🌲', ring: '#15803D', tint: '#F0FDF4' },
  { num: 30, id: 'sym-30', name: 'Хошоонгор', theme: 'fruits-nature', emoji: '🍀', ring: '#16A34A', tint: '#ECFDF5' },

  // 31-40: Тээврийн хэрэгсэл (vehicles)
  { num: 31, id: 'sym-31', name: 'Трактор', theme: 'vehicles', emoji: '🚜', ring: '#16A34A', tint: '#F0FDF4' },
  { num: 32, id: 'sym-32', name: 'Машин', theme: 'vehicles', emoji: '🚗', ring: '#EF4444', tint: '#FEF2F2' },
  { num: 33, id: 'sym-33', name: 'Галт тэрэг', theme: 'vehicles', emoji: '🚂', ring: '#2563EB', tint: '#EFF6FF' },
  { num: 34, id: 'sym-34', name: 'Онгоц', theme: 'vehicles', emoji: '✈️', ring: '#0EA5E9', tint: '#F0F9FF' },
  { num: 35, id: 'sym-35', name: 'Автобус', theme: 'vehicles', emoji: '🚌', ring: '#EAB308', tint: '#FEFCE8' },
  { num: 36, id: 'sym-36', name: 'Гал унтраах', theme: 'vehicles', emoji: '🚒', ring: '#DC2626', tint: '#FEF2F2' },
  { num: 37, id: 'sym-37', name: 'Усан онгоц', theme: 'vehicles', emoji: '⛵', ring: '#0284C7', tint: '#F0F9FF' },
  { num: 38, id: 'sym-38', name: 'Нисдэг тэрэг', theme: 'vehicles', emoji: '🚁', ring: '#14B8A6', tint: '#F0FDFA' },
  { num: 39, id: 'sym-39', name: 'Унадаг дугуй', theme: 'vehicles', emoji: '🚲', ring: '#F97316', tint: '#FFF7ED' },
  { num: 40, id: 'sym-40', name: 'Такси', theme: 'vehicles', emoji: '🚕', ring: '#CA8A04', tint: '#FEFCE8' },

  // 41-50: Сансар & Үлгэр (space-fantasy)
  { num: 41, id: 'sym-41', name: 'Пуужин', theme: 'space-fantasy', emoji: '🚀', ring: '#3B82F6', tint: '#EFF6FF' },
  { num: 42, id: 'sym-42', name: 'Солонго', theme: 'space-fantasy', emoji: '🌈', ring: '#0EA5E9', tint: '#F0F9FF' },
  { num: 43, id: 'sym-43', name: 'Ганц эвэрт', theme: 'space-fantasy', emoji: '🦄', ring: '#A855F7', tint: '#FAF5FF' },
  { num: 44, id: 'sym-44', name: 'Од', theme: 'space-fantasy', emoji: '⭐', ring: '#EAB308', tint: '#FEFCE8' },
  { num: 45, id: 'sym-45', name: 'Сар', theme: 'space-fantasy', emoji: '🌙', ring: '#6366F1', tint: '#EEF2FF' },
  { num: 46, id: 'sym-46', name: 'Гараг', theme: 'space-fantasy', emoji: '🪐', ring: '#8B5CF6', tint: '#F5F3FF' },
  { num: 47, id: 'sym-47', name: 'Үүл', theme: 'space-fantasy', emoji: '☁️', ring: '#38BDF8', tint: '#F0F9FF' },
  { num: 48, id: 'sym-48', name: 'Титэм', theme: 'space-fantasy', emoji: '👑', ring: '#D97706', tint: '#FFFBEB' },
  { num: 49, id: 'sym-49', name: 'Шилтгээн', theme: 'space-fantasy', emoji: '🏰', ring: '#EC4899', tint: '#FDF2F8' },
  { num: 50, id: 'sym-50', name: 'Наймаалж', theme: 'space-fantasy', emoji: '🐙', ring: '#9333EA', tint: '#FAF5FF' },

  // 51-60: Тоглоом & Спорт (toys-sports)
  { num: 51, id: 'sym-51', name: 'Хөлбөмбөг', theme: 'toys-sports', emoji: '⚽', ring: '#16A34A', tint: '#F0FDF4' },
  { num: 52, id: 'sym-52', name: 'Сагсан бөмбөг', theme: 'toys-sports', emoji: '🏀', ring: '#EA580C', tint: '#FFF7ED' },
  { num: 53, id: 'sym-53', name: 'Донат', theme: 'toys-sports', emoji: '🍩', ring: '#EC4899', tint: '#FDF2F8' },
  { num: 54, id: 'sym-54', name: 'Зайрмаг', theme: 'toys-sports', emoji: '🍦', ring: '#F43F5E', tint: '#FFF1F2' },
  { num: 55, id: 'sym-55', name: 'Бялуу', theme: 'toys-sports', emoji: '🧁', ring: '#DB2777', tint: '#FDF2F8' },
  { num: 56, id: 'sym-56', name: 'Агаарын бөмбөлөг', theme: 'toys-sports', emoji: '🎈', ring: '#EF4444', tint: '#FEF2F2' },
  { num: 57, id: 'sym-57', name: 'Хөгжим', theme: 'toys-sports', emoji: '🎵', ring: '#0284C7', tint: '#F0F9FF' },
  { num: 58, id: 'sym-58', name: 'Харандаа', theme: 'toys-sports', emoji: '✏️', ring: '#F59E0B', tint: '#FFFBEB' },
  { num: 59, id: 'sym-59', name: 'Ном', theme: 'toys-sports', emoji: '📚', ring: '#2563EB', tint: '#EFF6FF' },
  { num: 60, id: 'sym-60', name: 'Бэлэг', theme: 'toys-sports', emoji: '🎁', ring: '#E11D48', tint: '#FFF1F2' },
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

for (const sym of SIXTY_SYMBOLS) {
  const numStr = String(sym.num).padStart(2, '0');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img" aria-label="${sym.name} (#${numStr})">
  <defs>
    <filter id="s${numStr}" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#27364D" flood-opacity="0.16"/>
    </filter>
  </defs>
  <path d="${scallopOuter}" fill="#FFFFFF" filter="url(#s${numStr})"/>
  <path d="${scallopInner}" fill="${sym.ring}"/>
  <circle cx="100" cy="100" r="64" fill="${sym.tint}" stroke="#FFFFFF" stroke-width="5"/>
  <text x="100" y="114" text-anchor="middle" font-size="68" font-family="Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif">${sym.emoji}</text>
  <circle cx="152" cy="48" r="17" fill="#27364D" stroke="#FFFFFF" stroke-width="3"/>
  <text x="152" y="53" text-anchor="middle" font-size="13" font-weight="800" fill="#FFD76A" font-family="system-ui, -apple-system, sans-serif">${numStr}</text>
</svg>
`;
  fs.writeFileSync(path.join(outDir, `${sym.id}.svg`), svg, 'utf8');
}

console.log(`Generated ${SIXTY_SYMBOLS.length} scalloped symbol SVG files in ${outDir}`);
