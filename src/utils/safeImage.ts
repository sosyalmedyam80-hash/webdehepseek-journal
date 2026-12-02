import { getCategoryAccent } from '../data/platformData';

/**
 * Known broken / 404 Unsplash photo IDs blocked proactively before the browser
 * issues any failing network request.
 */
const BLOCKED_BROKEN_IMAGE_IDS = [
  'photo-1509391365360-2e959784a276',
  'photo-1677442136019-21780efad99a',
  'photo-1622979135225-d2ba269bc1bd',
  'photo-1558441719-670b357024bf',
  'photo-1620712943543-bcc4688e7485',
  'photo-1631482617713-2af6d9097987',
  'photo-1635070041078-e363dbe005cb'
];

export const VERIFIED_CATEGORY_IMAGES: Record<string, string> = {
  'Teknoloji & Kodlama': 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&h=675&q=80',
  'Yapay Zeka & Ajanlar': 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&h=675&q=80',
  'Yapay Zeka & LLM': 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&h=675&q=80',
  'Yapay Zeka': 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&h=675&q=80',
  'Araçlar': 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&h=675&q=80',
  'Otomasyon': 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&h=675&q=80',
  'Dijital Gelir Modelleri': 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1200&h=675&q=80',
  'Canlı Kuponlar': 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&h=675&q=80',
  'Kıyaslamalar': 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&h=675&q=80',
  'Donanım & Çipler': 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&h=675&q=80',
  'Donanım': 'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&w=1200&h=675&q=80',
  'Finans & Küresel Piyasalar': 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&h=675&q=80',
  'Finans & Ekonomi': 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&h=675&q=80',
  'Kripto & Web3': 'https://images.unsplash.com/photo-1518546305927-5a555bb7020d?auto=format&fit=crop&w=1200&h=675&q=80',
  'SaaS & Yazılım': 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&h=675&q=80',
  'Otomotiv & Mobilite': 'https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=1200&h=675&q=80',
  'Otomotiv': 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1200&h=675&q=80',
  'Oyun & Espor': 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&h=675&q=80',
  'Yeşil Enerji': 'https://images.unsplash.com/photo-1466611653911-95081537e5b7?auto=format&fit=crop&w=1200&h=675&q=80',
  'Girişimcilik & Yatırım': 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&h=675&q=80',
  'E-Ticaret & Pazarlama': 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&h=675&q=80',
  'default': 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&h=675&q=80'
};

/**
 * Per-category verified Unsplash image pools to prevent consecutive cards from
 * repeating the same cover image when remote items omit custom visuals.
 */
export const CATEGORY_IMAGE_POOLS: Record<string, string[]> = {
  'Teknoloji & Kodlama': [
    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&h=675&q=80'
  ],
  'Yapay Zeka & Ajanlar': [
    'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&h=675&q=80'
  ],
  'Araçlar': [
    'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&h=675&q=80'
  ],
  'Otomasyon': [
    'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&h=675&q=80'
  ],
  'Dijital Gelir Modelleri': [
    'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&h=675&q=80'
  ],
  'Canlı Kuponlar': [
    'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1200&h=675&q=80'
  ],
  'Kıyaslamalar': [
    'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&h=675&q=80'
  ],
  'Otomotiv': [
    'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=1200&h=675&q=80'
  ],
  'Kripto & Web3': [
    'https://images.unsplash.com/photo-1518546305927-5a555bb7020d?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1642790106117-e829e14a795f?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&h=675&q=80'
  ],
  'Finans & Ekonomi': [
    'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&h=675&q=80'
  ],
  'Donanım': [
    'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&h=675&q=80'
  ]
};

const ALL_VERIFIED_IMAGES = Array.from(
  new Set([
    ...Object.values(CATEGORY_IMAGE_POOLS).flat(),
    ...Object.values(VERIFIED_CATEGORY_IMAGES)
  ])
);

function escapeXml(value: string): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function hashSeed(seed: string | number): number {
  const str = String(seed ?? '0');
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

/**
 * Generates an instant, zero-network SVG data URI styled with the category's
 * dark-navy + accent palette so an <img> never renders a broken icon or 404.
 */
export function generateCategorySvgFallback(category?: string, label?: string): string {
  const safeCat = String(category ?? '').trim() || 'WebdeHepSeeK';
  const safeLabel = String(label ?? '').trim() || 'Teknoloji, AI & Finans';
  const accent = getCategoryAccent(safeCat);
  const badgeText = escapeXml(safeCat.slice(0, 28));
  const titleText = escapeXml(safeLabel.slice(0, 44));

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

export function isValidImageUrl(url?: unknown): boolean {
  const trimmed = String(url ?? '').trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('data:image/')) return true;
  if (/\s/.test(trimmed)) return false;
  if (!(trimmed.startsWith('https://') || trimmed.startsWith('http://') || trimmed.startsWith('/'))) {
    return false;
  }
  if (BLOCKED_BROKEN_IMAGE_IDS.some(brokenId => trimmed.includes(brokenId))) {
    return false;
  }
  return true;
}

function resolveCategoryPool(category?: string): string[] {
  const raw = String(category ?? '').trim();
  if (raw && CATEGORY_IMAGE_POOLS[raw]) {
    return CATEGORY_IMAGE_POOLS[raw];
  }
  const norm = raw.toLowerCase();
  if (norm.includes('yapay zeka') || norm.includes('ajan') || norm.includes('llm') || norm.includes('ai')) {
    return CATEGORY_IMAGE_POOLS['Yapay Zeka & Ajanlar'];
  }
  if (norm.includes('otomasyon')) return CATEGORY_IMAGE_POOLS['Otomasyon'];
  if (norm.includes('kupon') || norm.includes('indirim')) return CATEGORY_IMAGE_POOLS['Canlı Kuponlar'];
  if (norm.includes('gelir') || norm.includes('girişim')) return CATEGORY_IMAGE_POOLS['Dijital Gelir Modelleri'];
  if (norm.includes('kıyas') || norm.includes('vs')) return CATEGORY_IMAGE_POOLS['Kıyaslamalar'];
  if (norm.includes('otomotiv') || norm.includes('ev')) return CATEGORY_IMAGE_POOLS['Otomotiv'];
  if (norm.includes('kripto') || norm.includes('web3') || norm.includes('bitcoin')) return CATEGORY_IMAGE_POOLS['Kripto & Web3'];
  if (norm.includes('finans') || norm.includes('ekonomi') || norm.includes('borsa')) return CATEGORY_IMAGE_POOLS['Finans & Ekonomi'];
  if (norm.includes('donanım') || norm.includes('çip') || norm.includes('gpu')) return CATEGORY_IMAGE_POOLS['Donanım'];
  if (norm.includes('araç')) return CATEGORY_IMAGE_POOLS['Araçlar'];
  return CATEGORY_IMAGE_POOLS['Teknoloji & Kodlama'];
}

export function getVerifiedCategoryImage(category?: string): string {
  const safeCat = String(category ?? '').trim();
  if (safeCat && VERIFIED_CATEGORY_IMAGES[safeCat]) {
    return VERIFIED_CATEGORY_IMAGES[safeCat];
  }
  const pool = resolveCategoryPool(safeCat);
  return pool[0] || VERIFIED_CATEGORY_IMAGES.default;
}

/**
 * Picks a verified image from the category's pool using an index or seed string,
 * optionally avoiding recently used URLs so adjacent cards look distinct.
 */
export function getDistinctCategoryImage(
  category?: string,
  seedOrIndex: string | number = 0,
  recentUrls?: string[]
): string {
  const pool = resolveCategoryPool(category);
  const startIdx = typeof seedOrIndex === 'number'
    ? Math.abs(seedOrIndex) % pool.length
    : hashSeed(seedOrIndex) % pool.length;

  const recentSet = new Set(recentUrls || []);
  for (let offset = 0; offset < pool.length; offset++) {
    const candidate = pool[(startIdx + offset) % pool.length];
    if (!recentSet.has(candidate)) {
      return candidate;
    }
  }

  const globalAlt = ALL_VERIFIED_IMAGES.find(u => !recentSet.has(u));
  return globalAlt || pool[startIdx] || VERIFIED_CATEGORY_IMAGES.default;
}

/**
 * Safely extracts a valid image URL from a JSON-LD string or object
 * (supports image: string, string[], { url }, or @graph nodes).
 */
export function extractImageFromJsonLd(rawJsonLd: unknown): string | null {
  if (!rawJsonLd) return null;

  let parsed: unknown = rawJsonLd;
  if (typeof rawJsonLd === 'string') {
    const trimmed = rawJsonLd.trim();
    if (!trimmed) return null;
    try {
      parsed = JSON.parse(trimmed);
      if (typeof parsed === 'string') {
        parsed = JSON.parse(parsed);
      }
    } catch {
      // Try unescaping common sheet double-escaped JSON
      try {
        const unescaped = trimmed
          .replace(/^"+|"+$/g, '')
          .replace(/\\"/g, '"')
          .replace(/\\n/g, ' ');
        parsed = JSON.parse(unescaped);
      } catch {
        // Regex fallback for "image":"https://..."
        const match = trimmed.match(/"image"\s*:\s*"(https?:\/\/[^"\\]+)"/i);
        if (match && isValidImageUrl(match[1])) {
          return match[1].trim();
        }
        return null;
      }
    }
  }

  const inspectNode = (node: unknown): string | null => {
    if (!node || typeof node !== 'object') return null;
    if (Array.isArray(node)) {
      for (const item of node) {
        const found = inspectNode(item);
        if (found) return found;
      }
      return null;
    }

    const obj = node as Record<string, unknown>;
    const img = obj.image ?? obj.thumbnailUrl ?? obj.primaryImageOfPage;
    if (typeof img === 'string' && isValidImageUrl(img)) {
      return img.trim();
    }
    if (Array.isArray(img)) {
      for (const entry of img) {
        if (typeof entry === 'string' && isValidImageUrl(entry)) return entry.trim();
        if (entry && typeof entry === 'object') {
          const nestedUrl = (entry as Record<string, unknown>).url;
          if (typeof nestedUrl === 'string' && isValidImageUrl(nestedUrl)) return nestedUrl.trim();
        }
      }
    } else if (img && typeof img === 'object') {
      const nestedUrl = (img as Record<string, unknown>).url;
      if (typeof nestedUrl === 'string' && isValidImageUrl(nestedUrl)) return nestedUrl.trim();
    }

    if (Array.isArray(obj['@graph'])) {
      return inspectNode(obj['@graph']);
    }

    return null;
  };

  return inspectNode(parsed);
}

/**
 * Validates and sanitizes an image URL before rendering.
 * Rejects empty strings, whitespace inside URLs, non-http/data schemes, and
 * known broken/404 photo IDs, returning a verified fallback immediately.
 */
export function sanitizeImageUrl(url?: unknown, category?: string, seed?: string | number): string {
  const trimmed = String(url ?? '').trim();
  if (isValidImageUrl(trimmed)) {
    return trimmed;
  }
  return seed !== undefined
    ? getDistinctCategoryImage(category, seed)
    : getVerifiedCategoryImage(category);
}
