import { getCategoryAccent } from '../data/platformData';

/**
 * Known broken / 404 Unsplash photo IDs blocked proactively before the browser
 * issues any failing network request.
 */
const BLOCKED_BROKEN_IMAGE_IDS = [
  'photo-1509391365360-2e959784a276',
  'photo-1677442136019-21780efad99a',
  'photo-1622979135225-d2ba269bc1bd',
  'photo-1558441719-670b357024bf'
];

export const VERIFIED_CATEGORY_IMAGES: Record<string, string> = {
  'Teknoloji & Kodlama': 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&h=675&q=80',
  'Yapay Zeka & Ajanlar': 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=1200&h=675&q=80',
  'Yapay Zeka & LLM': 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=1200&h=675&q=80',
  'Araçlar': 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&h=675&q=80',
  'Otomasyon': 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&h=675&q=80',
  'Dijital Gelir Modelleri': 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1200&h=675&q=80',
  'Canlı Kuponlar': 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&h=675&q=80',
  'Kıyaslamalar': 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&h=675&q=80',
  'Donanım & Çipler': 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&h=675&q=80',
  'Finans & Küresel Piyasalar': 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&h=675&q=80',
  'Finans & Ekonomi': 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&h=675&q=80',
  'Kripto & Web3': 'https://images.unsplash.com/photo-1518546305927-5a555bb7020d?auto=format&fit=crop&w=1200&h=675&q=80',
  'SaaS & Yazılım': 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&h=675&q=80',
  'Otomotiv & Mobilite': 'https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=1200&h=675&q=80',
  'Otomotiv': 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1200&h=675&q=80',
  'Oyun & Espor': 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&h=675&q=80',
  'Yeşil Enerji': 'https://images.unsplash.com/photo-1466611653911-95081537e5b7?auto=format&fit=crop&w=1200&h=675&q=80',
  'Girişimcilik & Yatırım': 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1200&h=675&q=80',
  'E-Ticaret & Pazarlama': 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&h=675&q=80',
  'default': 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&h=675&q=80'
};

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Generates an instant, zero-network SVG data URI styled with the category's
 * dark-navy + accent palette so an <img> never renders a broken icon or 404.
 */
export function generateCategorySvgFallback(category?: string, label?: string): string {
  const accent = getCategoryAccent(category);
  const badgeText = escapeXml((category || 'WebdeHepSeeK').slice(0, 28));
  const titleText = escapeXml((label || 'Teknoloji, AI & Finans').slice(0, 44));

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#060913"/>
        <stop offset="55%" stop-color="#0D1526"/>
        <stop offset="100%" stop-color="#111C33"/>
      </linearGradient>
      <radialGradient id="glow" cx="78%" cy="22%" r="55%">
        <stop offset="0%" stop-color="${accent.hex}" stop-opacity="0.32"/>
        <stop offset="100%" stop-color="${accent.hex}" stop-opacity="0"/>
      </radialGradient>
      <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1E293B" stroke-width="1" opacity="0.55"/>
      </pattern>
    </defs>
    <rect width="800" height="450" fill="url(#bg)"/>
    <rect width="800" height="450" fill="url(#grid)"/>
    <rect width="800" height="450" fill="url(#glow)"/>
    <rect x="0" y="0" width="800" height="6" fill="${accent.hex}"/>
    <circle cx="670" cy="110" r="95" fill="none" stroke="${accent.hex}" stroke-opacity="0.22" stroke-width="2"/>
    <circle cx="670" cy="110" r="56" fill="${accent.hex}" fill-opacity="0.1"/>
    <rect x="48" y="156" width="240" height="34" rx="8" fill="${accent.hex}" fill-opacity="0.16" stroke="${accent.hex}" stroke-opacity="0.45"/>
    <text x="64" y="178" fill="${accent.hex}" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="700" letter-spacing="1">${badgeText}</text>
    <text x="48" y="236" fill="#F8FAFC" font-family="system-ui, -apple-system, sans-serif" font-size="26" font-weight="800">${titleText}</text>
    <text x="48" y="274" fill="#94A3B8" font-family="ui-monospace, SFMono-Regular, monospace" font-size="14">WEBDEHEPSEEK • DOĞRULANMIŞ EDİTORYAL AKIŞ</text>
  </svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function getVerifiedCategoryImage(category?: string): string {
  if (category && VERIFIED_CATEGORY_IMAGES[category]) {
    return VERIFIED_CATEGORY_IMAGES[category];
  }
  return VERIFIED_CATEGORY_IMAGES.default;
}

/**
 * Validates and sanitizes an image URL before rendering.
 * Rejects empty strings, whitespace inside URLs, non-http/data schemes, and
 * known broken/404 photo IDs, returning a verified fallback immediately.
 */
export function sanitizeImageUrl(url?: string, category?: string): string {
  const trimmed = (url || '').trim();
  if (!trimmed) {
    return getVerifiedCategoryImage(category);
  }
  if (trimmed.startsWith('data:image/')) {
    return trimmed;
  }
  // Reject malformed URLs containing whitespace or invalid protocol
  if (/\s/.test(trimmed) || !(trimmed.startsWith('https://') || trimmed.startsWith('http://') || trimmed.startsWith('/'))) {
    return getVerifiedCategoryImage(category);
  }
  if (BLOCKED_BROKEN_IMAGE_IDS.some(brokenId => trimmed.includes(brokenId))) {
    return getVerifiedCategoryImage(category);
  }
  return trimmed;
}
