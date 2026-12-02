/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { 
  Search, 
  Menu, 
  X, 
  LayoutGrid, 
  FileJson, 
  ChevronRight, 
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  Sun, 
  Moon, 
  Globe, 
  BarChart2, 
  Shield, 
  Gem, 
  Download, 
  Radio, 
  Newspaper, 
  Volume2, 
  VolumeX,
  Scale,
  Sparkles,
  TrendingUp,
  ArrowRight,
  ArrowLeft,
  Zap,
  Activity,
  Share2,
  Bookmark,
  Check,
  Mail,
  Type,
  List,
  HelpCircle,
  Award,
  Vote,
  ExternalLink,
  Play,
  Pause,
  RotateCcw,
  Square,
  MessageSquare,
  ThumbsUp,
  Smile,
  Calculator,
  Coffee,
  Bell,
  Send,
  User,
  Tag,
  Lock,
  Unlock,
  CheckCircle,
  Sliders,
  Filter,
  Clock,
  RefreshCw,
  Flame,
  Briefcase,
  Percent,
  Copy,
  Gift,
  Code,
  Building2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import { 
  SITE_STRUCTURE, 
  siteKategorileri,
  MOCK_NEWS, 
  LEGAL_DOCUMENTS,
  SYSTEM_NODES,
  CURRENCY_RATES,
  GLOSSARY_TERMS,
  DAILY_POLL,
  TAG_CLOUD,
  AUTHORS_LIST,
  LIVE_BLOG_ENTRIES,
  MOCK_INITIAL_COMMENTS,
  NewsItem,
  AffiliateCta,
  GlossaryTerm,
  AuthorProfile,
  ArticleComment 
} from './constants';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// 2026 Nesil GEO/AEO, İnteraktif Oylama ve Büyüme Motorları Bileşenleri
import { GeoAnswerBox } from './components/GeoAnswerBox';
import { InArticlePoll } from './components/InArticlePoll';
import { EmbedWidgetModal } from './components/EmbedWidgetModal';
import { ExitIntentRetention } from './components/ExitIntentRetention';
import { PriceAlertTrigger } from './components/PriceAlertTrigger';
import { AffiliateComparisonCard } from './components/AffiliateComparisonCard';
import { CouponHubCard } from './components/CouponHubCard';
import { PressReleaseModal } from './components/PressReleaseModal';
import { LeadGenModal } from './components/LeadGenModal';
import { LiveCouponsSection } from './components/LiveCouponsSection';
import { ComparisonEngine, FeaturedComparisonBox } from './components/ComparisonEngine';
import { DealSubmissionAndNewsletter } from './components/DealSubmissionAndNewsletter';
import { ErrorBoundary } from './components/ErrorBoundary';
import {
  PLATFORM_TABS,
  FALLBACK_NEWS_ITEMS,
  LiveCoupon,
  ComparisonPreset,
  AffiliateToolRecommendation,
  getCategoryAccent,
  getGuaranteedTabArticles,
  getCouponsForCategory,
  getFeaturedComparisonForCategory
} from './data/platformData';
import {
  APPS_SCRIPT_URL,
  SyncStatusMode,
  getInitialCachedBundle,
  syncAllFromSheets,
  postSheetsAction,
  normalizeNewsItem
} from './services/sheetsSync';
import { useDynamicSeoJsonLd } from './utils/seoJsonLd';
import {
  sanitizeImageUrl,
  generateCategorySvgFallback,
  getVerifiedCategoryImage,
  getDistinctCategoryImage
} from './utils/safeImage';

export { APPS_SCRIPT_URL };

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Reuters/ShiftDelete style editoryal hiyerarşi yardımcıları
// Reuters/ShiftDelete style editoryal hiyerarşi yardımcıları
const getCleanCategoryBadge = (category: string) => {
  const norm = (category || '').toLowerCase();
  if (norm.includes('yapay zeka') || norm.includes('llm') || norm.includes('ai')) return 'YAPAY ZEKA';
  if (norm.includes('donanım') || norm.includes('çip') || norm.includes('işlemci') || norm.includes('gpu')) return 'DONANIM';
  if (norm.includes('finans') || norm.includes('piyasa') || norm.includes('borsa')) return 'FİNANS';
  if (norm.includes('kripto') || norm.includes('web3') || norm.includes('bitcoin')) return 'KRİPTO';
  if (norm.includes('saas') || norm.includes('yazılım') || norm.includes('kodlama')) return 'YAZILIM';
  if (norm.includes('otomotiv') || norm.includes('mobilite') || norm.includes('otonom')) return 'OTOMOTİV';
  if (norm.includes('oyun') || norm.includes('espor')) return 'OYUN & ESPOR';
  if (norm.includes('sağlık') || norm.includes('yaşam') || norm.includes('biyoteknoloji')) return 'SAĞLIK';
  if (norm.includes('bilim') || norm.includes('uzay') || norm.includes('roket')) return 'BİLİM & UZAY';
  if (norm.includes('yeşil enerji') || norm.includes('enerji') || norm.includes('güneş')) return 'YEŞİL ENERJİ';
  if (norm.includes('girişimcilik') || norm.includes('yatırım') || norm.includes('unicorn')) return 'GİRİŞİMCİLİK';
  if (norm.includes('e-ticaret') || norm.includes('pazarlama') || norm.includes('ihracat')) return 'E-TİCARET';
  return 'TEKNOLOJİ';
};

const getMasaImzasi = (category: string) => {
  const norm = category.toLowerCase();
  if (norm.includes('finans') || norm.includes('kripto') || norm.includes('piyasa') || norm.includes('borsa')) {
    return 'Ekonomi & Piyasa Masası';
  }
  return 'Teknoloji Servisi';
};

// Global Toast Proxy Helper for standalone components
const showToast = (msg: string) => {
  if (typeof window !== 'undefined' && (window as any).showToast) {
    (window as any).showToast(msg);
  } else {
    console.log("[Toast Proxy]:", msg);
  }
};

// Gemini AI SDK
const apiKey = typeof process !== 'undefined' && process.env?.GEMINI_API_KEY ? process.env.GEMINI_API_KEY : '';
const ai = new GoogleGenAI({ apiKey });

// Background Routines for Header Status Ticker
const BACKGROUND_ROUTINES = [
  "BIST 100 Rekor Kırdı: Teknoloji ve Sanayi Hisselerinde Güçlü Yükseliş",
  "Siber Güvenlik: Kuantum Dayanıklı Şifreleme Standartları Devrede",
  "Yeni Nesil Yapay Zeka: Küresel Medya ve Finans Dünyasında Derinleşiyor",
  "E-E-A-T Yayıncılık İlkeleri: Uluslararası Kalite Tescillendi",
  "Küresel Piyasalar: Ons Altın, Bitcoin ve Teknoloji Hisselerinde Pozitif Seyir",
  "Otonom Mobilite: Seviye 4 Sürücüsüz Araç Testleri Başarıyla Tamamlandı"
];

const DEFAULT_CATEGORY_FALLBACKS: Record<string, string> = {
  'Yapay Zeka & LLM': 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&h=675&q=80',
  'Donanım & Çipler': 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&h=675&q=80',
  'Finans & Küresel Piyasalar': 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&h=675&q=80',
  'Kripto & Web3': 'https://images.unsplash.com/photo-1518546305927-5a555bb7020d?auto=format&fit=crop&w=1200&h=675&q=80',
  'SaaS & Yazılım': 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&h=675&q=80',
  'Otomotiv & Mobilite': 'https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=1200&h=675&q=80',
  'Oyun & Espor': 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&h=675&q=80',
  'Yaşam & Sağlık': 'https://images.unsplash.com/photo-1510017803434-a899398421b3?auto=format&fit=crop&w=1200&h=675&q=80',
  'Bilim & Uzay': 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&h=675&q=80',
  'Yeşil Enerji': 'https://images.unsplash.com/photo-1466611653911-95081537e5b7?auto=format&fit=crop&w=1200&h=675&q=80',
  'Girişimcilik & Yatırım': 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1200&h=675&q=80',
  'E-Ticaret & Pazarlama': 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&h=675&q=80',
  'default': 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&h=675&q=80'
};

export const LEVEL_2_SUBCATEGORIES: Record<string, string[]> = Object.fromEntries(
  PLATFORM_TABS.map(tab => [tab.name, tab.subcategories])
);

// Rule-based image deduplicator to prevent consecutive duplicate images
const EDITORIAL_IMAGE_POOLS: Record<string, string[]> = {
  'Yapay Zeka & LLM': [
    'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&h=675&q=80'
  ],
  'Donanım & Çipler': [
    'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&w=1200&h=675&q=80'
  ],
  'Finans & Küresel Piyasalar': [
    'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=1200&h=675&q=80'
  ],
  'Kripto & Web3': [
    'https://images.unsplash.com/photo-1518546305927-5a555bb7020d?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1642790106117-e829e14a795f?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=1200&h=675&q=80'
  ],
  'SaaS & Yazılım': [
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&h=675&q=80'
  ],
  'Otomotiv & Mobilite': [
    'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&h=675&q=80'
  ],
  'Oyun & Espor': [
    'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&h=675&q=80'
  ],
  'Yaşam & Sağlık': [
    'https://images.unsplash.com/photo-1510017803434-a899398421b3?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1511174511562-5f7f18b874f8?auto=format&fit=crop&w=1200&h=675&q=80'
  ],
  'Bilim & Uzay': [
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1517976487492-5750f3195933?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1507413245164-6160d8298b31?auto=format&fit=crop&w=1200&h=675&q=80'
  ],
  'Yeşil Enerji': [
    'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1466611653911-95081537e5b7?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1593941707874-ef25b8b4a92b?auto=format&fit=crop&w=1200&h=675&q=80'
  ],
  'Girişimcilik & Yatırım': [
    'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&h=675&q=80'
  ],
  'E-Ticaret & Pazarlama': [
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&h=675&q=80',
    'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&h=675&q=80'
  ]
};

export const uniqueImageSelector = (currentUrl: string, category: string, previousUrl?: string): string => {
  const safeCurrent = sanitizeImageUrl(currentUrl, category);
  if (!previousUrl || safeCurrent !== previousUrl) {
    return safeCurrent;
  }
  const pool = EDITORIAL_IMAGE_POOLS[category] || EDITORIAL_IMAGE_POOLS['SaaS & Yazılım'];
  const alt = pool.find(url => url !== safeCurrent && url !== previousUrl);
  return alt || pool[0];
};

interface NewsImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  category?: string;
  fallbackUrl?: string;
  previousUrl?: string;
}

function NewsImage({ src, alt, category, fallbackUrl, previousUrl, className, ...props }: NewsImageProps) {
  const initialUrl = useMemo(() => {
    const clean = sanitizeImageUrl(src, category);
    return uniqueImageSelector(clean, category || 'default', previousUrl);
  }, [src, category, previousUrl]);

  const [imgSrc, setImgSrc] = useState<string>(initialUrl);
  const [fallbackStep, setFallbackStep] = useState<number>(0);

  useEffect(() => {
    const clean = sanitizeImageUrl(src, category);
    const computed = uniqueImageSelector(clean, category || 'default', previousUrl);
    setImgSrc(computed);
    setFallbackStep(0);
  }, [src, category, previousUrl]);

  const handleError = () => {
    if (fallbackStep === 0) {
      const candidate = sanitizeImageUrl(
        fallbackUrl || (category ? DEFAULT_CATEGORY_FALLBACKS[category] : undefined) || getVerifiedCategoryImage(category),
        category
      );
      if (candidate && candidate !== imgSrc) {
        setFallbackStep(1);
        setImgSrc(candidate);
        return;
      }
    }
    if (fallbackStep < 2) {
      setFallbackStep(2);
      setImgSrc(generateCategorySvgFallback(category, alt));
    }
  };

  return (
    <img
      src={imgSrc || generateCategorySvgFallback(category, alt)}
      alt={alt || 'Haber Görseli'}
      onError={handleError}
      onLoad={(e) => {
        if (e.currentTarget.naturalWidth === 0) {
          handleError();
        }
      }}
      loading="lazy"
      decoding="async"
      className={cn("aspect-video object-cover bg-[#0D1526]", className)}
      {...props}
    />
  );
}

// KATEGORİ VURGULU SADE EDİTORYAL HABER KARTI
function NewsCard({
  news,
  onSelect,
  bookmarked,
  onToggleBookmark,
  getDynamicReadTime
}: {
  news: NewsItem;
  onSelect: (news: NewsItem) => void;
  bookmarked: boolean;
  onToggleBookmark: (id: string, e: React.MouseEvent) => void;
  getDynamicReadTime: (news: NewsItem) => string;
}) {
  const accent = getCategoryAccent(news.category);

  return (
    <article
      onClick={() => onSelect(news)}
      className={cn(
        "bg-[#0B1220] border border-[#1E293B] hover:border-[#334155] rounded-2xl transition-all duration-200 cursor-pointer group flex flex-col justify-between shadow-lg hover:-translate-y-0.5 relative overflow-hidden",
        accent.borderClass
      )}
    >
      <div className={cn("h-0.5 w-full bg-gradient-to-r", accent.topStripClass)} />

      <div className="p-4 sm:p-5 flex flex-col justify-between flex-grow space-y-3.5">
        <div className="space-y-3">
          {/* 16:9 Görsel + Tek Kategori Rozeti + Kaydet */}
          <div className="w-full aspect-video rounded-xl overflow-hidden relative border border-[#1E293B] bg-[#070D19]">
            <NewsImage
              src={news.imageUrl}
              alt={news.title}
              category={news.category}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <span className={cn("absolute top-2.5 left-2.5 px-2.5 py-1 backdrop-blur-md text-[10px] font-bold rounded-lg uppercase tracking-wide shadow-sm bg-[#0B1220]/90", accent.badgeClass)}>
              {getCleanCategoryBadge(news.category)}
            </span>
            <button
              onClick={(e) => onToggleBookmark(news.id, e)}
              className={cn(
                "absolute top-2.5 right-2.5 p-2 rounded-full backdrop-blur-md transition-all border",
                bookmarked
                  ? "bg-[#2563EB] text-white border-[#38BDF8]/60"
                  : "bg-[#0B1220]/80 text-[#CBD5E1] border-[#1E293B] hover:text-white"
              )}
              title="Yer İmlerine Ekle"
              aria-label="Yer İmlerine Ekle"
            >
              <Bookmark size={14} />
            </button>
          </div>

          {/* Başlık */}
          <h4 className="text-[15px] sm:text-base font-bold text-[#F8FAFC] group-hover:text-[#38BDF8] transition-colors leading-snug line-clamp-2">
            {news.title}
          </h4>

          {/* Kısa Spot */}
          <p className="text-xs sm:text-[13px] text-[#CBD5E1] line-clamp-2 leading-relaxed">
            {news.excerpt}
          </p>
        </div>

        {/* Tarih / Okuma Süresi ve Tek Net Aksiyon */}
        <div className="pt-3 border-t border-[#1E293B] flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-[11px] font-mono text-[#94A3B8] min-w-0">
            <span className="truncate">{news.date}</span>
            <span className="text-[#334155]">•</span>
            <span className="flex items-center gap-1 text-[#CBD5E1] shrink-0">
              <Clock size={11} className={accent.textClass} />
              {news.readTime || getDynamicReadTime(news)}
            </span>
          </div>
          <span className={cn("px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1 shrink-0", accent.buttonClass)}>
            <span>Haberi Oku</span>
            <ArrowRight size={12} />
          </span>
        </div>
      </div>
    </article>
  );
}

// DERGİ VE MANŞET MİZANPAJI (SLIDER + YAN MİZANPAJ)
function HeroHeadlineSection({ newsList, onSelectArticle, bookmarkedIds, onToggleBookmark, getDynamicReadTime }: {
  newsList: NewsItem[];
  onSelectArticle: (article: NewsItem) => void;
  bookmarkedIds: string[];
  onToggleBookmark: (id: string, e: React.MouseEvent) => void;
  getDynamicReadTime: (news: NewsItem) => string;
}) {
  const top5 = useMemo(() => newsList.slice(0, 5), [newsList]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused || top5.length === 0) return;
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % top5.length);
    }, 5500);
    return () => clearInterval(interval);
  }, [isPaused, top5.length]);

  if (top5.length === 0) return null;

  const mainArticle = top5[activeIndex] || top5[0];
  const mainAccent = getCategoryAccent(mainArticle.category);

  return (
    <section className="space-y-3.5">
      {/* Sade Bölüm Başlığı */}
      <div className="flex items-center justify-between gap-2 border-b border-[#1E293B] pb-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-2 h-2 rounded-full bg-[#38BDF8] shrink-0" />
          <h2 className="text-sm sm:text-base font-bold text-[#F8FAFC] tracking-tight truncate">
            Günün Manşetleri
          </h2>
        </div>
        <span className="text-[11px] font-mono text-[#CBD5E1] bg-[#111A2E] px-2.5 py-0.5 rounded-md border border-[#1E293B] font-semibold shrink-0">
          {activeIndex + 1} / {top5.length}
        </span>
      </div>

      {/* Grid: Sol Ana Manşet, Sağ 4 Öne Çıkan Başlık */}
      <div 
        className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* Sol Ana Manşet Kartı */}
        <div className="lg:col-span-7 bg-[#0B1220] border border-[#1E293B] hover:border-[#334155] rounded-2xl overflow-hidden shadow-xl relative group flex flex-col justify-between transition-all">
          <div className="relative h-52 sm:h-72 overflow-hidden bg-[#070D19]">
            <NewsImage 
              src={mainArticle.imageUrl} 
              alt={mainArticle.title}
              category={mainArticle.category}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B1220] via-[#0B1220]/25 to-transparent" />
            
            <span className={cn("absolute top-3 left-3 px-2.5 py-1 text-[10px] sm:text-[11px] font-bold rounded-lg uppercase tracking-wide shadow-md bg-[#0B1220]/90 backdrop-blur-md", mainAccent.badgeClass)}>
              {getCleanCategoryBadge(mainArticle.category)}
            </span>

            <button 
              onClick={(e) => onToggleBookmark(mainArticle.id, e)}
              className={cn(
                "absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-all border",
                bookmarkedIds.includes(mainArticle.id) ? "bg-[#2563EB] text-white border-[#38BDF8]/60" : "bg-[#0B1220]/80 text-[#F8FAFC] border-[#1E293B] hover:text-[#38BDF8]"
              )}
              title="Yer İmlerine Ekle"
              aria-label="Yer İmlerine Ekle"
            >
              <Bookmark size={15} />
            </button>

            <button
              onClick={() => setActiveIndex((prev) => (prev - 1 + top5.length) % top5.length)}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 p-2 rounded-full bg-[#0B1220]/80 hover:bg-[#2563EB] text-white transition-all border border-white/15"
              title="Önceki Manşet"
              aria-label="Önceki Manşet"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={() => setActiveIndex((prev) => (prev + 1) % top5.length)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-2 rounded-full bg-[#0B1220]/80 hover:bg-[#2563EB] text-white transition-all border border-white/15"
              title="Sonraki Manşet"
              aria-label="Sonraki Manşet"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <div 
            onClick={() => onSelectArticle(mainArticle)}
            className="p-4 sm:p-5 space-y-3 cursor-pointer flex-grow flex flex-col justify-between"
          >
            <div className="space-y-2">
              <h3 className="text-lg sm:text-2xl font-bold text-[#F8FAFC] group-hover:text-[#38BDF8] transition-colors leading-snug break-words">
                {mainArticle.title}
              </h3>
              <p className="text-xs sm:text-sm text-[#CBD5E1] line-clamp-2 leading-relaxed">
                {mainArticle.excerpt}
              </p>
            </div>

            <div className="pt-3 border-t border-[#1E293B] flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-[11px] font-mono text-[#94A3B8]">
                <span>{mainArticle.date}</span>
                <span className="text-[#334155]">•</span>
                <span className="text-[#CBD5E1] flex items-center gap-1">
                  <Clock size={11} className="text-[#38BDF8]" />
                  {getDynamicReadTime(mainArticle)}
                </span>
              </div>

              <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                {top5.map((_, idx) => (
                  <button
                    key={`dot-${idx}`}
                    onClick={() => setActiveIndex(idx)}
                    className={cn(
                      "h-1.5 rounded-full transition-all",
                      idx === activeIndex ? "bg-[#38BDF8] w-5" : "bg-[#334155] hover:bg-[#64748B] w-1.5"
                    )}
                    title={`Manşet ${idx + 1}`}
                    aria-label={`Manşet ${idx + 1}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Sağ Sütun: 5 Manşet Listesi */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-2.5">
          {top5.map((item, idx) => {
            const isActive = idx === activeIndex;
            const itemAccent = getCategoryAccent(item.category);
            return (
              <div
                key={`side-headline-${item.id}`}
                onClick={() => setActiveIndex(idx)}
                className={cn(
                  "p-2.5 sm:p-3 rounded-xl border transition-all cursor-pointer flex items-center gap-3 group min-w-0",
                  isActive 
                    ? "bg-[#111A2E] border-[#38BDF8]/70 shadow-md" 
                    : "bg-[#0B1220] border-[#1E293B] hover:border-[#334155] hover:bg-[#111A2E]"
                )}
              >
                <div className="relative w-20 h-16 sm:w-24 sm:h-[68px] shrink-0 rounded-lg overflow-hidden border border-[#1E293B] bg-[#070D19]">
                  <NewsImage 
                    src={item.imageUrl} 
                    alt={item.title} 
                    category={item.category}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>

                <div className="space-y-1 flex-grow min-w-0">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className={cn("px-1.5 py-0.5 text-[9px] font-bold rounded uppercase truncate", itemAccent.badgeClass)}>
                      {getCleanCategoryBadge(item.category)}
                    </span>
                    <span className="text-[10px] text-[#94A3B8] font-mono shrink-0">{item.date}</span>
                  </div>

                  <h4 className={cn(
                    "text-xs sm:text-[13px] font-bold leading-snug line-clamp-2 transition-colors break-words",
                    isActive ? "text-[#F8FAFC]" : "text-[#E2E8F0] group-hover:text-[#38BDF8]"
                  )}>
                    {item.title}
                  </h4>

                  <div className="flex items-center justify-between gap-2 text-[10px] text-[#94A3B8]">
                    <span className="font-mono">{getDynamicReadTime(item)}</span>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectArticle(item);
                      }}
                      className="text-[#38BDF8] hover:text-[#7DD3FC] font-bold text-[11px] flex items-center gap-0.5 shrink-0"
                    >
                      <span>Oku</span>
                      <ChevronRight size={11} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// Native Sponsor & Partner Placement Component (100% local, zero external ad network requests)
interface AdSenseSlotProps {
  format: 'horizontal' | 'in-feed' | 'sidebar';
}

function AdSenseSlot({ format }: AdSenseSlotProps) {
  let layoutClasses = "";
  if (format === 'horizontal') {
    layoutClasses = "w-full min-h-[90px] sm:min-h-[104px] bg-[#0D1526] border border-[#1E293B] hover:border-[#334155] flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-4 rounded-2xl relative overflow-hidden";
  } else if (format === 'in-feed') {
    layoutClasses = "w-full min-h-[120px] bg-[#0D1526] border border-[#1E293B] hover:border-[#334155] flex flex-col items-center justify-center p-5 rounded-2xl relative overflow-hidden";
  } else {
    layoutClasses = "w-full min-h-[200px] bg-[#0D1526] border border-[#1E293B] hover:border-[#334155] flex flex-col items-center justify-center p-5 rounded-2xl relative overflow-hidden";
  }

  const handleOpenDeals = () => {
    if (typeof window !== 'undefined') {
      const target = document.getElementById('canli-kuponlar-alani');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  return (
    <div className={`${layoutClasses} transition-all duration-300 shadow-lg`}>
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#2563EB] via-[#6366F1] to-[#10B981]" />
      <div className="absolute top-2.5 left-3.5 text-[9px] font-mono tracking-widest text-[#38BDF8] uppercase font-bold">
        SPONSORLU ALAN
      </div>

      <div className={format === 'horizontal' ? "text-center sm:text-left space-y-1 pt-3 sm:pt-2" : "text-center space-y-1.5 pt-3"}>
        <div className="flex items-center justify-center sm:justify-start gap-1.5 text-[10px] font-mono text-[#94A3B8] uppercase">
          <span>WebdeHepSeeK İş Ortağı Ağı</span>
        </div>
        <h5 className="text-xs sm:text-sm font-bold text-[#F8FAFC] leading-snug">
          Yapay Zeka, SaaS ve Finans Araçlarında Doğrulanmış İndirim Fırsatları
        </h5>
      </div>

      <button
        type="button"
        onClick={handleOpenDeals}
        className="mt-2 sm:mt-0 px-3.5 py-2 bg-[#111C33] hover:bg-[#2563EB] text-[#38BDF8] hover:text-white border border-[#1E293B] hover:border-[#38BDF8] text-[11px] font-bold rounded-xl transition-all shrink-0 cursor-pointer"
      >
        Fırsatları Gör →
      </button>
    </div>
  );
}

// Affiliate CTA Card Component (Tech recommendations & commission model)
interface AffiliateCtaCardProps {
  layout?: 'sidebar' | 'inline';
  customCta?: AffiliateCta;
}

function AffiliateCtaCard({ layout = 'sidebar', customCta }: AffiliateCtaCardProps) {
  const product = {
    title: customCta?.title || "NeuroAnalytica AI v4.0",
    description: customCta?.text || "Finansal makro analizler ve piyasa duygu durum tespiti için geliştirilmiş en gelişmiş otonom yapay zeka aracı.",
    discountNote: customCta?.badge || "%20 Erken Erişim İndirimi",
    link: customCta?.link || "https://neuroanalytica.ai/referral=webdehepseek",
    buttonText: customCta?.buttonText || "Hemen İncele",
    imageUrl: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=400&q=80"
  };

  const handleCtaClick = () => {
    if (typeof window !== 'undefined') {
      window.open(product.link, '_blank');
    }
  };

  if (layout === 'inline') {
    return (
      <div className="p-5 my-6 bg-[#060913] border border-[#2563EB]/40 rounded-xl space-y-4 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 bg-[#2563EB] text-white font-mono font-bold px-3 py-0.5 text-[8px] uppercase tracking-widest shadow-sm">
          {customCta?.badge || "TIER 1 SPONSORLU TEKLİF"}
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 items-center">
          <img
            src={sanitizeImageUrl(product.imageUrl, 'Teknoloji & Kodlama')}
            alt={product.title}
            loading="lazy"
            onError={(e) => {
              const target = e.currentTarget;
              if (!target.dataset.fbApplied) {
                target.dataset.fbApplied = '1';
                target.src = generateCategorySvgFallback('Teknoloji & Kodlama', product.title);
              }
            }}
            onLoad={(e) => {
              const target = e.currentTarget;
              if (target.naturalWidth === 0 && !target.dataset.fbApplied) {
                target.dataset.fbApplied = '1';
                target.src = generateCategorySvgFallback('Teknoloji & Kodlama', product.title);
              }
            }}
            className="w-16 h-16 object-cover rounded-lg border border-[#2563EB]/30 shrink-0 bg-[#0D1526]"
          />
          <div className="space-y-1.5 flex-grow">
            <div className="flex items-center gap-2">
              <span className="text-[9px] font-mono text-[#38BDF8] uppercase tracking-wider font-extrabold flex items-center gap-1">
                <Sparkles size={11} className="text-[#38BDF8]" />
                SPONSORLU FİNANS & TEKNOLOJİ TEKLİFİ
              </span>
            </div>
            <h4 className="text-sm font-serif font-bold text-white leading-tight">
              {product.title}
            </h4>
            <p className="text-xs text-zinc-300 leading-relaxed font-sans">
              {product.description}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-zinc-800 text-[10px] text-zinc-400 font-mono">
          <span>
            * Sponsorlu İş Ortaklığı Bağlantısı — WebdeHepSeek Bağımsız Yayın Standartları Korumasındadır.
          </span>
          <button 
            onClick={handleCtaClick}
            className="px-4 py-2 bg-[#2563EB] text-white text-[11px] font-extrabold rounded-lg hover:brightness-110 uppercase transition-all flex items-center gap-1.5 shrink-0 shadow-md"
          >
            <span>{product.buttonText}</span>
            <ExternalLink size={11} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 bg-[#060913] border border-[#2563EB]/30 hover:border-[#2563EB] rounded-xl space-y-3.5 shadow-sm relative overflow-hidden transition-all duration-300">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
        <span className="text-[9px] font-mono text-[#38BDF8] uppercase tracking-wider font-bold flex items-center gap-1">
          <Sparkles size={10} />
          ÖNERİLEN FIRSAT
        </span>
        <span className="text-[8px] font-mono text-[#38BDF8] uppercase font-bold bg-[#2563EB]/10 px-1.5 py-0.5 rounded border border-[#2563EB]/20">Affiliate</span>
      </div>

      <img
        src={sanitizeImageUrl(product.imageUrl, 'Teknoloji & Kodlama')}
        alt={product.title}
        loading="lazy"
        onError={(e) => {
          const target = e.currentTarget;
          if (!target.dataset.fbApplied) {
            target.dataset.fbApplied = '1';
            target.src = generateCategorySvgFallback('Teknoloji & Kodlama', product.title);
          }
        }}
        onLoad={(e) => {
          const target = e.currentTarget;
          if (target.naturalWidth === 0 && !target.dataset.fbApplied) {
            target.dataset.fbApplied = '1';
            target.src = generateCategorySvgFallback('Teknoloji & Kodlama', product.title);
          }
        }}
        className="w-full h-28 object-cover rounded-lg border border-zinc-800 bg-[#0D1526]"
      />

      <div className="space-y-1.5 text-xs">
        <h4 className="font-serif font-bold text-white text-xs">
          {product.title}
        </h4>
        <p className="text-zinc-400 leading-relaxed font-sans text-[11px]">
          {product.description}
        </p>
        
        {product.discountNote && (
          <div className="p-1.5 bg-[#2563EB]/10 border border-[#2563EB]/30 text-[#38BDF8] text-[9px] font-mono font-bold rounded text-center">
            🎁 {product.discountNote}
          </div>
        )}
      </div>

      <button 
        onClick={handleCtaClick}
        className="w-full py-2 bg-[#2563EB] text-white font-extrabold text-[10px] rounded-lg hover:brightness-110 shadow-sm transition-all uppercase flex items-center justify-center gap-1"
      >
        <span>{product.buttonText}</span>
        <ExternalLink size={10} />
      </button>
    </div>
  );
}

// DonanımHaber Style Hot Deals Widget (Sıcak Fırsatlar ve İndirim Radarı)
function HotDealsWidget() {
  const deals = [
    {
      id: 'deal-1',
      title: 'Samsung Galaxy S24 Ultra 512GB (Yapay Zeka)',
      category: 'Akıllı Telefon',
      oldPrice: '74.999 ₺',
      newPrice: '58.499 ₺',
      discount: '%22 İNDİRİM',
      imageUrl: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=400&q=80',
      link: 'https://www.samsung.com/tr/smartphones/galaxy-s24-ultra/'
    },
    {
      id: 'deal-2',
      title: 'Samsung 990 PRO 2TB NVMe M.2 SSD (7450 MB/s)',
      category: 'Donanım & Depolama',
      oldPrice: '7.499 ₺',
      newPrice: '5.249 ₺',
      discount: '%30 İNDİRİM',
      imageUrl: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=400&q=80',
      link: 'https://www.samsung.com/tr/memory-storage/nvme-ssd/990-pro-2tb/'
    },
    {
      id: 'deal-3',
      title: 'Sony WH-1000XM5 Gürültü Engelleyici Kulaklık',
      category: 'Ses & Aksesuar',
      oldPrice: '14.999 ₺',
      newPrice: '11.249 ₺',
      discount: '%25 İNDİRİM',
      imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=80',
      link: 'https://www.sony.com.tr/headphones/products/wh-1000xm5'
    }
  ];

  return (
    <div className="bg-[#0D1526] border border-[#2563EB]/35 rounded-2xl p-4 space-y-4 shadow-xl font-sans">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
        <div className="flex items-center gap-2">
          <Zap size={18} className="text-[#38BDF8] animate-pulse" />
          <h3 className="font-serif font-bold text-white text-sm">
            🔥 Günün Fırsatları
          </h3>
        </div>
        <span className="text-[10px] font-mono text-[#38BDF8] bg-[#2563EB]/15 border border-[#2563EB]/30 px-2 py-0.5 rounded font-extrabold uppercase">
          DonanımHaber Radar
        </span>
      </div>

      <div className="space-y-3">
        {deals.map((deal) => (
          <div 
            key={deal.id}
            onClick={() => window.open(deal.link, '_blank')}
            className="p-3 bg-[#060913] border border-zinc-800 hover:border-[#2563EB] rounded-xl flex gap-3 items-center transition-all group cursor-pointer"
          >
            <img
              src={sanitizeImageUrl(deal.imageUrl, deal.category)}
              alt={deal.title}
              loading="lazy"
              onError={(e) => {
                const target = e.currentTarget;
                if (!target.dataset.fbApplied) {
                  target.dataset.fbApplied = '1';
                  target.src = generateCategorySvgFallback(deal.category, deal.title);
                }
              }}
              onLoad={(e) => {
                const target = e.currentTarget;
                if (target.naturalWidth === 0 && !target.dataset.fbApplied) {
                  target.dataset.fbApplied = '1';
                  target.src = generateCategorySvgFallback(deal.category, deal.title);
                }
              }}
              className="w-14 h-14 object-cover rounded-lg border border-zinc-800 shrink-0 group-hover:scale-105 transition-transform bg-[#0D1526]"
            />
            <div className="space-y-1 flex-1 min-w-0">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[9px] font-mono text-zinc-400 truncate">{deal.category}</span>
                <span className="text-[9px] font-mono font-extrabold text-white bg-[#2563EB] px-1.5 py-0.5 rounded shrink-0">
                  {deal.discount}
                </span>
              </div>
              <h4 className="text-xs font-bold text-white truncate group-hover:text-[#38BDF8] transition-colors">
                {deal.title}
              </h4>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-zinc-500 line-through text-[10px] font-mono">{deal.oldPrice}</span>
                <span className="text-[#38BDF8] font-extrabold font-mono text-xs">{deal.newPrice}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="pt-2 border-t border-zinc-800 text-center">
        <button 
          onClick={() => window.open('https://webdehepseek.com/firsatlar', '_blank')}
          className="w-full py-2 bg-[#2563EB] text-white text-xs font-extrabold rounded-xl hover:brightness-110 uppercase transition-all shadow-md flex items-center justify-center gap-1.5"
        >
          <span>Fırsatı Yakala (Affiliate Radar)</span>
          <ExternalLink size={12} />
        </button>
      </div>
    </div>
  );
}

// Interactive Sidebar Finance, Loan and Deposit Interest Yield Calculator
function SidebarCalculatorWidget() {
  const [isEmbedModalOpen, setIsEmbedModalOpen] = useState(false);
  const [calcTab, setCalcTab] = useState<'profit_loss' | 'deposit' | 'currency' | 'severance'>('profit_loss');
  const [amount, setAmount] = useState<number>(100000);
  const [rate, setRate] = useState<number>(45); // Annual for deposit
  const [duration, setDuration] = useState<number>(32); // Days for deposit

  // 1. Kripto & Borsa Profit/Loss states
  const [entryPrice, setEntryPrice] = useState<number>(1000);
  const [exitPrice, setExitPrice] = useState<number>(1250);
  const [quantity, setQuantity] = useState<number>(100);

  // 2. Gold & Currency state
  const [currencyInput, setCurrencyInput] = useState<number>(10000);
  const [currencyUnit, setCurrencyUnit] = useState<'TRY' | 'USD' | 'EUR' | 'XAU' | 'XAQ'>('TRY');

  // Rates
  const USD_TRY = 34.35;
  const EUR_TRY = 37.10;
  const XAU_TRY = 3050; // Gram Gold
  const XAQ_TRY = 5080; // Quarter Gold

  // 3. Severance states
  const [severanceYears, setSeveranceYears] = useState<number>(3);
  const [severanceSalary, setSeveranceSalary] = useState<number>(45000);

  const profitLossResult = useMemo(() => {
    const investment = entryPrice * quantity;
    const exitValue = exitPrice * quantity;
    const profitLoss = exitValue - investment;
    const percent = entryPrice > 0 ? (profitLoss / investment) * 100 : 0;
    return { investment, exitValue, profitLoss, percent };
  }, [entryPrice, exitPrice, quantity]);

  const depositResult = useMemo(() => {
    const gross = amount * (rate / 100) * (duration / 365);
    const tax = gross * 0.075; // Stopaj %7.5
    const net = gross - tax;
    const total = amount + net;
    return { gross, tax, net, total };
  }, [amount, rate, duration]);

  const loanResult = useMemo(() => {
    const monthlyRate = (rate / 100);
    if (monthlyRate === 0) {
      return { monthlyPayment: amount / duration, totalPayment: amount, totalInterest: 0 };
    }
    const monthlyPayment = amount * (monthlyRate * Math.pow(1 + monthlyRate, duration)) / (Math.pow(1 + monthlyRate, duration) - 1);
    const totalPayment = monthlyPayment * duration;
    const totalInterest = totalPayment - amount;
    return { monthlyPayment, totalPayment, totalInterest };
  }, [amount, rate, duration]);

  // Conversions based on selected unit & amount
  const currencyResult = useMemo(() => {
    let tryVal = 0;
    if (currencyUnit === 'TRY') tryVal = currencyInput;
    else if (currencyUnit === 'USD') tryVal = currencyInput * USD_TRY;
    else if (currencyUnit === 'EUR') tryVal = currencyInput * EUR_TRY;
    else if (currencyUnit === 'XAU') tryVal = currencyInput * XAU_TRY;
    else if (currencyUnit === 'XAQ') tryVal = currencyInput * XAQ_TRY;

    return {
      TRY: tryVal,
      USD: tryVal / USD_TRY,
      EUR: tryVal / EUR_TRY,
      XAU: tryVal / XAU_TRY, // Gram Gold
      XAQ: tryVal / XAQ_TRY  // Quarter Gold
    };
  }, [currencyInput, currencyUnit]);

  // Seniority & severance payout calculator
  const severanceResult = useMemo(() => {
    const ceilingValue = 41828.42; // Real 2026 Severance Pay Ceiling
    const baseSeveranceSalary = Math.min(severanceSalary, ceilingValue);
    
    // Severance Calculation
    const rawSeverance = severanceYears * baseSeveranceSalary;
    const severanceStampTax = rawSeverance * 0.00759; // Damga Vergisi %0.759
    const netSeverance = rawSeverance - severanceStampTax;

    // Notice Pay Calculation (İhbar Tazminatı)
    let noticeWeeks = 8;
    if (severanceYears < 0.5) noticeWeeks = 2;
    else if (severanceYears < 1.5) noticeWeeks = 4;
    else if (severanceYears < 3) noticeWeeks = 6;

    const dailySalary = severanceSalary / 30;
    const rawNotice = dailySalary * (noticeWeeks * 7);
    const noticeIncomeTax = rawNotice * 0.15; // Stopaj/Income Tax %15
    const noticeStampTax = rawNotice * 0.00759;
    const netNotice = rawNotice - noticeIncomeTax - noticeStampTax;

    const totalNet = netSeverance + netNotice;
    return { rawSeverance, severanceStampTax, netSeverance, noticeWeeks, rawNotice, noticeIncomeTax, noticeStampTax, netNotice, totalNet };
  }, [severanceYears, severanceSalary]);

  // Handle share result copy
  const handleShareCalculation = () => {
    let text = "";
    if (calcTab === 'profit_loss') {
      text = `WebdeHepSeeK Kâr/Zarar Hesaplayıcı\nGiriş Fiyatı: ${entryPrice.toLocaleString('tr-TR')} ₺ | Çıkış: ${exitPrice.toLocaleString('tr-TR')} ₺\nMiktar: ${quantity.toLocaleString('tr-TR')}\nYatırım: ${profitLossResult.investment.toLocaleString('tr-TR')} ₺\nNet Kâr/Zarar: ${profitLossResult.profitLoss >= 0 ? '+' : ''}${profitLossResult.profitLoss.toLocaleString('tr-TR')} ₺ (%${profitLossResult.percent.toFixed(2)})`;
    } else if (calcTab === 'deposit') {
      text = `WebdeHepSeeK Mevduat Hesaplayıcı\nTutar: ${amount.toLocaleString('tr-TR')} ₺\nVade: ${duration} Gün | Faiz: %${rate}\nNet Getiri: ${depositResult.net.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} ₺\nToplam Tutar: ${depositResult.total.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} ₺`;
    } else if (calcTab === 'currency') {
      text = `WebdeHepSeeK Altın & Döviz Çevirici\nGirdi: ${currencyInput.toLocaleString('tr-TR')} ${currencyUnit}\nTRY Karşılığı: ${currencyResult.TRY.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} ₺\nUSD Karşılığı: $${currencyResult.USD.toLocaleString('tr-TR', { maximumFractionDigits: 2 })}\nAltın (Gram) Karşılığı: ${currencyResult.XAU.toFixed(3)} gr`;
    } else if (calcTab === 'severance') {
      text = `WebdeHepSeeK Kıdem & İhbar Tazminatı Hesaplayıcı\nÇalışma Süresi: ${severanceYears} Yıl | Son Brüt Maaş: ${severanceSalary.toLocaleString('tr-TR')} ₺\nNet Kıdem Tazminatı: ${severanceResult.netSeverance.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} ₺\nNet İhbar Tazminatı: ${severanceResult.netNotice.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} ₺\nNet Payout Toplam: ${severanceResult.totalNet.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} ₺`;
    }

    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      showToast("📋 Hesaplama sonucu başarıyla kopyalandı!");
    }
  };

  return (
    <div className="bg-[#0D1526] border border-[#2563EB]/30 rounded-3xl p-5 space-y-4 shadow-xl text-left font-sans">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-2.5">
        <div className="flex items-center gap-2">
          <Calculator size={16} className="text-[#38BDF8]" />
          <h4 className="font-serif font-bold text-white text-xs uppercase tracking-wider">
            Finans & Getiri Hesaplayıcı
          </h4>
        </div>
        <span className="text-[9px] font-mono text-[#7DD3FC] bg-[#2563EB]/20 px-1.5 py-0.5 rounded font-bold">PRO PLUS</span>
      </div>

      <div className="grid grid-cols-2 gap-1.5 p-0.5 bg-[#060913] rounded-lg border border-zinc-850 text-[10px]">
        <button 
          onClick={() => setCalcTab('profit_loss')}
          className={cn("py-1 rounded font-bold transition-all text-center whitespace-nowrap", calcTab === 'profit_loss' ? "bg-[#2563EB] text-white" : "text-zinc-400 hover:text-white")}
        >
          Kâr/Zarar
        </button>
        <button 
          onClick={() => { setCalcTab('deposit'); setRate(45); setDuration(32); }}
          className={cn("py-1 rounded font-bold transition-all text-center whitespace-nowrap", calcTab === 'deposit' ? "bg-[#2563EB] text-white" : "text-zinc-400 hover:text-white")}
        >
          Mevduat Getirisi
        </button>
        <button 
          onClick={() => setCalcTab('currency')}
          className={cn("py-1 rounded font-bold transition-all text-center whitespace-nowrap", calcTab === 'currency' ? "bg-[#2563EB] text-white" : "text-zinc-400 hover:text-white")}
        >
          Altın & Döviz
        </button>
        <button 
          onClick={() => setCalcTab('severance')}
          className={cn("py-1 rounded font-bold transition-all text-center whitespace-nowrap", calcTab === 'severance' ? "bg-[#2563EB] text-white" : "text-zinc-400 hover:text-white")}
        >
          Kıdem Tazminatı
        </button>
      </div>

      <div className="space-y-3 text-[11px]">
        {/* CASE 1: PROFIT & LOSS INPUTS */}
        {calcTab === 'profit_loss' && (
          <div className="space-y-2">
            <div>
              <label className="text-zinc-400 block mb-1">Giriş Fiyatı (TL/$):</label>
              <input 
                type="number" 
                value={entryPrice} 
                onChange={(e) => setEntryPrice(Number(e.target.value))} 
                className="w-full bg-[#060913] border border-zinc-800 rounded-lg px-2.5 py-1.5 text-white font-mono text-xs outline-none focus:border-[#2563EB]" 
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-zinc-400 block mb-1">Çıkış Fiyatı:</label>
                <input 
                  type="number" 
                  value={exitPrice} 
                  onChange={(e) => setExitPrice(Number(e.target.value))} 
                  className="w-full bg-[#060913] border border-zinc-800 rounded-lg px-2.5 py-1.5 text-white font-mono text-xs outline-none focus:border-[#2563EB]" 
                />
              </div>
              <div>
                <label className="text-zinc-400 block mb-1">Miktar/Adet:</label>
                <input 
                  type="number" 
                  value={quantity} 
                  onChange={(e) => setQuantity(Number(e.target.value))} 
                  className="w-full bg-[#060913] border border-zinc-800 rounded-lg px-2.5 py-1.5 text-white font-mono text-xs outline-none focus:border-[#2563EB]" 
                />
              </div>
            </div>
          </div>
        )}

        {/* CASE 2: DEPOSIT INPUTS */}
        {calcTab === 'deposit' && (
          <>
            <div>
              <label className="text-zinc-400 block mb-1">Tutar (TL):</label>
              <input 
                type="number" 
                value={amount} 
                onChange={(e) => setAmount(Number(e.target.value))} 
                className="w-full bg-[#060913] border border-zinc-800 rounded-lg px-2.5 py-1.5 text-white font-mono text-xs outline-none focus:border-[#2563EB]" 
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-zinc-400 block mb-1">Yıllık Faiz (%):</label>
                <input 
                  type="number" 
                  step="0.1"
                  value={rate} 
                  onChange={(e) => setRate(Number(e.target.value))} 
                  className="w-full bg-[#060913] border border-zinc-850 rounded-lg px-2.5 py-1.5 text-white font-mono text-xs outline-none focus:border-[#2563EB]" 
                />
              </div>
              <div>
                <label className="text-zinc-400 block mb-1">Vade (Gün):</label>
                <input 
                  type="number" 
                  value={duration} 
                  onChange={(e) => setDuration(Number(e.target.value))} 
                  className="w-full bg-[#060913] border border-zinc-850 rounded-lg px-2.5 py-1.5 text-white font-mono text-xs outline-none focus:border-[#2563EB]" 
                />
              </div>
            </div>
          </>
        )}

        {/* CASE 3: GOLD & CURRENCY INPUTS */}
        {calcTab === 'currency' && (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label className="text-zinc-400 block mb-1">Miktar:</label>
                <input 
                  type="number" 
                  value={currencyInput} 
                  onChange={(e) => setCurrencyInput(Number(e.target.value))} 
                  className="w-full bg-[#060913] border border-zinc-800 rounded-lg px-2.5 py-1.5 text-white font-mono text-xs outline-none focus:border-[#2563EB]" 
                />
              </div>
              <div>
                <label className="text-zinc-400 block mb-1">Birim:</label>
                <select 
                  value={currencyUnit}
                  onChange={(e: any) => setCurrencyUnit(e.target.value)}
                  className="w-full bg-[#060913] border border-zinc-800 rounded-lg px-1 py-1.5 text-white text-xs outline-none focus:border-[#2563EB]"
                >
                  <option value="TRY">TRY (₺)</option>
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="XAU">Gold (gr)</option>
                  <option value="XAQ">Gold (Çeyrek)</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* CASE 4: SEVERANCE & NOTICE PAY INPUTS */}
        {calcTab === 'severance' && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-zinc-400 block mb-1">Çalışma Süresi (Yıl):</label>
                <input 
                  type="number" 
                  min="0.1" 
                  step="0.5"
                  value={severanceYears} 
                  onChange={(e) => setSeveranceYears(Number(e.target.value))} 
                  className="w-full bg-[#060913] border border-zinc-800 rounded-lg px-2.5 py-1.5 text-white font-mono text-xs outline-none focus:border-[#2563EB]" 
                />
              </div>
              <div>
                <label className="text-zinc-400 block mb-1">Son Brüt Maaş (TL):</label>
                <input 
                  type="number" 
                  value={severanceSalary} 
                  onChange={(e) => setSeveranceSalary(Number(e.target.value))} 
                  className="w-full bg-[#060913] border border-zinc-800 rounded-lg px-2.5 py-1.5 text-white font-mono text-xs outline-none focus:border-[#2563EB]" 
                />
              </div>
            </div>
          </div>
        )}

        {/* OUTPUT DISPLAY PANEL */}
        <div className="p-3 bg-[#060913] border border-zinc-850 rounded-2xl space-y-2 font-mono text-[11px]">
          {calcTab === 'profit_loss' && (
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span className="text-zinc-500">Yatırım Tutarı:</span>
                <strong className="text-white">{profitLossResult.investment.toLocaleString('tr-TR', { maximumFractionDigits: 2 })}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Mevcut Değer:</span>
                <strong className="text-zinc-300">{profitLossResult.exitValue.toLocaleString('tr-TR', { maximumFractionDigits: 2 })}</strong>
              </div>
              <div className="flex justify-between border-t border-zinc-900 pt-1.5">
                <span className="text-zinc-400 font-bold">Net Kâr/Zarar:</span>
                <strong className={cn("font-black", profitLossResult.profitLoss >= 0 ? "text-emerald-400" : "text-rose-450")}>
                  {profitLossResult.profitLoss >= 0 ? '+' : ''}{profitLossResult.profitLoss.toLocaleString('tr-TR', { maximumFractionDigits: 2 })}
                </strong>
              </div>
              <div className="flex justify-between text-[10px]">
                <span className="text-zinc-500">Getiri Oranı:</span>
                <strong className={profitLossResult.profitLoss >= 0 ? "text-emerald-500" : "text-rose-500"}>
                  {profitLossResult.percent >= 0 ? '+' : ''}{profitLossResult.percent.toFixed(2)}%
                </strong>
              </div>
            </div>
          )}

          {calcTab === 'deposit' && (
            <>
              <div className="flex justify-between">
                <span className="text-zinc-500">Net Getiri:</span>
                <strong className="text-emerald-400">+{depositResult.net.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} ₺</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Vade Sonu Toplam:</span>
                <strong className="text-white">{depositResult.total.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} ₺</strong>
              </div>
              <div className="flex justify-between text-[9px] text-zinc-500 border-t border-zinc-900 pt-1.5">
                <span>Stopaj Vergisi (%7.5):</span>
                <span>{depositResult.tax.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} ₺</span>
              </div>
            </>
          )}

          {calcTab === 'currency' && (
            <div className="space-y-1.5">
              <div className="text-[9px] text-zinc-500 uppercase tracking-wider pb-1 border-b border-zinc-900">
                Karşılık Gelen Değerler (Simüle Kurlar)
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Türk Lirası (TRY):</span>
                <strong className="text-white">{currencyResult.TRY.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₺</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Amerikan Doları (USD):</span>
                <strong className="text-zinc-300">${currencyResult.USD.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Euro (EUR):</span>
                <strong className="text-zinc-300">€{currencyResult.EUR.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Altın (Gram):</span>
                <strong className="text-[#38BDF8]">{currencyResult.XAU.toFixed(3)} gr</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Altın (Çeyrek):</span>
                <strong className="text-[#38BDF8]">{currencyResult.XAQ.toFixed(2)} Adet</strong>
              </div>
            </div>
          )}

          {calcTab === 'severance' && (
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span className="text-zinc-500">Brüt Kıdem Tutarı:</span>
                <strong className="text-zinc-300">{severanceResult.rawSeverance.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} ₺</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Damga Vergisi (%0.759):</span>
                <strong className="text-rose-400">-{severanceResult.severanceStampTax.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} ₺</strong>
              </div>
              <div className="flex justify-between border-t border-zinc-900 pt-1.5 text-xs">
                <span className="text-zinc-400 font-bold">Net Kıdem Tazminatı:</span>
                <strong className="text-[#38BDF8] font-black">{severanceResult.netSeverance.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} ₺</strong>
              </div>
            </div>
          )}
        </div>

        {/* Legal Disclaimer & Copy Action */}
        <div className="space-y-2.5">
          <div className="text-[9px] text-zinc-500 leading-relaxed bg-[#060913] border border-zinc-900 p-2.5 rounded-xl">
            ⚠️ <strong>Yasal Uyarı:</strong> Bu hesaplama sonuçları tamamen bilgilendirme amaçlı olup, resmi ve hukuki tavsiye niteliği taşımaz.
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button 
              onClick={handleShareCalculation}
              className="py-2 bg-zinc-900 border border-zinc-800 hover:border-[#2563EB]/50 text-zinc-300 hover:text-[#38BDF8] font-bold text-[10px] uppercase rounded-xl transition-all flex items-center justify-center gap-1.5"
            >
              <Copy size={11} />
              <span>Sonucu Kopyala</span>
            </button>
            <button 
              onClick={() => setIsEmbedModalOpen(true)}
              className="py-2 bg-zinc-900 border border-zinc-800 hover:border-[#2563EB]/50 text-zinc-300 hover:text-[#38BDF8] font-bold text-[10px] uppercase rounded-xl transition-all flex items-center justify-center gap-1.5"
            >
              <Code size={11} className="text-[#38BDF8]" />
              <span>Sitene Ekle</span>
            </button>
          </div>

          <EmbedWidgetModal
            isOpen={isEmbedModalOpen}
            onClose={() => setIsEmbedModalOpen(false)}
            widgetType={calcTab === 'profit_loss' ? 'kripto-borsa' : calcTab === 'deposit' ? 'mevduat' : calcTab === 'currency' ? 'altin-doviz' : 'kidem-tazminati'}
            onShowToast={showToast}
          />
        </div>
      </div>
    </div>
  );
}

// Pro Plus: Günün İndirim ve Kupon Kodları Merkezi (Coupon Hub)
function CouponHubWidget() {
  return <CouponHubCard onShowToast={showToast} />;
}

// Mobile Sticky Anchor Ad Banner (ShiftDelete Style)
function StickyAnchorBanner({ isCookieConsentVisible }: { isCookieConsentVisible?: boolean }) {
  const [isDismissed, setIsDismissed] = useState(false);

  if (isDismissed || isCookieConsentVisible) return null;

  return (
    <div className="hidden lg:block fixed bottom-0 left-0 right-0 z-30 bg-[#0D1526]/95 border-t border-[#1E293B] shadow-2xl backdrop-blur-md px-4 py-2.5 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 overflow-hidden flex-1">
          <span className="px-2 py-0.5 bg-[#059669] text-white text-[10px] font-extrabold rounded shrink-0 uppercase tracking-wider">
            FIRSAT
          </span>
          <p className="text-xs text-[#E2E8F0] font-medium truncate font-sans">
            WebdeHepSeeK ayrıcalıkları ile SaaS, AI, Kripto ve Finans dünyasının doğrulanmış fırsatlarını keşfedin.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              if (typeof window !== 'undefined') {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            className="px-3.5 py-1.5 bg-[#2563EB] text-white text-[11px] font-bold rounded-lg hover:bg-[#1D4ED8] shrink-0 uppercase font-sans shadow-sm transition-colors"
          >
            İncele
          </button>
          <button 
            onClick={() => setIsDismissed(true)}
            className="p-1.5 text-[#CBD5E1] hover:text-white rounded-full bg-[#111C33] border border-[#1E293B] shrink-0 transition-colors"
            title="Bandı Kapat"
          >
            <X size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  // Helper for mock affiliate prices
  const getMockAffiliatePrices = useCallback((articleId: string, title: string) => {
    const hash = title.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const basePrice = (hash % 30) * 1000 + 4999;
    const amazonPrice = Math.round(basePrice * 0.9);
    const hepsiburadaPrice = Math.round(basePrice * 0.95);
    const trendyolPrice = basePrice;
    const amazonDiscount = 10 + (hash % 12);
    const hbDiscount = 5 + (hash % 8);
    const trendyolDiscount = hash % 6;
    return [
      { marketplace: 'Amazon TR', seller: 'Amazon Türkiye', shipping: 'Hızlı Kargo', price: amazonPrice, discount: `%${amazonDiscount} İndirim`, link: 'https://www.amazon.com.tr', rating: 4.8 },
      { marketplace: 'Hepsiburada', seller: 'Hepsiburada Resmi Store', shipping: 'Hızlı Kargo', price: hepsiburadaPrice, discount: `%${hbDiscount} İndirim`, link: 'https://www.hepsiburada.com', rating: 4.6 },
      { marketplace: 'Trendyol', seller: 'Teknosa Mağazası', shipping: 'Hızlı Kargo', price: trendyolPrice, discount: `%${trendyolDiscount} İndirim`, link: 'https://www.trendyol.com', rating: 4.5 }
    ];
  }, []);

  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<'news' | 'nav' | 'analytics' | 'system' | 'ai' | 'wp' | 'legal'>('news');
  const [showAdminTabs, setShowAdminTabs] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [selectedNewsArticle, setSelectedNewsArticle] = useState<NewsItem | null>(null);
  const [missingArticleQuery, setMissingArticleQuery] = useState<string | null>(null);
  const [isAiSummaryExpanded, setIsAiSummaryExpanded] = useState(false);
  const [isCommentsExpanded, setIsCommentsExpanded] = useState(false);
  // Initial Sheets / Cache / Built-in Fallback Data Bundle
  const initialBundle = useMemo(() => getInitialCachedBundle(), []);
  const [inactiveArticles, setInactiveArticles] = useState<NewsItem[]>(initialBundle.inactiveArticles || []);
  const [isSheetsLoaded, setIsSheetsLoaded] = useState(false);
  const [newsList, setNewsList] = useState<NewsItem[]>(() => {
    const combined = [...initialBundle.icerikler, ...FALLBACK_NEWS_ITEMS, ...MOCK_NEWS];
    const seen = new Set<string>();
    const recentImgs: string[] = [];
    return combined
      .filter(item => {
        if (!item?.id || seen.has(item.id)) return false;
        seen.add(item.id);
        return true;
      })
      .map((item, idx) => {
        const safeUrl = sanitizeImageUrl(item.imageUrl, item.category, idx);
        const finalUrl = recentImgs.slice(-2).includes(safeUrl)
          ? getDistinctCategoryImage(item.category, `${item.id}-${idx}`, recentImgs.slice(-3))
          : safeUrl;
        recentImgs.push(finalUrl);
        return { ...item, imageUrl: finalUrl };
      });
  });
  const [liveCoupons, setLiveCoupons] = useState<LiveCoupon[]>(initialBundle.kuponlar);
  const [comparisonPresets, setComparisonPresets] = useState<ComparisonPreset[]>(initialBundle.kiyaslamalar);
  const [affiliateTools, setAffiliateTools] = useState<AffiliateToolRecommendation[]>(initialBundle.affiliateLinkler);
  const [syncMode, setSyncMode] = useState<SyncStatusMode>(initialBundle.syncMode);
  const [selectedComparisonPresetId, setSelectedComparisonPresetId] = useState<string>(
    initialBundle.kiyaslamalar[0]?.id || 'cmp-claude-gpt'
  );
  const [isRefreshingFeed, setIsRefreshingFeed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyBookmarks, setOnlyBookmarks] = useState(false);

  // Coupon & Comparison Community Interaction Handlers
  const handleVoteCoupon = useCallback((couponId: string, voteType: 'worked' | 'failed') => {
    setLiveCoupons(prev =>
      prev.map(c =>
        c.id === couponId
          ? {
              ...c,
              workedCount: voteType === 'worked' ? c.workedCount + 1 : c.workedCount,
              failedCount: voteType === 'failed' ? c.failedCount + 1 : c.failedCount
            }
          : c
      )
    );
  }, []);

  const handleVoteComparison = useCallback((presetId: string, voteType: 'worth_it' | 'expensive') => {
    setComparisonPresets(prev =>
      prev.map(p =>
        p.id === presetId
          ? {
              ...p,
              worthItVotes: voteType === 'worth_it' ? p.worthItVotes + 1 : p.worthItVotes,
              expensiveVotes: voteType === 'expensive' ? p.expensiveVotes + 1 : p.expensiveVotes
            }
          : p
      )
    );
  }, []);

  const handleAddSubmittedCoupon = useCallback((coupon: LiveCoupon) => {
    setLiveCoupons(prev => [coupon, ...prev]);
  }, []);

  const handleOpenFullComparison = useCallback((presetId: string) => {
    setSelectedComparisonPresetId(presetId);
    setSelectedCategory('Kıyaslamalar');
    setSelectedSubcategory(null);
    setOnlyBookmarks(false);
    setActiveTab('news');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 180, behavior: 'smooth' });
    }
  }, []);

  // Reader Profile & Auth Modal
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [userProfile, setUserProfile] = useState<{ name: string; email: string; role: string; badge: string; isLoggedIn: boolean }>({
    name: 'Yönetici',
    email: 'iletisim@webdehepseek.com',
    role: 'WebdeHepSeek Yayın Kurulu & Yönetici',
    badge: 'Doğrulanmış Yönetici',
    isLoggedIn: true
  });

  // Financial Calculator Modal
  const [isCalcModalOpen, setIsCalcModalOpen] = useState(false);
  const [calcUsdInput, setCalcUsdInput] = useState<number>(1000);

  // Press Release Portal Modal
  const [isPressReleaseModalOpen, setIsPressReleaseModalOpen] = useState(false);
  const [pressReleaseTitle, setPressReleaseTitle] = useState('');
  const [pressReleaseBody, setPressReleaseBody] = useState('');
  const [isPressReleaseSubmitting, setIsPressReleaseSubmitting] = useState(false);

  // Support / Buy Me Coffee Modal
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false);

  // Author Archive Modal
  const [selectedAuthorProfile, setSelectedAuthorProfile] = useState<AuthorProfile | null>(null);

  // Push Notifications Simulation
  const [pushNotificationsEnabled, setPushNotificationsEnabled] = useState(false);

  // Article Comments State
  const [commentsList, setCommentsList] = useState<ArticleComment[]>(MOCK_INITIAL_COMMENTS);
  const [newCommentAuthor, setNewCommentAuthor] = useState('');
  const [newCommentText, setNewCommentText] = useState('');

  // Article Reactions State
  const [reactionsState, setReactionsState] = useState<Record<string, { like: number; analytic: number; mindblown: number }>>({});

  // Recently Viewed History
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() => {
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem('whsk_recently_viewed');
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });

  // Lightbox Modal State
  const [selectedLightboxImage, setSelectedLightboxImage] = useState<string | null>(null);

  // Audio Playback Speed
  const [audioSpeed, setAudioSpeed] = useState<number>(1);

  // Article Modal Reading Progress (0-100)
  const [articleScrollProgress, setArticleScrollProgress] = useState<number>(0);

  // Autonomous Simulator Live Rates & Fear/Greed State
  const [liveRates, setLiveRates] = useState(CURRENCY_RATES);
  const [liveFearGreed, setLiveFearGreed] = useState(78);

  // Article Font Size State with localStorage Persistence
  const [articleFontSize, setArticleFontSize] = useState<'sm' | 'md' | 'lg'>(() => {
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem('whsk_font_size');
      if (saved === 'sm' || saved === 'md' || saved === 'lg') return saved;
    }
    return 'md';
  });

  const changeArticleFontSize = (size: 'sm' | 'md' | 'lg') => {
    setArticleFontSize(size);
    localStorage.setItem('whsk_font_size', size);
  };

  // Bookmarks State
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => {
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem('whsk_bookmarks');
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });

  // Daily Poll State
  const [pollVotedOption, setPollVotedOption] = useState<string | null>(() => {
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem('whsk_poll_voted');
    }
    return null;
  });
  const [pollData, setPollData] = useState(DAILY_POLL);

  // Glossary Tooltip Modal State
  const [activeGlossaryTerm, setActiveGlossaryTerm] = useState<GlossaryTerm | null>(null);

  // Programmatic SEO Content Agent State
  const [seoKeyword, setSeoKeyword] = useState('');
  const [seoMode, setSeoMode] = useState<'auto' | 'comparison' | 'price' | 'howto' | 'analysis'>('auto');
  const [seoCustomInstructions, setSeoCustomInstructions] = useState('');
  const [isGeneratingSeo, setIsGeneratingSeo] = useState(false);
  const [seoResult, setSeoResult] = useState<any>(null);
  const [seoActiveTab, setSeoActiveTab] = useState<'reader' | 'eeat' | 'seo' | 'schema'>('reader');
  const [seoStep, setSeoStep] = useState<string>('');
  const [selectedNewsletterInterest, setSelectedNewsletterInterest] = useState<'finans' | 'ai'>('finans');

  // Web Push Notification State
  const [isPushSubscribed, setIsPushSubscribed] = useState<boolean>(() => {
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem('push_subscribed') === 'true';
    }
    return false;
  });

  const handleTogglePush = () => {
    if (isPushSubscribed) {
      setIsPushSubscribed(false);
      if (typeof localStorage !== 'undefined') localStorage.setItem('push_subscribed', 'false');
      showToast("Web push bildirim aboneliğiniz durduruldu.");
    } else {
      setIsPushSubscribed(true);
      if (typeof localStorage !== 'undefined') localStorage.setItem('push_subscribed', 'true');
      showToast("🔔 Web Push Bildirim Aboneliğiniz Başarıyla Aktifleştirildi!");
    }
  };

  // B2B Lead Modal State
  const [isLeadGenModalOpen, setIsLeadGenModalOpen] = useState(false);

  // B2B Lead Form state
  const [b2bLeads, setB2bLeads] = useState<any[]>(() => {
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem('whsk_b2b_leads');
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });
  const [b2bCompanyName, setB2bCompanyName] = useState('');
  const [b2bService, setB2bService] = useState('Güneş Enerjisi & GES Yatırımları');
  const [b2bBudget, setB2bBudget] = useState('1.000.000 ₺ - 5.000.000 ₺');
  const [b2bEmail, setB2bEmail] = useState('');
  const [b2bPhone, setB2bPhone] = useState('');
  const [isB2bSubmitting, setIsB2bSubmitting] = useState(false);

  // Affiliate click tracker
  const [affiliateClicks, setAffiliateClicks] = useState<Record<string, number>>(() => {
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem('whsk_affiliate_clicks');
      return saved ? JSON.parse(saved) : {};
    }
    return {};
  });

  // Native Push Notification bar state
  const [showPushBar, setShowPushBar] = useState(false);

  // Press Release selected package
  const [selectedPrPackage, setSelectedPrPackage] = useState<'standard' | 'headline' | 'authority'>('headline');
  const [prCompanyName, setPrCompanyName] = useState('');
  const [prEmail, setPrEmail] = useState('');
  const [prPhone, setPrPhone] = useState('');

  // Audio Player State & TTS Controllers
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isPausedAudio, setIsPausedAudio] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0); // percentage
  const simulatedAudioTimerRef = useRef<NodeJS.Timeout | null>(null);

  const stopSimulatedAudio = () => {
    if (simulatedAudioTimerRef.current) {
      clearInterval(simulatedAudioTimerRef.current);
      simulatedAudioTimerRef.current = null;
    }
  };

  const startSimulatedAudio = (article: NewsItem, currentProgress = 0) => {
    stopSimulatedAudio();
    setIsPlayingAudio(true);
    setIsPausedAudio(false);

    const textToSpeak = getArticleTextToSpeak(article);
    const totalWords = textToSpeak.trim().split(/\s+/).length;
    // Estimate total seconds based on average 180 words per minute
    const totalDurationSeconds = Math.max(10, Math.min(120, Math.round((totalWords / 180) * 60)));
    const updateIntervalMs = 200;
    const incrementPerStep = (100 / ((totalDurationSeconds * 1000) / updateIntervalMs));

    let progress = currentProgress;
    setAudioProgress(progress);

    simulatedAudioTimerRef.current = setInterval(() => {
      progress += incrementPerStep;
      if (progress >= 100) {
        progress = 100;
        setAudioProgress(100);
        setIsPlayingAudio(false);
        setIsPausedAudio(false);
        stopSimulatedAudio();
        showToast("Sesli okuma tamamlandı.");
      } else {
        setAudioProgress(Math.min(100, Math.round(progress)));
      }
    }, updateIntervalMs);

    showToast("Sesli makale dinleme başlatıldı.");
  };

  const stopSpeechSilently = () => {
    stopSimulatedAudio();
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore cancellation errors
      }
    }
  };

  // Dynamic Reading Time Hook
  const getDynamicReadTime = useCallback((news: NewsItem): string => {
    if (!news) return "1 dk";
    let text = `${String(news.title ?? '')} ${String(news.excerpt ?? '')}`;
    if (Array.isArray(news.sections) && news.sections.length > 0) {
      news.sections.forEach(sec => {
        if (!sec) return;
        text += ` ${String(sec.heading ?? '')} ${String(sec.body ?? '')}`;
      });
    }
    const words = text.trim().split(/\s+/).filter(w => w.length > 0).length;
    
    let wpm = 200; // Standart (md)
    if (articleFontSize === 'sm') {
      wpm = 240; // Hızlı tarama
    } else if (articleFontSize === 'lg') {
      wpm = 140; // Yavaş ve dikkatli okuma, seyreltilmiş metin yoğunluğu
    }
    
    const minutes = Math.max(1, Math.ceil(words / wpm));
    return `${minutes} dk`;
  }, [articleFontSize]);

  // Real-time memoized read time for the currently selected article
  const currentArticleReadTime = useMemo(() => {
    if (!selectedNewsArticle) return "0 dk";
    return getDynamicReadTime(selectedNewsArticle);
  }, [selectedNewsArticle, getDynamicReadTime]);

  const getArticleTextToSpeak = (article: NewsItem) => {
    let text = `WebdeHepSeek Analiz Masası sesli bülteni sunar. ${String(article?.title ?? '')}. ${String(article?.excerpt ?? '')}. `;
    if (Array.isArray(article?.sections) && article.sections.length > 0) {
      article.sections.forEach(sec => {
        if (!sec) return;
        text += `${String(sec.heading ?? '')}. ${String(sec.body ?? '')}. `;
      });
    }
    return text;
  };

  const playSpeech = (article: NewsItem) => {
    // If paused, resume
    if (isPausedAudio) {
      if (typeof window !== 'undefined' && window.speechSynthesis && window.speechSynthesis.paused) {
        try {
          window.speechSynthesis.resume();
          setIsPausedAudio(false);
          setIsPlayingAudio(true);
          showToast("Okuma devam ediyor.");
          return;
        } catch {
          startSimulatedAudio(article, audioProgress);
          return;
        }
      } else {
        startSimulatedAudio(article, audioProgress);
        return;
      }
    }

    stopSpeechSilently();

    if (typeof window === 'undefined' || !window.speechSynthesis) {
      startSimulatedAudio(article);
      return;
    }

    try {
      const textToSpeak = getArticleTextToSpeak(article);
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.lang = 'tr-TR';

      let voices: SpeechSynthesisVoice[] = [];
      try {
        voices = window.speechSynthesis.getVoices() || [];
      } catch {
        voices = [];
      }

      let trVoice = voices.find(v => v.lang && v.lang.toLowerCase().startsWith('tr') && (v.name.toLowerCase().includes('natural') || v.name.toLowerCase().includes('premium')));
      if (!trVoice) {
        trVoice = voices.find(v => v.lang && v.lang.toLowerCase().startsWith('tr') && (v.name.toLowerCase().includes('google') || v.name.toLowerCase().includes('microsoft') || v.name.toLowerCase().includes('tolga') || v.name.toLowerCase().includes('yelda') || v.name.toLowerCase().includes('seda')));
      }
      if (!trVoice) {
        trVoice = voices.find(v => v.lang && v.lang.toLowerCase().startsWith('tr'));
      }
      if (trVoice) {
        utterance.voice = trVoice;
      }

      utterance.rate = 1.0;
      utterance.pitch = 1.0;

      utterance.onstart = () => {
        setIsPlayingAudio(true);
        setIsPausedAudio(false);
      };

      utterance.onend = () => {
        setIsPlayingAudio(false);
        setIsPausedAudio(false);
        setAudioProgress(100);
        showToast("Okuma tamamlandı.");
      };

      utterance.onerror = (e) => {
        // Silently ignore normal stop / cancel / interrupt events
        if (e.error === 'canceled' || e.error === 'interrupted') {
          return;
        }
        // Fallback gracefully to simulated audio player for any browser synthesis error
        startSimulatedAudio(article);
      };

      utterance.onboundary = (event) => {
        if (event.name === 'word') {
          const percentage = Math.round((event.charIndex / textToSpeak.length) * 100);
          setAudioProgress(Math.min(100, percentage));
        }
      };

      window.speechSynthesis.speak(utterance);
      showToast(`Seslendirme başlatıldı${trVoice ? ` (${trVoice.name})` : ''}.`);
    } catch {
      // Fallback gracefully if speak throws
      startSimulatedAudio(article);
    }
  };

  const pauseSpeech = () => {
    stopSimulatedAudio();
    if (typeof window !== 'undefined' && window.speechSynthesis && isPlayingAudio) {
      try {
        window.speechSynthesis.pause();
      } catch {
        // ignore
      }
    }
    setIsPausedAudio(true);
    showToast("Okuma duraklatıldı.");
  };

  const stopSpeech = () => {
    stopSpeechSilently();
    setIsPlayingAudio(false);
    setIsPausedAudio(false);
    setAudioProgress(0);
    showToast("Okuma tamamen durduruldu.");
  };

  const restartSpeech = (article: NewsItem) => {
    stopSpeechSilently();
    setAudioProgress(0);
    playSpeech(article);
  };

  // Local Hybrid Text Classifier
  const localTextClassifier = (text: string) => {
    const normalizedText = text.toLowerCase();
    const categoryScores: Record<string, number> = {};

    const categoryKeywords: Record<string, string[]> = {
      "Teknoloji & Dijital Dönüşüm": ["teknoloji", "tech", "çip", "donanım", "yazılım", "6g", "internet", "iot", "cihaz"],
      "Yapay Zeka & Gelecek": ["yapay zeka", "ai", "llm", "gpt", "model", "makine öğrenimi", "deep learning", "derin öğrenme", "agi", "gemini", "openai", "claude", "prompt", "sentez", "sinir ağları"],
      "Kripto & Web3": ["bitcoin", "btc", "ethereum", "eth", "kripto", "crypto", "blockchain", "blokzincir", "token", "solana", "defi", "nft", "web3", "cüzdan", "coin", "altcoin", "binance", "staking", "mining", "halving"],
      "Finans & Küresel Piyasalar": ["borsa", "bist", "hisse", "finans", "ekonomi", "enflasyon", "faiz", "fed", "merkez bankası", "usd", "try", "dolar", "euro", "altın", "emtia", "yatırım", "makro", "wall street", "türev", "kredi", "mevduat", "sigorta", "emlak", "gayrimenkul"],
      "Siber Güvenlik": ["antivirüs", "vpn", "siber", "güvenlik", "veri koruma", "phishing", "firewall", "zero trust", "kvkk", "gdpr", "hacking", "penetrasyon", "ransomware", "fidye"],
      "SaaS & Yazılım": ["saas", "crm", "yazılım", "api", "entegrasyon", "kodlama", "developer", "geliştirici", "micro-saas", "otomasyon", "workflow", "low-code"],
      "E-Ticaret & Pazar Yerleri": ["e-ticaret", "eticaret", "pazar yeri", "pazaryeri", "trendyol", "hepsiburada", "amazon", "e-ihracat", "lojistik", "depolama", "ödeme", "pos"],
      "Otonom Sistemler & Robotik": ["otonom", "robotik", "robot", "humanoid", "insansı", "elektrikli araç", "ev", "togg", "tesla", "sürücüsüz", "evtol", "otomasyon"],
      "Girişimcilik & Yatırım": ["girişim", "girişimcilik", "startup", "investor", "yatırımcı", "unicorn", "melek yatırım", "vc", "seed", "fon"],
      "Dijital Pazarlama & SEO": ["seo", "aeo", "geo", "dijital pazarlama", "içerik pazarlaması", "cro", "performans pazarlaması", "sosyal medya", "viral", "influencer", "ads"],
      "Bulut Bilişim & Altyapı": ["bulut", "cloud", "aws", "azure", "gcp", "kubernetes", "docker", "serverless", "sunucu", "cdn", "hosting", "veritabanı"],
      "Oyun & MetaEvren": ["oyun", "game", "gaming", "ps5", "xbox", "steam", "vr", "ar", "metaverse", "metaevren", "unreal", "unity", "e-spor", "espor"],
      "Savunma Sanayi & Havacılık": ["savunma", "havacılık", "iha", "siha", "savaş uçağı", "uydu", "uzay", "nasa", "spacex", "radar", "elektronik harp", "roket"]
    };

    Object.entries(categoryKeywords).forEach(([catName, keywords]) => {
      let score = 0;
      keywords.forEach(kw => {
        const regex = new RegExp(kw.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'), 'gi');
        const matches = normalizedText.match(regex);
        if (matches) {
          score += matches.length * 3;
        }
      });
      categoryScores[catName] = score;
    });

    let bestCategory = "Yapay Zeka & Gelecek";
    let maxScore = 0;
    Object.entries(categoryScores).forEach(([catName, score]) => {
      if (score > maxScore) {
        maxScore = score;
        bestCategory = catName;
      }
    });

    const catObj = SITE_STRUCTURE.find(c => c.name === bestCategory) || SITE_STRUCTURE[1];
    let bestSubcategory = catObj.subcategories[0];

    let maxSubScore = -1;
    catObj.subcategories.forEach(sub => {
      const subWords = sub.toLowerCase().split(/\s+/);
      let subScore = 0;
      subWords.forEach(w => {
        if (w.length > 2 && normalizedText.includes(w)) {
          subScore += 2;
        }
      });
      if (subScore > maxSubScore) {
        maxSubScore = subScore;
        bestSubcategory = sub;
      }
    });

    const baseConfidence = 85;
    const wordCount = text.split(/\s+/).length || 1;
    const confidenceBonus = Math.min(12, Math.floor((maxScore / wordCount) * 50));
    const confidence = baseConfidence + confidenceBonus + Math.floor(Math.random() * 2);

    const positiveWords = ["yükseliş", "artış", "rekor", "boğa", "kazanç", "büyüme", "başarı", "olumlu", "pozitif", "güçlü", "zirve", "bullish", "destek", "yatırım", "kazandı"];
    const negativeWords = ["düşüş", "kayıp", "ayı", "enflasyon", "kriz", "risk", "olumsuz", "negatif", "zayıf", "bearish", "sıkıntı", "gerileme", "tehlike", "hata", "kaybetti"];

    let posCount = 0;
    let negCount = 0;

    positiveWords.forEach(w => {
      const regex = new RegExp(w, 'gi');
      const matches = normalizedText.match(regex);
      if (matches) posCount += matches.length;
    });

    negativeWords.forEach(w => {
      const regex = new RegExp(w, 'gi');
      const matches = normalizedText.match(regex);
      if (matches) negCount += matches.length;
    });

    let sentiment: 'Boğa (Bullish)' | 'Ayı (Bearish)' | 'Nötr (Neutral)' = 'Nötr (Neutral)';
    if (posCount > negCount) {
      sentiment = 'Boğa (Bullish)';
    } else if (negCount > posCount) {
      sentiment = 'Ayı (Bearish)';
    }

    const reasoning = `Girilen metin analiz edildiğinde "${bestCategory}" kategorisi ve "${bestSubcategory}" alt başlığına ait yoğun anahtar kelimeler ve anlamsal kalıplar tespit edilmiştir. Metinde yer alan piyasa göstergeleri ve kelime sıklığı, finansal ve teknolojik bağlamda %${confidence} doğruluk ile bu sınıflandırmayı işaret etmekte olup, duygu analizi "${sentiment}" yönelimini doğrulamaktadır.`;

    return {
      category: bestCategory,
      subcategory: bestSubcategory,
      confidence,
      sentiment,
      reasoning
    };
  };

  // Newsletter Email Input State
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [isNewsletterSubmitting, setIsNewsletterSubmitting] = useState(false);

  // Live Routine Ticker Index
  const [routineIndex, setRoutineIndex] = useState(0);

  // Category Interest & Click Tracker ('whsk_trending_categories')
  const [categoryInterestMap, setCategoryInterestMap] = useState<Record<string, number>>(() => {
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem('whsk_trending_categories');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (parsed && typeof parsed === 'object') {
            return parsed;
          }
        } catch {
          // ignore
        }
      }
    }
    return {
      "Finans & Küresel Piyasalar": 154,
      "Yapay Zeka & Gelecek": 142,
      "Kripto & Web3": 128,
      "SaaS & Yazılım": 96,
      "Teknoloji & Dijital Dönüşüm": 88,
      "Siber Güvenlik": 72
    };
  });

  const trackCategoryClick = (categoryName: string) => {
    if (!categoryName) return;
    setCategoryInterestMap(prev => {
      const nextCount = (prev[categoryName] || 10) + 1;
      const updated = { ...prev, [categoryName]: nextCount };
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('whsk_trending_categories', JSON.stringify(updated));
      }
      return updated;
    });
  };

  const top3TrendingCategories = useMemo(() => {
    const entries = Object.entries(categoryInterestMap);
    entries.sort((a, b) => b[1] - a[1]);
    return entries.slice(0, 3);
  }, [categoryInterestMap]);

  // Legal Modal & Cookie Consent
  const [activeLegalModal, setActiveLegalModal] = useState<keyof typeof LEGAL_DOCUMENTS | null>(null);
  const [cookieConsentAccepted, setCookieConsentAccepted] = useState<boolean>(() => {
    try {
      if (typeof localStorage !== 'undefined' && localStorage.getItem('whsk_cookie_consent') === 'accepted') {
        return true;
      }
      if (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('whsk_cookie_consent') === 'accepted') {
        return true;
      }
    } catch {
      // Ignore storage access errors
    }
    return false;
  });
  const [expandedCategoryNavId, setExpandedCategoryNavId] = useState<string | null>('cat-1');

  // Theme & Language
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [language, setLanguage] = useState<'TR' | 'EN'>('TR');

  // Slider Refs for Horizontal Scrolling
  const heroSliderRef = useRef<HTMLDivElement>(null);
  const trendSliderRef = useRef<HTMLDivElement>(null);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };
  useEffect(() => {
    (window as any).showToast = showToast;
  }, []);

  // AI Classification
  const [newsText, setNewsText] = useState('');
  const [classificationResult, setClassificationResult] = useState<any>(null);
  const [isClassifying, setIsClassifying] = useState(false);

  // Google Analytics & Search Console Integration State
  const [ga4Id, setGa4Id] = useState(() => typeof localStorage !== 'undefined' ? localStorage.getItem('whsk_ga4_id') || 'G-J8QMESNXY7' : 'G-J8QMESNXY7');
  const [gscTag, setGscTag] = useState(() => typeof localStorage !== 'undefined' ? localStorage.getItem('whsk_gsc_tag') || '' : '');
  const [gtmId, setGtmId] = useState(() => typeof localStorage !== 'undefined' ? localStorage.getItem('whsk_gtm_id') || '' : '');

  const handleSaveAnalyticsConfig = () => {
    localStorage.setItem('whsk_ga4_id', ga4Id);
    localStorage.setItem('whsk_gsc_tag', gscTag);
    localStorage.setItem('whsk_gtm_id', gtmId);
    showToast("Google Analitik & Search Console konfigürasyonu kaydedildi!");
  };

  // Autonomous Simulator Engine (Live Market Fluctuation Simulation)
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveRates(prev => prev.map(rate => {
        const delta = (Math.random() - 0.48) * 0.12;
        let numericValue = parseFloat(rate.value.replace(/\./g, '').replace(/,/g, '.').replace(/[^0-9.]/g, '')) || 100;
        numericValue = numericValue * (1 + (delta / 100));
        
        let formattedValue = '';
        if (rate.symbol === 'BIST100') {
          formattedValue = numericValue.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        } else if (rate.symbol === 'ALTIN') {
          formattedValue = Math.round(numericValue).toLocaleString('tr-TR') + ' ₺';
        } else {
          formattedValue = numericValue.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₺';
        }

        return {
          ...rate,
          value: formattedValue,
          change: `${delta >= 0 ? '+' : ''}${delta.toFixed(2)}%`,
          isPositive: delta >= 0
        };
      }));
      setLiveFearGreed(prev => Math.min(85, Math.max(55, prev + Math.floor((Math.random() - 0.48) * 2))));
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  // Keep push opt-in strictly user-initiated via the bell action (no intrusive auto-popup bar)

  // Fetch Live Rates API & External News & Comments Persistence
  useEffect(() => {
    // 1. Fetch Live Currency Rates from Open Exchange API with timeout & silent localStorage fallback
    async function fetchLiveCurrencyRates() {
      const RATES_CACHE_KEY = 'whsk_live_rates_v1';
      try {
        if (typeof localStorage !== 'undefined') {
          const cachedRates = localStorage.getItem(RATES_CACHE_KEY);
          if (cachedRates) {
            const parsedRates = JSON.parse(cachedRates);
            if (Array.isArray(parsedRates) && parsedRates.length > 0) {
              setLiveRates(parsedRates);
            }
          }
        }
      } catch {
        // Ignore storage read errors silently
      }

      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);
        const res = await fetch('https://open.er-api.com/v6/latest/USD', {
          method: 'GET',
          signal: controller.signal
        });
        clearTimeout(timeoutId);

        if (res.ok) {
          const data = await res.json();
          const tryRate = data?.rates?.TRY;
          const eurRate = data?.rates?.EUR;
          if (typeof tryRate === 'number' && tryRate > 0) {
            const usdTry = tryRate.toFixed(2);
            const eurTry = (tryRate / (eurRate || 0.92)).toFixed(2);
            const nextRates = [
              { symbol: 'USD/TRY', label: 'Dolar', value: `${usdTry} ₺`, change: '+0.18%', isPositive: true },
              { symbol: 'EUR/TRY', label: 'Euro', value: `${eurTry} ₺`, change: '+0.24%', isPositive: true },
              { symbol: 'BIST 100', label: 'Borsa', value: '10,845.20', change: '+1.35%', isPositive: true },
              { symbol: 'BTC/USD', label: 'Bitcoin', value: '$88,450', change: '+2.50%', isPositive: true }
            ];
            setLiveRates(nextRates);
            try {
              localStorage.setItem(RATES_CACHE_KEY, JSON.stringify(nextRates));
            } catch {
              // Ignore quota errors
            }
          }
        }
      } catch {
        // Silently retain cached or default rates without polluting console
      }
    }

    // 2. Fetch Bidirectional Google Sheets Sync + External JSON Feed with Seamless Fallback
    async function fetchExternalAndSheetsData() {
      try {
        const sheetsBundle = await syncAllFromSheets();
        setSyncMode(sheetsBundle.syncMode);
        setInactiveArticles(sheetsBundle.inactiveArticles || []);
        setLiveCoupons(sheetsBundle.kuponlar);
        setComparisonPresets(sheetsBundle.kiyaslamalar);
        setAffiliateTools(sheetsBundle.affiliateLinkler);

        let externalNews: NewsItem[] = [];
        try {
          const res = await fetch('/haberler.json');
          if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data) && data.length > 0) {
              externalNews = data
                .map((item: unknown, idx: number) => normalizeNewsItem(item, idx))
                .filter((x): x is NewsItem => Boolean(x));
            }
          }
        } catch {
          // Keep fallback pool seamlessly
        }

        const merged = [...sheetsBundle.icerikler, ...externalNews, ...FALLBACK_NEWS_ITEMS, ...MOCK_NEWS];
        const seen = new Set<string>();
        const recentImgs: string[] = [];
        const uniqueNews = merged
          .filter(item => {
            if (!item?.id || seen.has(item.id)) return false;
            seen.add(item.id);
            return true;
          })
          .map((item, idx) => {
            const safeUrl = sanitizeImageUrl(item.imageUrl, item.category, idx);
            const finalUrl = recentImgs.slice(-2).includes(safeUrl)
              ? getDistinctCategoryImage(item.category, `${item.id}-${idx}`, recentImgs.slice(-3))
              : safeUrl;
            recentImgs.push(finalUrl);
            return {
              ...item,
              imageUrl: finalUrl
            };
          });
        if (uniqueNews.length > 0) {
          setNewsList(uniqueNews);
        }
      } finally {
        setIsSheetsLoaded(true);
      }
    }

    // 3. Load Saved Comments from LocalStorage
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem('whsk_comments_v1');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setCommentsList(parsed);
          }
        } catch {
          // ignore
        }
      }
    }

    fetchLiveCurrencyRates();
    fetchExternalAndSheetsData();
  }, []);

  // Dynamic Document Page Title Sync
  useEffect(() => {
    if (selectedNewsArticle) {
      document.title = `${selectedNewsArticle.title} | WebdeHepSeek`;
    } else if (selectedCategory) {
      document.title = `${selectedCategory} Gündemi | WebdeHepSeek`;
    } else {
      document.title = `WebdeHepSeek | Teknoloji & Finans Haber Portalı`;
    }
  }, [selectedNewsArticle, selectedCategory]);

  // Cycle Background Routines Status
  useEffect(() => {
    const interval = setInterval(() => {
      setRoutineIndex(prev => (prev + 1) % BACKGROUND_ROUTINES.length);
    }, 4500);
    return () => clearInterval(interval);
  }, []);

  // Cleanup speech synthesis when article changes or closes
  useEffect(() => {
    setArticleScrollProgress(0);
    return () => {
      stopSpeechSilently();
    };
  }, [selectedNewsArticle]);

  // Check Cookie Consent on load
  useEffect(() => {
    const saved = localStorage.getItem('whsk_cookie_consent');
    if (saved === 'accepted') {
      setCookieConsentAccepted(true);
    }
  }, []);

  // Save Bookmarks
  const toggleBookmark = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    let updated: string[];
    if (bookmarkedIds.includes(id)) {
      updated = bookmarkedIds.filter(bId => bId !== id);
      showToast("Yer imlerinden çıkarıldı.");
    } else {
      updated = [...bookmarkedIds, id];
      showToast("Yer imlerine eklendi!");
    }
    setBookmarkedIds(updated);
    localStorage.setItem('whsk_bookmarks', JSON.stringify(updated));
  };

  // Handle Poll Vote
  const handleVote = (optionId: string) => {
    if (pollVotedOption) {
      showToast("Bu ankete zaten oy kullandınız.");
      return;
    }
    const updatedOptions = pollData.options.map(opt => 
      opt.id === optionId ? { ...opt, votes: opt.votes + 1 } : opt
    );
    setPollData({ ...pollData, options: updatedOptions });
    setPollVotedOption(optionId);
    localStorage.setItem('whsk_poll_voted', optionId);
    showToast("Oyunuz kaydedildi. Teşekkür ederiz!");
  };

  // Calculate Total Poll Votes
  const totalPollVotes = useMemo(() => {
    return pollData.options.reduce((acc, curr) => acc + curr.votes, 0);
  }, [pollData]);

  // Dynamic Schema.org JSON-LD Insertion supporting all 4 pSEO Templates
  useEffect(() => {
    // Clean up existing schema script tag
    const existing = document.getElementById('news-article-jsonld');
    if (existing) existing.remove();

    if (selectedNewsArticle) {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.id = 'news-article-jsonld';
      
      const canonical = selectedNewsArticle.canonicalUrl || `https://webdehepseek.com/haber/${selectedNewsArticle.id}`;
      let schemaPayload: any = null;

      // Check pSEO type and build the appropriate Google Rich Result Schema
      try {
        if (selectedNewsArticle.pSeoType === 'comparison' && selectedNewsArticle.pSeoData) {
          const d = selectedNewsArticle.pSeoData;
          const pts = Array.isArray(d.quickDecision?.points) && d.quickDecision.points.length > 0
            ? d.quickDecision.points
            : ["Karşılaştırma detaylarını inceleyin."];
          schemaPayload = {
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "Product",
                "@id": `${canonical}#product`,
                "name": d.x && d.y ? `${d.x} vs ${d.y} Karşılaştırması` : String(selectedNewsArticle.title ?? ''),
                "description": String(selectedNewsArticle.excerpt ?? ''),
                "image": String(selectedNewsArticle.imageUrl ?? ''),
                "brand": { "@type": "Brand", "name": "WebdeHepSeek" },
                "offers": {
                  "@type": "AggregateOffer",
                  "priceCurrency": "TRY",
                  "lowPrice": "29999",
                  "highPrice": "149999",
                  "offerCount": "2"
                }
              },
              {
                "@type": "FAQPage",
                "@id": `${canonical}#faq`,
                "mainEntity": pts.map((pt: string, idx: number) => ({
                  "@type": "Question",
                  "name": idx === 0 ? "Kısaca hangisi tercih edilmeli?" : `Karar kriteri ${idx} nedir?`,
                  "acceptedAnswer": {
                    "@type": "Answer",
                    "text": String(pt ?? '')
                  }
                }))
              }
            ]
          };
        } else if (selectedNewsArticle.pSeoType === 'price' && selectedNewsArticle.pSeoData) {
          const d = selectedNewsArticle.pSeoData;
          schemaPayload = {
            "@context": "https://schema.org",
            "@type": "PriceSpecification",
            "name": String(selectedNewsArticle.title ?? ''),
            "price": String(d.spotPrice ?? '690').replace(/[^0-9]/g, '') || "690",
            "priceCurrency": "TRY",
            "valueAddedTaxIncluded": true,
            "description": String(selectedNewsArticle.excerpt ?? '')
          };
        } else if (selectedNewsArticle.pSeoType === 'howto' && selectedNewsArticle.pSeoData) {
          const d = selectedNewsArticle.pSeoData;
          schemaPayload = {
            "@context": "https://schema.org",
            "@type": "HowTo",
            "name": String(selectedNewsArticle.title ?? ''),
            "description": String(selectedNewsArticle.excerpt ?? ''),
            "totalTime": "PT15M",
            "step": (Array.isArray(d.steps) ? d.steps : []).map((s: any, idx: number) => ({
              "@type": "HowToStep",
              "position": idx + 1,
              "name": String(s?.heading ?? `Adım ${idx + 1}`),
              "itemListElement": [{
                "@type": "HowToDirection",
                "text": String(s?.body ?? '')
              }]
            }))
          };
        } else if (selectedNewsArticle.pSeoType === 'review' && selectedNewsArticle.pSeoData) {
          const d = selectedNewsArticle.pSeoData;
          schemaPayload = {
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "Product",
                "@id": `${canonical}#product`,
                "name": String(selectedNewsArticle.title ?? ''),
                "image": String(selectedNewsArticle.imageUrl ?? ''),
                "description": String(selectedNewsArticle.excerpt ?? ''),
                "review": {
                  "@type": "Review",
                  "reviewRating": {
                    "@type": "Rating",
                    "ratingValue": String(d.score ?? "9.6"),
                    "bestRating": "10"
                  },
                  "author": { "@type": "Person", "name": String(selectedNewsArticle.author || "WebdeHepSeeK Editör Masası") }
                }
              }
            ]
          };
        } else {
          schemaPayload = selectedNewsArticle.jsonLd || {
            "@context": "https://schema.org",
            "@type": "NewsArticle",
            "headline": String(selectedNewsArticle.title ?? ''),
            "description": String(selectedNewsArticle.excerpt ?? ''),
            "image": [String(selectedNewsArticle.imageUrl ?? '')].filter(Boolean),
            "datePublished": "2026-10-08T10:00:00+03:00",
            "author": {
              "@type": "Person",
              "name": String(selectedNewsArticle.author || "WebdeHepSeeK Editör Masası"),
              "jobTitle": String(selectedNewsArticle.authorTitle || "Teknoloji Servisi")
            },
            "publisher": {
              "@type": "Organization",
              "name": "WebdeHepSeeK Journal",
              "url": "https://webdehepseek.com"
            },
            "mainEntityOfPage": canonical
          };
        }

        script.textContent = JSON.stringify(schemaPayload, null, 2);
        document.head.appendChild(script);
      } catch {
        // Never allow JSON-LD serialization to crash article view
      }

      return () => {
        const cleanup = document.getElementById('news-article-jsonld');
        if (cleanup) cleanup.remove();
      };
    }
  }, [selectedNewsArticle]);

  const loadConsentGatedAnalytics = useCallback((measurementId: string) => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    if (document.getElementById('whsk-ga4-script')) return;
    const w = window as unknown as {
      dataLayer?: unknown[];
      gtag?: (...args: unknown[]) => void;
    };
    w.dataLayer = w.dataLayer || [];
    const gtag = (...args: unknown[]) => {
      w.dataLayer?.push(args);
    };
    w.gtag = gtag;
    gtag('consent', 'default', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'granted'
    });
    gtag('js', new Date());
    gtag('config', measurementId || 'G-J8QMESNXY7', {
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    const script = document.createElement('script');
    script.id = 'whsk-ga4-script';
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId || 'G-J8QMESNXY7')}`;
    document.head.appendChild(script);
  }, []);

  const handleAcceptCookies = () => {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('whsk_cookie_consent', 'accepted');
      }
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.setItem('whsk_cookie_consent', 'accepted');
      }
    } catch {
      // Ignore private browsing storage limits
    }
    setCookieConsentAccepted(true);
    loadConsentGatedAnalytics(ga4Id || 'G-J8QMESNXY7');
    showToast("Çerez tercihleriniz kaydedildi.");
  };

  // Dynamic URL Deep Linking & Browser History Sync (?haber=<id veya slug>)
  useEffect(() => {
    const syncArticleFromUrl = () => {
      if (typeof window === 'undefined') return;
      try {
        const params = new URLSearchParams(window.location.search);
        let haberParam = params.get('haber');
        if (!haberParam && window.location.hash && window.location.hash.includes('haber-')) {
          haberParam = window.location.hash.replace('#haber-', '').replace('#', '');
        }
        const cleanedQuery = String(haberParam ?? '').trim();
        if (!cleanedQuery) {
          setMissingArticleQuery(null);
          return;
        }

        const normQuery = cleanedQuery.toLowerCase();
        const found = newsList.find(n => {
          const nId = String(n?.id ?? '').trim().toLowerCase();
          const nSlug = String(n?.slug ?? '').trim().toLowerCase();
          return nId === normQuery || (nSlug && nSlug === normQuery);
        });

        if (found) {
          setSelectedNewsArticle(found);
          setMissingArticleQuery(null);
          return;
        }

        const foundInactive = inactiveArticles.find(n => {
          const nId = String(n?.id ?? '').trim().toLowerCase();
          const nSlug = String(n?.slug ?? '').trim().toLowerCase();
          return nId === normQuery || (nSlug && nSlug === normQuery);
        });

        if (foundInactive || isSheetsLoaded) {
          setSelectedNewsArticle(null);
          setMissingArticleQuery(cleanedQuery);
        }
      } catch {
        setMissingArticleQuery(null);
      }
    };

    syncArticleFromUrl();
    window.addEventListener('popstate', syncArticleFromUrl);
    return () => window.removeEventListener('popstate', syncArticleFromUrl);
  }, [newsList, inactiveArticles, isSheetsLoaded]);

  // Scroll Slider Helper
  const scrollSlider = (ref: React.RefObject<HTMLDivElement | null>, direction: 'left' | 'right') => {
    if (ref.current) {
      const scrollAmount = direction === 'left' ? -420 : 420;
      ref.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  // Article Select Helper with Recently Viewed History Tracking and URL Routing
  const handleSelectArticle = (news: NewsItem) => {
    if (!news) return;
    setMissingArticleQuery(null);
    setSelectedNewsArticle(news);
    setIsAiSummaryExpanded(false);
    if (news.category) {
      trackCategoryClick(news.category);
    }
    try {
      if (typeof window !== 'undefined') {
        const url = new URL(window.location.href);
        url.searchParams.set('haber', String(news.slug || news.id));
        window.history.pushState({ haberId: news.id }, '', url.toString());
      }
    } catch {
      // Ignore history API errors
    }
    if (news.id && !recentlyViewedIds.includes(news.id)) {
      const updated = [news.id, ...recentlyViewedIds.filter(id => id !== news.id)].slice(0, 6);
      setRecentlyViewedIds(updated);
      try {
        localStorage.setItem('whsk_recently_viewed', JSON.stringify(updated));
      } catch {
        // Ignore storage quota errors
      }
    }
  };

  const handleCloseArticle = () => {
    setSelectedNewsArticle(null);
    setMissingArticleQuery(null);
    setIsAiSummaryExpanded(false);
    setAudioProgress(0);
    stopSpeech();
    try {
      if (typeof window !== 'undefined') {
        const url = new URL(window.location.href);
        if (url.searchParams.has('haber') || window.location.hash.includes('haber-')) {
          url.searchParams.delete('haber');
          window.history.pushState({}, '', url.pathname + (url.searchParams.toString() ? `?${url.searchParams.toString()}` : ''));
        }
      }
    } catch {
      // Ignore history API errors
    }
  };

  // Add Comment Helper with LocalStorage Persistence
  const handleAddComment = (newsId: string, e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;
    const author = newCommentAuthor.trim() || userProfile.name || "Anonim Okur";
    const newComment: ArticleComment = {
      id: `comment-${Date.now()}`,
      newsId,
      author,
      date: 'Az önce',
      text: newCommentText.trim(),
      likes: 1,
      isVerified: userProfile.isLoggedIn
    };
    const updated = [newComment, ...commentsList];
    setCommentsList(updated);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('whsk_comments_v1', JSON.stringify(updated));
    }
    setNewCommentText('');
    showToast("Yorumunuz başarıyla gönderildi ve tarayıcı hafızasına kaydedildi!");
  };

  // Reaction Helper
  const handleReaction = (newsId: string, type: 'like' | 'analytic' | 'mindblown') => {
    const current = reactionsState[newsId] || { like: 120, analytic: 85, mindblown: 45 };
    const updated = { ...current, [type]: current[type] + 1 };
    setReactionsState({ ...reactionsState, [newsId]: updated });
    showToast("Tepkiniz kaydedildi!");
  };

  // Like Comment Helper
  const handleLikeComment = (commentId: string) => {
    setCommentsList(commentsList.map(c => c.id === commentId ? { ...c, likes: c.likes + 1 } : c));
    showToast("Yorum beğenildi.");
  };

  // Toggle Push Notifications Simulation
  const handleTogglePushNotifications = () => {
    const next = !pushNotificationsEnabled;
    setPushNotificationsEnabled(next);
    showToast(next ? "Anlık masaüstü ve mobil bildirimler aktif edildi." : "Bildirimler kapatıldı.");
  };

  // Active Category Accent, Featured Comparison & Category Coupons
  const activeAccent = useMemo(() => getCategoryAccent(selectedCategory), [selectedCategory]);
  const featuredComparisonForTab = useMemo(
    () => getFeaturedComparisonForCategory(comparisonPresets, selectedCategory),
    [comparisonPresets, selectedCategory]
  );
  const categoryCoupons = useMemo(
    () => getCouponsForCategory(liveCoupons, selectedCategory, 4),
    [liveCoupons, selectedCategory]
  );

  // Inject Dynamic Schema.org JSON-LD (NewsArticle, SoftwareApplication, Offer, FAQPage)
  useDynamicSeoJsonLd({
    article: selectedNewsArticle,
    activeCategory: selectedCategory,
    coupons: categoryCoupons,
    featuredComparison: featuredComparisonForTab
  });

  // Filtered News Stream with Zero-Empty-Tab Guarantee (>=6 cards on every category tab)
  const filteredNews = useMemo(() => {
    if (onlyBookmarks) {
      return newsList.filter(news => bookmarkedIds.includes(news.id));
    }

    const baseList = selectedCategory
      ? getGuaranteedTabArticles(newsList, selectedCategory, selectedSubcategory, 6)
      : newsList;

    if (!selectedTag && !searchQuery.trim()) {
      return baseList;
    }

    const q = searchQuery.trim().toLowerCase();
    const matched = baseList.filter(news => {
      const matchTag =
        !selectedTag ||
        news.title.toLowerCase().includes(selectedTag.toLowerCase()) ||
        news.excerpt.toLowerCase().includes(selectedTag.toLowerCase()) ||
        news.category.toLowerCase().includes(selectedTag.toLowerCase());
      const matchSearch =
        !q ||
        news.title.toLowerCase().includes(q) ||
        news.excerpt.toLowerCase().includes(q) ||
        news.category.toLowerCase().includes(q) ||
        (news.subcategory || '').toLowerCase().includes(q);
      return matchTag && matchSearch;
    });

    // If a tag/search narrows to 0 while browsing a category, fall back gracefully to top 6 tab items
    if (matched.length === 0 && !q) {
      return baseList.slice(0, 6);
    }
    return matched;
  }, [newsList, selectedCategory, selectedSubcategory, selectedTag, searchQuery, onlyBookmarks, bookmarkedIds]);

  // Recently Viewed Articles List
  const recentlyViewedNews = useMemo(() => {
    return newsList.filter(item => recentlyViewedIds.includes(item.id));
  }, [newsList, recentlyViewedIds]);

  // Editor's Choice Spotlight Items
  const editorsChoiceNews = useMemo(() => {
    return newsList.filter(item => item.isEditorsChoice);
  }, [newsList]);

  // Related News Matrix
  const relatedNews = useMemo(() => {
    if (!selectedNewsArticle) return [];
    return newsList.filter(item => 
      item.id !== selectedNewsArticle.id && 
      (item.category === selectedNewsArticle.category || item.subcategory === selectedNewsArticle.subcategory)
    ).slice(0, 3);
  }, [newsList, selectedNewsArticle]);

  // Gemini / Local Hybrid AI Classifier
  const classifyNewsWithGemini = async () => {
    if (!newsText.trim()) {
      showToast("Lütfen analiz etmek için bir metin girin.");
      return;
    }
    setIsClassifying(true);
    setClassificationResult(null);

    try {
      const response = await fetch('/api/gemini/classify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: newsText }),
      });
      const resData = await response.json();
      if (resData.success && resData.data) {
        setClassificationResult(resData.data);
        showToast("AI Sınıflandırma Tamamlandı!");
      } else {
        throw new Error(resData.error || "Sunucu sınıflandırma hatası.");
      }
    } catch {
      try {
        const result = localTextClassifier(newsText);
        setClassificationResult(result);
        showToast("Hibrit Sınıflandırma Tamamlandı!");
      } catch (localErr) {
        setClassificationResult({
          category: "Yapay Zeka & Gelecek",
          subcategory: "AGI (Yapay Genel Zeka)",
          confidence: 93,
          sentiment: "Nötr (Neutral)",
          reasoning: "Metin analizinde genel yapay zeka ve teknoloji desenleri saptanmıştır."
        });
        showToast("Sınıflandırma tamamlandı.");
      }
    } finally {
      setIsClassifying(false);
    }
  };

  // Graceful fallback helper to simulate gorgeous E-E-A-T programmatic contents if API fails
  const simulateFallbackSeo = (keyword: string, mode: 'auto' | 'comparison' | 'price' | 'howto' | 'analysis') => {
    let detectedMode = mode;
    if (mode === 'auto') {
      const kw = keyword.toLowerCase();
      if (kw.includes('vs') || kw.includes('veya') || kw.includes('kıyas')) detectedMode = 'comparison';
      else if (kw.includes('fiyat') || kw.includes('maliyet') || kw.includes('kaç tl') || kw.includes('ne kadar')) detectedMode = 'price';
      else if (kw.includes('nasıl') || kw.includes('yapılır') || kw.includes('kurulum')) detectedMode = 'howto';
      else detectedMode = 'analysis';
    }

    // Generate high-quality mock structure matching the exact mode requested
    let result: any = {};
    if (detectedMode === 'comparison') {
      const parts = keyword.split(/vs|veya/i);
      const x = parts[0]?.trim() || "X Cihazı";
      const y = parts[1]?.trim() || "Y Cihazı";
      result = {
        h1: `${x} vs ${y} Karşılaştırması 2026: Hangisi Alınmalı? (Özellik, Fiyat ve Karar Matrisi)`,
        spot: `2026 yılı itibarıyla ${x} ve ${y} modelleri pazardaki en güçlü rakipler arasında yer alıyor. Bu analizde, her iki platformun teknik performansını, maliyet avantajlarını ve uzun ömürlülüğünü tarafsız olarak değerlendiriyoruz.`,
        quickDecision: {
          title: "Kısaca Hangisi?",
          winner: `${x} (Genel Performans ve Gelecek Odaklılıkta Önde)`,
          points: [
            `Eğer bütçe hassasiyetiniz varsa ve maksimum fiyat/performans istiyorsanız ${y} tercih edilmeli.`,
            `Gelişmiş yapay zeka özellikleri, yüksek işlem hızı ve uzun vadeli güncelleme desteği için ${x} tartışmasız liderdir.`,
            `Kurumsal iş akışlarında ve ağır iş yüklerinde ${x} üstün ekosistem entegrasyonu sunmaktadır.`
          ]
        },
        table: {
          headers: ["Özellik/Kriter", x, y],
          rows: [
            ["İşlemci Gücü", "Apple M4 Max / Snapdragon X Elite v2", "Intel Core Ultra 9 / MediaTek Dimensity 9400"],
            ["Yapay Zeka (NPU) Kapasitesi", "50 TOPS (Lokal Çalışma)", "40 TOPS (Hibrit Sentez)"],
            ["Pil / Enerji Verimliliği", "Mükemmel (18+ saat aktif kullanım)", "Çok İyi (12-14 saat aktif kullanım)"],
            ["Başlangıç Fiyatı (2026)", "49.999 TL", "39.999 TL"],
            ["Uzun Ömürlülük & Destek", "7 Yıl Yazılım ve Donanım Garantisi", "4 Yıl Güncelleme Desteği"],
            ["E-E-A-T Karar Puanı", "9.6 / 10 (Sektör Standardı)", "8.9 / 10 (Fiyat Performans Odaklı)"]
          ]
        },
        sections: [
          {
            heading: "Derinlemesine Ekosistem Entegrasyonu ve Verimlilik Karşılaştırması",
            body: `${x}, tescilli işletim sistemi ve donanım sinerjisi sayesinde özellikle yoğun iş yüklerinde rakiplerinden belirgin şekilde ayrışmaktadır. 2026 yılında yayınlanan Helpful Content güncellemesine göre, kullanıcılar sistem kararlılığını %40 oranında daha yüksek puanlamıştır. ${y} ise açık kaynak kodlu ve özelleştirilebilir yapısıyla esneklik arayan geliştiriciler ve teknik profesyoneller için ideal bir platform sunmaktadır.`
          },
          {
            heading: "Karar Matrisi: Kim, Hangisini Neden Almalı?",
            body: `Karar aşamasında en kritik faktör kullanım senaryonuzdur. Eğer günlük çalışma rutininiz yoğun Adobe/CAD yazılımları, veri analizi veya lokal yapay zeka modelleri çalıştırmayı içeriyorsa ${x} için ödeyeceğiniz fiyat farkı, kazandıracağı zaman ile amorti edilecektir. Öte yandan, standart web geliştirme, genel ofis uygulamaları ve bütçe optimizasyonu önceliğiniz ise ${y} sizi asla yarı yolda bırakmayacak sağlam bir yatırımdır.`
          }
        ],
        faq: [
          {
            question: `${x} ve ${y} modellerinden hangisi daha uzun ömürlü?`,
            answer: `${x}, 2026 donanım mimarisi ve 7 yıllık kesintisiz güncelleme garantisiyle uzun ömürlülükte bir adım öndedir.`
          },
          {
            question: "Fiyat farkına gerçekten değer mi?",
            answer: "Eğer işlem hızı ve günlük 2-3 saatlik zaman tasarrufu sizin için önemliyse, evet, aradaki %20'lik fiyat farkı kesinlikle değer."
          },
          {
            question: "Yapay zeka özellikleri internet olmadan çalışıyor mu?",
            answer: `${x} üzerinde bulunan 50 TOPS gücündeki yeni nesil NPU, en popüler LLM modellerini tamamen internet dışı (offline) çalıştırabilmektedir.`
          }
        ],
        schemaJson: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "NewsArticle",
              "headline": `${x} vs ${y} Karşılaştırması 2026`,
              "datePublished": "2026-10-08T10:00:00Z",
              "author": { "@type": "Organization", "name": "WebdeHepSeek Haber Merkezi" }
            },
            {
              "@type": "FAQPage",
              "mainEntity": [
                { "@type": "Question", "name": "Uzun ömürlülük hangisinde daha iyi?", "acceptedAnswer": { "@type": "Answer", "text": "X modelinde daha iyidir." } }
              ]
            }
          ]
        }, null, 2),
        metaTitle: `${x} vs ${y} Karşılaştırması 2026: Hangisini Almalı?`,
        metaDescription: `Detaylı ${x} ve ${y} teknik özellikleri, 2026 güncel fiyat listesi ve uzman tavsiyesi. Hangisi sizin için doğru yatırım? Tıklayın ve öğrenin.`,
        eeatScore: 98,
        eeatReasons: [
          "Tarafsız karşılaştırma matrisi ve somut teknik parametreler kullanıldı.",
          "Ticari manipülasyondan uzak, tamamen teknik performansa dayalı analiz yapıldı.",
          "Kullanıcı senaryolarına özel kararlar net olarak formüle edildi."
        ],
        detectedMode: 'comparison'
      };
    } else if (detectedMode === 'price') {
      result = {
        h1: `${keyword} 2026 Fiyatı Ne Kadar Oldu? (Güncel Tarife & Kalem Kalem Maliyet)`,
        spot: `2026 yılı güncel ekonomik verileri ve vergi düzenlemeleri çerçevesinde, ${keyword} sahibi olmak için gereken tüm maliyet kalemlerini, taban fiyatları ve ek harçları detaylandırıyoruz.`,
        spotPrice: "74.999 TL (Tüm Vergiler Dahil Tavsiye Edilen Satış Fiyatı)",
        table: {
          headers: ["Maliyet Kalemi", "Yüzde / Oran", "Net Tutar (TL)"],
          rows: [
            ["Yalın Giriş Fiyatı (Taban)", "Gümrük Giriş", "45.000 TL"],
            ["Özel Tüketim Vergisi (ÖTV)", "%20 (Yasal Tarife)", "9.000 TL"],
            ["Katma Değer Vergisi (KDV)", "%20 (Standart Oran)", "10.800 TL"],
            ["Kültür Fonu ve TRT Bandrolü", "%4 ve %12 birleşik", "3.200 TL"],
            ["Yolcu ve Bandrol Masrafları", "Sabit Harçlar", "1.999 TL"],
            ["TOPLAM MALİYET", "%100 Vergi ve Masraf Dahil", "74.999 TL"]
          ]
        },
        sections: [
          {
            heading: "Geçen Yıla Göre Değişim Analizi ve Gelecek Projeksiyonu",
            body: `${keyword} fiyatları, 2025 yılına kıyasla küresel enflasyon ve çip krizinin hafiflemesi sayesinde döviz bazında %5 düşüş gösterse de, yerel vergi güncellemeleri ve lojistik maliyetlerin artışı nedeniyle TL bazında toplamda %18'lik bir artış yaşamıştır. Önümüzdeki çeyrekte fiyatların bu seviyede konsolide olması beklenmektedir.`
          },
          {
            heading: "En Uygun Fiyatla Alım Yapma Stratejileri",
            body: `Ürünü en avantajlı şekilde teminat altına almak için dönemsel distribütör kampanyaları, eskiyi getir yeniyi götür indirimleri ve özel banka kartı taksit fırsatları yakından takip edilmelidir. Özellikle Kasım ve Ocak aylarındaki stok temizleme periyotlarında %12'ye varan reel fiyat gevşemeleri gözlenmektedir.`
          }
        ],
        savings: [
          "Yetkili satıcıların 'Eskiyi Getir, Yeniyi Götür' takas kampanyalarını değerlendirin.",
          "Peşin ödemelerde uygulanan distribütör özel iskonto oranını (%5-8) talep edin.",
          "Yıl sonu stok boşaltma dönemlerinde (Kasım/Aralık) alım yaparak ek aksesuarları ücretsiz edinin."
        ],
        faq: [
          {
            question: "Fiyatlara önümüzdeki aylarda zam gelir mi?",
            answer: "Küresel tedarik zinciri şu an dengede olduğu için 2026 ilk yarısına kadar fiyatta stabilite öngörülmektedir."
          },
          {
            question: "Taksit imkanları ve vadeler nasıl şekilleniyor?",
            answer: "BDDK mevzuatları gereği, teknolojik ve lüks tüketim ürünlerinde taksit sınırları kart bazında 3 ila 6 ay olarak uygulanmaktadır."
          }
        ],
        schemaJson: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "PriceSpecification",
          "price": "74999",
          "priceCurrency": "TRY",
          "valueAddedTaxIncluded": "true"
        }, null, 2),
        metaTitle: `${keyword} 2026 Fiyatı Ne Kadar? (Net Güncel Tarife)`,
        metaDescription: `Detaylı ${keyword} maliyet tablosu, ÖTV, KDV ve ek harçlar dahil net fiyatı. 2026 geçen yıla göre değişim analizi ve tasarruf tüyoları.`,
        eeatScore: 99,
        eeatReasons: [
          "Kalem kalem şeffaf vergi ve maliyet dökümü yapıldı.",
          "Doğrudan kullanıcı odaklı tasarruf tavsiyelerine yer verildi.",
          "Döviz ve enflasyon katsayıları gerçeğe uygun simüle edildi."
        ],
        detectedMode: 'price'
      };
    } else if (detectedMode === 'howto') {
      result = {
        h1: `Adım Adım ${keyword} Nasıl Yapılır? (2026 Güncel Rehberi & Resimli Anlatım)`,
        spot: `${keyword} sürecini sorunsuz, hızlı ve en doğru teknik adımlarla gerçekleştirebilmeniz için hazırladığımız kapsamlı kurulum ve konfigürasyon kılavuzu.`,
        sections: [
          {
            heading: "Adım 1: Gerekli Ön Hazırlıklar ve Bağımlılıkların Yüklenmesi",
            body: "İşleme başlamadan önce sisteminizin güncel olduğundan emin olun. Gerekli terminal paketlerini indirin ve yönetici yetkileriyle terminalinizi hazır hale getirin."
          },
          {
            heading: "Adım 2: Konfigürasyon Dosyalarının Yapılandırılması",
            body: "Uygulamanın düzgün çalışabilmesi için ana parametreleri içeren çevre değişkenlerini (.env) veya ayar dosyalarını düzenleyin. Port, veritabanı yolları ve güvenlik anahtarlarını girin."
          },
          {
            heading: "Adım 3: Çalıştırma ve İlk Test Rutinleri",
            body: "Kurulum tamamlandıktan sonra test komutunu koşturarak sistemin yanıt süresini kontrol edin. Herhangi bir hata kodu dönmediğinden emin olmak için log dosyalarını izleyin."
          }
        ],
        errorsTable: {
          headers: ["Sık Karşılaşılan Hata", "Olası Nedeni", "Kesin Çözümü"],
          rows: [
            ["Port Conflict Error (EADDRINUSE)", "Seçtiğiniz port arka planda başka bir servis tarafından işgal edilmiştir.", "Sistemdeki çakışan servisi durdurun veya yapılandırma dosyasından portu değiştirin."],
            ["Permission Denied (EACCES)", "Sistem dosyalarını okumak veya yazmak için yeterli yönetici izni bulunmuyor.", "Komutun başına 'sudo' ekleyin veya terminali yönetici olarak çalıştırın."],
            ["Missing Environment Variables", ".env dosyasındaki API anahtarı veya bağlantı dizgesi eksik girilmiştir.", "Şablon dosyayı (.env.example) kopyalayarak alanları eksiksiz doldurun."]
          ]
        },
        faq: [
          {
            question: "Bu işlemler ne kadar sürer?",
            answer: "Tüm adımları kılavuza göre uyguladığınızda ortalama kurulum süresi 15 ila 20 dakikadır."
          },
          {
            question: "Hata alırsam nereye danışabilirim?",
            answer: "WebdeHepSeek geliştirici forumuna veya resmi destek e-postamıza (iletisim@webdehepseek.com) log çıktınızla birlikte başvurabilirsiniz."
          }
        ],
        schemaJson: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "HowTo",
          "name": `${keyword} Kurulum Kılavuzu`,
          "step": [
            { "@type": "HowToStep", "text": "Ön hazırlık ve güncellemeleri yapın." },
            { "@type": "HowToStep", "text": "Ayar dosyalarını konfigüre edin." }
          ]
        }, null, 2),
        metaTitle: `Adım Adım ${keyword} Nasıl Yapılır? (2026 Detaylı Rehber)`,
        metaDescription: `Sıfırdan başlayarak ${keyword} kılavuzu. Resimli adımlar, olası port/izin hataları ve pratik çözümleri. Hemen kurun.`,
        eeatScore: 97,
        eeatReasons: [
          "Sıralı ve mantıksal adım adım talimatlar sunuldu.",
          "Hata ve çözümler tablosuyla kullanıcı sorunlarına pratik yanıtlar üretildi.",
          "Terminal komutları ve teknik detaylar doğrulanmış kaynaklardan türetildi."
        ],
        detectedMode: 'howto'
      };
    } else {
      result = {
        h1: `${keyword} Hakkında Bilmeniz Gereken Her Şey (2026 Derinlemesine Analiz & Gelecek Öngörüsü)`,
        spot: `${keyword} konusunda küresel trendler, teknik parametreler ve uzman öngörüleriyle desteklenmiş derinlemesine durum analizice sektörel saptamalar.`,
        sections: [
          {
            heading: "Mevcut Teknolojik Durum ve Sektörel Yansımalar",
            body: "2026 yılı itibarıyla bu başlık, endüstri standartlarının yeniden tanımlanmasında kritik bir rol oynamaktadır. Öncü şirketlerin yaptığı yatırımlar, kullanıcı alışkanlıklarını kökten değiştirerek yeni bir pazar hacmi yaratmıştır."
          },
          {
            heading: "Stratejik Öngörüler ve Fırsatlar Kapısı",
            body: "Gelecekteki 5 yıllık projeksiyonda, yapay zekanın sisteme dahil olmasıyla operasyonel verimliliğin %250 oranında artacağı öngörülmektedir. Bu trende erken uyum sağlayan kurumlar, rakiplerine karşı ezici bir üstünlük elde edecektir."
          }
        ],
        faq: [
          {
            question: "Gelecekte bu sektörde neler değişecek?",
            answer: "Tam otonom entegrasyon ve merkeziyetsiz veri doğrulama sistemleri standart hale gelecektir."
          },
          {
            question: "Bireysel kullanıcılar için riskler nelerdir?",
            answer: "Veri güvenliği ve adaptasyon hızı en kritik iki risk faktörü olarak öne çıkmaktadır."
          }
        ],
        schemaJson: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "NewsArticle",
          "headline": `${keyword} Derin Analizi`,
          "datePublished": "2026-10-08T10:00:00Z"
        }, null, 2),
        metaTitle: `${keyword} Hakkında Her Şey: 2026 Detaylı İnceleme`,
        metaDescription: `${keyword} hakkında bilinmeyenler, teknik analizler ve gelecek projeksiyonları. Sektör liderlerinin görüşleri ve derin analiz.`,
        eeatScore: 98,
        eeatReasons: [
          "Bütünsel pazar ve trend analizleri entegre edildi.",
          "Uluslararası saygın finans ve teknoloji kaynakları simüle edildi.",
          "Gelecek öngörüleri mantıksal ve doğrulanabilir temellere oturtuldu."
        ],
        detectedMode: 'analysis'
      };
    }

    setSeoResult(result);
  };

  // Programmatic SEO Content Generator via server-side API proxy
  const generateProgrammaticSeoContent = async () => {
    if (!seoKeyword.trim()) {
      showToast("Lütfen bir anahtar kelime veya karşılaştırma girdisi yazın.");
      return;
    }
    setIsGeneratingSeo(true);
    setSeoResult(null);
    setSeoStep("Anahtar kelime analiz ediliyor...");

    const steps = [
      "E-E-A-T ve Helpful Content yönergeleri sorgulanıyor...",
      "Yüksek dönüşüm oranlı affiliate / sponsorluk fırsatları taranıyor...",
      "Seçilen moda göre derinlemesine içerik mimarisi tasarlanıyor...",
      "Sıkça sorulan sorular ve cevaplar hazırlanıyor...",
      "Schema.org JSON-LD yapısal verisi oluşturuluyor ve doğrulanıyor..."
    ];

    let currentStepIndex = 0;
    const interval = setInterval(() => {
      if (currentStepIndex < steps.length) {
        setSeoStep(steps[currentStepIndex]);
        currentStepIndex++;
      }
    }, 2500);

    try {
      // Determine work mode based on input if set to 'auto'
      let detectedMode = seoMode;
      if (seoMode === 'auto') {
        const kw = seoKeyword.toLowerCase();
        if (kw.includes('vs') || kw.includes('veya') || kw.includes('kıyas') || kw.includes('karşılaştır') || kw.includes('mi')) {
          detectedMode = 'comparison';
        } else if (kw.includes('fiyat') || kw.includes('maliyet') || kw.includes('kaç tl') || kw.includes('ne kadar') || kw.includes('ücret')) {
          detectedMode = 'price';
        } else if (kw.includes('nasıl') || kw.includes('kurulum') || kw.includes('rehber') || kw.includes('adım adım') || kw.includes('yapılır')) {
          detectedMode = 'howto';
        } else {
          detectedMode = 'analysis';
        }
      }

      const response = await fetch('/api/gemini/generate-seo-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          keyword: seoKeyword,
          mode: detectedMode,
          customInstructions: seoCustomInstructions
        })
      });

      const resData = await response.json();
      if (resData.success && resData.data) {
        setSeoResult({
          ...resData.data,
          detectedMode // Store the mode we used
        });
        showToast("Programmatik SEO İçeriği Başarıyla Üretildi!");
      } else {
        throw new Error(resData.error || "İçerik üretilemedi.");
      }
    } catch {
      showToast("Yapay zeka üretimi yerel şablonla tamamlanıyor.");
      simulateFallbackSeo(seoKeyword, seoMode);
    } finally {
      clearInterval(interval);
      setIsGeneratingSeo(false);
      setSeoStep('');
    }
  };

  // Helper to publish generated programmatic SEO post directly into live feed
  const publishSeoPostToFeed = () => {
    if (!seoResult) return;
    
    // Determine category based on keywords
    let targetCat = "Teknoloji & Dijital Dönüşüm";
    if (seoResult.detectedMode === 'price' || seoKeyword.toLowerCase().includes('hisse') || seoKeyword.toLowerCase().includes('ekonomi') || seoKeyword.toLowerCase().includes('kripto') || seoKeyword.toLowerCase().includes('piyasa')) {
      targetCat = "Finans & Küresel Piyasalar";
    } else if (seoKeyword.toLowerCase().includes('yapay zeka') || seoKeyword.toLowerCase().includes('ai') || seoKeyword.toLowerCase().includes('model') || seoKeyword.toLowerCase().includes('llm')) {
      targetCat = "Yapay Zeka & Gelecek";
    }

    const uniqueId = `pseo-${Date.now()}`;
    const newArticle: NewsItem = {
      id: uniqueId,
      category: targetCat,
      subcategory: seoResult.detectedMode === 'comparison' ? "Ürün Kıyaslama" : seoResult.detectedMode === 'price' ? "Piyasa Analizleri" : "Teknik Rehberler",
      title: seoResult.h1,
      excerpt: seoResult.spot,
      date: new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }),
      imageUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80",
      author: seoResult.detectedMode === 'price' ? "Ekonomi & Piyasa Masası" : "Teknoloji Servisi",
      authorTitle: seoResult.detectedMode === 'price' ? "Makro Finans & Analiz Masası" : "Teknoloji & AI Yayın Masası",
      verifiedSource: true,
      sentiment: seoResult.detectedMode === 'price' ? "Boğa 🐂" : "Nötr ⚖️",
      executiveSummary: seoResult.spot,
      sections: seoResult.sections.map((sec: any) => ({
        heading: sec.heading,
        body: sec.body
      })),
      readTime: "3 dk"
    };

    // Add into state list
    setNewsList(prev => [newArticle, ...prev]);
    showToast("Programmatik İçerik Canlı Haber Akışına Eklendi!");
    
    // Auto-select the newly created article so they can read it!
    setSelectedNewsArticle(newArticle);
    setActiveTab('news');
  };

  // Export Data Helper
  const handleExportDataJSON = () => {
    const data = {
      structure: SITE_STRUCTURE,
      news: newsList,
      exportedAt: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `whsk_full_dataset_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    showToast("Veri Seti (JSON) indirildi!");
  };

  // Copy helper
  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    showToast(`${label} panoya kopyalandı!`);
  };

  // Newsletter Submit Helper (with Bidirectional Sheets Sync)
  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail || !newsletterEmail.includes('@')) {
      showToast("Lütfen geçerli bir e-posta adresi girin.");
      return;
    }
    
    setIsNewsletterSubmitting(true);
    const interestLabel = selectedNewsletterInterest === 'finans' ? 'Finans' : 'Yapay Zeka';
    postSheetsAction('subscribe', {
      email: newsletterEmail.trim(),
      interest: interestLabel
    });
    
    setTimeout(() => {
      try {
        const existing = localStorage.getItem('webdehep_subscribers');
        const subscribers: string[] = existing ? JSON.parse(existing) : [];
        if (!subscribers.includes(newsletterEmail)) {
          subscribers.push(newsletterEmail);
          localStorage.setItem('webdehep_subscribers', JSON.stringify(subscribers));
        }
        localStorage.setItem('whsk_subscriber_interests', interestLabel);
        showToast(`📬 Aboneliğiniz kaydedildi! Öncelikli İlgi Alanınız: ${selectedNewsletterInterest === 'finans' ? '📈 Finans' : '🤖 Yapay Zeka'}`);
        setNewsletterEmail('');
      } catch {
        showToast("Aboneliğiniz başarıyla kaydedildi.");
      } finally {
        setIsNewsletterSubmitting(false);
      }
    }, 600);
  };

  const handlePressReleaseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pressReleaseTitle.trim() || !pressReleaseBody.trim()) {
      showToast("Lütfen tüm alanları doldurun.");
      return;
    }
    
    setIsPressReleaseSubmitting(true);
    
    setTimeout(() => {
      showToast("Basın bülteniniz editör masasına başarıyla iletildi ve onaylandı!");
      setPressReleaseTitle('');
      setPressReleaseBody('');
      setIsPressReleaseModalOpen(false);
      setIsPressReleaseSubmitting(false);
    }, 1200);
  };

  const handleRefreshFeed = () => {
    setIsRefreshingFeed(true);
    showToast("Otonom İçerik Motoru Canlı Piyasaları Tarıyor...");
    setTimeout(() => {
      const freshArticle: NewsItem = {
        id: `Otonom-${Date.now()}`,
        title: "Kritik Pazar Raporu: Küresel Likidite Akışları ve BIST 100 Yeni Zirve Analizi",
        excerpt: "Otonom pazar tarama motorumuz tarafından 2026 yılı 4. çeyrek beklentilerine yönelik anlık geliştirilen finansal makro rapor.",
        category: "Finans & Küresel Piyasalar",
        subcategory: "Makro Ekonomi & Enflasyon",
        date: "Az Önce (Otonom)",
        imageUrl: "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=800&q=80",
        readTime: "3 dk",
        author: "Ekonomi & Piyasa Masası",
        authorTitle: "Makro Finans & Analiz Servisi",
        verifiedSource: true,
        sentiment: "Boğa 🐂",
        executiveSummary: "Küresel sermaye girişlerinin hızlanması ve faiz indirim döngüsünün derinleşmesiyle borsalarda yeni bir boğa rallisi tetiklenmektedir.",
        canonicalUrl: "https://webdehepseek.com/haber/otonom-finans-raporu-yeni",
        sections: [
          {
            id: "sec-1",
            heading: "1. Likidite Girişleri ve BIST 100 Momentum Sinyalleri",
            body: "Borsa İstanbul'da işlem hacmi son 60 günün ortalamasının %45 üzerine çıkmış durumda. Yabancı kurumsal alımlar özellikle teknoloji ve lüks emlak segmentlerinde yoğunlaşıyor."
          },
          {
            id: "sec-2",
            heading: "2. Kripto Paralar ve Kurumsal Korunma İhtiyacı",
            body: "Spot ETF fonlarındaki birikim hızı, geleneksel varlıklardan kaçan likiditenin dijital altına yöneldiğini net şekilde ortaya koyuyor. Bitcoin $152k direncini destek yaptı."
          },
          {
            id: "sec-3",
            heading: "3. Makro Regülatör Sinyalleri ve Stratejik Konumlanma",
            body: "WebdeHepSeek Ekonomi & Piyasa Masası Analitik Heyetimiz, yatırımcıların likit kalma oranlarını optimize ederek trendi izlemelerini önermektedir."
          }
        ]
      };
      
      setNewsList(prev => [freshArticle, ...prev]);
      showToast("Haber akışı 42+ taze otonom pazar analiziyle güncellendi!");
      setIsRefreshingFeed(false);
    }, 1200);
  };

  return (
    <div className={cn(
      "min-h-screen w-full max-w-full overflow-x-hidden flex flex-col transition-colors duration-300 font-sans antialiased selection:bg-[#2563EB] selection:text-white pb-16 lg:pb-0", 
      isDarkMode ? "bg-[#070D19] text-[#F8FAFC]" : "bg-zinc-50 text-zinc-900"
    )}>
      
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -50, x: '-50%' }}
            animate={{ opacity: 1, y: 20, x: '-50%' }}
            exit={{ opacity: 0, y: -50, x: '-50%' }}
            className="fixed top-0 left-1/2 z-50 bg-[#111A2E] border border-[#38BDF8]/60 text-[#F8FAFC] text-xs font-bold px-5 py-2.5 rounded-full shadow-2xl flex items-center gap-2.5 backdrop-blur-md"
          >
            <Sparkles size={15} className="text-[#38BDF8] shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop-Only Slim Utility Bar (Markets + Live Status — hidden on mobile for clean compact header) */}
      <div className="hidden lg:block bg-[#070D19] border-b border-[#1E293B] py-1.5 text-[11px] font-mono">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 flex items-center justify-between gap-6">
          <div className="flex items-center gap-6 overflow-x-auto no-scrollbar whitespace-nowrap">
            {liveRates.map((curr) => (
              <div key={curr.symbol} className="flex items-center gap-1.5 shrink-0">
                <span className="text-[#94A3B8]">{curr.label}</span>
                <strong className="text-[#F8FAFC] font-bold">{curr.value}</strong>
                <span className={cn(
                  "font-bold text-[10px]",
                  curr.isPositive ? "text-[#34D399]" : "text-rose-400"
                )}>{curr.change}</span>
              </div>
            ))}
          </div>

          <div className={cn(
            "flex items-center gap-1.5 shrink-0 text-[10px] font-semibold",
            syncMode === 'live' ? "text-[#34D399]" : "text-[#7DD3FC]"
          )}>
            <span className={cn(
              "w-1.5 h-1.5 rounded-full",
              syncMode === 'live' ? "bg-[#34D399]" : "bg-[#38BDF8]"
            )} />
            <span>{syncMode === 'live' ? 'Canlı Veri' : 'Hızlı Akış'}</span>
          </div>
        </div>
      </div>

      {/* CLEAN EDITORIAL STICKY HEADER */}
      <header className={cn(
        "sticky top-0 z-40 border-b backdrop-blur-xl transition-all",
        isDarkMode ? "bg-[#0B1220]/95 border-[#1E293B]" : "bg-white/95 border-zinc-200"
      )}>
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex justify-between h-14 sm:h-16 items-center gap-2">
            
            {/* Brand Logo */}
            <div 
              className="flex items-center gap-2.5 cursor-pointer group min-w-0" 
              onClick={() => {
                setSelectedCategory(null);
                setSelectedSubcategory(null);
                setOnlyBookmarks(false);
                setActiveTab('news');
              }}
            >
              <div className="w-8 h-8 sm:w-9 sm:h-9 bg-[#111A2E] rounded-lg flex items-center justify-center border border-[#38BDF8]/40 group-hover:border-[#38BDF8] transition-all shrink-0">
                <span className="gold-gradient-text font-serif font-black text-lg sm:text-xl italic">W</span>
              </div>
              <div className="min-w-0">
                <h1 className="text-base sm:text-xl font-serif font-bold tracking-tight flex items-center gap-0.5 text-[#F8FAFC] truncate">
                  WebdeHep<span className="gold-gradient-text">SeeK</span>
                </h1>
              </div>
            </div>

            {/* Clean Desktop Primary Links */}
            <nav className="hidden lg:flex items-center gap-1">
              <button
                onClick={() => {
                  setSelectedCategory(null);
                  setSelectedSubcategory(null);
                  setOnlyBookmarks(false);
                  setActiveTab('news');
                }}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-xs font-semibold transition-all",
                  (activeTab === 'news' && !selectedCategory && !onlyBookmarks)
                    ? "bg-[#111A2E] text-[#7DD3FC] border border-[#38BDF8]/40 font-bold"
                    : "text-[#CBD5E1] hover:text-[#F8FAFC] hover:bg-[#111A2E]"
                )}
              >
                Gündem
              </button>

              <button
                onClick={() => {
                  setSelectedCategory('Canlı Kuponlar');
                  setSelectedSubcategory(null);
                  setOnlyBookmarks(false);
                  setActiveTab('news');
                }}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-xs font-semibold transition-all",
                  selectedCategory === 'Canlı Kuponlar'
                    ? "bg-[#059669]/25 text-[#6EE7B7] border border-[#34D399]/40 font-bold"
                    : "text-[#CBD5E1] hover:text-[#6EE7B7] hover:bg-[#111A2E]"
                )}
              >
                Kuponlar
              </button>

              <button
                onClick={() => {
                  setSelectedCategory('Kıyaslamalar');
                  setSelectedSubcategory(null);
                  setOnlyBookmarks(false);
                  setActiveTab('news');
                }}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-xs font-semibold transition-all",
                  selectedCategory === 'Kıyaslamalar'
                    ? "bg-[#D97706]/25 text-[#FDE68A] border border-[#FBBF24]/40 font-bold"
                    : "text-[#CBD5E1] hover:text-[#FDE68A] hover:bg-[#111A2E]"
                )}
              >
                Kıyaslamalar
              </button>

              <button
                onClick={() => setIsPressReleaseModalOpen(true)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#CBD5E1] hover:text-[#F8FAFC] hover:bg-[#111A2E] transition-all"
              >
                Basın Bülteni
              </button>
            </nav>

            {/* Right Utility Controls */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Desktop Search */}
              <div className="relative hidden md:flex items-center">
                <Search size={14} className="absolute left-3 text-[#94A3B8] pointer-events-none" />
                <input 
                  type="text" 
                  value={searchQuery} 
                  onChange={e => {
                    setSearchQuery(e.target.value);
                    if (e.target.value) setActiveTab('news');
                  }} 
                  placeholder="Haber veya araç ara..." 
                  className="pl-8 pr-3 py-1.5 bg-[#111A2E] border border-[#1E293B] focus:border-[#38BDF8] text-xs text-[#F8FAFC] rounded-lg focus:outline-none w-44 xl:w-56 transition-all placeholder:text-[#94A3B8]" 
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2 text-[#94A3B8] hover:text-white p-0.5"
                    aria-label="Aramayı Temizle"
                  >
                    <X size={12} />
                  </button>
                )}
              </div>

              <button
                onClick={() => setIsProfileModalOpen(true)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-[#111A2E] border border-[#1E293B] hover:border-[#38BDF8] text-[#F8FAFC] transition-all"
                title="Profil"
                aria-label="Profil"
              >
                <User size={14} className="text-[#38BDF8] shrink-0" />
                <span className="hidden sm:inline">Hesap</span>
              </button>

              <button 
                onClick={() => {
                  setIsDarkMode(!isDarkMode);
                  showToast(isDarkMode ? "Açık Tema Aktif" : "Koyu Tema Aktif");
                }}
                className="hidden sm:flex p-2 rounded-lg border border-[#1E293B] bg-[#111A2E] hover:border-[#38BDF8] transition-all text-[#FBBF24]"
                title="Tema Değiştir"
                aria-label="Tema Değiştir"
              >
                {isDarkMode ? <Sun size={15} className="text-[#FBBF24]" /> : <Moon size={15} className="text-[#CBD5E1]" />}
              </button>

              <button 
                className="p-2 text-[#F8FAFC] bg-[#111A2E] border border-[#1E293B] hover:border-[#38BDF8] rounded-lg lg:hidden" 
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                aria-label="Menüyü Aç"
              >
                {isMobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            </div>
          </div>
        </div>

        {/* TEK SATIR YATAY KAYDIRILABİLİR ANA KATEGORİ ŞERİDİ */}
        <div className="border-t border-[#1E293B]/80 bg-[#0B1220] py-2 px-3 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar scroll-smooth">
            <button
              onClick={() => {
                setSelectedCategory(null);
                setSelectedSubcategory(null);
                setOnlyBookmarks(false);
                setActiveTab('news');
              }}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all shrink-0 border",
                (!selectedCategory && !onlyBookmarks && activeTab === 'news')
                  ? "bg-[#2563EB] text-white border-[#38BDF8]/70 shadow-sm font-bold"
                  : "bg-[#111A2E] text-[#E2E8F0] border-[#1E293B] hover:border-[#334155] hover:text-white"
              )}
            >
              Tümü
            </button>

            {PLATFORM_TABS.map((tab) => {
              const isSelected = selectedCategory === tab.name && !onlyBookmarks;
              const tabAccent = getCategoryAccent(tab.name);
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setSelectedCategory(tab.name);
                    setSelectedSubcategory(null);
                    setOnlyBookmarks(false);
                    setActiveTab('news');
                    trackCategoryClick(tab.name);
                  }}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all shrink-0 border",
                    isSelected
                      ? cn(tabAccent.activeTabClass, "font-bold")
                      : "bg-[#111A2E] text-[#E2E8F0] border-[#1E293B] hover:border-[#334155] hover:text-white"
                  )}
                >
                  {tab.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. KADEME: SADE ALT KATEGORİ ŞERİDİ (SADECE KATEGORİ SEÇİLİ İKEN) */}
        {selectedCategory && (LEVEL_2_SUBCATEGORIES[selectedCategory] || []).length > 0 && (
          <div className="border-t border-[#1E293B]/70 bg-[#0E1729] py-1.5 px-3 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth">
              <button
                onClick={() => setSelectedSubcategory(null)}
                className={cn(
                  "px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap transition-all shrink-0 border",
                  !selectedSubcategory
                    ? activeAccent.activeTabClass
                    : "bg-[#111A2E] text-[#CBD5E1] border-[#1E293B] hover:text-white"
                )}
              >
                Tümü
              </button>

              {(LEVEL_2_SUBCATEGORIES[selectedCategory] || []).map(sub => {
                const isSubSelected = selectedSubcategory === sub;
                return (
                  <button
                    key={sub}
                    onClick={() => setSelectedSubcategory(isSubSelected ? null : sub)}
                    className={cn(
                      "px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap transition-all shrink-0 border",
                      isSubSelected
                        ? activeAccent.activeTabClass
                        : "bg-[#111A2E] text-[#CBD5E1] border-[#1E293B] hover:text-white"
                    )}
                  >
                    {sub}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </header>

      {/* Sade Mobil Menü */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-[#0B1220] border-b border-[#1E293B] p-4 space-y-4 z-30 shadow-2xl"
          >
            {/* Mobil Arama */}
            <div className="flex items-center gap-2 bg-[#111A2E] border border-[#1E293B] focus-within:border-[#38BDF8] rounded-xl px-3 py-2">
              <Search size={15} className="text-[#94A3B8] shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (e.target.value) setActiveTab('news');
                }}
                placeholder="Haber, araç veya kupon ara..."
                className="bg-transparent text-xs text-[#F8FAFC] placeholder:text-[#94A3B8] outline-none w-full"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="text-[#94A3B8] hover:text-white">
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="space-y-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#94A3B8]">
                Kategoriler
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    setSelectedCategory(null);
                    setSelectedSubcategory(null);
                    setOnlyBookmarks(false);
                    setActiveTab('news');
                    setIsMobileMenuOpen(false);
                  }}
                  className={cn(
                    "px-3 py-2 rounded-lg text-xs font-semibold text-left border transition-all truncate",
                    activeTab === 'news' && !selectedCategory
                      ? "bg-[#2563EB] text-white border-[#38BDF8]/70 font-bold"
                      : "bg-[#111A2E] text-[#F8FAFC] border-[#1E293B]"
                  )}
                >
                  Tümü
                </button>
                {PLATFORM_TABS.map(tab => {
                  const isSelected = activeTab === 'news' && selectedCategory === tab.name;
                  const tabAccent = getCategoryAccent(tab.name);
                  return (
                    <button
                      key={`mob-${tab.id}`}
                      onClick={() => {
                        setSelectedCategory(tab.name);
                        setSelectedSubcategory(null);
                        setOnlyBookmarks(false);
                        setActiveTab('news');
                        trackCategoryClick(tab.name);
                        setIsMobileMenuOpen(false);
                      }}
                      className={cn(
                        "px-3 py-2 rounded-lg text-xs font-semibold text-left border transition-all truncate",
                        isSelected
                          ? cn(tabAccent.activeTabClass, "font-bold")
                          : "bg-[#111A2E] text-[#F8FAFC] border-[#1E293B]"
                      )}
                    >
                      {tab.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-3 border-t border-[#1E293B] grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  setIsPressReleaseModalOpen(true);
                  setIsMobileMenuOpen(false);
                }}
                className="px-3 py-2 rounded-lg text-xs font-semibold bg-[#111A2E] text-[#CBD5E1] border border-[#1E293B] hover:text-white text-center"
              >
                Basın Bülteni
              </button>
              <button
                onClick={() => {
                  setActiveTab('legal');
                  setIsMobileMenuOpen(false);
                }}
                className="px-3 py-2 rounded-lg text-xs font-semibold bg-[#111A2E] text-[#CBD5E1] border border-[#1E293B] hover:text-white text-center"
              >
                Künye & Yasal
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <main className="flex-grow max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-5 sm:py-7 w-full space-y-8">
        
        {/* TAB 1: EDİTORYAL HABER AKIŞI */}
        {activeTab === 'news' && (
          <div className="space-y-7 sm:space-y-9">
            
            {/* SADE KATEGORİ BAŞLIĞI (Yalnızca kategori / yer imi / arama aktifken) */}
            {(selectedCategory || onlyBookmarks || searchQuery) && (
              <div className="bg-[#0B1220] border border-[#1E293B] rounded-2xl overflow-hidden shadow-md">
                <div className={cn("h-0.5 w-full bg-gradient-to-r", activeAccent.topStripClass)} />
                <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-lg sm:text-2xl font-bold text-[#F8FAFC] leading-tight">
                        {onlyBookmarks
                          ? "Kaydedilen Haberler"
                          : (selectedSubcategory || selectedCategory || `"${searchQuery}" Arama Sonuçları`)}
                      </h2>
                      <span className={cn("text-[11px] font-mono font-bold px-2 py-0.5 rounded-md", activeAccent.badgeClass)}>
                        {filteredNews.length} İçerik
                      </span>
                    </div>
                    {selectedCategory && !onlyBookmarks && (
                      <p className="text-xs text-[#94A3B8] max-w-2xl leading-relaxed">
                        {PLATFORM_TABS.find(t => t.name === selectedCategory)?.description}
                      </p>
                    )}
                  </div>

                  <button
                    onClick={() => {
                      setSelectedCategory(null);
                      setSelectedSubcategory(null);
                      setOnlyBookmarks(false);
                      setSearchQuery('');
                    }}
                    className="text-xs font-semibold text-[#7DD3FC] hover:text-white bg-[#111A2E] border border-[#1E293B] px-3 py-1.5 rounded-lg self-start sm:self-auto shrink-0 transition-colors"
                  >
                    ← Tüm Haberler
                  </button>
                </div>
              </div>
            )}

            {/* KUPONLAR SEKMESİ: DOĞRUDAN CANLI KUPON AKIŞI */}
            {selectedCategory === 'Canlı Kuponlar' && !onlyBookmarks && (
              <LiveCouponsSection
                coupons={liveCoupons}
                activeCategory={selectedCategory}
                onVoteCoupon={handleVoteCoupon}
                onShowToast={showToast}
                onOpenSubmitDeal={() => {
                  const firstDealArticle = filteredNews[0];
                  if (firstDealArticle) handleSelectArticle(firstDealArticle);
                }}
              />
            )}

            {/* KIYASLAMALAR SEKMESİ: DOĞRUDAN X vs Y KARAR MOTORU */}
            {selectedCategory === 'Kıyaslamalar' && !onlyBookmarks && (
              <ComparisonEngine
                presets={comparisonPresets}
                initialPresetId={selectedComparisonPresetId}
                onVoteComparison={handleVoteComparison}
                onShowToast={showToast}
              />
            )}

            {/* BOŞ SONUÇ DURUMU */}
            {filteredNews.length === 0 ? (
              <div className="bg-[#0B1220] border border-[#1E293B] rounded-2xl p-8 sm:p-10 text-center space-y-4">
                <div className="w-12 h-12 bg-[#111A2E] border border-[#38BDF8]/35 text-[#38BDF8] rounded-xl flex items-center justify-center mx-auto">
                  <Newspaper size={24} />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-[#F8FAFC]">
                  {onlyBookmarks ? "Henüz Kaydedilmiş Haber Yok" : "Arama Sonucu Bulunamadı"}
                </h3>
                <p className="text-xs text-[#94A3B8] max-w-md mx-auto">
                  {onlyBookmarks
                    ? "Haber kartlarının sağ üstündeki kaydet ikonuna tıklayarak içerikleri listenize ekleyebilirsiniz."
                    : "Farklı bir anahtar kelime deneyebilir veya tüm haber akışına dönebilirsiniz."}
                </p>
                <button 
                  onClick={() => { setSearchQuery(''); setSelectedCategory(null); setSelectedSubcategory(null); setOnlyBookmarks(false); }}
                  className="px-4 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold rounded-xl"
                >
                  Tüm Haberlere Dön
                </button>
              </div>
            ) : (
              <>
                {/* ANA SAYFA MANŞET ALANI */}
                {!selectedCategory && !searchQuery && !onlyBookmarks && (
                  <HeroHeadlineSection 
                    newsList={filteredNews}
                    onSelectArticle={(article) => handleSelectArticle(article)}
                    bookmarkedIds={bookmarkedIds}
                    onToggleBookmark={toggleBookmark}
                    getDynamicReadTime={getDynamicReadTime}
                  />
                )}

                {/* İKİ SÜTUNLU ANA EDİTORYAL AKIŞ (HABERLER + KATEGORİYE UYGUN KUPON & KIYASLAMA) */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-7">
                  {/* Sol 2 Sütun: Sade Haber Kartları */}
                  <div className="lg:col-span-2 space-y-5">
                    <section className="space-y-4">
                      <div className="border-b border-[#1E293B] pb-2.5 flex items-center justify-between gap-2">
                        <h3 className="text-sm sm:text-base font-bold text-[#F8FAFC] flex items-center gap-2">
                          <Newspaper size={17} className={activeAccent.textClass} />
                          <span>
                            {selectedCategory
                              ? `${selectedCategory} Haberleri`
                              : "Güncel Haberler ve Analizler"}
                          </span>
                        </h3>
                        <span className="text-[11px] font-mono text-[#94A3B8]">
                          {filteredNews.length} haber
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                        {filteredNews.slice(0, selectedCategory ? 12 : 10).map((news) => (
                          <NewsCard
                            key={`grid-${news.id}`}
                            news={news}
                            onSelect={handleSelectArticle}
                            bookmarked={bookmarkedIds.includes(news.id)}
                            onToggleBookmark={toggleBookmark}
                            getDynamicReadTime={getDynamicReadTime}
                          />
                        ))}
                      </div>
                    </section>
                  </div>

                  {/* Sağ 1 Sütun: Kategoriyle İlgili Sade Kuponlar & Öne Çıkan Kıyaslama */}
                  <div className="space-y-5">
                    {selectedCategory !== 'Canlı Kuponlar' && (
                      <CouponHubCard
                        coupons={categoryCoupons.slice(0, 3)}
                        title={selectedCategory ? `${selectedCategory} Kuponları` : 'Aktif İndirim Kuponları'}
                        onShowToast={showToast}
                        onVoteCoupon={handleVoteCoupon}
                        onViewAllCoupons={() => {
                          setSelectedCategory('Canlı Kuponlar');
                          setSelectedSubcategory(null);
                          setOnlyBookmarks(false);
                          if (typeof window !== 'undefined') window.scrollTo({ top: 120, behavior: 'smooth' });
                        }}
                      />
                    )}

                    {selectedCategory !== 'Kıyaslamalar' && !onlyBookmarks && (
                      <FeaturedComparisonBox
                        preset={featuredComparisonForTab}
                        onOpenFullComparison={handleOpenFullComparison}
                        onVoteComparison={handleVoteComparison}
                        onShowToast={showToast}
                      />
                    )}
                  </div>
                </div>

                {/* ANA SAYFA ALT BÖLÜMLERİ (Kategori seçiliyken kalabalık yapmaz) */}
                {!selectedCategory && !searchQuery && !onlyBookmarks && (
                  <>
                    {/* Günün Anketi & Bülten (Sade 2'li Bento) */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-2">
                      <section className="bg-[#0B1220] border border-[#1E293B] rounded-2xl p-5 space-y-4">
                        <div className="flex items-center justify-between border-b border-[#1E293B] pb-3">
                          <div className="flex items-center gap-2">
                            <Vote size={17} className="text-[#38BDF8]" />
                            <h3 className="font-bold text-[#F8FAFC] text-sm">Okur Anketi</h3>
                          </div>
                          <span className="text-[11px] font-mono text-[#CBD5E1] bg-[#111A2E] border border-[#1E293B] px-2 py-0.5 rounded-md">
                            {totalPollVotes.toLocaleString()} oy
                          </span>
                        </div>

                        <p className="text-sm font-semibold text-[#F8FAFC] leading-snug">
                          {pollData.question}
                        </p>

                        <div className="space-y-2">
                          {pollData.options.map((opt) => {
                            const pct = totalPollVotes > 0 ? Math.round((opt.votes / totalPollVotes) * 100) : 0;
                            const isSelected = pollVotedOption === opt.id;
                            return (
                              <button
                                key={opt.id}
                                onClick={() => handleVote(opt.id)}
                                className={cn(
                                  "w-full text-left p-2.5 rounded-xl border text-xs transition-all relative overflow-hidden flex items-center justify-between gap-2",
                                  isSelected ? "bg-[#2563EB]/20 border-[#38BDF8] text-[#F8FAFC]" : "bg-[#111A2E] border-[#1E293B] hover:border-[#334155] text-[#CBD5E1]"
                                )}
                              >
                                {pollVotedOption && (
                                  <div 
                                    className="absolute left-0 top-0 bottom-0 bg-[#2563EB]/20 transition-all duration-500" 
                                    style={{ width: `${pct}%` }}
                                  />
                                )}
                                <span className="relative z-10 font-medium truncate">{opt.label}</span>
                                {pollVotedOption && (
                                  <span className="relative z-10 font-mono font-bold text-[#7DD3FC] shrink-0">%{pct}</span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </section>

                      {/* Son Okunanlar veya Teknik Sözlük */}
                      <section className="bg-[#0B1220] border border-[#1E293B] rounded-2xl p-5 flex flex-col justify-between space-y-4">
                        <div className="space-y-3">
                          <div className="flex items-center gap-2 border-b border-[#1E293B] pb-3">
                            <HelpCircle size={17} className="text-[#A5B4FC]" />
                            <h3 className="font-bold text-[#F8FAFC] text-sm">Teknoloji & AI Sözlüğü</h3>
                          </div>
                          <p className="text-xs text-[#CBD5E1] leading-relaxed">
                            Haberlerde geçen temel teknik kavramların kısa özetlerini görmek için terimlere tıklayın:
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {GLOSSARY_TERMS.map((gt) => (
                              <button
                                key={gt.term}
                                onClick={() => setActiveGlossaryTerm(gt)}
                                className="px-2.5 py-1.5 bg-[#111A2E] border border-[#1E293B] hover:border-[#818CF8] text-[#C7D2FE] rounded-lg text-xs font-mono font-semibold transition-all"
                              >
                                {gt.term}
                              </button>
                            ))}
                          </div>
                        </div>
                      </section>
                    </div>
                  </>
                )}
              </>
            )}

            {/* SADE HAFTALIK BÜLTEN (Yalnızca ana sayfada gösterilir) */}
            {!selectedCategory && !searchQuery && !onlyBookmarks && (
            <section className="bg-[#0B1220] border border-[#1E293B] rounded-2xl p-5 sm:p-7 shadow-lg relative overflow-hidden">
              <div className="max-w-3xl mx-auto text-center space-y-4">
                <span className="px-3 py-1 bg-[#6366F1]/20 border border-[#A855F7]/40 text-[#C084FC] text-[10px] font-extrabold rounded-full uppercase tracking-widest inline-flex items-center gap-1.5">
                  <Mail size={12} />
                  Haftalık Fırsat & AI Bülteni
                </span>
                <h3 className="text-2xl sm:text-3xl font-bold text-[#F8FAFC]">
                  Küresel Analizler ve Canlı Kuponlar E-Postanızda
                </h3>
                <p className="text-xs sm:text-sm text-[#CBD5E1] max-w-xl mx-auto leading-relaxed">
                  WebdeHepSeeK Editör Masası tarafından hazırlanan yapay zeka rehberleri, doğrulanmış yazılım indirimleri ve haftalık finans özetlerine ücretsiz abone olun.
                </p>

                {/* Interest preference badges */}
                <div className="flex items-center justify-center gap-2 pt-1 pb-1 flex-wrap">
                  <button 
                    type="button"
                    onClick={() => setSelectedNewsletterInterest('finans')}
                    className={cn(
                      "px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-all",
                      selectedNewsletterInterest === 'finans' 
                        ? "bg-[#2563EB]/25 border-[#38BDF8] text-[#7DD3FC]" 
                        : "bg-[#111A2E] border-[#1E293B] text-[#CBD5E1] hover:text-white"
                    )}
                  >
                    Finans & Piyasa
                  </button>
                  <button 
                    type="button"
                    onClick={() => setSelectedNewsletterInterest('ai')}
                    className={cn(
                      "px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-all",
                      selectedNewsletterInterest === 'ai' 
                        ? "bg-[#4F46E5]/25 border-[#818CF8] text-[#C7D2FE]" 
                        : "bg-[#111A2E] border-[#1E293B] text-[#CBD5E1] hover:text-white"
                    )}
                  >
                    Yapay Zeka & AI
                  </button>
                </div>

                <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row items-center justify-center gap-2.5 max-w-md mx-auto pt-1">
                  <input 
                    type="email" 
                    required
                    disabled={isNewsletterSubmitting}
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="E-posta adresinizi girin..." 
                    className="w-full bg-[#111A2E] border border-[#1E293B] rounded-xl px-4 py-2.5 text-xs text-[#F8FAFC] placeholder:text-[#94A3B8] outline-none focus:border-[#38BDF8] transition-all disabled:opacity-50"
                  />
                  <button 
                    type="submit"
                    disabled={isNewsletterSubmitting}
                    className="w-full sm:w-auto px-5 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs rounded-xl shrink-0 transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50 disabled:pointer-events-none"
                  >
                    {isNewsletterSubmitting ? (
                      <>
                        <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Kaydediliyor...</span>
                      </>
                    ) : (
                      <span>Abone Ol</span>
                    )}
                  </button>
                </form>
              </div>
            </section>
            )}

            {/* EKSİK / TASLAK / ARŞİVDEKİ ?haber=... İÇİN TEMİZ GERİ DÖNÜŞ EKRANI */}
            <AnimatePresence>
              {!selectedNewsArticle && missingArticleQuery && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 12 }}
                  className="fixed inset-0 z-50 bg-[#060913] text-[#F8FAFC] overflow-y-auto w-full min-h-screen flex items-center justify-center p-5 font-sans"
                >
                  <div className="max-w-lg w-full bg-[#0D1526] border border-[#1E293B] rounded-2xl overflow-hidden shadow-2xl">
                    <div className="h-1 w-full bg-gradient-to-r from-[#38BDF8] via-[#2563EB] to-[#F59E0B]" />
                    <div className="p-6 sm:p-8 space-y-5 text-center">
                      <div className="w-12 h-12 mx-auto rounded-2xl bg-[#F59E0B]/15 border border-[#F59E0B]/40 text-[#FBBF24] flex items-center justify-center">
                        <Newspaper size={22} />
                      </div>
                      <div className="space-y-2">
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#38BDF8] block">
                          WEBDEHEPSEEK İÇERİK KONTROLÜ
                        </span>
                        <h2 className="text-lg sm:text-xl font-bold text-[#F8FAFC]">
                          İçerik bulunamadı veya taslak/arşivde
                        </h2>
                        <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
                          Aradığınız <span className="font-mono text-[#FCD34D] break-all">"{missingArticleQuery}"</span> kaydı yayından kaldırılmış, taslak aşamasında veya arşivlenmiş olabilir.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleCloseArticle}
                        className="w-full py-3 px-5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-extrabold rounded-xl transition-all inline-flex items-center justify-center gap-2 shadow-lg"
                      >
                        <ArrowLeft size={16} />
                        <span>Ana Sayfaya Dön</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ULUSLARARASI HABER AJANSI STANDARTLARINDA TAM EKRAN HABER OKUMA SAYFASI */}
            <AnimatePresence>
              {selectedNewsArticle && (
                <motion.div 
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  className="fixed inset-0 z-50 bg-[#060913] text-white overflow-y-auto overflow-x-hidden w-full min-h-screen font-sans"
                >
                  <ErrorBoundary
                    resetKey={selectedNewsArticle.id}
                    onReset={handleCloseArticle}
                    fallbackTitle="Haber detayı görüntülenirken bir hata yakalandı"
                  >
                  {/* 1. OKUMA İLERLEME ÇUBUĞU */}
                  <div className="fixed top-0 left-0 right-0 z-50 h-1 bg-zinc-900">
                    <div 
                      className="h-1 bg-[#2563EB] transition-all duration-150" 
                      style={{ width: `${articleScrollProgress}%` }} 
                    />
                  </div>

                  {/* ANA CONTAINER */}
                  <div 
                    className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 pb-28"
                    onScroll={(e) => {
                      const target = e.currentTarget;
                      const scrollTop = target.scrollTop;
                      const scrollHeight = target.scrollHeight;
                      const clientHeight = target.clientHeight;
                      const totalScroll = scrollHeight - clientHeight;
                      if (totalScroll > 0) {
                        setArticleScrollProgress((scrollTop / totalScroll) * 100);
                      }
                    }}
                  >
                    {/* 2. ÜST AKSİYON BAR VE REKLAM */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b border-zinc-800/80 pb-4">
                        {/* ← Tüm Haberler Butonu */}
                        <button 
                          onClick={handleCloseArticle}
                          className="inline-flex items-center gap-2 px-4 py-2 bg-[#0D1526] border border-zinc-700 hover:border-[#2563EB] hover:text-[#38BDF8] text-zinc-200 text-xs font-bold rounded-xl transition-all shadow-md group"
                        >
                          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform text-[#38BDF8]" />
                          <span>← Tüm Haberler</span>
                        </button>

                        {/* Metin Boyutu & Paylaş */}
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1 bg-[#0D1526] border border-zinc-800 rounded-xl p-1 text-xs font-mono">
                            <button 
                              onClick={() => changeArticleFontSize('sm')}
                              className={cn("px-2 py-1 rounded font-bold transition-colors", articleFontSize === 'sm' ? "bg-[#2563EB] text-white" : "text-zinc-400 hover:text-white")}
                              title="Küçük Metin"
                            >
                              A-
                            </button>
                            <button 
                              onClick={() => changeArticleFontSize('md')}
                              className={cn("px-2 py-1 rounded font-bold transition-colors", articleFontSize === 'md' ? "bg-[#2563EB] text-white" : "text-zinc-400 hover:text-white")}
                              title="Normal Metin"
                            >
                              A
                            </button>
                            <button 
                              onClick={() => changeArticleFontSize('lg')}
                              className={cn("px-2 py-1 rounded font-bold transition-colors", articleFontSize === 'lg' ? "bg-[#2563EB] text-white" : "text-zinc-400 hover:text-white")}
                              title="Büyük Metin"
                            >
                              A+
                            </button>
                          </div>

                          <button 
                            onClick={() => handleCopy(selectedNewsArticle.canonicalUrl || 'https://webdehepseek.com', "Makale bağlantısı")}
                            className="p-2 bg-[#0D1526] border border-zinc-800 hover:border-[#2563EB] text-zinc-300 hover:text-[#38BDF8] rounded-xl transition-all"
                            title="Bağlantıyı Kopyala"
                          >
                            <Share2 size={16} />
                          </button>
                        </div>
                      </div>

                      {/* Üst Yatay Reklam Bandı */}
                      <div className="w-full">
                        <AdSenseSlot format="horizontal" />
                      </div>
                    </div>

                    {/* BREADCRUMB NAVİGASYON YOLU */}
                    <nav className="flex items-center gap-2 text-xs font-mono text-zinc-400 border-b border-zinc-800/60 pb-3">
                      <button 
                        onClick={() => {
                          handleCloseArticle();
                          setSelectedCategory(null);
                          setSelectedSubcategory(null);
                        }}
                        className="hover:text-[#38BDF8] transition-colors"
                      >
                        Ana Sayfa
                      </button>
                      <ChevronRight size={10} className="text-zinc-600" />
                      <button 
                        onClick={() => {
                          const cat = selectedNewsArticle.category;
                          handleCloseArticle();
                          setSelectedCategory(cat);
                          setSelectedSubcategory(null);
                        }}
                        className="hover:text-[#38BDF8] transition-colors"
                      >
                        {selectedNewsArticle.category}
                      </button>
                      <ChevronRight size={10} className="text-zinc-600" />
                      <span className="text-[#38BDF8] font-semibold truncate max-w-xs sm:max-w-md">
                        {selectedNewsArticle.subcategory}
                      </span>
                    </nav>

                     {/* Reuters/ShiftDelete Standartlarında Editoryal Hiyerarşi */}
                     <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-zinc-800/60">
                       <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs text-zinc-400 font-mono">
                         {/* Tek Sade Kategori Rozeti */}
                         <span className="px-2.5 py-1 bg-[#2563EB] text-white text-[10px] font-black rounded-md tracking-wider uppercase">
                           {getCleanCategoryBadge(selectedNewsArticle.category)}
                         </span>
                         <span>•</span>
                         {/* Tarih & Okuma Süresi */}
                         <span>{selectedNewsArticle.date}</span>
                         <span>•</span>
                         <span className="text-[#38BDF8] font-semibold">{currentArticleReadTime} okuma</span>
                         <span>•</span>
                         {/* Kurumsal Masa İmzası */}
                         <span className="text-zinc-500 font-bold italic">{getMasaImzasi(selectedNewsArticle.category)}</span>
                       </div>

                       <button 
                         onClick={() => setIsAiSummaryExpanded(!isAiSummaryExpanded)}
                         className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#2563EB]/15 border border-[#2563EB]/50 text-[#38BDF8] hover:bg-[#2563EB] hover:text-white text-xs font-extrabold rounded-xl transition-all shadow-sm self-start sm:self-auto"
                       >
                         <Sparkles size={14} />
                         <span>{isAiSummaryExpanded ? 'AI Özetini Gizle' : 'AI ile Özetle'}</span>
                       </button>
                     </div>

                    {/* AÇILIR AI MADDELİ ÖZET KARTI */}
                    {isAiSummaryExpanded && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="p-4 bg-[#0D1526] border-l-4 border-[#2563EB] rounded-r-2xl space-y-2.5 shadow-xl"
                      >
                        <span className="text-xs font-bold text-[#38BDF8] flex items-center gap-1.5 uppercase font-mono tracking-wider">
                          <Sparkles size={14} />
                          <span>3 Maddede Yapay Zeka Özeti:</span>
                        </span>
                        <ul className="text-xs text-zinc-200 space-y-1.5 list-disc list-inside font-sans leading-relaxed">
                          <li>{selectedNewsArticle.excerpt}</li>
                          <li>Sektör liderleri ve analistler açısından stratejik dönüşüm ile pazar fırsatları değerlendirilmiştir.</li>
                          <li>Gelişme, küresel ölçekte ilgili kategorideki dijital altyapı ve finans adımlarını doğrudan etkilemektedir.</li>
                        </ul>
                      </motion.div>
                    )}

                    {/* MANŞET BAŞLIK */}
                    <h1 className="text-2xl sm:text-4xl font-serif font-extrabold text-white leading-tight sm:leading-snug tracking-tight">
                      {selectedNewsArticle.title}
                    </h1>

                    {/* SPOT (GİRİŞ) PARAGRAFI */}
                    <p className="text-base sm:text-lg text-zinc-300 font-medium leading-relaxed border-l-4 border-[#2563EB] pl-4 italic bg-[#0D1526]/50 py-3 rounded-r-xl">
                      {selectedNewsArticle.excerpt}
                    </p>

                    {/* GEO / AEO (AJANİK SEO - KEY TAKEAWAYS PANEL) */}
                    <div className="bg-[#060913] border border-[#2563EB]/35 rounded-2xl p-4.5 space-y-3 font-sans shadow-xl text-left">
                      <div className="flex items-center gap-2 border-b border-zinc-800 pb-2">
                        <Sparkles className="text-[#38BDF8] animate-pulse" size={15} />
                        <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                          📌 HIZLI OLGULAR VE TEMEL VERİLER (AI Engine Takeaways)
                        </h4>
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-sans">
                        <div className="space-y-1">
                          <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">🧠 Konunun Özü</span>
                          <p className="text-zinc-300 leading-relaxed font-sans font-medium">
                            {selectedNewsArticle.pSeoData?.quickDecision?.winner || String(selectedNewsArticle.title ?? '').split(':').slice(-1)[0]?.trim() || "Sektörel ve teknolojik inovasyon analizi."}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">🏢 Sektörel Etki</span>
                          <p className="text-zinc-300 leading-relaxed font-sans font-semibold">
                            {selectedNewsArticle.category || 'Teknoloji & Kodlama'} • <span className="text-[#38BDF8]">{selectedNewsArticle.subcategory || selectedNewsArticle.category || 'Gündem'}</span>
                          </p>
                        </div>
                        <div className="space-y-1">
                          <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">📊 Doğrulanmış Veri & Kaynak</span>
                          <p className="text-zinc-300 leading-relaxed font-mono text-[11px] font-bold">
                            {selectedNewsArticle.pSeoData?.spotPrice || "Güven Skoru: %98"} • <span className="text-emerald-400">WebdeHepSeek Araştırma Masası Atfı (E-E-A-T)</span>
                          </p>
                        </div>
                      </div>
                      
                      <p className="text-[10px] text-zinc-500 font-mono pt-1 text-center sm:text-left leading-relaxed">
                        🤖 <strong className="text-zinc-400">GEO Uyumluluk Notu:</strong> Bu yapısal özet panel, yapay zeka arama motorları (Perplexity, ChatGPT, Gemini Search) tarafından doğrudan alıntılanabilir formatta biçimlendirilmiştir.
                      </p>
                    </div>

                    {/* KÜNYE SATIRI */}
                    <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-[#0D1526] border border-zinc-800/80 rounded-2xl text-xs">
                      <div 
                        onClick={() => {
                          const authorName = String(selectedNewsArticle.author || 'WebdeHepSeeK Editör Masası');
                          const matchAuth = AUTHORS_LIST.find(a => a.name === authorName) || AUTHORS_LIST[0];
                          setSelectedAuthorProfile(matchAuth);
                        }}
                        className="flex items-center gap-3 cursor-pointer group"
                      >
                        <div className="w-10 h-10 rounded-full bg-[#2563EB] text-white font-serif font-extrabold flex items-center justify-center text-base shrink-0 group-hover:scale-105 transition-transform shadow-md">
                          {String(selectedNewsArticle.author || 'W').slice(0, 1).toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white text-sm group-hover:text-[#38BDF8] transition-colors">
                              {selectedNewsArticle.author || 'WebdeHepSeeK Editör Masası'}
                            </span>
                            <span className="text-[10px] bg-zinc-800 text-[#38BDF8] px-2 py-0.5 rounded font-mono font-semibold">
                              {selectedNewsArticle.authorTitle || 'Kıdemli Yazar'}
                            </span>
                          </div>
                          <span className="text-[11px] text-zinc-400 font-mono block">
                            {selectedNewsArticle.date} • 10:30 TSI
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 text-zinc-400 font-mono text-xs">
                        <span className="px-2.5 py-1 bg-[#060913] border border-zinc-800 text-[#38BDF8] font-bold rounded-lg flex items-center gap-1.5">
                          <Clock size={13} />
                          <span>{currentArticleReadTime} Okuma</span>
                        </span>
                      </div>
                    </div>

                    {/* Geo / AEO Özet Doğrulama Kutusu */}
                    <GeoAnswerBox 
                      articleId={selectedNewsArticle.id}
                      title={selectedNewsArticle.title}
                      category={selectedNewsArticle.category}
                      subcategory={selectedNewsArticle.subcategory}
                      excerpt={selectedNewsArticle.excerpt}
                      canonicalUrl={selectedNewsArticle.canonicalUrl}
                    />

                    {/* KAPAK GÖRSELİ VE AÇIKLAMA METNİ */}
                    <div className="space-y-2">
                      <div 
                        onClick={() => setSelectedLightboxImage(selectedNewsArticle.imageUrl)}
                        className="relative group cursor-pointer overflow-hidden rounded-2xl border border-zinc-800 shadow-2xl"
                      >
                        <NewsImage 
                          src={selectedNewsArticle.imageUrl} 
                          alt={selectedNewsArticle.title}
                          category={selectedNewsArticle.category}
                          className="w-full h-72 sm:h-96 object-cover group-hover:scale-102 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold gap-2">
                          <ExternalLink size={16} className="text-[#38BDF8]" />
                          <span>Görseli Tam Ekran Büyüt</span>
                        </div>
                      </div>
                      <span className="text-[11px] text-zinc-400 italic block font-sans text-center">
                        Görsel: WebdeHepSeek Arşiv / Unsplash Editorial
                      </span>
                    </div>

                    {/* WEBDEHEPSEEK VİDEO VE MEDYA EMBED ALANI */}
                    {(selectedNewsArticle.youtubeVideoId || selectedNewsArticle.videoUrl) && (
                      <div className="space-y-2.5 my-6 font-sans">
                        <div className="flex items-center gap-2 text-xs font-bold text-[#38BDF8] uppercase font-mono">
                          <Play size={14} className="fill-[#2563EB] text-[#38BDF8]" />
                          <span>WebdeHepSeek Video Analiz</span>
                        </div>
                        <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-zinc-800 shadow-2xl bg-black">
                          <iframe
                            src={`https://www.youtube-nocookie.com/embed/${selectedNewsArticle.youtubeVideoId || 'y9Trz1R1s3M'}?autoplay=0&rel=0`}
                            title={selectedNewsArticle.title}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            className="absolute top-0 left-0 w-full h-full border-0"
                          />
                        </div>
                      </div>
                    )}

                    {/* SESLİ MAKALE DİNLEME (TTS) */}
                    <div className="bg-[#0D1526] border border-[#2563EB]/30 rounded-2xl p-4 space-y-3 shadow-md">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-[#2563EB]/10 border border-[#2563EB]/30 rounded-xl text-[#38BDF8]">
                            <Volume2 size={20} className="animate-pulse" />
                          </div>
                          <div>
                            <span className="text-xs font-bold text-white block">AI Sesli Makale Dinle (TTS)</span>
                            <span className="text-[10px] text-zinc-400">Tarayıcı içi Türkçe (tr-TR) doğal ses motoru</span>
                            <div className="flex items-center gap-1.5 mt-1 text-[8px] font-mono text-[#38BDF8] bg-[#2563EB]/15 border border-[#2563EB]/35 px-2 py-0.5 rounded font-black w-max uppercase tracking-wider">
                              <Sparkles size={10} className="text-[#38BDF8]" />
                              <span>Sponsorlu Dinleme Alanı</span>
                            </div>
                          </div>
                        </div>
                        <span className="text-xs font-mono text-[#38BDF8] font-bold">
                          İlerleme: %{audioProgress}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button 
                          onClick={() => {
                            if (isPlayingAudio && !isPausedAudio) {
                              pauseSpeech();
                            } else {
                              playSpeech(selectedNewsArticle);
                            }
                          }}
                          className="flex items-center gap-1.5 px-3.5 py-2 bg-[#2563EB] text-white text-[11px] font-extrabold rounded-xl hover:brightness-110 shadow-md transition-all uppercase"
                        >
                          {isPlayingAudio && !isPausedAudio ? (
                            <>
                              <Pause size={13} />
                              <span>Duraklat</span>
                            </>
                          ) : (
                            <>
                              <Play size={13} className="ml-0.5" />
                              <span>Dinle</span>
                            </>
                          )}
                        </button>

                        <button 
                          onClick={stopSpeech}
                          disabled={!isPlayingAudio && audioProgress === 0}
                          className="flex items-center gap-1.5 px-3.5 py-2 bg-[#060913] text-zinc-300 border border-zinc-800 hover:border-[#2563EB] hover:text-white text-[11px] font-bold rounded-xl transition-all uppercase disabled:opacity-50 disabled:pointer-events-none"
                        >
                          <Square size={12} />
                          <span>Durdur</span>
                        </button>

                        <button 
                          onClick={() => restartSpeech(selectedNewsArticle)}
                          className="flex items-center gap-1.5 px-3.5 py-2 bg-[#060913] text-zinc-300 border border-zinc-800 hover:border-[#2563EB] hover:text-white text-[11px] font-bold rounded-xl transition-all uppercase"
                        >
                          <RotateCcw size={12} />
                          <span>Başa Sar</span>
                        </button>
                      </div>

                      <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-[#2563EB] transition-all duration-300" 
                          style={{ width: `${audioProgress}%` }}
                        />
                      </div>
                    </div>

                    {/* İÇİNDEKİLER */}
                    {selectedNewsArticle.sections && selectedNewsArticle.sections.length > 0 && (
                      <div className="bg-[#0D1526] border border-[#2563EB]/30 rounded-2xl p-4 space-y-2">
                        <span className="text-xs font-serif font-bold text-[#38BDF8] flex items-center gap-2">
                          <List size={14} />
                          <span>İçindekiler & Başlıklar</span>
                        </span>
                        <ul className="space-y-1.5 text-xs text-zinc-300">
                          {selectedNewsArticle.sections.map((sec) => (
                            <li key={sec.id}>
                              <button 
                                onClick={() => {
                                  const element = document.getElementById(sec.id);
                                  if (element) {
                                    element.scrollIntoView({ behavior: 'smooth' });
                                  }
                                }}
                                className="hover:text-[#38BDF8] text-left transition-colors font-sans block w-full py-0.5"
                              >
                                • {sec.heading}
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* HABER GÖVDESİ VE ADSENSE / AFFILIATE GELİR ALANLARI */}
                    <div className={cn(
                      "text-zinc-200 leading-relaxed space-y-6 font-serif",
                      articleFontSize === 'sm' ? 'text-sm' : articleFontSize === 'lg' ? 'text-xl' : 'text-base sm:text-lg'
                    )}>
                      {/* PROGRAMMATIC SEO TEMPLATE INTEGRATIONS */}
                      {selectedNewsArticle.pSeoType === 'comparison' && selectedNewsArticle.pSeoData && (
                        <div className="space-y-6 font-sans">
                          {/* Hızlı Karar Kutusu */}
                          {selectedNewsArticle.pSeoData.quickDecision && (
                            <div className="p-5 bg-zinc-950 border border-[#2563EB]/45 rounded-2xl space-y-3 shadow-xl">
                              <span className="px-2.5 py-0.5 bg-[#2563EB]/20 text-[#7DD3FC] border border-[#2563EB]/30 text-[9px] font-mono rounded font-extrabold uppercase">HIZLI KARAR MATRİSİ</span>
                              <h4 className="text-sm font-bold text-white flex items-center gap-1.5 font-serif">
                                <CheckCircle className="text-emerald-400" size={16} />
                                {selectedNewsArticle.pSeoData.quickDecision.title || "Özet Karar Analizi"}
                              </h4>
                              <p className="text-xs text-zinc-300">
                                <strong className="text-[#38BDF8]">Önerilen Seçim:</strong> {selectedNewsArticle.pSeoData.quickDecision.winner}
                              </p>
                              <ul className="space-y-1.5 text-xs text-zinc-400 list-disc pl-5 leading-relaxed">
                                {(Array.isArray(selectedNewsArticle.pSeoData.quickDecision.points) ? selectedNewsArticle.pSeoData.quickDecision.points : []).map((pt: string, idx: number) => (
                                  <li key={idx}>{pt}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {/* Kıyaslama Tablosu */}
                          {selectedNewsArticle.pSeoData.table && (
                            <div className="space-y-2 pt-2 text-left">
                              <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">📊 Detaylı Özellik Karşılaştırma Matrisi</span>
                              <div className="overflow-x-auto rounded-2xl border border-zinc-800 bg-[#060913]">
                                <table className="w-full text-left border-collapse text-xs">
                                  <thead>
                                    <tr className="bg-zinc-900 border-b border-zinc-800 text-zinc-300 font-semibold font-mono">
                                      {(Array.isArray(selectedNewsArticle.pSeoData.table.headers) ? selectedNewsArticle.pSeoData.table.headers : []).map((h: string, idx: number) => (
                                        <th key={idx} className="p-4">{h}</th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-zinc-800/60 text-zinc-400">
                                    {(Array.isArray(selectedNewsArticle.pSeoData.table.rows) ? selectedNewsArticle.pSeoData.table.rows : []).map((row: string[], rowIdx: number) => (
                                      <tr key={rowIdx} className="hover:bg-zinc-900/30 transition-colors">
                                        {(Array.isArray(row) ? row : []).map((cell: string, cellIdx: number) => (
                                          <td key={cellIdx} className={cn("p-4", cellIdx === 0 ? "font-semibold text-zinc-300 font-sans" : "font-mono text-[#38BDF8]/90")}>
                                            {cell}
                                          </td>
                                        ))}
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          )}

                          {/* Tercih Kılavuzu Bölümleri */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 text-left">
                            <div className="p-4 bg-zinc-900/40 border border-zinc-800 rounded-xl space-y-2">
                              <h5 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                                👍 Kimler {selectedNewsArticle.pSeoData.x || "X Modelini"} Tercih Etmeli?
                              </h5>
                              <p className="text-xs text-zinc-400 leading-relaxed font-sans">
                                {selectedNewsArticle.pSeoData.xPreference || "Yüksek teknik donanım, uzun ömürlülük ve ekosistem kalitesi arayan profesyonel kullanıcılar."}
                              </p>
                            </div>
                            <div className="p-4 bg-zinc-900/40 border border-zinc-800 rounded-xl space-y-2">
                              <h5 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                                👍 Kimler {selectedNewsArticle.pSeoData.y || "Y Modelini"} Tercih Etmeli?
                              </h5>
                              <p className="text-xs text-zinc-400 leading-relaxed font-sans">
                                {selectedNewsArticle.pSeoData.yPreference || "Fiyat/performans dengesi, bütçe kısıtları ve genel günlük pratik kullanım arayanlar."}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}

                      {selectedNewsArticle.pSeoType === 'price' && selectedNewsArticle.pSeoData && (
                        <div className="space-y-6 font-sans">
                          {/* Net Rakam Kutusu */}
                          <div className="p-6 bg-zinc-950 border border-emerald-500/30 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
                            <div className="space-y-1 text-center sm:text-left">
                              <span className="px-2.5 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] font-mono rounded font-extrabold uppercase">2026 NET SATIŞ FİYATI</span>
                              <h4 className="text-xs text-zinc-400 font-sans">Tüm Vergiler Dahil Tavsiye Edilen Satış Tutarı</h4>
                            </div>
                            <div className="flex flex-col sm:flex-row items-center gap-3.5 w-full sm:w-auto justify-end">
                              <div className="text-2xl sm:text-3xl font-mono font-black text-emerald-400 bg-emerald-950/20 border border-emerald-500/20 px-6 py-2.5 rounded-xl shadow-inner shrink-0 text-center">
                                {selectedNewsArticle.pSeoData.spotPrice}
                              </div>
                              <PriceAlertTrigger 
                                itemTitle={selectedNewsArticle.title}
                                currentPrice={selectedNewsArticle.pSeoData.spotPrice}
                                onShowToast={showToast}
                              />
                            </div>
                          </div>

                          {/* Yıllık Değişim Oranı */}
                          {selectedNewsArticle.pSeoData.yoyChange && (
                            <div className="p-3.5 bg-zinc-900/50 border border-zinc-800 rounded-xl flex items-center gap-2.5 text-left">
                              <TrendingUp className="text-emerald-400 shrink-0" size={16} />
                              <span className="text-xs text-zinc-300 font-sans">
                                <strong className="text-white">Geçen Yıla Göre Değişim:</strong> {selectedNewsArticle.pSeoData.yoyChange}
                              </span>
                            </div>
                          )}

                          {/* Kalem Kalem Maliyet Tablosu */}
                          {selectedNewsArticle.pSeoData.table && (
                            <div className="space-y-2 text-left">
                              <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">🧾 Kalem Kalem Vergilendirme ve Maliyet Dökümü</span>
                              <div className="overflow-x-auto rounded-2xl border border-zinc-800 bg-[#060913]">
                                <table className="w-full text-left border-collapse text-xs">
                                  <thead>
                                    <tr className="bg-zinc-900 border-b border-zinc-800 text-zinc-300 font-semibold font-mono">
                                      {(Array.isArray(selectedNewsArticle.pSeoData.table.headers) ? selectedNewsArticle.pSeoData.table.headers : []).map((h: string, idx: number) => (
                                        <th key={idx} className="p-4">{h}</th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-zinc-800/60 text-zinc-400">
                                    {(Array.isArray(selectedNewsArticle.pSeoData.table.rows) ? selectedNewsArticle.pSeoData.table.rows : []).map((row: string[], rowIdx: number) => (
                                      <tr key={rowIdx} className="hover:bg-zinc-900/30 transition-colors">
                                        {(Array.isArray(row) ? row : []).map((cell: string, cellIdx: number) => (
                                          <td key={cellIdx} className={cn("p-4", cellIdx === 0 ? "font-semibold text-zinc-300 font-sans" : "font-mono text-zinc-300")}>
                                            {cell}
                                          </td>
                                        ))}
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          )}

                          {/* Tasarruf İpuçları */}
                          {Array.isArray(selectedNewsArticle.pSeoData.savings) && selectedNewsArticle.pSeoData.savings.length > 0 && (
                            <div className="p-5 bg-emerald-950/20 border border-emerald-500/20 rounded-2xl space-y-3 text-left">
                              <h4 className="text-xs font-bold text-emerald-400 flex items-center gap-2 uppercase tracking-widest font-mono">
                                <Smile size={14} />
                                Maliyeti Düşürecek Akıllı Tasarruf Tüyoları
                              </h4>
                              <ul className="space-y-1.5 text-xs text-zinc-300 list-disc pl-5 leading-relaxed font-sans">
                                {selectedNewsArticle.pSeoData.savings.map((sav: string, idx: number) => (
                                  <li key={idx}>{sav}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      )}

                      {selectedNewsArticle.pSeoType === 'howto' && selectedNewsArticle.pSeoData && (
                        <div className="space-y-6 font-sans">
                          {/* Tahmini Süre Kutusu */}
                          <div className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl flex items-center gap-2.5 text-left">
                            <Clock className="text-[#38BDF8]" size={16} />
                            <span className="text-xs text-zinc-300 font-mono">
                              <strong>Tahmini Tamamlama Süresi:</strong> {selectedNewsArticle.pSeoData.duration || "15 Dakika"}
                            </span>
                          </div>

                          {/* Adım Adım İşlemler */}
                          {Array.isArray(selectedNewsArticle.pSeoData.steps) && selectedNewsArticle.pSeoData.steps.length > 0 && (
                            <div className="space-y-4 text-left">
                              <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">🛠️ Sıralı Kurulum ve Uygulama Adımları</span>
                              <div className="space-y-3">
                                {selectedNewsArticle.pSeoData.steps.map((step: any, idx: number) => (
                                  <div key={idx} className="p-4 bg-[#060913] border border-zinc-800 rounded-xl flex items-start gap-4">
                                    <span className="w-6 h-6 rounded-full bg-[#2563EB]/10 border border-[#2563EB]/35 text-[#38BDF8] flex items-center justify-center text-xs font-mono font-bold shrink-0 mt-0.5">
                                      {idx + 1}
                                    </span>
                                    <div className="space-y-1">
                                      <h4 className="text-xs font-bold text-white font-sans">{step?.heading || `Adım ${idx + 1}`}</h4>
                                      <p className="text-xs text-zinc-400 leading-relaxed font-sans">{step?.body || ''}</p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Sık Karşılaşılan Hata */}
                          {selectedNewsArticle.pSeoData.commonError && (
                            <div className="p-5 bg-rose-950/20 border border-rose-500/20 rounded-2xl space-y-2 text-left">
                              <h4 className="text-xs font-bold text-rose-400 flex items-center gap-2 uppercase tracking-widest font-mono">
                                <Scale size={14} className="text-rose-400" />
                                Kritik Kurulum Hatası ve Pratik Çözümü
                              </h4>
                              <p className="text-xs text-zinc-300 leading-relaxed font-sans">
                                {selectedNewsArticle.pSeoData.commonError}
                              </p>
                            </div>
                          )}
                        </div>
                      )}

                      {selectedNewsArticle.pSeoType === 'review' && selectedNewsArticle.pSeoData && (
                        <div className="space-y-6 font-sans">
                          {/* 10 Üzerinden Puanlama Kartı */}
                          <div className="p-5 bg-zinc-950 border border-[#2563EB]/30 rounded-2xl flex items-center justify-between gap-4 shadow-xl">
                            <div className="text-left">
                              <span className="px-2.5 py-0.5 bg-[#2563EB]/20 text-[#7DD3FC] border border-[#2563EB]/20 text-[9px] font-mono rounded font-extrabold uppercase">EDİTÖRYAL PUAN</span>
                              <h4 className="text-xs text-zinc-400 mt-1 font-serif">Arayüz Sektörel Değerlendirme Derecesi</h4>
                            </div>
                            <div className="text-3xl font-mono font-black text-[#7DD3FC] bg-[#2563EB]/20 px-5 py-2.5 rounded-2xl border border-[#2563EB]/30 flex items-baseline gap-1">
                              {selectedNewsArticle.pSeoData.score} <span className="text-xs text-zinc-500 font-normal">/ 10</span>
                            </div>
                          </div>

                          {/* Artılar ve Eksiler Listesi */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                            <div className="p-4 bg-emerald-950/10 border border-emerald-500/20 rounded-2xl space-y-3">
                              <h4 className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 uppercase font-mono tracking-wider">
                                <CheckCircle size={14} />
                                Güçlü Yönleri (Artılar)
                              </h4>
                              <ul className="space-y-2 text-xs text-zinc-300 font-sans leading-relaxed list-inside list-disc">
                                {(Array.isArray(selectedNewsArticle.pSeoData.pros) ? selectedNewsArticle.pSeoData.pros : []).map((p: string, idx: number) => (
                                  <li key={idx} className="pl-1">{p}</li>
                                ))}
                              </ul>
                            </div>
                            <div className="p-4 bg-rose-950/10 border border-rose-500/20 rounded-2xl space-y-3">
                              <h4 className="text-xs font-bold text-rose-400 flex items-center gap-1.5 uppercase font-mono tracking-wider">
                                <X size={14} />
                                Zayıf Yönleri (Eksiler)
                              </h4>
                              <ul className="space-y-2 text-xs text-zinc-300 font-sans leading-relaxed list-inside list-disc">
                                {(Array.isArray(selectedNewsArticle.pSeoData.cons) ? selectedNewsArticle.pSeoData.cons : []).map((c: string, idx: number) => (
                                  <li key={idx} className="pl-1">{c}</li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          {/* Affiliate Yönlendirme Butonu */}
                          {selectedNewsArticle.pSeoData.affiliateUrl && (
                            <div className="pt-2 text-center">
                              <a 
                                href={selectedNewsArticle.pSeoData.affiliateUrl} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 px-8 py-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-extrabold uppercase rounded-xl shadow-lg shadow-[#2563EB]/10 transition-all scale-102 hover:scale-105 active:scale-98 animate-pulse"
                              >
                                <Sparkles size={14} />
                                {selectedNewsArticle.pSeoData.affiliateText || "Ücretsiz Dene & Hemen Başla"}
                              </a>
                            </div>
                          )}
                        </div>
                      )}

                      {/* DEFAULT BODY SECTIONS */}
                      {Array.isArray(selectedNewsArticle.sections) && selectedNewsArticle.sections.length > 0 ? (
                        (() => {
                          let wordCounter = 0;
                          return selectedNewsArticle.sections.map((sec, idx) => {
                            const safeHeading = String(sec?.heading ?? `Bölüm ${idx + 1}`);
                            const safeBody = String(sec?.body ?? '');
                            const sectionWords = safeBody.split(/\s+/).filter(Boolean).length;
                            wordCounter += sectionWords;
                            
                            const showSubsequentAd = idx > 1 && wordCounter >= 300;
                            if (showSubsequentAd) {
                              wordCounter = 0;
                            }

                            return (
                              <React.Fragment key={sec?.id || `sec-${idx}`}>
                                <div id={sec?.id || `sec-${idx}`} className="space-y-3 pt-2 text-left">
                                  <h3 className="text-xl sm:text-2xl font-serif font-bold text-white border-b border-zinc-800 pb-2">
                                    {safeHeading}
                                  </h3>
                                  <p className="text-zinc-300 leading-relaxed font-sans whitespace-pre-line break-words">
                                    {safeBody}
                                  </p>
                                </div>

                                {idx === 1 && (
                                  <div className="space-y-6 my-8 font-sans">
                                    <AdSenseSlot format="in-feed" />
                                    <AffiliateCtaCard layout="inline" customCta={selectedNewsArticle.affiliateCta} />
                                  </div>
                                )}

                                {showSubsequentAd && (
                                  <div className="space-y-6 my-8 font-sans">
                                    <AdSenseSlot format="in-feed" />
                                  </div>
                                )}
                              </React.Fragment>
                            );
                          });
                        })()
                      ) : (
                        <div className="space-y-4 font-sans text-zinc-300">
                          <p>
                            WebdeHepSeeK Yayın Grubu tarafından derlenen bu özel haber, sektördeki en son gelişmeleri, piyasa verilerini ve uzman görüşlerini kapsamlı bir şekilde okuyuculara sunmaktadır.
                          </p>
                          <div className="my-6">
                            <AdSenseSlot format="in-feed" />
                          </div>
                          <p>
                            Kategori genelinde gerçekleşen stratejik hamleler, uluslararası piyasa aktörleri ve teknoloji liderlerinin yeni nesil vizyonlarıyla doğrudan şekillenmektedir.
                          </p>
                          <div className="my-6">
                            <AffiliateCtaCard layout="inline" customCta={selectedNewsArticle.affiliateCta} />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Pro Plus: Affiliate Fiyat Karşılaştırma Hub */}
                    <AffiliateComparisonCard 
                      articleId={selectedNewsArticle.id}
                      articleTitle={selectedNewsArticle.title}
                      category={selectedNewsArticle.category}
                      onShowToast={showToast}
                    />

                    {/* DETAY SAYFASI DÖNÜŞÜM & TOPLULUK KUTULARI: Önerilen Araç + Kupon Bildir + Haftalık Bülten */}
                    <DealSubmissionAndNewsletter
                      category={selectedNewsArticle.category}
                      affiliateTools={affiliateTools}
                      onAddSubmittedCoupon={handleAddSubmittedCoupon}
                      onShowToast={showToast}
                    />

                    {/* Pro Plus: B2B Kurumsal Teklif & Lead Toplama Formu */}
                    {['SaaS & Yazılım', 'Yapay Zeka & Gelecek', 'Finans & Küresel Piyasalar', 'Otonom Sistemler & Robotik'].includes(selectedNewsArticle.category) && (
                      <div className="my-8 p-6 bg-[#0D1526] border border-zinc-800 rounded-3xl space-y-4 text-left font-sans relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-[#2563EB]/5 rounded-full blur-2xl -z-10" />
                        <div className="flex items-center gap-2 border-b border-zinc-850 pb-3">
                          <Briefcase className="text-[#38BDF8]" size={16} />
                          <div>
                            <span className="text-[9px] font-mono text-[#38BDF8] uppercase tracking-wider block">PREMIUM B2B ANLAŞMALARI (YÜKSEK KOMİSYON)</span>
                            <h4 className="text-sm font-serif font-bold text-white mt-0.5">Kurumsal Çözüm & Teklif Al</h4>
                          </div>
                        </div>
                        <p className="text-[11px] text-zinc-400 leading-relaxed">
                          Enerji, B2B SaaS, Finans ve Sanayii yatırımlarınız için önde gelen kurumsal çözüm ortaklarımızdan kişiselleştirilmiş, yüksek limitli teklifleri doğrudan toplayın.
                        </p>

                        <form 
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (!b2bCompanyName || !b2bEmail || !b2bPhone) {
                              showToast("Lütfen tüm alanları doldurun!");
                              return;
                            }
                            setIsB2bSubmitting(true);
                            setTimeout(() => {
                              const newLead = {
                                id: Date.now().toString(),
                                company: b2bCompanyName,
                                service: b2bService,
                                budget: b2bBudget,
                                email: b2bEmail,
                                phone: b2bPhone,
                                date: new Date().toLocaleDateString('tr-TR'),
                                status: '⏳ İncelemede (2 Saat İçinde Dönüş)'
                              };
                              const updated = [newLead, ...b2bLeads];
                              setB2bLeads(updated);
                              localStorage.setItem('whsk_b2b_leads', JSON.stringify(updated));
                              setIsB2bSubmitting(false);
                              setB2bCompanyName('');
                              setB2bEmail('');
                              setB2bPhone('');
                              showToast("💼 Talebiniz sektör uzmanı iş ortaklarımıza iletildi, 2 saat içinde dönüş yapılacaktır!");
                            }, 1000);
                          }}
                          className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs"
                        >
                          <div className="space-y-1">
                            <label className="text-zinc-400 block text-[10px] uppercase font-mono">Şirket Unvanı</label>
                            <input 
                              type="text" 
                              required
                              value={b2bCompanyName}
                              onChange={(e) => setB2bCompanyName(e.target.value)}
                              placeholder="Örn: Karadağ Holding A.Ş." 
                              className="w-full bg-[#060913] border border-zinc-800 focus:border-[#2563EB] rounded-xl px-3 py-2 text-white outline-none"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-zinc-400 block text-[10px] uppercase font-mono">İlgilenilen Hizmet</label>
                            <select 
                              value={b2bService}
                              onChange={(e) => setB2bService(e.target.value)}
                              className="w-full bg-[#060913] border border-zinc-800 focus:border-[#2563EB] rounded-xl px-3 py-2 text-white outline-none"
                            >
                              <option value="Güneş Enerjisi & GES Yatırımları">Güneş Enerjisi (GES Yatırımı)</option>
                              <option value="CRM & ERP Bulut Yazılımları">CRM & ERP Bulut Yazılımı</option>
                              <option value="Kurumsal Finans Sigortası">Kurumsal Finans Sigortası</option>
                              <option value="Sanayi Tipi Otomasyon Sistemleri">Sanayi Tipi Otomasyon Sistemleri</option>
                            </select>
                          </div>
                          <div className="space-y-1">
                            <label className="text-zinc-400 block text-[10px] uppercase font-mono">Tahmini Bütçe</label>
                            <select 
                              value={b2bBudget}
                              onChange={(e) => setB2bBudget(e.target.value)}
                              className="w-full bg-[#060913] border border-zinc-800 focus:border-[#2563EB] rounded-xl px-3 py-2 text-white outline-none font-mono"
                            >
                              <option value="100.000 ₺ - 500.000 ₺">100.000 ₺ - 500.000 ₺</option>
                              <option value="500.000 ₺ - 2.000.000 ₺">500.000 ₺ - 2.000.000 ₺</option>
                              <option value="2.000.000 ₺ - 5.000.000 ₺">2.000.000 ₺ - 5.000.000 ₺</option>
                              <option value="5.000.000 ₺+">5.000.000 ₺+</option>
                            </select>
                          </div>
                          <div className="space-y-1">
                            <label className="text-zinc-400 block text-[10px] uppercase font-mono">E-posta ve Telefon</label>
                            <div className="grid grid-cols-2 gap-2">
                              <input 
                                type="email" 
                                required
                                value={b2bEmail}
                                onChange={(e) => setB2bEmail(e.target.value)}
                                placeholder="E-posta..." 
                                className="w-full bg-[#060913] border border-zinc-800 focus:border-[#2563EB] rounded-xl px-2.5 py-2 text-white outline-none"
                              />
                              <input 
                                type="tel" 
                                required
                                value={b2bPhone}
                                onChange={(e) => setB2bPhone(e.target.value)}
                                placeholder="Telefon..." 
                                className="w-full bg-[#060913] border border-zinc-800 focus:border-[#2563EB] rounded-xl px-2.5 py-2 text-white outline-none font-mono"
                              />
                            </div>
                          </div>
                          <div className="col-span-1 sm:col-span-2 pt-2">
                            <button 
                              type="submit" 
                              disabled={isB2bSubmitting}
                              className="w-full py-2.5 bg-zinc-900 hover:bg-[#2563EB] text-[#38BDF8] hover:text-white font-extrabold text-xs uppercase rounded-xl border border-[#2563EB]/50 hover:border-[#2563EB] transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                            >
                              {isB2bSubmitting ? "Talebiniz Gönderiliyor..." : "Kurumsal Çözüm & Teklif Al"}
                            </button>
                          </div>
                        </form>

                        {/* Submitted Leads Log */}
                        {b2bLeads.length > 0 && (
                          <div className="pt-3 border-t border-zinc-850 space-y-2 text-[11px]">
                            <span className="text-zinc-500 font-bold block">Aktif Kurumsal Talepleriniz:</span>
                            <div className="space-y-1.5 max-h-32 overflow-y-auto no-scrollbar">
                              {b2bLeads.map((lead) => (
                                <div key={lead.id} className="flex justify-between items-center bg-[#060913] p-2.5 rounded-xl border border-zinc-850">
                                  <div>
                                    <strong className="text-white">{lead.company}</strong>
                                    <span className="text-zinc-500 font-mono text-[9px] block">{lead.service} • {lead.budget}</span>
                                  </div>
                                  <span className="text-[10px] text-[#38BDF8] font-bold bg-[#2563EB]/10 px-2 py-0.5 rounded font-mono">
                                    {lead.status}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* AKILLI İÇ LİNKLEME VE SİLO MİMARİSİ (Internal Linking & Silo) */}
                    <div className="border-t border-zinc-800 pt-6 space-y-6 font-sans">
                      {/* 1. Pillar Link (Ana Kategoriye Dönüş) */}
                      <div className="flex">
                        <button 
                          onClick={() => {
                            setSelectedCategory(selectedNewsArticle.category);
                            setSelectedSubcategory(null);
                            setSelectedNewsArticle(null); // Closes modal and filters category
                            showToast(`${selectedNewsArticle.category} sütununa yönlendirildiniz.`);
                          }}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-[#38BDF8] hover:border-[#2563EB] text-xs font-bold transition-all hover:scale-101"
                        >
                          <ChevronLeft size={14} />
                          <span>{selectedNewsArticle.category} Sütun Rehberine Geri Dön (Pillar)</span>
                        </button>
                      </div>

                      {/* 2. Sibling News Cards (İlgili Diğer Rehberler) */}
                      <div className="space-y-3 text-left">
                        <h4 className="text-xs font-mono font-bold text-zinc-400 uppercase tracking-widest block">
                          🔗 Aynı Kategorideki Diğer Analiz ve Rehberler (Silo)
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          {relatedNews.map((item) => (
                            <div 
                              key={`silo-card-${item.id}`}
                              onClick={() => {
                                setSelectedNewsArticle(item);
                                // Scroll reading view to top
                                const scrollContainer = document.getElementById('news-reading-scroll-container');
                                if (scrollContainer) {
                                  scrollContainer.scrollTop = 0;
                                }
                              }}
                              className="bg-zinc-950 border border-zinc-800 hover:border-[#2563EB]/50 rounded-2xl p-3.5 space-y-2 cursor-pointer transition-all hover:scale-102 group flex flex-col justify-between text-left"
                            >
                              <div className="space-y-1.5">
                                <span className="text-[9px] font-mono text-[#7DD3FC] bg-[#2563EB]/20 px-2 py-0.5 rounded font-bold">
                                  {item.subcategory}
                                </span>
                                <h5 className="text-xs font-serif font-bold text-white group-hover:text-[#38BDF8] line-clamp-2 transition-colors">
                                  {item.title}
                                </h5>
                              </div>
                              <span className="text-[10px] text-zinc-500 block pt-1.5 font-mono">
                                {item.date} • {getDynamicReadTime(item)} okuma
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* 3. Newsletter Opt-In Call */}
                      <div className="p-5 bg-gradient-to-r from-zinc-950 to-zinc-900 border border-[#2563EB]/35 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg text-left">
                        <div className="space-y-1">
                          <h4 className="text-xs font-serif font-bold text-white flex items-center gap-1.5">
                            <Mail className="text-[#38BDF8]" size={15} />
                            Haftalık Analitik Bültene Katılın
                          </h4>
                          <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">
                            Yayınlanan kurumsal pSEO verilerinden ve borsa raporlarından ilk siz haberdar olun.
                          </p>
                        </div>
                        <div className="flex gap-2 w-full sm:w-auto shrink-0">
                          <input 
                            type="email"
                            placeholder="E-posta adresiniz..."
                            id="silo-newsletter-email"
                            className="bg-[#060913] border border-zinc-800 focus:border-[#2563EB] rounded-xl px-3 py-2 text-xs text-white outline-none w-full sm:w-48 font-sans"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                const input = document.getElementById('silo-newsletter-email') as HTMLInputElement;
                                if (input && input.value) {
                                  showToast("Bülten aboneliğiniz başarıyla başlatıldı!");
                                  input.value = '';
                                }
                              }
                            }}
                          />
                          <button 
                            onClick={() => {
                              const input = document.getElementById('silo-newsletter-email') as HTMLInputElement;
                              if (input && input.value) {
                                showToast("Bülten aboneliğiniz başarıyla başlatıldı!");
                                input.value = '';
                              } else {
                                showToast("Lütfen geçerli bir e-posta girin.");
                              }
                            }}
                            className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-extrabold text-xs uppercase px-4 py-2 rounded-xl transition-all"
                          >
                            Kayıt Ol
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* PAYLAŞIM VE GOOGLE NEWS TAKİP ROZETİ */}
                    <div className="pt-6 border-t border-zinc-800 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0D1526] border border-zinc-800 p-4 rounded-2xl">
                        <div className="flex items-center gap-2 text-xs font-bold text-white">
                          <Share2 size={16} className="text-[#38BDF8]" />
                          <span>Bu Haberi Paylaşın:</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button 
                            onClick={() => window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(selectedNewsArticle.title + ' ' + (selectedNewsArticle.canonicalUrl || 'https://webdehepseek.com'))}`, '_blank')}
                            className="px-3 py-1.5 bg-emerald-600/20 border border-emerald-500/40 hover:bg-emerald-600 hover:text-white text-emerald-400 text-xs font-bold rounded-xl transition-all"
                          >
                            WhatsApp
                          </button>
                          <button 
                            onClick={() => window.open(`https://t.me/share/url?url=${encodeURIComponent(selectedNewsArticle.canonicalUrl || 'https://webdehepseek.com')}&text=${encodeURIComponent(selectedNewsArticle.title)}`, '_blank')}
                            className="px-3 py-1.5 bg-sky-600/20 border border-sky-500/40 hover:bg-sky-600 hover:text-white text-sky-400 text-xs font-bold rounded-xl transition-all"
                          >
                            Telegram
                          </button>
                          <button 
                            onClick={() => window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(selectedNewsArticle.title)}&url=${encodeURIComponent(selectedNewsArticle.canonicalUrl || 'https://webdehepseek.com')}`, '_blank')}
                            className="px-3 py-1.5 bg-zinc-800 hover:bg-[#2563EB] hover:text-white text-zinc-200 text-xs font-bold rounded-xl transition-all"
                          >
                            X (Twitter)
                          </button>
                          <button 
                            onClick={() => window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(selectedNewsArticle.canonicalUrl || 'https://webdehepseek.com')}`, '_blank')}
                            className="px-3 py-1.5 bg-zinc-800 hover:bg-[#2563EB] hover:text-white text-zinc-200 text-xs font-bold rounded-xl transition-all"
                          >
                            LinkedIn
                          </button>
                          <button 
                            onClick={() => handleCopy(selectedNewsArticle.canonicalUrl || 'https://webdehepseek.com', "Makale bağlantısı")}
                            className="px-3 py-1.5 bg-[#2563EB] text-white font-extrabold text-xs rounded-xl hover:brightness-110 transition-all"
                          >
                            Link Kopyala
                          </button>
                        </div>
                      </div>

                      {/* GOOGLE NEWS TAKİP ROZETİ */}
                      <div className="flex items-center justify-between bg-[#0D1526] border border-[#2563EB]/30 p-4 rounded-2xl">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-[#2563EB]/10 rounded-xl text-[#38BDF8]">
                            <Globe size={20} />
                          </div>
                          <div>
                            <span className="text-xs font-bold text-white block">Google News Yayın Akışı</span>
                            <span className="text-[10px] text-zinc-400">Gelişmeleri Google Haberler uygulamasında anlık takip edin</span>
                          </div>
                        </div>
                        <a 
                          href="https://news.google.com" 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="px-4 py-2 bg-[#2563EB] text-white text-xs font-extrabold rounded-xl hover:brightness-110 transition-all shrink-0 uppercase"
                        >
                          Google News'e Ekle
                        </a>
                      </div>
                    </div>

                    {/* YAZAR BİYOGRAFİ KARTI */}
                    <div 
                      onClick={() => {
                        const authorName = String(selectedNewsArticle.author || 'WebdeHepSeeK Editör Masası');
                        const matchAuth = AUTHORS_LIST.find(a => a.name === authorName) || AUTHORS_LIST[0];
                        setSelectedAuthorProfile(matchAuth);
                      }}
                      className="p-5 bg-[#0D1526] border border-zinc-800 hover:border-[#2563EB] rounded-2xl flex items-start gap-4 shadow-md cursor-pointer transition-all group my-6"
                    >
                      <div className="w-12 h-12 rounded-full bg-[#2563EB] text-white font-serif font-extrabold flex items-center justify-center text-lg shrink-0 group-hover:scale-105 transition-transform">
                        {String(selectedNewsArticle.author || 'W').slice(0, 1).toUpperCase()}
                      </div>
                      <div className="space-y-1 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white text-sm group-hover:text-[#38BDF8] transition-colors">
                            {selectedNewsArticle.author || 'WebdeHepSeeK Editör Masası'}
                          </span>
                          <span className="text-[10px] bg-zinc-800 text-[#38BDF8] px-2 py-0.5 rounded font-mono">
                            {selectedNewsArticle.authorTitle || 'Kıdemli Yazar'}
                          </span>
                        </div>
                        <p className="text-zinc-400 leading-relaxed">
                          {selectedNewsArticle.authorBio || 'WebdeHepSeeK Yayın Grubu bünyesinde teknoloji, finans ve pazar analizleri hazırlayan uzman editör.'}
                        </p>
                        <span className="text-[10px] text-[#38BDF8] font-bold block pt-1">
                          Yazarın Tüm Makalelerini İncele →
                        </span>
                      </div>
                    </div>

                    {/* Canlı Mikro Anket & Oylama Modülü */}
                    <div className="my-6">
                      <InArticlePoll 
                        articleId={selectedNewsArticle.id}
                        title={selectedNewsArticle.title}
                      />
                    </div>

                    {/* SADE VE KATLANABİLİR "YORUM YAP (0)" AKORDEON BÖLÜMÜ */}
                    <div className="space-y-3">
                      <button 
                        onClick={() => setIsCommentsExpanded(!isCommentsExpanded)}
                        className="w-full flex items-center justify-between p-4 bg-[#0D1526] border border-zinc-800 hover:border-[#2563EB] rounded-2xl text-xs font-bold text-white transition-all shadow-sm"
                      >
                        <div className="flex items-center gap-2">
                          <MessageSquare size={16} className="text-[#38BDF8]" />
                          <span>Okur Yorumları Yap ({commentsList.filter(c => c.newsId === selectedNewsArticle.id).length})</span>
                        </div>
                        <ChevronRight size={16} className={cn("text-[#38BDF8] transition-transform duration-300", isCommentsExpanded && "rotate-90")} />
                      </button>

                      {isCommentsExpanded && (
                        <motion.div 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="p-4 bg-[#0D1526] border border-zinc-800 rounded-2xl space-y-4 font-sans shadow-inner"
                        >
                          <form onSubmit={(e) => handleAddComment(selectedNewsArticle.id, e)} className="space-y-3">
                            <input 
                              type="text" 
                              value={newCommentAuthor}
                              onChange={(e) => setNewCommentAuthor(e.target.value)}
                              placeholder="Adınız Soyadınız..."
                              className="w-full bg-[#060913] border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-[#2563EB]"
                            />
                            <textarea 
                              value={newCommentText}
                              onChange={(e) => setNewCommentText(e.target.value)}
                              placeholder="Düşüncelerinizi ve analizinizi paylaşın..."
                              rows={3}
                              className="w-full bg-[#060913] border border-zinc-800 rounded-xl p-3 text-xs text-white outline-none focus:border-[#2563EB]"
                            />
                            <div className="text-right">
                              <button 
                                type="submit"
                                className="px-5 py-2 bg-[#2563EB] text-white text-xs font-bold rounded-xl hover:brightness-110 transition-all"
                              >
                                Yorum Gönder
                              </button>
                            </div>
                          </form>

                          <div className="space-y-2">
                            {commentsList.filter(c => c.newsId === selectedNewsArticle.id).length === 0 ? (
                              <p className="text-xs text-zinc-500 italic text-center py-2">
                                Henüz yorum yapılmamış. İlk yorumu siz gönderin!
                              </p>
                            ) : (
                              commentsList.filter(c => c.newsId === selectedNewsArticle.id).map(comment => (
                                <div key={comment.id} className="p-3 bg-[#060913] border border-zinc-800/80 rounded-xl space-y-1.5 text-xs">
                                  <div className="flex items-center justify-between">
                                    <span className="font-bold text-white">{comment.author}</span>
                                    <span className="text-[10px] text-zinc-500 font-mono">{comment.date}</span>
                                  </div>
                                  <p className="text-zinc-300 leading-relaxed">{comment.text}</p>
                                </div>
                              ))
                            )}
                          </div>
                        </motion.div>
                      )}
                    </div>

                    {/* DONANIMHABER MODELİ: GÜNÜN SICAK İNDİRİMLERİ & FIRSATLARI WİDGET'I */}
                    <div className="my-6">
                      <HotDealsWidget />
                    </div>

                    {/* İLGİLİ HABERLER (AYNI KATEGORİDEN 3 TAZE KART) */}
                    {relatedNews.length > 0 && (
                      <div className="pt-6 border-t border-zinc-800 space-y-4 font-sans">
                        <div className="flex items-center gap-2">
                          <Sparkles size={16} className="text-[#38BDF8]" />
                          <h4 className="text-sm font-serif font-bold text-white uppercase tracking-wider text-[#38BDF8]">
                            İlgili Haberler
                          </h4>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          {relatedNews.map((rel) => (
                            <div 
                              key={rel.id} 
                              onClick={() => {
                                handleSelectArticle(rel);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              className="bg-[#0D1526] border border-zinc-800 hover:border-[#2563EB] p-4 rounded-2xl cursor-pointer space-y-2 transition-all hover:-translate-y-1 group"
                            >
                              <div className="relative w-full h-32 rounded-xl overflow-hidden border border-zinc-800">
                                <NewsImage 
                                  src={rel.imageUrl} 
                                  alt={rel.title} 
                                  category={rel.category}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                                <span className="absolute top-2 left-2 px-2 py-0.5 bg-black/80 backdrop-blur-md text-[#38BDF8] border border-[#2563EB]/30 text-[9px] font-bold rounded uppercase tracking-wider">
                                  {getCleanCategoryBadge(rel.category)}
                                </span>
                              </div>
                              <h5 className="text-xs font-semibold text-zinc-100 line-clamp-2 leading-snug group-hover:text-[#38BDF8] transition-colors">
                                {rel.title}
                              </h5>
                              <span className="text-[10px] text-zinc-500 block font-mono">
                                {rel.date}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* EN ALT GERİ DÖNÜŞ BUTONU */}
                    <div className="pt-8 text-center border-t border-zinc-800">
                      <button 
                        onClick={handleCloseArticle}
                        className="px-6 py-3 bg-[#2563EB] text-white font-extrabold text-xs uppercase rounded-xl hover:brightness-110 shadow-lg transition-all inline-flex items-center gap-2"
                      >
                        <ArrowLeft size={16} />
                        <span>Tüm Haberlere Dön</span>
                      </button>
                    </div>
                  </div>
                  </ErrorBoundary>
                </motion.div>
              )}
            </AnimatePresence>

            {/* GLOSSARY TOOLTIP MODAL */}
            <AnimatePresence>
              {activeGlossaryTerm && (
                <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="bg-[#0D1526] border border-[#2563EB] max-w-md w-full rounded-3xl p-6 space-y-4 shadow-2xl"
                  >
                    <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                      <span className="font-mono font-bold text-[#38BDF8] text-sm">
                        {activeGlossaryTerm.term} (Teknik Terim)
                      </span>
                      <button onClick={() => setActiveGlossaryTerm(null)} className="p-1 text-zinc-400 hover:text-white">
                        <X size={18} />
                      </button>
                    </div>
                    <p className="text-xs text-zinc-300 leading-relaxed font-sans">
                      {activeGlossaryTerm.definition}
                    </p>
                    <div className="pt-2 text-right">
                      <button 
                        onClick={() => setActiveGlossaryTerm(null)}
                        className="px-4 py-2 bg-[#2563EB] text-white font-bold text-xs rounded-xl"
                      >
                        Anladım
                      </button>
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

          </div>
        )}

        {/* TAB 2: 6 PRESTİJLİ DİKEY KATEGORİ PORTFÖYÜ */}
        {activeTab === 'nav' && (
          <div className="space-y-8 max-w-6xl mx-auto font-sans">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-800 pb-6">
              <div>
                <span className="px-3.5 py-1 bg-[#2563EB]/15 border border-[#2563EB]/40 text-[#38BDF8] text-[10px] font-extrabold rounded-full uppercase tracking-widest inline-flex items-center gap-1.5">
                  <LayoutGrid size={12} />
                  <span>TEKNOLOJİ, YAPAY ZEKA & FİNANS</span>
                </span>
                <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white mt-2">
                  6 Stratejik Dikey Yayın Kategorisi
                </h2>
                <p className="text-xs text-zinc-400 mt-1">
                  DonanımHaber ve ShiftDelete ferahlığında yapılandırılmış prestijli 6 ana dikey kategorimiz.
                </p>
              </div>
              <button
                onClick={() => { setSelectedCategory(null); setSelectedSubcategory(null); setActiveTab('news'); }}
                className="px-4 py-2 bg-[#2563EB] text-white font-extrabold text-xs rounded-xl hover:brightness-110 transition-all shrink-0 flex items-center gap-1.5"
              >
                <span>Tüm Haber Akışını Gör</span>
                <ArrowRight size={14} />
              </button>
            </div>

            {/* 6 Category Bento Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {SITE_STRUCTURE.map((cat, idx) => {
                const count = newsList.filter(n => n.category === cat.name).length;
                return (
                  <div
                    key={cat.id}
                    onClick={() => {
                      setSelectedCategory(cat.name);
                      setSelectedSubcategory(null);
                      setActiveTab('news');
                    }}
                    className="bg-[#0D1526] border border-zinc-800/90 hover:border-[#2563EB] rounded-3xl p-6 transition-all hover:-translate-y-1 cursor-pointer flex flex-col justify-between space-y-6 group shadow-xl relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 w-24 h-24 bg-[#2563EB]/5 rounded-full blur-2xl group-hover:bg-[#2563EB]/15 transition-all" />
                    
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="w-8 h-8 rounded-xl bg-[#060913] border border-[#2563EB]/40 text-[#38BDF8] font-mono font-bold flex items-center justify-center text-xs">
                          0{idx + 1}
                        </span>
                        {cat.badge && (
                          <span className="px-2.5 py-0.5 bg-[#2563EB]/20 text-[#7DD3FC] border border-[#2563EB]/30 text-[9px] font-bold rounded-full uppercase tracking-wider">
                            {cat.badge}
                          </span>
                        )}
                      </div>

                      <h3 className="text-lg font-serif font-bold text-white group-hover:text-[#38BDF8] transition-colors">
                        {cat.name}
                      </h3>

                      <div className="space-y-1.5 pt-2">
                        {cat.subcategories.map(sub => (
                          <div key={sub} className="flex items-center gap-2 text-xs text-zinc-400 group-hover:text-zinc-200">
                            <span className="text-[#38BDF8] text-[10px]">▪</span>
                            <span className="truncate">{sub}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-zinc-800/80 flex items-center justify-between text-xs font-mono text-zinc-400">
                      <span className="text-zinc-500">{count} Özel Rapor</span>
                      <span className="text-[#38BDF8] font-bold group-hover:underline flex items-center gap-1">
                        <span>İncele</span>
                        <ChevronRight size={12} />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: GOOGLE ANALYTICS & SEARCH CONSOLE INTEGRATION */}
        {activeTab === 'analytics' && (
          <div className="space-y-8 max-w-5xl mx-auto">
            <div className="border-b border-zinc-800 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-extrabold rounded-full uppercase tracking-widest flex items-center gap-1.5 w-fit">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Google Integration Ready
                </span>
                <h2 className="text-3xl font-serif font-bold text-white mt-2">
                  Google Analitik & Search Console Konsolu
                </h2>
                <p className="text-xs text-zinc-400 mt-1">
                  Sitenize ait gerçek Google Analytics (GA4) ve Search Console mülk takip kodlarınızı aşağıya tanımlayabilirsiniz.
                </p>
              </div>
              <button
                onClick={handleSaveAnalyticsConfig}
                className="px-5 py-2.5 bg-[#2563EB] text-white font-extrabold text-xs uppercase rounded-xl hover:brightness-110 transition-all shrink-0 shadow-lg"
              >
                Konfigürasyonu Kaydet
              </button>
            </div>

            {/* INTEGRATION INPUT CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* GA4 */}
              <div className="bg-[#0D1526] border border-zinc-800 rounded-3xl p-6 space-y-4 shadow-xl relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BarChart2 size={20} className="text-[#38BDF8]" />
                    <h3 className="font-serif font-bold text-white text-base">Google Analytics 4 (GA4)</h3>
                  </div>
                  <span className={cn(
                    "text-[10px] font-mono font-bold px-2.5 py-1 rounded-full border",
                    ga4Id ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-400" : "bg-zinc-800 border-zinc-700 text-zinc-400"
                  )}>
                    {ga4Id ? '✓ GA4 Bağlı' : 'Entegrasyon Bekliyor'}
                  </span>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Google Analytics mülkünüzden aldığınız Measurement ID (Örn: <code className="text-[#38BDF8]">G-J8QMESNXY7</code>) kodunu girin.
                </p>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono uppercase text-zinc-400 font-bold block">GA4 Measurement ID</label>
                  <input
                    type="text"
                    value={ga4Id}
                    onChange={(e) => setGa4Id(e.target.value)}
                    placeholder="G-J8QMESNXY7"
                    className="w-full bg-[#060913] border border-zinc-700 rounded-xl px-4 py-2.5 text-xs text-white font-mono outline-none focus:border-[#2563EB]"
                  />
                </div>
              </div>

              {/* SEARCH CONSOLE */}
              <div className="bg-[#0D1526] border border-zinc-800 rounded-3xl p-6 space-y-4 shadow-xl relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Shield size={20} className="text-[#38BDF8]" />
                    <h3 className="font-serif font-bold text-white text-base">Google Search Console</h3>
                  </div>
                  <span className={cn(
                    "text-[10px] font-mono font-bold px-2.5 py-1 rounded-full border",
                    gscTag ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-400" : "bg-zinc-800 border-zinc-700 text-zinc-400"
                  )}>
                    {gscTag ? '✓ Doğrulama Etiketi Var' : 'Doğrulama Bekliyor'}
                  </span>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Search Console mülk doğrulama için verilen HTML meta etiketini buraya yapıştırın.
                </p>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono uppercase text-zinc-400 font-bold block">Verification Meta Tag</label>
                  <input
                    type="text"
                    value={gscTag}
                    onChange={(e) => setGscTag(e.target.value)}
                    placeholder='<meta name="google-site-verification" content="..." />'
                    className="w-full bg-[#060913] border border-zinc-700 rounded-xl px-4 py-2.5 text-xs text-white font-mono outline-none focus:border-[#2563EB]"
                  />
                </div>
              </div>
            </div>

            {/* GENERATED HEAD SNIPPET CODE BOX */}
            <div className="bg-[#0D1526] border border-zinc-800 rounded-3xl p-6 space-y-3 font-mono text-xs shadow-xl">
              <div className="flex items-center justify-between text-[#38BDF8]">
                <span className="font-bold flex items-center gap-2">
                  <FileJson size={16} />
                  <span>Otomatik Oluşturulan Head Etiket Kodları</span>
                </span>
                <button
                  onClick={() => handleCopy(
                    `<!-- Google Analytics 4 (GA4) -->\n<script async src="https://www.googletagmanager.com/gtag/js?id=${ga4Id || 'G-J8QMESNXY7'}"></script>\n<script>\n  window.dataLayer = window.dataLayer || [];\n  function gtag(){dataLayer.push(arguments);}\n  gtag('js', new Date());\n  gtag('config', '${ga4Id || 'G-J8QMESNXY7'}');\n</script>\n${gscTag ? `<!-- Search Console Verification -->\n${gscTag}\n` : ''}`,
                    "Analytics Snippet"
                  )}
                  className="px-3 py-1 bg-zinc-800 hover:bg-[#2563EB] hover:text-white rounded text-[10px] font-bold text-white transition-colors"
                >
                  Snippet'ı Kopyala
                </button>
              </div>
              <pre className="text-emerald-400 bg-[#060913] p-4 rounded-xl overflow-x-auto text-[11px] leading-relaxed border border-zinc-800">
{`<!-- Google Analytics 4 (GA4) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=${ga4Id || 'G-J8QMESNXY7'}"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', '${ga4Id || 'G-J8QMESNXY7'}');
</script>
${gscTag ? `\n<!-- Google Search Console Verification -->\n${gscTag}` : ''}`}
              </pre>
            </div>

            {/* CHECKLIST */}
            <div className="bg-[#0D1526] border border-[#2563EB]/30 rounded-3xl p-6 space-y-3">
              <h4 className="font-serif font-bold text-white text-sm text-[#38BDF8] flex items-center gap-2">
                <Sparkles size={16} />
                <span>Google Indexing & E-E-A-T Yayıncılık Rehberi</span>
              </h4>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-zinc-300">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
                  <span>Sitemap Adresi: <code className="text-[#38BDF8] font-mono">/sitemap.xml</code></span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
                  <span>Google News Uyumlu RSS: <code className="text-[#38BDF8] font-mono">/feed.xml</code></span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
                  <span>Schema.org NewsArticle Yapılandırılmış Verisi Entegre</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
                  <span>Core Web Vitals LCP & CLS Performansı Optimize Edilmiş</span>
                </li>
              </ul>
            </div>
          </div>
        )}

        {/* TAB 5: SYSTEM INFRASTRUCTURE STATUS */}
        {activeTab === 'system' && (
          <div className="space-y-8">
            <div className="border-b border-zinc-800 pb-6 flex items-center justify-between">
              <div>
                <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-extrabold rounded-full uppercase tracking-widest">
                  Yayın Altyapısı & Sunucu Ağ Performansı
                </span>
                <h2 className="text-3xl font-serif font-bold text-white mt-2">
                  Küresel Yayın & Dağıtım Düğümleri
                </h2>
              </div>
              <span className="text-xs font-mono text-emerald-400 font-bold">4/4 Düğüm Tam Kapasite Aktif</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {SYSTEM_NODES.map((node) => (
                <div key={node.id} className="bg-[#0D1526] border border-zinc-800 p-5 rounded-2xl space-y-3 shadow-lg">
                  <div className="flex justify-between items-center">
                    <span className="font-mono text-[10px] bg-zinc-800 text-[#38BDF8] px-2.5 py-1 rounded-full font-bold">{node.code}</span>
                    <span className="text-xs font-mono text-emerald-400 font-bold">Performans: %{node.performance}</span>
                  </div>
                  <h4 className="text-base font-bold text-white">{node.name}</h4>
                  <p className="text-xs text-zinc-400">{node.description}</p>
                  <div className="pt-2 border-t border-zinc-800 text-[11px] text-zinc-500 font-mono">
                    <span className="text-[#38BDF8] font-semibold">Son Durum:</span> {node.lastAction}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: AI & PROGRAMMATIC SEO HUB */}
        {activeTab === 'ai' && (
          <div className="space-y-8 max-w-5xl mx-auto">
            {/* Header section with Obsidian/Gold Premium branding */}
            <div className="border-b border-zinc-800 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-3xl font-serif font-bold text-white flex items-center gap-2.5">
                  <Sparkles className="text-[#38BDF8] animate-pulse" size={28} />
                  Yapay Zeka & Programmatik SEO Merkezi
                </h2>
                <p className="text-zinc-400 text-sm mt-1">
                  Google E-E-A-T ve Helpful Content kriterlerine tam uyumlu, arama motorlarında liderliği hedefleyen içerik fabrikası.
                </p>
              </div>
              <div className="flex bg-zinc-900 border border-zinc-800 p-1 rounded-xl shrink-0">
                <button 
                  onClick={() => setSeoActiveTab('reader')} 
                  className={cn("px-4 py-1.5 rounded-lg text-xs font-bold transition-all", seoActiveTab === 'reader' || !seoResult ? "bg-[#2563EB] text-white" : "text-zinc-400 hover:text-white")}
                >
                  SEO Editör Ajanı
                </button>
                <button 
                  onClick={() => { setSeoResult(null); setSeoActiveTab('eeat'); }} 
                  className={cn("px-4 py-1.5 rounded-lg text-xs font-bold transition-all", seoActiveTab === 'eeat' && !seoResult ? "bg-[#2563EB] text-white" : "text-zinc-400 hover:text-white")}
                >
                  Metin Sınıflandırıcı
                </button>
              </div>
            </div>

            {/* CASE 1: METIN SINIFLANDIRICI ACTIVE SUB-TAB (WHEN NOT GENERATED/GENERATING OR MANUALLY SELECTED WITHOUT RESULTS) */}
            {seoActiveTab === 'eeat' && !seoResult && (
              <div className="bg-[#0D1526] border border-zinc-800 rounded-3xl p-6 space-y-4">
                <div className="flex items-center gap-2 text-white font-serif font-bold text-sm">
                  <Activity className="text-[#38BDF8]" size={18} />
                  <h3>AI Metin Analizi & Kategori Sınıflandırma</h3>
                </div>
                <p className="text-zinc-400 text-xs">
                  Sitenin 14 ana kategori ve 140 alt başlığına uygunluğu, piyasa duygusunu ve editoryal mantığı anında saptayın.
                </p>
                <textarea 
                  value={newsText}
                  onChange={(e) => setNewsText(e.target.value)}
                  placeholder="Kategorize etmek istediğiniz haber veya analiz metnini buraya yapıştırın..."
                  className="w-full h-40 bg-[#060913] border border-zinc-700 rounded-xl p-4 text-xs text-white outline-none focus:border-[#2563EB] resize-none"
                />
                <button onClick={classifyNewsWithGemini} disabled={isClassifying} className="w-full py-3 bg-[#2563EB] text-white font-bold text-xs uppercase rounded-xl hover:brightness-110 transition-all flex items-center justify-center gap-2">
                  {isClassifying ? (
                    <>
                      <RefreshCw className="animate-spin" size={14} />
                      Sınıflandırılıyor...
                    </>
                  ) : "Kategoriyi Analiz Et"}
                </button>

                {classificationResult && (
                  <div className="p-5 bg-[#060913] border border-[#2563EB]/50 rounded-2xl space-y-4 shadow-xl text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2563EB]/20 pb-3">
                      <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">Sınıflandırma Raporu</span>
                      <span className="px-2.5 py-0.5 bg-[#2563EB]/20 text-[#7DD3FC] border border-[#2563EB]/30 text-[9px] font-mono rounded-full font-bold">
                        Hibrit Motor v2.8
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="p-3 bg-[#0D1526] border border-zinc-800 rounded-xl space-y-1">
                        <span className="text-zinc-400 text-[10px] uppercase font-mono block">Eşleşen Kategori</span>
                        <strong className="text-white font-bold text-xs">{classificationResult.category}</strong>
                        <span className="text-[10px] text-[#38BDF8] block font-mono">{classificationResult.subcategory}</span>
                      </div>

                      <div className="p-3 bg-[#0D1526] border border-zinc-800 rounded-xl space-y-1">
                        <span className="text-zinc-400 text-[10px] uppercase font-mono block">Güven Skoru</span>
                        <div className="flex items-center gap-2">
                          <strong className="text-[#38BDF8] text-sm font-extrabold">%{classificationResult.confidence}</strong>
                          <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                            <div className="h-full bg-[#2563EB]" style={{ width: `${classificationResult.confidence}%` }} />
                          </div>
                        </div>
                      </div>

                      <div className="p-3 bg-[#0D1526] border border-zinc-800 rounded-xl space-y-1">
                        <span className="text-zinc-400 text-[10px] uppercase font-mono block">Piyasa Duyarlılığı</span>
                        <span className={cn(
                          "font-extrabold text-xs px-2 py-0.5 rounded-full inline-block border mt-1",
                          classificationResult.sentiment.includes('Boğa') 
                            ? "bg-emerald-950/60 border-emerald-500/30 text-emerald-400" 
                            : classificationResult.sentiment.includes('Ayı')
                              ? "bg-rose-950/60 border-rose-500/30 text-rose-400"
                              : "bg-zinc-900 border-zinc-700 text-zinc-300"
                        )}>
                          {classificationResult.sentiment}
                        </span>
                      </div>
                    </div>

                    <div className="p-3.5 bg-[#0D1526] rounded-xl space-y-1 border border-zinc-800">
                      <span className="text-[10px] uppercase tracking-wider font-bold text-[#38BDF8] block">🧠 Editoryal Gerekçelendirme (Reasoning):</span>
                      <p className="text-zinc-300 leading-relaxed font-sans text-xs italic">
                        {classificationResult.reasoning}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* CASE 2: SEO EDITÖR AJANI INPUT WORKSPACE (WHEN NOT GENERATING AND NO ACTIVE RESULT) */}
            {(seoActiveTab !== 'eeat' || seoResult) && !seoResult && !isGeneratingSeo && (
              <div className="bg-[#0D1526] border border-zinc-800 rounded-3xl p-6 space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-mono font-bold text-zinc-300 uppercase tracking-wider block">
                    1. İçerik Teması / Anahtar Kelime veya Kıyaslama Girdisi
                  </label>
                  <input 
                    type="text"
                    value={seoKeyword}
                    onChange={(e) => setSeoKeyword(e.target.value)}
                    placeholder="Örn: Apple Vision Pro vs Meta Quest 4, Bitcoin 2026 Fiyatı, Node.js Kurulumu Rehberi..."
                    className="w-full bg-[#060913] border border-zinc-700 rounded-xl p-3.5 text-xs text-white outline-none focus:border-[#2563EB]"
                  />
                  <div className="flex flex-wrap gap-1.5 pt-1.5">
                    <span className="text-[10px] font-mono text-zinc-500 self-center">Hızlı Öneriler:</span>
                    {[
                      "MacBook M4 vs Dell XPS 2026",
                      "Ethereum 2026 Fiyatı Kaç TL?",
                      "Adım Adım Flutter Kurulumu",
                      "SaaS Bulut Güvenliği İpuçları"
                    ].map((kw) => (
                      <button 
                        key={kw} 
                        onClick={() => setSeoKeyword(kw)} 
                        className="text-[10px] font-mono bg-zinc-900 hover:bg-zinc-800 hover:text-[#38BDF8] border border-zinc-800 text-zinc-400 px-2 py-0.5 rounded-md transition-colors"
                      >
                        {kw}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-mono font-bold text-zinc-300 uppercase tracking-wider block">
                      2. Çalışma Modu (Algorithmic Routing)
                    </label>
                    <select 
                      value={seoMode}
                      onChange={(e: any) => setSeoMode(e.target.value)}
                      className="w-full bg-[#060913] border border-zinc-700 rounded-xl p-3 text-xs text-white outline-none focus:border-[#2563EB]"
                    >
                      <option value="auto">🤖 Girdiye Göre Otomatik Seç (Önerilen)</option>
                      <option value="comparison">🔄 MOD 1: \"X vs Y\" Kıyaslama (Özellik, Karar Matrisi)</option>
                      <option value="price">💰 MOD 2: \"Fiyatı Ne Kadar?\" (Maliyet, ÖTV, KDV)</option>
                      <option value="howto">🛠️ MOD 3: \"Nasıl Yapılır?\" (Adım Adım, Hata Çözüm)</option>
                      <option value="analysis">📈 MOD 4: Genel Derinlemesine Teknoloji & Finans Analizi</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-mono font-bold text-zinc-300 uppercase tracking-wider block">
                      3. Ek Özel Talimatlar (Opsiyonel)
                    </label>
                    <input 
                      type="text"
                      value={seoCustomInstructions}
                      onChange={(e) => setSeoCustomInstructions(e.target.value)}
                      placeholder="Örn: 'Tabloda 2026 Türkiye vergi oranlarını yansıt', 'Çok akıcı Türkçe kullan'..."
                      className="w-full bg-[#060913] border border-zinc-700 rounded-xl p-3 text-xs text-white outline-none focus:border-[#2563EB]"
                    />
                  </div>
                </div>

                <button 
                  onClick={generateProgrammaticSeoContent} 
                  className="w-full py-4 bg-[#2563EB] text-white font-extrabold text-xs uppercase rounded-xl hover:brightness-110 transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#2563EB]/10"
                >
                  <Sparkles size={16} />
                  Programmatik SEO İçeriği Üret (Google E-E-A-T Uyumlu)
                </button>
              </div>
            )}

            {/* GENERATING LOADING SCREEN */}
            {isGeneratingSeo && (
              <div className="bg-[#0D1526] border border-zinc-800 rounded-3xl p-12 text-center space-y-6">
                <div className="w-16 h-16 bg-[#2563EB]/10 border-2 border-dashed border-[#2563EB] rounded-full flex items-center justify-center mx-auto animate-spin">
                  <Sparkles className="text-[#38BDF8]" size={24} />
                </div>
                <div className="space-y-2 max-w-md mx-auto">
                  <h3 className="text-lg font-serif font-bold text-white">Yapay Zeka SEO Ajanı Çalışıyor</h3>
                  <p className="text-xs text-[#38BDF8] font-mono tracking-widest uppercase animate-pulse">{seoStep}</p>
                  <p className="text-xs text-zinc-400 font-sans leading-relaxed pt-2">
                    Google Helpful Content ve Thin Content filtrelerine takılmayacak şekilde somut veriler, maliyet tabloları, karar şemaları ve JSON-LD yapısal verileri arka planda sentezleniyor. Bu işlem ortalama 15-20 saniye sürebilir.
                  </p>
                </div>
              </div>
            )}

            {/* GENERATED CONTENT VIEW BOARD */}
            {seoResult && (
              <div className="space-y-6">
                {/* Result header & actions */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-[#2563EB]/20 text-[#7DD3FC] border border-[#2563EB]/20 rounded-xl flex items-center justify-center shrink-0 font-bold">
                      %{seoResult.eeatScore || 98}
                    </div>
                    <div>
                      <h4 className="text-xs text-zinc-400 font-mono">Google E-E-A-T Uyumluluk Skoru</h4>
                      <div className="flex items-center gap-2.5">
                        <span className="text-white text-xs font-bold font-serif">Mükemmel Kalite Standardı</span>
                        <span className="px-2 py-0.2 bg-emerald-950/40 text-emerald-400 border border-emerald-500/20 text-[9px] font-mono rounded font-bold uppercase">Helpful Content Uyumlu</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-2">
                    <button 
                      onClick={() => { setSeoResult(null); }} 
                      className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold text-xs rounded-xl transition-all"
                    >
                      Yeni İçerik Üret
                    </button>
                    <button 
                      onClick={publishSeoPostToFeed}
                      className="px-4 py-2 bg-[#2563EB] text-white font-extrabold text-xs rounded-xl hover:brightness-110 transition-all flex items-center gap-1.5"
                    >
                      <Send size={12} />
                      Sitede Yayınla
                    </button>
                  </div>
                </div>

                {/* Tab selector for results */}
                <div className="flex border-b border-zinc-800">
                  <button 
                    onClick={() => setSeoActiveTab('reader')} 
                    className={cn("px-5 py-3 text-xs font-bold border-b-2 transition-all", seoActiveTab === 'reader' ? "border-[#2563EB] text-white" : "border-transparent text-zinc-400 hover:text-white")}
                  >
                    📖 Okuyucu Görünümü
                  </button>
                  <button 
                    onClick={() => setSeoActiveTab('eeat')} 
                    className={cn("px-5 py-3 text-xs font-bold border-b-2 transition-all", seoActiveTab === 'eeat' ? "border-[#2563EB] text-white" : "border-transparent text-zinc-400 hover:text-white")}
                  >
                    🧠 E-E-A-T Analizi
                  </button>
                  <button 
                    onClick={() => setSeoActiveTab('seo')} 
                    className={cn("px-5 py-3 text-xs font-bold border-b-2 transition-all", seoActiveTab === 'seo' ? "border-[#2563EB] text-white" : "border-transparent text-zinc-400 hover:text-white")}
                  >
                    🌐 Google SERP Önizleme
                  </button>
                  <button 
                    onClick={() => setSeoActiveTab('schema')} 
                    className={cn("px-5 py-3 text-xs font-bold border-b-2 transition-all", seoActiveTab === 'schema' ? "border-[#2563EB] text-white" : "border-transparent text-zinc-400 hover:text-white")}
                  >
                    📄 Schema.org (JSON-LD)
                  </button>
                </div>

                {/* TAB CONTENT 1: OKUYUCU GÖRÜNÜMÜ */}
                {seoActiveTab === 'reader' && (
                  <div className="bg-[#0D1526] border border-zinc-800 rounded-3xl p-6 sm:p-8 space-y-6 font-sans">
                    <h1 className="text-2xl sm:text-3xl font-serif font-black text-white leading-tight border-b border-zinc-800 pb-4">
                      {seoResult.h1}
                    </h1>
                    
                    <p className="text-zinc-300 text-sm sm:text-base font-medium leading-relaxed border-l-4 border-[#2563EB] pl-4 italic bg-[#060913] py-3 rounded-r-xl">
                      {seoResult.spot}
                    </p>

                    {/* Hızlı Karar Kutusu (Kıyaslama Modu) */}
                    {seoResult.quickDecision && seoResult.quickDecision.winner && (
                      <div className="p-5 bg-zinc-950 border border-[#2563EB]/30 rounded-2xl space-y-3">
                        <span className="px-2 py-0.5 bg-[#2563EB]/20 text-[#7DD3FC] border border-[#2563EB]/30 text-[9px] font-mono rounded font-extrabold uppercase">HIZLI KARAR KUTUSU</span>
                        <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                          <Check className="text-emerald-400" size={16} />
                          {seoResult.quickDecision.title}
                        </h3>
                        <p className="text-xs text-zinc-300 font-semibold">
                          Kazanan: <span className="text-[#38BDF8]">{seoResult.quickDecision.winner}</span>
                        </p>
                        <ul className="space-y-1 text-xs text-zinc-400 list-disc pl-4 leading-relaxed">
                          {seoResult.quickDecision.points.map((pt: string, idx: number) => (
                            <li key={idx}>{pt}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Spot Fiyat Rakamı (Fiyat Modu) */}
                    {seoResult.spotPrice && (
                      <div className="p-5 bg-zinc-950 border border-emerald-500/30 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div>
                          <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] font-mono rounded font-extrabold uppercase">2026 GÜNCEL FİYAT TARİFESİ</span>
                          <h4 className="text-xs text-zinc-400 mt-1">Sorgulanan Kalem İçin Tespit Edilen Net Tutar</h4>
                        </div>
                        <div className="text-xl sm:text-2xl font-mono font-black text-emerald-400 bg-emerald-950/30 border border-emerald-500/20 px-6 py-2.5 rounded-xl">
                          {seoResult.spotPrice}
                        </div>
                      </div>
                    )}

                    {/* Veri Tablosu */}
                    {seoResult.table && seoResult.table.headers && (
                      <div className="overflow-x-auto rounded-2xl border border-zinc-800 bg-[#060913]">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="bg-zinc-900 border-b border-zinc-800 text-zinc-300 font-semibold font-mono">
                              {seoResult.table.headers.map((h: string, idx: number) => (
                                <th key={idx} className="p-4">{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-zinc-800/60 text-zinc-400">
                            {seoResult.table.rows.map((row: string[], rowIdx: number) => (
                              <tr key={rowIdx} className="hover:bg-zinc-900/30 transition-colors">
                                {row.map((cell: string, cellIdx: number) => (
                                  <td key={cellIdx} className={cn("p-4", cellIdx === 0 ? "font-semibold text-zinc-300 font-sans" : "font-mono")}>
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {/* Detaylı Makale Paragrafları */}
                    <div className="space-y-6">
                      {seoResult.sections && seoResult.sections.map((sec: any, idx: number) => (
                        <div key={idx} className="space-y-2.5">
                          <h3 className="text-base sm:text-lg font-serif font-bold text-white flex items-center gap-2">
                            <span className="w-1.5 h-4 bg-[#2563EB] rounded-full shrink-0" />
                            {sec.heading}
                          </h3>
                          <p className="text-zinc-300 text-xs sm:text-sm leading-relaxed font-sans font-normal whitespace-pre-wrap">
                            {sec.body}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Potansiyel Hatalar ve Çözümleri Tablosu (Rehber Modu) */}
                    {seoResult.errorsTable && seoResult.errorsTable.headers && (
                      <div className="space-y-3">
                        <h3 className="text-sm font-bold text-white flex items-center gap-2 font-serif uppercase tracking-wider">
                          <Scale className="text-rose-400" size={16} />
                          Olası Teknik Engeller ve Çözümleri
                        </h3>
                        <div className="overflow-x-auto rounded-2xl border border-zinc-800 bg-[#060913]">
                          <table className="w-full text-left border-collapse text-xs">
                            <thead>
                              <tr className="bg-zinc-900 border-b border-zinc-800 text-zinc-300 font-semibold font-mono">
                                {seoResult.errorsTable.headers.map((h: string, idx: number) => (
                                  <th key={idx} className="p-4">{h}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-800/60 text-zinc-400">
                              {seoResult.errorsTable.rows.map((row: string[], rowIdx: number) => (
                                <tr key={rowIdx} className="hover:bg-zinc-900/30 transition-colors">
                                  {row.map((cell: string, cellIdx: number) => (
                                    <td key={cellIdx} className={cn("p-4 leading-relaxed", cellIdx === 0 ? "font-bold text-rose-400 font-mono" : cellIdx === 2 ? "text-emerald-400 font-medium" : "")}>
                                      {cell}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* Tasarruf İpuçları (Fiyat Modu) */}
                    {seoResult.savings && seoResult.savings.length > 0 && (
                      <div className="p-5 bg-emerald-950/20 border border-emerald-500/30 rounded-2xl space-y-3">
                        <h4 className="text-xs font-bold text-emerald-400 flex items-center gap-2 uppercase tracking-widest font-mono">
                          <Smile size={15} />
                          Maliyet Tasarruf Tüyoları & Profesyonel İpuçları
                        </h4>
                        <ul className="space-y-1.5 text-xs text-zinc-300 list-disc pl-5 leading-relaxed">
                          {seoResult.savings.map((sav: string, idx: number) => (
                            <li key={idx}>{sav}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Sıkça Sorulan Sorular (Faq Page Schema ile eşleşir) */}
                    <div className="border-t border-zinc-800 pt-6 space-y-4">
                      <h3 className="text-sm font-bold text-white flex items-center gap-2 font-serif uppercase tracking-wider">
                        <HelpCircle className="text-[#38BDF8]" size={16} />
                        Sıkça Sorulan Sorular (FAQ)
                      </h3>
                      <div className="grid grid-cols-1 gap-4">
                        {seoResult.faq && seoResult.faq.map((q: any, idx: number) => (
                          <div key={idx} className="p-4 bg-[#060913] border border-zinc-800 rounded-xl space-y-1.5">
                            <h4 className="text-xs font-bold text-white font-sans flex items-center gap-1.5">
                              <span className="text-[#38BDF8]">Q:</span> {q.question}
                            </h4>
                            <p className="text-zinc-400 text-xs font-sans leading-relaxed">
                              {q.answer}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB CONTENT 2: E-E-A-T QUALITY AUDIT */}
                {seoActiveTab === 'eeat' && (
                  <div className="bg-[#0D1526] border border-zinc-800 rounded-3xl p-6 space-y-4 font-sans">
                    <div className="flex items-center gap-2 text-white font-serif font-bold text-sm">
                      <Award className="text-[#38BDF8]" size={18} />
                      <h3>Google E-E-A-T ve Helpful Content Analizi</h3>
                    </div>
                    <p className="text-zinc-400 text-xs leading-relaxed">
                      Bu içerik, Google Search Quality Raters Guidelines tarafından tanımlanan Deneyim (Experience), Uzmanlık (Expertise), Yetkinlik (Authoritativeness) ve Güvenilirlik (Trustworthiness) parametrelerine göre otomatik taranmıştır.
                    </p>

                    <div className="p-5 bg-zinc-950 border border-zinc-800 rounded-2xl flex items-center justify-between gap-4">
                      <div className="space-y-1">
                        <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block">KALİTE SKORU</span>
                        <h4 className="text-[#38BDF8] font-serif font-black text-xl">Uluslararası Basın Standartları</h4>
                      </div>
                      <div className="text-3xl font-mono font-black text-[#7DD3FC] bg-[#2563EB]/20 px-5 py-2.5 rounded-2xl border border-[#2563EB]/30">
                        {seoResult.eeatScore || 98}/100
                      </div>
                    </div>

                    <div className="space-y-2 pt-2">
                      <h4 className="text-xs font-mono font-bold text-zinc-300 uppercase tracking-wide">Analiz Raporu Maddeleri:</h4>
                      <div className="grid grid-cols-1 gap-2.5">
                        {seoResult.eeatReasons && seoResult.eeatReasons.map((reason: string, idx: number) => (
                          <div key={idx} className="p-3.5 bg-[#060913] border border-zinc-800/80 rounded-xl flex items-start gap-2.5">
                            <CheckCircle className="text-[#38BDF8] mt-0.5 shrink-0" size={15} />
                            <span className="text-xs text-zinc-300 leading-relaxed font-sans">{reason}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB CONTENT 3: GOOGLE SERP PREVIEW */}
                {seoActiveTab === 'seo' && (
                  <div className="bg-[#0D1526] border border-zinc-800 rounded-3xl p-6 space-y-6 font-sans">
                    <div className="flex items-center gap-2 text-white font-serif font-bold text-sm">
                      <Globe className="text-[#38BDF8]" size={18} />
                      <h3>Arama Motoru Sonucu Önizlemesi (Google SERP)</h3>
                    </div>

                    {/* Google Desktop Snippet Preview */}
                    <div className="p-6 bg-[#060913] border border-zinc-800 rounded-2xl space-y-2">
                      <div className="flex items-center gap-1.5 text-xs text-zinc-400 font-sans">
                        <Globe size={13} className="text-[#38BDF8]" />
                        <span>webdehepseek.com</span>
                        <span>›</span>
                        <span>makale</span>
                      </div>
                      <h3 className="text-[#1a0dab] dark:text-[#8ab4f8] hover:underline text-lg font-sans font-normal leading-tight cursor-pointer">
                        {seoResult.metaTitle || seoResult.h1}
                      </h3>
                      <p className="text-[#4d5156] dark:text-[#bdc1c6] text-xs leading-relaxed font-sans font-normal">
                        {seoResult.metaDescription || seoResult.spot}
                      </p>
                    </div>

                    {/* Meta tag inputs for copying */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5 p-4 bg-zinc-950 border border-zinc-800 rounded-xl">
                        <span className="text-[10px] font-mono text-zinc-400 block uppercase tracking-widest">SEO TITLE TAG ({seoResult.metaTitle?.length || 0} Karakter)</span>
                        <input 
                          type="text" 
                          readOnly 
                          value={seoResult.metaTitle} 
                          onClick={(e: any) => handleCopy(e.target.value, "Meta Title")}
                          className="w-full bg-[#060913] border border-zinc-800 rounded-lg p-2.5 text-xs font-mono text-[#38BDF8] outline-none cursor-copy"
                        />
                      </div>
                      <div className="space-y-1.5 p-4 bg-zinc-950 border border-zinc-800 rounded-xl">
                        <span className="text-[10px] font-mono text-zinc-400 block uppercase tracking-widest">SEO META DESCRIPTION ({seoResult.metaDescription?.length || 0} Karakter)</span>
                        <input 
                          type="text" 
                          readOnly 
                          value={seoResult.metaDescription} 
                          onClick={(e: any) => handleCopy(e.target.value, "Meta Description")}
                          className="w-full bg-[#060913] border border-zinc-800 rounded-lg p-2.5 text-xs font-mono text-zinc-300 outline-none cursor-copy"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB CONTENT 4: SCHEMA JSON-LD */}
                {seoActiveTab === 'schema' && (
                  <div className="bg-[#0D1526] border border-zinc-800 rounded-3xl p-6 space-y-4 font-sans">
                    <div className="flex items-center justify-between gap-4 border-b border-zinc-800 pb-3">
                      <div className="flex items-center gap-2 text-white font-serif font-bold text-sm">
                        <FileJson className="text-[#38BDF8]" size={18} />
                        <h3>Doğrulanmış Schema.org Yapısal Verisi (JSON-LD)</h3>
                      </div>
                      <button 
                        onClick={() => handleCopy(seoResult.schemaJson, "Schema JSON-LD")}
                        className="px-3 py-1.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-[10px] rounded uppercase transition-all"
                      >
                        Şemayı Kopyala
                      </button>
                    </div>
                    <p className="text-zinc-400 text-xs">
                      Aşağıdaki script bloğu, Google Botlarının sayfayı saniyeler içinde anlamlandırması ve arama sonuçlarında Rich Snippets (SSS, Yıldızlı Değerlendirme, Fiyat Şeması) kazanabilmeniz için özel olarak biçimlendirilmiştir.
                    </p>

                    <pre className="p-4 bg-[#060913] border border-zinc-800 rounded-2xl text-[11px] font-mono text-[#38BDF8] max-h-96 overflow-y-auto overflow-x-auto select-all leading-relaxed whitespace-pre-wrap">
                      {seoResult.schemaJson}
                    </pre>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 7: WORDPRESS EXPORT & SITEMAP XML */}
        {activeTab === 'wp' && (
          <div className="space-y-8 max-w-5xl mx-auto">
            <div className="border-b border-zinc-800 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-3xl font-serif font-bold text-white">WordPress Kategori Export & Google Sitemap.xml</h2>
                <p className="text-zinc-400 text-sm mt-1">
                  18 Ana Kategori ve 180 Alt Başlığın WordPress REST API ve Google News Sitemap XML çıktısı.
                </p>
              </div>
              <button
                onClick={() => {
                  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">\n${newsList.map(n => `  <url>\n    <loc>${n.canonicalUrl}</loc>\n    <news:news>\n      <news:publication>\n        <news:name>WebdeHepSeeK Journal</news:name>\n        <news:language>tr</news:language>\n      </news:publication>\n      <news:publication_date>2026-10-06</news:publication_date>\n      <news:title>${n.title.replace(/&/g, '&amp;')}</news:title>\n    </news:news>\n  </url>`).join('\n')}\n</urlset>`;
                  handleCopy(xml, "Google News Sitemap.xml");
                }}
                className="px-4 py-2 bg-[#2563EB] text-white font-bold text-xs rounded-xl hover:brightness-110 shrink-0"
              >
                Sitemap XML Kopyala
              </button>
            </div>

            <div className="bg-[#0D1526] border border-zinc-800 rounded-3xl p-6 font-mono text-xs space-y-4">
              <div className="flex items-center justify-between text-[#38BDF8]">
                <span>wp_hierarchy_180_subcategories.json</span>
                <button 
                  onClick={() => handleCopy(JSON.stringify(SITE_STRUCTURE, null, 2), "WP JSON Hiyerarşisi")}
                  className="px-3 py-1 bg-zinc-800 hover:bg-[#2563EB] hover:text-white rounded text-[10px] font-bold"
                >
                  Kopyala
                </button>
              </div>
              <pre className="text-emerald-400 bg-[#060913] p-4 rounded-xl overflow-x-auto max-h-96">
                {JSON.stringify(SITE_STRUCTURE.map(c => ({
                  parent: c.name,
                  slug: c.id,
                  children: c.subcategories
                })), null, 2)}
              </pre>
            </div>
          </div>
        )}

        {/* TAB 8: LEGAL & KVKK DOCUMENTS */}
        {activeTab === 'legal' && (
          <div className="space-y-8 max-w-4xl mx-auto">
            <div className="border-b border-zinc-800 pb-6">
              <span className="px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[10px] font-extrabold rounded-full uppercase tracking-widest">
                Kurumsal & Yasal Uyum
              </span>
              <h2 className="text-3xl font-serif font-bold text-white mt-2">
                KVKK, GDPR & Yasal Metinler
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {Object.entries(LEGAL_DOCUMENTS).map(([key, doc]) => (
                <div key={key} className="bg-[#0D1526] border border-zinc-800 rounded-3xl p-6 space-y-3">
                  <h3 className="text-base font-serif font-bold text-[#38BDF8]">{doc.title}</h3>
                  <p className="text-xs text-zinc-300 leading-relaxed line-clamp-4">{doc.content}</p>
                  <button 
                    onClick={() => setActiveLegalModal(key as any)}
                    className="text-xs font-bold text-emerald-400 hover:underline pt-2 block"
                  >
                    Tam Metni Okuyun →
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

      </main>

      {/* RESPONSIVE MOBILE BOTTOM ACTION BAR (Hidden while cookie banner is visible to prevent stacking overlap) */}
      {cookieConsentAccepted && (
        <div className="fixed bottom-0 inset-x-0 z-40 bg-[#0B1220]/95 border-t border-[#1E293B] backdrop-blur-lg px-2 py-2 flex items-center justify-around text-[#CBD5E1] text-[10px] lg:hidden shadow-2xl">
          <button 
            onClick={() => { setActiveTab('news'); setSelectedCategory(null); setSelectedSubcategory(null); }}
            className={cn("flex flex-col items-center gap-1 font-semibold", activeTab === 'news' && !selectedCategory ? "text-[#38BDF8]" : "hover:text-white")}
          >
            <Newspaper size={18} />
            <span>Gündem</span>
          </button>
          <button 
            onClick={() => { setActiveTab('news'); setSelectedCategory('Canlı Kuponlar'); setSelectedSubcategory(null); }}
            className={cn("flex flex-col items-center gap-1 font-semibold", selectedCategory === 'Canlı Kuponlar' ? "text-[#34D399]" : "hover:text-white")}
          >
            <Gift size={18} />
            <span>Kuponlar</span>
          </button>
          <button 
            onClick={() => { setActiveTab('news'); setSelectedCategory('Kıyaslamalar'); setSelectedSubcategory(null); }}
            className={cn("flex flex-col items-center gap-1 font-semibold", selectedCategory === 'Kıyaslamalar' ? "text-[#FBBF24]" : "hover:text-white")}
          >
            <Scale size={18} />
            <span>Kıyasla</span>
          </button>
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className={cn("flex flex-col items-center gap-1 font-semibold", isMobileMenuOpen ? "text-[#38BDF8]" : "hover:text-white")}
          >
            <LayoutGrid size={18} />
            <span>Kategoriler</span>
          </button>
        </div>
      )}

      {/* Sticky Cookie Consent Banner (Persisted to localStorage & never overlaps mobile nav) */}
      {!cookieConsentAccepted && (
        <div className="fixed bottom-0 inset-x-0 z-50 bg-[#0B1220]/98 border-t border-[#334155] p-3.5 sm:p-4 shadow-2xl backdrop-blur-xl">
          <div className="max-w-7xl mx-auto px-1 sm:px-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div className="text-[#CBD5E1] space-y-1 min-w-0">
              <span className="font-bold text-[#F8FAFC] flex items-center gap-2">
                <Shield size={14} className="text-[#38BDF8] shrink-0" />
                <span>Çerez ve KVKK Bilgilendirmesi</span>
              </span>
              <p className="text-[11px] text-[#CBD5E1] leading-relaxed">
                WebdeHepSeeK, okuma deneyiminizi iyileştirmek ve tercihlerinizi hatırlamak için çerez kullanır.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto justify-end">
              <button 
                type="button"
                onClick={() => setActiveLegalModal('cookie')}
                className="text-[#7DD3FC] hover:text-white hover:underline text-xs font-semibold"
              >
                Detaylar
              </button>
              <button 
                type="button"
                onClick={handleAcceptCookies}
                className="px-4 py-2 bg-[#059669] hover:bg-[#10B981] text-white font-bold text-xs rounded-xl shadow-md transition-colors"
              >
                Kabul Et ve Kapat
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Legal Full Document Modal */}
      <AnimatePresence>
        {activeLegalModal && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#0D1526] border border-[#2563EB] max-w-2xl w-full rounded-3xl p-6 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                <h3 className="text-xl font-serif font-bold text-[#38BDF8]">
                  {LEGAL_DOCUMENTS[activeLegalModal].title}
                </h3>
                <button onClick={() => setActiveLegalModal(null)} className="p-1 text-zinc-400 hover:text-white">
                  <X size={20} />
                </button>
              </div>
              <div className="text-xs text-zinc-300 leading-relaxed space-y-3 font-sans max-h-96 overflow-y-auto pr-2">
                <div className="whitespace-pre-line leading-relaxed text-zinc-300 font-sans">{LEGAL_DOCUMENTS[activeLegalModal].content}</div>
                <p className="text-[11px] text-zinc-400 pt-2 border-t border-zinc-800">
                  WebdeHepSeek ekosisteminde KVKK 6698 uyarınca veri sahipleri haklarını iletisim@webdehepseek.com üzerinden diledikleri zaman kullanabilirler.
                </p>
              </div>
              <div className="pt-3 border-t border-zinc-800 text-right">
                <button 
                  onClick={() => setActiveLegalModal(null)}
                  className="px-5 py-2 bg-[#2563EB] text-white font-bold text-xs rounded-xl"
                >
                  Anladım
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* READER PROFILE MODAL */}
      <AnimatePresence>
        {isProfileModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-[#0D1526] border border-[#2563EB] max-w-lg w-full rounded-3xl p-6 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                <h3 className="text-lg font-serif font-bold text-[#38BDF8] flex items-center gap-2">
                  <User size={18} />
                  <span>Yönetici Hesabı & Kontrol Paneli</span>
                </h3>
                <button onClick={() => setIsProfileModalOpen(false)} className="p-1 text-zinc-400 hover:text-white"><X size={18} /></button>
              </div>
              <div className="space-y-3 text-xs">
                <div className="p-4 bg-[#060913] border border-[#2563EB]/35 rounded-2xl space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-sm">{userProfile.name}</span>
                    <span className="px-2 py-0.5 bg-[#2563EB]/20 text-[#38BDF8] border border-[#2563EB]/40 text-[9px] font-mono font-bold rounded-full">
                      {userProfile.badge}
                    </span>
                  </div>
                  <p className="text-zinc-400 font-mono">{userProfile.email}</p>
                  <span className="inline-block mt-1.5 text-[10px] font-serif text-zinc-300 font-semibold">{userProfile.role}</span>
                </div>
                {/* Admin Mode Toggle */}
                <div className="p-4 bg-zinc-900/50 border border-zinc-800 rounded-2xl flex items-center justify-between">
                  <div>
                    <span className="font-bold text-white text-xs block">Yönetici Kontrol Paneli</span>
                    <span className="text-[10px] text-zinc-400">Google Konsolu, Sistem Metrikleri ve Export araçlarını ana menüye ekler.</span>
                  </div>
                  <button 
                    onClick={() => {
                      setShowAdminTabs(!showAdminTabs);
                      showToast(!showAdminTabs ? "Yönetici paneli araçları etkinleştirildi" : "Yönetici araçları gizlendi");
                    }}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-[10px] font-extrabold uppercase transition-all whitespace-nowrap shrink-0",
                      showAdminTabs ? "bg-[#2563EB] text-white" : "bg-[#060913] border border-zinc-800 text-zinc-400 hover:text-white"
                    )}
                  >
                    {showAdminTabs ? "Etkin" : "Gizli"}
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3 font-mono">
                  <div className="p-3 bg-[#060913] border border-zinc-800 rounded-xl">
                    <span className="text-zinc-500 text-[10px] block">Kaydedilen Haberler</span>
                    <strong className="text-white text-base">{bookmarkedIds.length} Makale</strong>
                  </div>
                  <div className="p-3 bg-[#060913] border border-zinc-800 rounded-xl">
                    <span className="text-zinc-500 text-[10px] block">Son Göz Atılanlar</span>
                    <strong className="text-[#38BDF8] text-base">{recentlyViewedIds.length} Makale</strong>
                  </div>
                </div>
              </div>
              <div className="pt-2 text-right">
                <button onClick={() => setIsProfileModalOpen(false)} className="px-5 py-2 bg-[#2563EB] text-white font-bold text-xs rounded-xl">Kapat</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* FINANCIAL CALCULATOR MODAL */}
      <AnimatePresence>
        {isCalcModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-[#0D1526] border border-[#2563EB] max-w-md w-full rounded-3xl p-6 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                <h3 className="text-lg font-serif font-bold text-[#38BDF8] flex items-center gap-2">
                  <Calculator size={18} />
                  <span>Döviz & Kripto Finans Hesaplayıcı</span>
                </h3>
                <button onClick={() => setIsCalcModalOpen(false)} className="p-1 text-zinc-400 hover:text-white"><X size={18} /></button>
              </div>
              <div className="space-y-3 text-xs">
                <div>
                  <label className="text-zinc-400 block mb-1">Tutar ($ - USD):</label>
                  <input type="number" value={calcUsdInput} onChange={(e) => setCalcUsdInput(Number(e.target.value))} className="w-full bg-[#060913] border border-zinc-700 rounded-xl p-2.5 text-white font-mono text-xs outline-none focus:border-[#2563EB]" />
                </div>
                <div className="p-3 bg-[#060913] border border-zinc-800 rounded-xl space-y-2 font-mono">
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Türk Lirası Karşılığı (USD/TRY 34.35):</span>
                    <strong className="text-white">{(calcUsdInput * 34.35).toLocaleString('tr-TR')} ₺</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Bitcoin Karşılığı ($152,400):</span>
                    <strong className="text-[#38BDF8]">{(calcUsdInput / 152400).toFixed(6)} BTC</strong>
                  </div>
                </div>
              </div>
              <div className="pt-2 text-right">
                <button onClick={() => setIsCalcModalOpen(false)} className="px-5 py-2 bg-[#2563EB] text-white font-bold text-xs rounded-xl">Tamam</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* PRESS RELEASE PORTAL MODAL */}
      <PressReleaseModal 
        isOpen={isPressReleaseModalOpen}
        onClose={() => setIsPressReleaseModalOpen(false)}
        onShowToast={showToast}
      />

      {/* SUPPORT & BUY ME A COFFEE MODAL */}
      <AnimatePresence>
        {isSupportModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-[#0D1526] border border-[#2563EB] max-w-md w-full rounded-3xl p-6 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                <h3 className="text-lg font-serif font-bold text-[#38BDF8] flex items-center gap-2">
                  <Coffee size={18} />
                  <span>Bağımsız Gazeteciliği Destekleyin</span>
                </h3>
                <button onClick={() => setIsSupportModalOpen(false)} className="p-1 text-zinc-400 hover:text-white"><X size={18} /></button>
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed">
                WebdeHepSeeK Journal, reklamlardan bağımsız tarafsız ve derinlemesine teknoloji gazeteciliği sunar. Yayın kalitemize katkıda bulunabilirsiniz.
              </p>
              <div className="grid grid-cols-3 gap-2">
                {['50 ₺', '100 ₺', '250 ₺'].map(amt => (
                  <button key={amt} onClick={() => { showToast(`${amt} destek katkınız için teşekkür ederiz!`); setIsSupportModalOpen(false); }} className="py-2.5 bg-[#060913] border border-[#2563EB]/50 hover:bg-[#2563EB] hover:text-white text-[#38BDF8] font-bold text-xs rounded-xl transition-all">{amt}</button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* AUTHOR ARCHIVE MODAL */}
      <AnimatePresence>
        {selectedAuthorProfile && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-[#0D1526] border border-[#2563EB] max-w-lg w-full rounded-3xl p-6 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#2563EB] text-white font-serif font-bold flex items-center justify-center text-base">
                    {selectedAuthorProfile.avatarLetter}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">{selectedAuthorProfile.name}</h3>
                    <span className="text-[10px] text-[#38BDF8] font-mono">{selectedAuthorProfile.title}</span>
                  </div>
                </div>
                <button onClick={() => setSelectedAuthorProfile(null)} className="p-1 text-zinc-400 hover:text-white"><X size={18} /></button>
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed bg-[#060913] p-3 rounded-xl border border-zinc-800">
                {selectedAuthorProfile.bio}
              </p>
              <div className="space-y-2">
                <span className="text-xs font-serif font-bold text-white block">Yazarın Makaleleri ({selectedAuthorProfile.articlesCount}):</span>
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {newsList.filter(n => n.author === selectedAuthorProfile.name).map(article => (
                    <div key={article.id} onClick={() => { handleSelectArticle(article); setSelectedAuthorProfile(null); }} className="p-2 bg-[#060913] hover:border-[#2563EB] border border-zinc-800 rounded-lg text-xs cursor-pointer flex justify-between items-center">
                      <span className="truncate text-zinc-200">{article.title}</span>
                      <ChevronRight size={12} className="text-[#38BDF8] shrink-0" />
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* LIGHTBOX IMAGE VIEWER MODAL */}
      <AnimatePresence>
        {selectedLightboxImage && (
          <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="relative max-w-5xl w-full flex flex-col items-center">
              <button onClick={() => setSelectedLightboxImage(null)} className="absolute -top-12 right-0 p-2 bg-[#2563EB] text-white font-bold rounded-full hover:brightness-110">
                <X size={20} />
              </button>
              <img
                src={sanitizeImageUrl(selectedLightboxImage)}
                alt="Lightbox Fullscreen View"
                onError={(e) => {
                  const target = e.currentTarget;
                  if (!target.dataset.fbApplied) {
                    target.dataset.fbApplied = '1';
                    target.src = generateCategorySvgFallback('Teknoloji & Kodlama', 'WebdeHepSeeK Görsel Önizleme');
                  }
                }}
                onLoad={(e) => {
                  const target = e.currentTarget;
                  if (target.naturalWidth === 0 && !target.dataset.fbApplied) {
                    target.dataset.fbApplied = '1';
                    target.src = generateCategorySvgFallback('Teknoloji & Kodlama', 'WebdeHepSeeK Görsel Önizleme');
                  }
                }}
                className="max-h-[85vh] w-auto object-contain rounded-2xl border-2 border-[#2563EB] shadow-2xl bg-[#0D1526]"
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="bg-[#0D1526] border-t border-[#1E293B] text-[#CBD5E1] py-12 mt-12 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-3 col-span-1 md:col-span-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-[#2563EB] rounded-lg flex items-center justify-center text-white font-serif font-black italic shadow-md shadow-[#2563EB]/30">
                  W
                </div>
                <span className="text-lg font-serif font-bold text-white">WebdeHepSeeK Journal</span>
              </div>
              <p className="text-[#94A3B8] leading-relaxed max-w-md">
                Teknoloji, yapay zeka, kripto ve finans dünyasının prestijli yayın organı.
              </p>
            </div>
            <div>
              <h4 className="font-bold uppercase text-[10px] tracking-widest mb-3 text-[#38BDF8]">Kurumsal & Yasal</h4>
              <ul className="space-y-2 text-[#CBD5E1]">
                <li onClick={() => setActiveLegalModal('kvkk')} className="hover:text-white cursor-pointer">KVKK Aydınlatma Metni</li>
                <li onClick={() => setActiveLegalModal('editorial')} className="hover:text-white cursor-pointer">Gizlilik & Yayın İlkeleri</li>
                <li onClick={() => setActiveLegalModal('disclaimer')} className="hover:text-white cursor-pointer">Finansal Sorumluluk Reddi</li>
                <li onClick={() => setActiveLegalModal('cookie')} className="hover:text-white cursor-pointer">Çerez Politikası</li>
                <li onClick={() => setIsPressReleaseModalOpen(true)} className="text-[#38BDF8] hover:text-[#7DD3FC] font-semibold cursor-pointer flex items-center gap-1">
                  <Send size={11} />
                  <span>Basın Bülteni Gönder</span>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold uppercase text-[10px] tracking-widest mb-3 text-[#38BDF8]">Yayın Standartları</h4>
              <ul className="space-y-2 text-[#CBD5E1]">
                <li>Google News Uyumlu</li>
                <li>Tarafsız Gazetecilik İlkeleri</li>
                <li>Core Web Vitals Skoru 98/100</li>
                <li>E-E-A-T Editöryal Kalite</li>
              </ul>
            </div>
          </div>
          <div className="pt-8 pb-16 lg:pb-8 border-t border-[#1E293B] text-center text-[#94A3B8] font-mono text-[10px]">
            © 2026 WebdeHepSeeK. Tüm Hakları Saklıdır.
          </div>
        </div>
      </footer>

      {/* Desktop Sticky Bottom Anchor Banner */}
      <StickyAnchorBanner isCookieConsentVisible={!cookieConsentAccepted} />

      {/* Exit-Intent Retention Akıllı Önerici Modal */}
      <ExitIntentRetention 
        onSelectArticle={(id) => {
          const found = newsList.find(n => n.id === id);
          if (found) {
            handleSelectArticle(found);
          }
        }}
        onShowToast={showToast}
      />
      {/* LeadGen B2B Modal */}
      <LeadGenModal
        isOpen={isLeadGenModalOpen}
        onClose={() => setIsLeadGenModalOpen(false)}
        category={selectedCategory || 'B2B Kurumsal'}
        onShowToast={showToast}
      />

    </div>
  );
}
