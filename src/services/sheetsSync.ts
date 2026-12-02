import { ContentSection, NewsItem } from '../constants';
import {
  AffiliateToolRecommendation,
  COMPARISON_TOOLS,
  ComparisonPreset,
  ComparisonToolOption,
  FALLBACK_AFFILIATE_TOOLS,
  FALLBACK_COMPARISONS,
  FALLBACK_COUPONS,
  FALLBACK_NEWS_ITEMS,
  LiveCoupon
} from '../data/platformData';
import {
  extractImageFromJsonLd,
  getDistinctCategoryImage,
  isValidImageUrl,
  sanitizeImageUrl
} from '../utils/safeImage';

/**
 * ============================================================================
 * GOOGLE APPS SCRIPT / GOOGLE SHEETS ÇİFT YÖNLÜ ENTEGRASYON ADRESİ
 * ============================================================================
 * Canlı Google Sheets Web App URL'si. Ağ hatasında veya eksik alanlarda sistem
 * otomatik olarak normalize edilmiş localStorage + yerleşik yedek veri setiyle
 * kesintisiz çalışır.
 */
export const APPS_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbzYD7ghYtyp8kI1i2a-xpy6fg4fMj9n7r7pam6Q9UTrZeXLX3zld0x4Kj9hbWorO8XI/exec';

const CACHE_KEY = 'whsk_sheets_sync_cache_v3';
const EVENTS_LOG_KEY = 'whsk_sheets_events_log_v2';
const COUPON_VOTES_KEY = 'whsk_coupon_votes_v2';
const COMPARISON_VOTES_KEY = 'whsk_comparison_votes_v2';
const USER_SUBMITTED_DEALS_KEY = 'whsk_submitted_deals_v2';
const NEWSLETTER_SUBS_KEY = 'whsk_newsletter_subs_v2';

export type SyncStatusMode = 'live' | 'cache';

export interface SheetsPayloadBundle {
  icerikler: NewsItem[];
  inactiveArticles: NewsItem[];
  kuponlar: LiveCoupon[];
  kiyaslamalar: ComparisonPreset[];
  affiliateLinkler: AffiliateToolRecommendation[];
  syncMode: SyncStatusMode;
  lastSyncedAt: string;
}

export type SheetsActionType = 'trackClick' | 'vote' | 'submitDeal' | 'subscribe';

export interface SheetsActionResponse {
  ok: boolean;
  mode: SyncStatusMode;
}

type RawRecord = Record<string, unknown>;

function safeStr(val: unknown, fallback = ''): string {
  if (val === null || val === undefined) return fallback;
  const s = String(val).trim();
  return s.length > 0 ? s : fallback;
}

function safeNum(val: unknown, fallback: number): number {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  const cleaned = String(val ?? '')
    .replace(',', '.')
    .replace(/[^0-9.-]/g, '')
    .trim();
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) && cleaned !== '' ? parsed : fallback;
}

function safeUrl(val: unknown, fallback = 'https://webdehepseek.com'): string {
  const s = safeStr(val);
  if (s.startsWith('https://') || s.startsWith('http://')) {
    return s;
  }
  return fallback;
}

function safeStringList(val: unknown, fallback: string[] = []): string[] {
  if (Array.isArray(val)) {
    const cleaned = val.map(v => safeStr(v)).filter(Boolean);
    return cleaned.length > 0 ? cleaned : fallback;
  }
  const s = safeStr(val);
  if (!s) return fallback;
  const unescaped = s.replace(/\\n/g, '\n');
  const items = unescaped
    .split(/\r?\n|\||;|•/)
    .map(part => part.replace(/^[-*•\d.)\s]+/, '').trim())
    .filter(Boolean);
  if (items.length > 0) return items;
  const commaItems = s.split(',').map(p => p.trim()).filter(Boolean);
  return commaItems.length > 0 ? commaItems : fallback;
}

function slugifyId(value: string, fallback: string): string {
  const base = safeStr(value)
    .toLowerCase()
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || fallback;
}

export function isInactiveArticleStatus(status?: unknown): boolean {
  const norm = safeStr(status)
    .toLowerCase()
    .replace(/İ/g, 'i')
    .replace(/ı/g, 'i')
    .replace(/ş/g, 's');
  if (!norm) return false;
  return (
    norm.includes('taslak') ||
    norm.includes('arsiv') ||
    norm.includes('arşiv') ||
    norm === 'draft' ||
    norm === 'archived' ||
    norm === 'pasif' ||
    norm === 'deleted' ||
    norm === 'silindi'
  );
}

function parseJsonObjectSafely(raw: unknown): Record<string, unknown> | null {
  if (!raw) return null;
  if (typeof raw === 'object' && !Array.isArray(raw)) {
    return raw as Record<string, unknown>;
  }
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  try {
    const first = JSON.parse(trimmed);
    if (typeof first === 'string') {
      const second = JSON.parse(first);
      return second && typeof second === 'object' ? (second as Record<string, unknown>) : null;
    }
    return first && typeof first === 'object' ? (first as Record<string, unknown>) : null;
  } catch {
    try {
      const cleaned = trimmed
        .replace(/^```json\s*/i, '')
        .replace(/```$/i, '')
        .replace(/^"+|"+$/g, '')
        .replace(/\\"/g, '"')
        .replace(/\\n/g, ' ')
        .trim();
      const parsed = JSON.parse(cleaned);
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
    } catch {
      return null;
    }
  }
}

function unescapeText(raw: string): string {
  return raw
    .replace(/\\r\\n/g, '\n')
    .replace(/\\n/g, '\n')
    .replace(/\\t/g, '  ')
    .replace(/\\"/g, '"')
    .replace(/\\'/g, "'")
    .trim();
}

function stripMarkdownNoise(text: string): string {
  return text
    .replace(/```json[\s\S]*?```/gi, '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^\s*[-*+]\s+/gm, '• ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Safely converts raw Markdown (`icerik_md`) into structured `ContentSection[]`
 * without ever throwing on malformed characters, JSON blocks, or empty inputs.
 */
function parseMarkdownToSections(rawMd: unknown, fallbackExcerpt: string, articleId: string): ContentSection[] {
  const md = stripMarkdownNoise(unescapeText(safeStr(rawMd)));
  if (!md) {
    return [
      {
        id: `${articleId}-sec-1`,
        heading: 'Öne Çıkan Analiz ve Detaylar',
        body:
          fallbackExcerpt ||
          'WebdeHepSeeK Yayın Masası tarafından doğrulanan bu içerik, ilgili kategorideki güncel gelişmeleri ve uygulanabilir karar noktalarını özetlemektedir.'
      }
    ];
  }

  const lines = md.split(/\r?\n/);
  const sections: ContentSection[] = [];
  let currentHeading = 'Analiz Özeti ve Temel Bulgular';
  let buffer: string[] = [];

  const flush = () => {
    const body = buffer.join('\n').trim();
    if (body) {
      sections.push({
        id: `${articleId}-sec-${sections.length + 1}`,
        heading: currentHeading,
        body
      });
    }
    buffer = [];
  };

  for (const line of lines) {
    const headingMatch = line.match(/^#{1,4}\s+(.+)$/);
    if (headingMatch) {
      flush();
      currentHeading = headingMatch[1].replace(/[#*`]/g, '').trim() || `Bölüm ${sections.length + 1}`;
    } else {
      buffer.push(line);
    }
  }
  flush();

  if (sections.length === 0) {
    return [
      {
        id: `${articleId}-sec-1`,
        heading: 'Öne Çıkan Analiz ve Detaylar',
        body: md || fallbackExcerpt
      }
    ];
  }
  return sections;
}

function formatDateSafely(val: unknown): string {
  const raw = safeStr(val);
  if (!raw) return 'Güncel • 2026';
  // Convert ISO strings cleanly to Turkish short date
  if (/^\d{4}-\d{2}-\d{2}/.test(raw)) {
    try {
      const d = new Date(raw);
      if (!Number.isNaN(d.getTime())) {
        return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
      }
    } catch {
      return raw.slice(0, 10);
    }
  }
  return raw;
}

function normalizeCategoryName(rawCategory: string): string {
  const clean = safeStr(rawCategory, 'Teknoloji & Kodlama');
  const norm = clean.toLowerCase();
  if (norm === 'yapay zeka' || norm === 'ai') return 'Yapay Zeka & Ajanlar';
  if (norm === 'teknoloji' || norm === 'yazılım' || norm === 'kodlama') return 'Teknoloji & Kodlama';
  if (norm === 'kupon' || norm === 'kuponlar' || norm === 'indirimler') return 'Canlı Kuponlar';
  if (norm === 'kıyaslama' || norm === 'kıyaslamalar' || norm === 'karşılaştırma') return 'Kıyaslamalar';
  if (norm === 'gelir' || norm === 'gelir modelleri') return 'Dijital Gelir Modelleri';
  if (norm === 'kripto' || norm === 'web3') return 'Kripto & Web3';
  if (norm === 'finans' || norm === 'ekonomi') return 'Finans & Ekonomi';
  if (norm === 'otomotiv' || norm === 'ev') return 'Otomotiv';
  return clean;
}

export function normalizeNewsItem(
  rawInput: unknown,
  index: number,
  recentImages: string[] = []
): NewsItem | null {
  if (!rawInput || typeof rawInput !== 'object') return null;
  const r = rawInput as RawRecord;

  const title = safeStr(r.baslik ?? r.title ?? r.headline);
  if (!title) return null;

  const id = safeStr(r.id ?? r.ID, `sheet-news-${index + 1}`);
  const slug = safeStr(r.slug, slugifyId(title, id));
  const category = normalizeCategoryName(safeStr(r.kategori ?? r.category, 'Teknoloji & Kodlama'));
  const subcategory = safeStr(r.alt_kategori ?? r.subcategory ?? r.subCategory, category);
  const status = safeStr(r.durum ?? r.status, 'yayinda');

  const rawMarkdown = safeStr(r.icerik_md ?? r.content_md ?? r.icerik ?? r.rawMarkdown);
  const rawExcerpt = safeStr(r.ozet ?? r.excerpt ?? r.description ?? r.spot);
  const cleanExcerpt =
    unescapeText(rawExcerpt) ||
    stripMarkdownNoise(unescapeText(rawMarkdown)).slice(0, 220) ||
    `${title} — WebdeHepSeeK editör masası tarafından derlenen güncel analiz ve rehber.`;

  const jsonLdObj = parseJsonObjectSafely(r.json_ld ?? r.jsonLd);
  const jsonLdImage = extractImageFromJsonLd(r.json_ld ?? r.jsonLd);
  const explicitImage = safeStr(r.gorsel ?? r.imageUrl ?? r.image_url ?? r.kapak_gorseli ?? r.image);

  let resolvedImage: string;
  if (jsonLdImage && isValidImageUrl(jsonLdImage)) {
    resolvedImage = jsonLdImage;
  } else if (explicitImage && isValidImageUrl(explicitImage)) {
    resolvedImage = explicitImage;
  } else {
    resolvedImage = getDistinctCategoryImage(category, `${id}-${slug}-${index}`, recentImages);
  }
  recentImages.push(resolvedImage);
  if (recentImages.length > 6) recentImages.shift();

  let sections: ContentSection[] | undefined;
  if (Array.isArray(r.sections) && r.sections.length > 0) {
    sections = (r.sections as unknown[])
      .map((sec, sIdx) => {
        if (!sec || typeof sec !== 'object') return null;
        const sObj = sec as RawRecord;
        const heading = safeStr(sObj.heading ?? sObj.baslik, `Bölüm ${sIdx + 1}`);
        const body = unescapeText(safeStr(sObj.body ?? sObj.icerik));
        if (!body) return null;
        return {
          id: safeStr(sObj.id, `${id}-sec-${sIdx + 1}`),
          heading,
          body
        };
      })
      .filter((x): x is ContentSection => Boolean(x));
  }
  if (!sections || sections.length === 0) {
    sections = parseMarkdownToSections(rawMarkdown, cleanExcerpt, id);
  }

  const tags = safeStringList(r.etiketler ?? r.tags, []);
  const author = safeStr(r.yazar ?? r.author, 'WebdeHepSeeK Editör Masası');
  const authorTitle = safeStr(r.yazar_unvan ?? r.authorTitle, `${category} Masası`);
  const date = formatDateSafely(r.tarih ?? r.date ?? r.publishedAt);
  const readTime = safeStr(
    r.okuma_suresi ?? r.readTime,
    `${Math.max(2, Math.ceil((cleanExcerpt.length + sections.reduce((acc, s) => acc + s.body.length, 0)) / 950))} dk`
  );
  const affiliateId = safeStr(r.affiliate_id ?? r.affiliateId);

  return {
    ...(r as Partial<NewsItem>),
    id,
    slug,
    status,
    title: unescapeText(title),
    excerpt: cleanExcerpt,
    category,
    subcategory,
    subCategory: subcategory,
    date,
    imageUrl: sanitizeImageUrl(resolvedImage, category, index),
    readTime,
    author,
    authorTitle,
    verifiedSource: r.verifiedSource !== false,
    tags,
    rawMarkdown: rawMarkdown || undefined,
    jsonLd: jsonLdObj,
    affiliateId: affiliateId || undefined,
    canonicalUrl: safeStr(r.canonicalUrl, `https://webdehepseek.com/?haber=${encodeURIComponent(slug || id)}`),
    sections
  };
}

export function normalizeCoupon(rawInput: unknown, index: number): LiveCoupon | null {
  if (!rawInput || typeof rawInput !== 'object') return null;
  const r = rawInput as RawRecord;

  const brand = safeStr(r.marka ?? r.brand ?? r.platform, 'WebdeHepSeeK Fırsat');
  const code = safeStr(r.kod ?? r.code ?? r.kupon_kodu, 'OTOMATIK-INDIRIM').toUpperCase();
  const discountRate = safeStr(r.indirim_orani ?? r.discountRate ?? r.indirim, 'Özel İndirim');
  const title = safeStr(r.baslik ?? r.title, `${brand} — ${discountRate}`);
  const description = safeStr(
    r.aciklama ?? r.ozet ?? r.description,
    `${brand} için topluluk tarafından kontrol edilen güncel indirim fırsatı.`
  );
  const category = normalizeCategoryName(safeStr(r.kategori ?? r.category, 'Canlı Kuponlar'));
  const id = safeStr(r.id ?? r.ID, `cpn-sheet-${index + 1}`);
  const affiliateUrl = safeUrl(r.affiliate_url ?? r.affiliateUrl ?? r.link ?? r.url);

  return {
    id,
    brand,
    category,
    discountRate,
    title: unescapeText(title),
    description: unescapeText(description),
    code,
    lastCheckedMinutes: Math.max(1, Math.round(safeNum(r.son_kontrol_dk ?? r.lastCheckedMinutes, 12))),
    affiliateUrl,
    workedCount: Math.max(0, Math.round(safeNum(r.calisti ?? r.workedCount, 24))),
    failedCount: Math.max(0, Math.round(safeNum(r.calismadi ?? r.failedCount, 2))),
    verified: r.verified !== false,
    expiryText: safeStr(r.son_tarih ?? r.expiryText, 'Aktif Kampanya')
  };
}

function findStaticTool(nameOrId: string): ComparisonToolOption | undefined {
  const norm = safeStr(nameOrId).toLowerCase();
  if (!norm) return undefined;
  return COMPARISON_TOOLS.find(
    t =>
      t.id.toLowerCase() === norm ||
      t.name.toLowerCase() === norm ||
      t.name.toLowerCase().includes(norm) ||
      norm.includes(t.id.toLowerCase())
  );
}

function buildCustomComparisonTool(
  prefix: 'a' | 'b',
  r: RawRecord,
  index: number,
  category: string
): ComparisonToolOption {
  const name = safeStr(
    prefix === 'a' ? r.arac_a ?? r.toolAName ?? r.toolAId : r.arac_b ?? r.toolBName ?? r.toolBId,
    prefix === 'a' ? 'Seçenek A' : 'Seçenek B'
  );
  const matched = findStaticTool(name);
  const rawScore = safeNum(prefix === 'a' ? r.puan_a ?? r.scoreA : r.puan_b ?? r.scoreB, matched?.overallScore ?? 8.8);
  const overallScore = Math.min(10, Math.max(1, rawScore > 10 ? rawScore / 10 : rawScore));
  const pros = safeStringList(
    prefix === 'a' ? r.artilar_a ?? r.prosA : r.artilar_b ?? r.prosB,
    matched?.pros || ['Yüksek kararlılık ve hızlı kurulum', 'Güncel 2026 ekosistem desteği']
  );
  const cons = safeStringList(
    prefix === 'a' ? r.eksiler_a ?? r.consA : r.eksiler_b ?? r.consB,
    matched?.cons || ['İleri seviye planlarda ek maliyet']
  );

  return {
    id: matched?.id || `custom-${prefix}-${slugifyId(name, `tool-${index}`)}`,
    name,
    category,
    tagline: safeStr(
      prefix === 'a' ? r.ozet_a : r.ozet_b,
      matched?.tagline || `${category} kategorisinde öne çıkan çözüm`
    ),
    overallScore,
    speedScore: Math.min(100, Math.max(40, Math.round(safeNum(prefix === 'a' ? r.hiz_a : r.hiz_b, matched?.speedScore ?? overallScore * 9.6)))),
    pricePerfScore: Math.min(100, Math.max(40, Math.round(safeNum(prefix === 'a' ? r.fp_a : r.fp_b, matched?.pricePerfScore ?? overallScore * 9.3)))),
    ecosystemScore: Math.min(100, Math.max(40, Math.round(safeNum(prefix === 'a' ? r.ekosistem_a : r.ekosistem_b, matched?.ecosystemScore ?? overallScore * 9.5)))),
    startingPrice: safeStr(
      prefix === 'a' ? r.fiyat_a ?? r.priceA : r.fiyat_b ?? r.priceB,
      matched?.startingPrice || 'Ücretsiz / Pro Plan'
    ),
    pros,
    cons,
    couponCode: safeStr(
      prefix === 'a' ? r.kupon_a : r.kupon_b,
      matched?.couponCode || 'WEBDEHEP20'
    ).toUpperCase(),
    couponDiscount: safeStr(
      prefix === 'a' ? r.indirim_a : r.indirim_b,
      matched?.couponDiscount || 'Aktif İndirim'
    ),
    affiliateUrl: safeUrl(
      prefix === 'a' ? r.link_a : r.link_b,
      matched?.affiliateUrl || 'https://webdehepseek.com'
    ),
    bestFor: safeStr(
      prefix === 'a' ? r.kim_icin_a : r.kim_icin_b,
      matched?.bestFor || `${category} odağında verimlilik arayan kullanıcılar`
    )
  };
}

export function normalizeComparison(rawInput: unknown, index: number): ComparisonPreset | null {
  if (!rawInput || typeof rawInput !== 'object') return null;
  const r = rawInput as RawRecord;

  const category = normalizeCategoryName(safeStr(r.kategori ?? r.category, 'Kıyaslamalar'));
  const hasExplicitStaticIds =
    Boolean(r.toolAId && findStaticTool(String(r.toolAId))) &&
    Boolean(r.toolBId && findStaticTool(String(r.toolBId))) &&
    !r.arac_a &&
    !r.arac_b;

  const toolA = hasExplicitStaticIds
    ? findStaticTool(String(r.toolAId))!
    : buildCustomComparisonTool('a', r, index, category);
  const toolB = hasExplicitStaticIds
    ? findStaticTool(String(r.toolBId))!
    : buildCustomComparisonTool('b', r, index, category);

  const title = safeStr(r.baslik ?? r.title, `${toolA.name} vs ${toolB.name}`);
  const id = safeStr(r.id ?? r.ID, `cmp-sheet-${index + 1}`);
  const verdict = safeStr(
    r.karar ?? r.verdict ?? r.ozet,
    `${toolA.name} (${toolA.overallScore.toFixed(1)}/10) ve ${toolB.name} (${toolB.overallScore.toFixed(1)}/10) karşılaştırmasında kullanım senaryonuza göre en yüksek fiyat/performans sunan seçeneği belirleyin.`
  );

  return {
    id,
    title: unescapeText(title),
    category,
    toolAId: toolA.id,
    toolBId: toolB.id,
    verdict: unescapeText(verdict),
    worthItVotes: Math.max(0, Math.round(safeNum(r.alinir_oy ?? r.worthItVotes, 180))),
    expensiveVotes: Math.max(0, Math.round(safeNum(r.pahali_oy ?? r.expensiveVotes, 42))),
    customToolA: hasExplicitStaticIds ? undefined : toolA,
    customToolB: hasExplicitStaticIds ? undefined : toolB
  };
}

export function normalizeAffiliateTool(rawInput: unknown, index: number): AffiliateToolRecommendation | null {
  if (!rawInput || typeof rawInput !== 'object') return null;
  const r = rawInput as RawRecord;
  const name = safeStr(r.ad ?? r.baslik ?? r.name ?? r.marka);
  if (!name) return null;

  const category = normalizeCategoryName(safeStr(r.kategori ?? r.category, 'Teknoloji & Kodlama'));
  const id = safeStr(r.id ?? r.ID ?? r.affiliate_id, `aff-sheet-${index + 1}`);

  return {
    id,
    category,
    name: unescapeText(name),
    badge: safeStr(r.rozet ?? r.badge, 'Önerilen Araç'),
    description: unescapeText(
      safeStr(r.aciklama ?? r.ozet ?? r.description, `${name} ile iş akışlarınızı hızlandırın ve maliyet avantajı elde edin.`)
    ),
    discountNote: safeStr(r.indirim_notu ?? r.indirim_orani ?? r.discountNote, 'Doğrulanmış Partner Teklifi'),
    couponCode: safeStr(r.kod ?? r.couponCode) || undefined,
    affiliateUrl: safeUrl(r.affiliate_url ?? r.affiliateUrl ?? r.link ?? r.url),
    buttonText: safeStr(r.buton_metni ?? r.buttonText, 'Fırsatı İncele')
  };
}

function safeReadJson<T>(key: string, fallback: T): T {
  if (typeof localStorage === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors silently
  }
}

function mergeCouponsWithLocalState(baseCoupons: LiveCoupon[]): LiveCoupon[] {
  const localVotes = safeReadJson<Record<string, { workedDelta: number; failedDelta: number }>>(COUPON_VOTES_KEY, {});
  const rawSubmitted = safeReadJson<unknown[]>(USER_SUBMITTED_DEALS_KEY, []);
  const submitted = Array.isArray(rawSubmitted)
    ? rawSubmitted.map((item, i) => normalizeCoupon(item, i)).filter((x): x is LiveCoupon => Boolean(x))
    : [];

  const merged = [...submitted, ...baseCoupons];
  const seen = new Set<string>();
  return merged
    .filter(c => {
      if (!c || !c.id || seen.has(c.id)) return false;
      seen.add(c.id);
      return true;
    })
    .map(c => {
      const delta = localVotes[c.id];
      if (!delta) return c;
      return {
        ...c,
        workedCount: Math.max(0, (c.workedCount || 0) + (delta.workedDelta || 0)),
        failedCount: Math.max(0, (c.failedCount || 0) + (delta.failedDelta || 0))
      };
    });
}

function mergeComparisonsWithLocalVotes(base: ComparisonPreset[]): ComparisonPreset[] {
  const localVotes = safeReadJson<Record<string, { worthItDelta: number; expensiveDelta: number }>>(
    COMPARISON_VOTES_KEY,
    {}
  );
  return base.map(c => {
    const delta = localVotes[c.id];
    if (!delta) return c;
    return {
      ...c,
      worthItVotes: Math.max(0, (c.worthItVotes || 0) + (delta.worthItDelta || 0)),
      expensiveVotes: Math.max(0, (c.expensiveVotes || 0) + (delta.expensiveDelta || 0))
    };
  });
}

function normalizeArticleCollection(rawList: unknown[]): { active: NewsItem[]; inactive: NewsItem[] } {
  const recentImages: string[] = [];
  const active: NewsItem[] = [];
  const inactive: NewsItem[] = [];

  rawList.forEach((entry, idx) => {
    const normalized = normalizeNewsItem(entry, idx, recentImages);
    if (!normalized) return;
    if (isInactiveArticleStatus(normalized.status)) {
      inactive.push(normalized);
    } else {
      active.push(normalized);
    }
  });

  return { active, inactive };
}

export function getInitialCachedBundle(): SheetsPayloadBundle {
  const cached = safeReadJson<Partial<SheetsPayloadBundle> | null>(CACHE_KEY, null);

  const cachedActive = Array.isArray(cached?.icerikler)
    ? normalizeArticleCollection(cached.icerikler).active
    : [];
  const cachedInactive = Array.isArray(cached?.inactiveArticles)
    ? cached.inactiveArticles.map((x, i) => normalizeNewsItem(x, i)).filter((x): x is NewsItem => Boolean(x))
    : [];

  const icerikler = cachedActive.length > 0 ? cachedActive : FALLBACK_NEWS_ITEMS;

  const cachedCoupons = Array.isArray(cached?.kuponlar)
    ? cached.kuponlar.map((c, i) => normalizeCoupon(c, i)).filter((x): x is LiveCoupon => Boolean(x))
    : [];
  const kuponlar = mergeCouponsWithLocalState(cachedCoupons.length > 0 ? cachedCoupons : FALLBACK_COUPONS);

  const cachedComparisons = Array.isArray(cached?.kiyaslamalar)
    ? cached.kiyaslamalar.map((c, i) => normalizeComparison(c, i)).filter((x): x is ComparisonPreset => Boolean(x))
    : [];
  const kiyaslamalar = mergeComparisonsWithLocalVotes(
    cachedComparisons.length > 0 ? cachedComparisons : FALLBACK_COMPARISONS
  );

  const cachedAffiliates = Array.isArray(cached?.affiliateLinkler)
    ? cached.affiliateLinkler
        .map((a, i) => normalizeAffiliateTool(a, i))
        .filter((x): x is AffiliateToolRecommendation => Boolean(x))
    : [];
  const affiliateLinkler = cachedAffiliates.length > 0 ? cachedAffiliates : FALLBACK_AFFILIATE_TOOLS;

  return {
    icerikler,
    inactiveArticles: cachedInactive,
    kuponlar,
    kiyaslamalar,
    affiliateLinkler,
    syncMode: 'cache',
    lastSyncedAt: safeStr(cached?.lastSyncedAt, new Date().toISOString())
  };
}

/**
 * Fetches Icerikler, Kuponlar, Kiyaslamalar and Affiliate_Linkler from Google Apps Script
 * via `GET ?action=getAll` when APPS_SCRIPT_URL is configured.
 * Every single field is strictly normalized with safe fallbacks.
 */
export async function syncAllFromSheets(): Promise<SheetsPayloadBundle> {
  const trimmedUrl = APPS_SCRIPT_URL.trim();
  if (!trimmedUrl) {
    return getInitialCachedBundle();
  }

  try {
    const separator = trimmedUrl.includes('?') ? '&' : '?';
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    const response = await fetch(`${trimmedUrl}${separator}action=getAll`, {
      method: 'GET',
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const raw = await response.json();
    const data = (raw && typeof raw === 'object' && 'data' in raw ? (raw as RawRecord).data : raw) as RawRecord || {};

    const rawNews = Array.isArray(data.Icerikler)
      ? data.Icerikler
      : Array.isArray(data.icerikler)
        ? data.icerikler
        : [];
    const { active: normalizedActiveNews, inactive: normalizedInactiveNews } = normalizeArticleCollection(rawNews);
    const remoteNews = normalizedActiveNews.length > 0 ? normalizedActiveNews : FALLBACK_NEWS_ITEMS;

    const rawCoupons = Array.isArray(data.Kuponlar)
      ? data.Kuponlar
      : Array.isArray(data.kuponlar)
        ? data.kuponlar
        : [];
    const normalizedCoupons = rawCoupons
      .map((item, idx) => normalizeCoupon(item, idx))
      .filter((x): x is LiveCoupon => Boolean(x));
    const remoteCoupons = normalizedCoupons.length > 0 ? normalizedCoupons : FALLBACK_COUPONS;

    const rawComparisons = Array.isArray(data.Kiyaslamalar)
      ? data.Kiyaslamalar
      : Array.isArray(data.kiyaslamalar)
        ? data.kiyaslamalar
        : [];
    const normalizedComparisons = rawComparisons
      .map((item, idx) => normalizeComparison(item, idx))
      .filter((x): x is ComparisonPreset => Boolean(x));
    const remoteComparisons = normalizedComparisons.length > 0 ? normalizedComparisons : FALLBACK_COMPARISONS;

    const rawAffiliates = Array.isArray(data.Affiliate_Linkler)
      ? data.Affiliate_Linkler
      : Array.isArray(data.affiliate_linkler)
        ? data.affiliate_linkler
        : Array.isArray(data.affiliateLinkler)
          ? data.affiliateLinkler
          : [];
    const normalizedAffiliates = rawAffiliates
      .map((item, idx) => normalizeAffiliateTool(item, idx))
      .filter((x): x is AffiliateToolRecommendation => Boolean(x));
    const remoteAffiliates = normalizedAffiliates.length > 0 ? normalizedAffiliates : FALLBACK_AFFILIATE_TOOLS;

    const bundle: SheetsPayloadBundle = {
      icerikler: remoteNews,
      inactiveArticles: normalizedInactiveNews,
      kuponlar: mergeCouponsWithLocalState(remoteCoupons),
      kiyaslamalar: mergeComparisonsWithLocalVotes(remoteComparisons),
      affiliateLinkler: remoteAffiliates,
      syncMode: 'live',
      lastSyncedAt: new Date().toISOString()
    };

    safeWriteJson(CACHE_KEY, bundle);
    return bundle;
  } catch {
    return getInitialCachedBundle();
  }
}

/**
 * Writes clicks, community votes, deal submissions, and newsletter signups
 * to localStorage immediately and sends a POST request to APPS_SCRIPT_URL when configured.
 */
export async function postSheetsAction(
  action: SheetsActionType,
  payload: Record<string, unknown>
): Promise<SheetsActionResponse> {
  const existingLogs = safeReadJson<Array<{ action: string; payload: Record<string, unknown>; ts: string }>>(
    EVENTS_LOG_KEY,
    []
  );
  safeWriteJson(
    EVENTS_LOG_KEY,
    [{ action, payload, ts: new Date().toISOString() }, ...existingLogs].slice(0, 120)
  );

  if (action === 'vote') {
    const targetType = safeStr(payload.targetType);
    const targetId = safeStr(payload.targetId);
    const voteType = safeStr(payload.voteType);

    if (targetType === 'coupon' && targetId) {
      const votes = safeReadJson<Record<string, { workedDelta: number; failedDelta: number }>>(COUPON_VOTES_KEY, {});
      const cur = votes[targetId] || { workedDelta: 0, failedDelta: 0 };
      if (voteType === 'worked') cur.workedDelta += 1;
      if (voteType === 'failed') cur.failedDelta += 1;
      votes[targetId] = cur;
      safeWriteJson(COUPON_VOTES_KEY, votes);
    }

    if (targetType === 'comparison' && targetId) {
      const votes = safeReadJson<Record<string, { worthItDelta: number; expensiveDelta: number }>>(
        COMPARISON_VOTES_KEY,
        {}
      );
      const cur = votes[targetId] || { worthItDelta: 0, expensiveDelta: 0 };
      if (voteType === 'worth_it') cur.worthItDelta += 1;
      if (voteType === 'expensive') cur.expensiveDelta += 1;
      votes[targetId] = cur;
      safeWriteJson(COMPARISON_VOTES_KEY, votes);
    }
  }

  if (action === 'submitDeal' && payload.coupon) {
    const current = safeReadJson<LiveCoupon[]>(USER_SUBMITTED_DEALS_KEY, []);
    safeWriteJson(USER_SUBMITTED_DEALS_KEY, [payload.coupon as LiveCoupon, ...current].slice(0, 30));
  }

  if (action === 'subscribe' && payload.email) {
    const subs = safeReadJson<Array<{ email: string; interest: string; date: string }>>(NEWSLETTER_SUBS_KEY, []);
    safeWriteJson(
      NEWSLETTER_SUBS_KEY,
      [
        { email: safeStr(payload.email), interest: safeStr(payload.interest, 'genel'), date: new Date().toISOString() },
        ...subs
      ].slice(0, 50)
    );
  }

  const trimmedUrl = APPS_SCRIPT_URL.trim();
  if (!trimmedUrl) {
    return { ok: true, mode: 'cache' };
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);
    await fetch(trimmedUrl, {
      method: 'POST',
      mode: 'no-cors',
      signal: controller.signal,
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: JSON.stringify({
        action,
        timestamp: new Date().toISOString(),
        ...payload
      })
    });
    clearTimeout(timeoutId);
    return { ok: true, mode: 'live' };
  } catch {
    return { ok: true, mode: 'cache' };
  }
}
