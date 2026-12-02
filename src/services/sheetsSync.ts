import { NewsItem } from '../constants';
import {
  AffiliateToolRecommendation,
  ComparisonPreset,
  FALLBACK_AFFILIATE_TOOLS,
  FALLBACK_COMPARISONS,
  FALLBACK_COUPONS,
  FALLBACK_NEWS_ITEMS,
  LiveCoupon
} from '../data/platformData';
import { sanitizeImageUrl } from '../utils/safeImage';

/**
 * ============================================================================
 * GOOGLE APPS SCRIPT / GOOGLE SHEETS ÇİFT YÖNLÜ ENTEGRASYON ADRESİ
 * ============================================================================
 * Canlı Google Sheets Web App URL'nizi buraya yapıştırın.
 * Boş bırakıldığında veya ağ hatasında sistem otomatik olarak localStorage +
 * zengin yerleşik yedek veri setiyle ("Önbellek Akışı Aktif") kesintisiz çalışır.
 */
export const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzYD7ghYtyp8kI1i2a-xpy6fg4fMj9n7r7pam6Q9UTrZeXLX3zld0x4Kj9hbWorO8XI/exec";

const CACHE_KEY = 'whsk_sheets_sync_cache_v2';
const EVENTS_LOG_KEY = 'whsk_sheets_events_log_v2';
const COUPON_VOTES_KEY = 'whsk_coupon_votes_v2';
const COMPARISON_VOTES_KEY = 'whsk_comparison_votes_v2';
const USER_SUBMITTED_DEALS_KEY = 'whsk_submitted_deals_v2';
const NEWSLETTER_SUBS_KEY = 'whsk_newsletter_subs_v2';

export type SyncStatusMode = 'live' | 'cache';

export interface SheetsPayloadBundle {
  icerikler: NewsItem[];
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
  const submitted = safeReadJson<LiveCoupon[]>(USER_SUBMITTED_DEALS_KEY, []);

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
        workedCount: Math.max(0, c.workedCount + (delta.workedDelta || 0)),
        failedCount: Math.max(0, c.failedCount + (delta.failedDelta || 0))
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
      worthItVotes: Math.max(0, c.worthItVotes + (delta.worthItDelta || 0)),
      expensiveVotes: Math.max(0, c.expensiveVotes + (delta.expensiveDelta || 0))
    };
  });
}

export function getInitialCachedBundle(): SheetsPayloadBundle {
  const cached = safeReadJson<Partial<SheetsPayloadBundle> | null>(CACHE_KEY, null);
  const icerikler =
    Array.isArray(cached?.icerikler) && cached.icerikler.length > 0
      ? cached.icerikler
      : FALLBACK_NEWS_ITEMS;
  const kuponlar = mergeCouponsWithLocalState(
    Array.isArray(cached?.kuponlar) && cached.kuponlar.length > 0 ? cached.kuponlar : FALLBACK_COUPONS
  );
  const kiyaslamalar = mergeComparisonsWithLocalVotes(
    Array.isArray(cached?.kiyaslamalar) && cached.kiyaslamalar.length > 0
      ? cached.kiyaslamalar
      : FALLBACK_COMPARISONS
  );
  const affiliateLinkler =
    Array.isArray(cached?.affiliateLinkler) && cached.affiliateLinkler.length > 0
      ? cached.affiliateLinkler
      : FALLBACK_AFFILIATE_TOOLS;

  return {
    icerikler,
    kuponlar,
    kiyaslamalar,
    affiliateLinkler,
    syncMode: 'cache',
    lastSyncedAt: cached?.lastSyncedAt || new Date().toISOString()
  };
}

/**
 * Fetches Icerikler, Kuponlar, Kiyaslamalar and Affiliate_Linkler from Google Apps Script
 * via `GET ?action=getAll` when APPS_SCRIPT_URL is configured.
 */
export async function syncAllFromSheets(): Promise<SheetsPayloadBundle> {
  const trimmedUrl = APPS_SCRIPT_URL.trim();
  if (!trimmedUrl) {
    return getInitialCachedBundle();
  }

  try {
    const separator = trimmedUrl.includes('?') ? '&' : '?';
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 7000);

    const response = await fetch(`${trimmedUrl}${separator}action=getAll`, {
      method: 'GET',
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const raw = await response.json();
    const data = raw?.data || raw || {};

    const rawNews = Array.isArray(data.Icerikler)
      ? data.Icerikler
      : Array.isArray(data.icerikler)
        ? data.icerikler
        : [];
    const remoteNews: NewsItem[] = rawNews.length > 0
      ? rawNews.map((item: NewsItem) => ({
          ...item,
          imageUrl: sanitizeImageUrl(item.imageUrl, item.category)
        }))
      : FALLBACK_NEWS_ITEMS;

    const rawCoupons = Array.isArray(data.Kuponlar)
      ? data.Kuponlar
      : Array.isArray(data.kuponlar)
        ? data.kuponlar
        : [];
    const remoteCoupons: LiveCoupon[] = rawCoupons.length > 0 ? rawCoupons : FALLBACK_COUPONS;

    const rawComparisons = Array.isArray(data.Kiyaslamalar)
      ? data.Kiyaslamalar
      : Array.isArray(data.kiyaslamalar)
        ? data.kiyaslamalar
        : [];
    const remoteComparisons: ComparisonPreset[] =
      rawComparisons.length > 0 ? rawComparisons : FALLBACK_COMPARISONS;

    const rawAffiliates = Array.isArray(data.Affiliate_Linkler)
      ? data.Affiliate_Linkler
      : Array.isArray(data.affiliate_linkler)
        ? data.affiliate_linkler
        : Array.isArray(data.affiliateLinkler)
          ? data.affiliateLinkler
          : [];
    const remoteAffiliates: AffiliateToolRecommendation[] =
      rawAffiliates.length > 0 ? rawAffiliates : FALLBACK_AFFILIATE_TOOLS;

    const bundle: SheetsPayloadBundle = {
      icerikler: remoteNews,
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
  // 1. Always persist locally first for instant UX & offline resilience
  const existingLogs = safeReadJson<Array<{ action: string; payload: Record<string, unknown>; ts: string }>>(
    EVENTS_LOG_KEY,
    []
  );
  safeWriteJson(
    EVENTS_LOG_KEY,
    [{ action, payload, ts: new Date().toISOString() }, ...existingLogs].slice(0, 120)
  );

  if (action === 'vote') {
    const targetType = String(payload.targetType || '');
    const targetId = String(payload.targetId || '');
    const voteType = String(payload.voteType || '');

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
      [{ email: String(payload.email), interest: String(payload.interest || 'genel'), date: new Date().toISOString() }, ...subs].slice(0, 50)
    );
  }

  // 2. If APPS_SCRIPT_URL is configured, fire POST to Google Apps Script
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
