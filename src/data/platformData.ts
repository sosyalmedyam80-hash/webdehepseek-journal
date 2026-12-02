import { NewsItem } from '../constants';

export interface CategoryAccent {
  id: 'blue' | 'purple' | 'emerald' | 'amber' | 'teal';
  hex: string;
  secondaryHex: string;
  topStripClass: string;
  badgeClass: string;
  activeTabClass: string;
  textClass: string;
  borderClass: string;
  buttonClass: string;
  glowClass: string;
  label: string;
}

export const ACCENT_PRESETS: Record<CategoryAccent['id'], CategoryAccent> = {
  blue: {
    id: 'blue',
    hex: '#38BDF8',
    secondaryHex: '#2563EB',
    topStripClass: 'from-[#38BDF8] via-[#2563EB] to-[#1D4ED8]',
    badgeClass: 'bg-[#2563EB]/20 text-[#7DD3FC] border border-[#38BDF8]/35',
    activeTabClass: 'bg-[#2563EB] text-white border border-[#38BDF8]/70 shadow-md shadow-[#2563EB]/25',
    textClass: 'text-[#38BDF8]',
    borderClass: 'hover:border-[#38BDF8]/50',
    buttonClass: 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white',
    glowClass: 'shadow-[#2563EB]/20',
    label: 'TEKNOLOJİ & KODLAMA'
  },
  purple: {
    id: 'purple',
    hex: '#818CF8',
    secondaryHex: '#4F46E5',
    topStripClass: 'from-[#818CF8] via-[#6366F1] to-[#4F46E5]',
    badgeClass: 'bg-[#4F46E5]/25 text-[#C7D2FE] border border-[#818CF8]/40',
    activeTabClass: 'bg-[#4F46E5] text-white border border-[#818CF8]/70 shadow-md shadow-[#4F46E5]/25',
    textClass: 'text-[#A5B4FC]',
    borderClass: 'hover:border-[#818CF8]/50',
    buttonClass: 'bg-[#4F46E5] hover:bg-[#4338CA] text-white',
    glowClass: 'shadow-[#4F46E5]/20',
    label: 'YAPAY ZEKA & OTOMASYON'
  },
  emerald: {
    id: 'emerald',
    hex: '#34D399',
    secondaryHex: '#059669',
    topStripClass: 'from-[#34D399] via-[#10B981] to-[#059669]',
    badgeClass: 'bg-[#059669]/25 text-[#6EE7B7] border border-[#34D399]/40',
    activeTabClass: 'bg-[#059669] text-white border border-[#34D399]/70 shadow-md shadow-[#059669]/25',
    textClass: 'text-[#34D399]',
    borderClass: 'hover:border-[#34D399]/50',
    buttonClass: 'bg-[#059669] hover:bg-[#10B981] text-white',
    glowClass: 'shadow-[#059669]/20',
    label: 'CANLI KUPON & GELİR'
  },
  amber: {
    id: 'amber',
    hex: '#FBBF24',
    secondaryHex: '#D97706',
    topStripClass: 'from-[#FBBF24] via-[#F59E0B] to-[#D97706]',
    badgeClass: 'bg-[#D97706]/25 text-[#FDE68A] border border-[#FBBF24]/40',
    activeTabClass: 'bg-[#D97706] text-white border border-[#FBBF24]/70 shadow-md shadow-[#D97706]/25',
    textClass: 'text-[#FBBF24]',
    borderClass: 'hover:border-[#FBBF24]/50',
    buttonClass: 'bg-[#D97706] hover:bg-[#F59E0B] text-white',
    glowClass: 'shadow-[#D97706]/20',
    label: 'KIYASLAMA & EDİTÖR SEÇİMİ'
  },
  teal: {
    id: 'teal',
    hex: '#2DD4BF',
    secondaryHex: '#0D9488',
    topStripClass: 'from-[#2DD4BF] via-[#14B8A6] to-[#0D9488]',
    badgeClass: 'bg-[#0D9488]/25 text-[#99F6E4] border border-[#2DD4BF]/40',
    activeTabClass: 'bg-[#0D9488] text-white border border-[#2DD4BF]/70 shadow-md shadow-[#0D9488]/25',
    textClass: 'text-[#2DD4BF]',
    borderClass: 'hover:border-[#2DD4BF]/50',
    buttonClass: 'bg-[#0D9488] hover:bg-[#14B8A6] text-white',
    glowClass: 'shadow-[#0D9488]/20',
    label: 'OTOMOTİV, FİNANS & KRİPTO'
  }
};

export function getCategoryAccent(category?: string | null): CategoryAccent {
  const norm = (category || '').toLowerCase();
  if (
    norm.includes('yapay zeka') ||
    norm.includes('ajan') ||
    norm.includes('otomasyon') ||
    norm.includes('llm') ||
    norm.includes('ai')
  ) {
    return ACCENT_PRESETS.purple;
  }
  if (
    norm.includes('kupon') ||
    norm.includes('indirim') ||
    norm.includes('gelir') ||
    norm.includes('fırsat') ||
    norm.includes('affiliate')
  ) {
    return ACCENT_PRESETS.emerald;
  }
  if (
    norm.includes('kıyaslama') ||
    norm.includes('vs') ||
    norm.includes('editör') ||
    norm.includes('karşılaştırma')
  ) {
    return ACCENT_PRESETS.amber;
  }
  if (
    norm.includes('finans') ||
    norm.includes('ekonomi') ||
    norm.includes('kripto') ||
    norm.includes('web3') ||
    norm.includes('otomotiv') ||
    norm.includes('borsa') ||
    norm.includes('piyasa')
  ) {
    return ACCENT_PRESETS.teal;
  }
  return ACCENT_PRESETS.blue;
}

export interface PlatformTabConfig {
  id: string;
  name: string;
  shortLabel: string;
  icon: string;
  accentId: CategoryAccent['id'];
  description: string;
  subcategories: string[];
}

export const PLATFORM_TABS: PlatformTabConfig[] = [
  {
    id: 'teknoloji-kodlama',
    name: 'Teknoloji & Kodlama',
    shortLabel: 'Teknoloji & Kodlama',
    icon: '💻',
    accentId: 'blue',
    description: 'Modern yazılım mimarileri, framework güncellemeleri, bulut altyapısı ve donanım mühendisliği.',
    subcategories: ['Full-Stack & TypeScript', 'Bulut & DevOps', 'Donanım & Çipler', 'Açık Kaynak', 'Performans']
  },
  {
    id: 'yapay-zeka-ajanlar',
    name: 'Yapay Zeka & Ajanlar',
    shortLabel: 'Yapay Zeka & Ajanlar',
    icon: '🤖',
    accentId: 'purple',
    description: 'Çok adımlı otonom AI ajanları, LLM benchmark testleri, MCP protokolleri ve yerel modeller.',
    subcategories: ['Büyük Dil Modelleri', 'Otonom AI Ajanları', 'Kodlama Asistanları', 'Prompt Mühendisliği', 'Yerel LLM']
  },
  {
    id: 'araclar',
    name: 'Araçlar',
    shortLabel: 'Araçlar',
    icon: '🧰',
    accentId: 'blue',
    description: 'Geliştiriciler, tasarımcılar ve ürün ekipleri için test edilmiş en verimli SaaS ve üretkenlik araçları.',
    subcategories: ['AI Üretkenlik', 'Geliştirici IDE', 'Tasarım & UI', 'SEO & Analitik', 'Veri & API']
  },
  {
    id: 'otomasyon',
    name: 'Otomasyon',
    shortLabel: 'Otomasyon',
    icon: '⚡',
    accentId: 'purple',
    description: 'n8n, Make, Zapier, Google Apps Script ve webhook tabanlı iş akışı otomasyon reçeteleri.',
    subcategories: ['n8n İş Akışları', 'Make & Zapier', 'Apps Script & Sheets', 'AI İçerik Boru Hattı', 'CRM Otomasyonu']
  },
  {
    id: 'dijital-gelir-modelleri',
    name: 'Dijital Gelir Modelleri',
    shortLabel: 'Gelir Modelleri',
    icon: '💸',
    accentId: 'emerald',
    description: 'Mikro-SaaS, yüksek dönüşümlü affiliate siteleri, ücretli bültenler ve dijital ürün ekonomisi.',
    subcategories: ['Mikro-SaaS', 'Affiliate & Kupon', 'Bülten Ekonomisi', 'Programatik SEO', 'Dijital Ürünler']
  },
  {
    id: 'canli-kuponlar',
    name: 'Canlı Kuponlar',
    shortLabel: 'Kuponlar',
    icon: '🏷️',
    accentId: 'emerald',
    description: 'Topluluk tarafından anlık doğrulanan aktif yazılım, bulut, yapay zeka ve donanım indirim kodları.',
    subcategories: ['AI & SaaS Kuponları', 'Hosting & Bulut', 'Teknoloji Mağazaları', 'Eğitim & Araçlar']
  },
  {
    id: 'kiyaslamalar',
    name: 'Kıyaslamalar',
    shortLabel: 'Kıyaslamalar',
    icon: '⚖️',
    accentId: 'amber',
    description: 'İki aracı, AI modelini veya yazılımı hız, fiyat/performans ve puan bazlı yan yana kıyaslayın.',
    subcategories: ['LLM Kıyaslama', 'Kodlama Araçları', 'Otomasyon Platformları', 'Bulut & EV']
  },
  {
    id: 'otomotiv',
    name: 'Otomotiv',
    shortLabel: 'Otomotiv',
    icon: '🚗',
    accentId: 'teal',
    description: 'Elektrikli araç menzil testleri, katı hal bataryalar, otonom sürüş ve yeni nesil kokpit teknolojileri.',
    subcategories: ['Elektrikli Araçlar', 'Batarya & Şarj', 'Otonom Sürüş', 'Akıllı Kokpit']
  },
  {
    id: 'kripto-web3',
    name: 'Kripto & Web3',
    shortLabel: 'Kripto',
    icon: '🪙',
    accentId: 'teal',
    description: 'Bitcoin kurumsal ETF akışları, Ethereum Layer 2 ölçeklenmesi, DeFi güvenliği ve donanım cüzdanlar.',
    subcategories: ['Bitcoin & ETF', 'Ethereum & Layer 2', 'DeFi & Staking', 'Cüzdan Güvenliği']
  },
  {
    id: 'finans-ekonomi',
    name: 'Finans & Ekonomi',
    shortLabel: 'Finans',
    icon: '📈',
    accentId: 'teal',
    description: 'Borsa İstanbul, küresel merkez bankası faiz kararları, emtia analizleri ve kişisel portföy stratejileri.',
    subcategories: ['Borsa İstanbul', 'Merkez Bankası & Faiz', 'Döviz & Altın', 'Fintech & Mevduat']
  }
];

export interface LiveCoupon {
  id: string;
  brand: string;
  category: string;
  discountRate: string;
  title: string;
  description: string;
  code: string;
  lastCheckedMinutes: number;
  affiliateUrl: string;
  workedCount: number;
  failedCount: number;
  verified?: boolean;
  expiryText?: string;
}

export interface ComparisonToolOption {
  id: string;
  name: string;
  category: string;
  tagline: string;
  overallScore: number;
  speedScore: number;
  pricePerfScore: number;
  ecosystemScore: number;
  startingPrice: string;
  pros: string[];
  cons: string[];
  couponCode: string;
  couponDiscount: string;
  affiliateUrl: string;
  bestFor: string;
}

export interface ComparisonPreset {
  id: string;
  title: string;
  category: string;
  toolAId: string;
  toolBId: string;
  verdict: string;
  worthItVotes: number;
  expensiveVotes: number;
  customToolA?: ComparisonToolOption;
  customToolB?: ComparisonToolOption;
}

export interface AffiliateToolRecommendation {
  id: string;
  category: string;
  name: string;
  badge: string;
  description: string;
  discountNote: string;
  couponCode?: string;
  buttonText: string;
  affiliateUrl: string;
}

export const FALLBACK_COUPONS: LiveCoupon[] = [
  {
    id: 'cpn-cursor-25',
    brand: 'Cursor AI Pro',
    category: 'Teknoloji & Kodlama',
    discountRate: '%25 İNDİRİM',
    title: 'Cursor Pro Yıllık Geliştirici Planında %25 İndirim',
    description: 'AI destekli kod editöründe sınırsız hızlı tamamlama ve çoklu dosya ajan desteği için doğrulandı.',
    code: 'WHSKDEV25',
    lastCheckedMinutes: 6,
    affiliateUrl: 'https://cursor.com',
    workedCount: 148,
    failedCount: 7,
    verified: true,
    expiryText: 'Bugün Doğrulandı'
  },
  {
    id: 'cpn-perplexity-pro',
    brand: 'Perplexity Pro',
    category: 'Yapay Zeka & Ajanlar',
    discountRate: '10$ KREDİ',
    title: 'Perplexity Pro İlk Ay 10$ İndirim + API Kredisi',
    description: 'Derin araştırma, kaynaklı yanıtlar ve çoklu model geçişi için aktif topluluk kodu.',
    code: 'SEEKAI10',
    lastCheckedMinutes: 11,
    affiliateUrl: 'https://perplexity.ai',
    workedCount: 214,
    failedCount: 12,
    verified: true,
    expiryText: 'Aktif Kampanya'
  },
  {
    id: 'cpn-make-auto',
    brand: 'Make.com',
    category: 'Otomasyon',
    discountRate: '1 AY PRO',
    title: 'Make Pro Planında 10.000 İşlem Ücretsiz Deneme',
    description: 'Google Sheets, Slack, Telegram ve OpenAI senaryoları için 1 ay ücretsiz Pro yükseltmesi.',
    code: 'AUTOWHSK',
    lastCheckedMinutes: 9,
    affiliateUrl: 'https://make.com',
    workedCount: 119,
    failedCount: 5,
    verified: true,
    expiryText: 'Doğrulandı'
  },
  {
    id: 'cpn-n8n-cloud',
    brand: 'Hetzner & n8n',
    category: 'Otomasyon',
    discountRate: '20€ KREDİ',
    title: 'Self-Hosted n8n Kurulumu İçin 20€ Bulut Sunucu Kredisi',
    description: 'Sınırsız otomasyon akışı çalıştırmak isteyen ekipler için yeni hesaplarda anında tanımlanır.',
    code: 'N8NCLOUD20',
    lastCheckedMinutes: 14,
    affiliateUrl: 'https://hetzner.com',
    workedCount: 164,
    failedCount: 9,
    verified: true,
    expiryText: 'Yüksek Başarı'
  },
  {
    id: 'cpn-vercel-pro',
    brand: 'Vercel & Hostinger',
    category: 'Araçlar',
    discountRate: '%30 İNDİRİM',
    title: 'Yüksek Hızlı Bulut Hosting & Alan Adında Net %30',
    description: 'Next.js, Vite ve mikro-SaaS projeleri için ücretsiz SSL + kurumsal e-posta dahil indirim.',
    code: 'WHSKHOST30',
    lastCheckedMinutes: 4,
    affiliateUrl: 'https://hostinger.com',
    workedCount: 276,
    failedCount: 14,
    verified: true,
    expiryText: 'En Popüler'
  },
  {
    id: 'cpn-beehiiv-20',
    brand: 'Beehiiv Scale',
    category: 'Dijital Gelir Modelleri',
    discountRate: '%20 İNDİRİM',
    title: 'Bülten Gelir Motoru Scale Planında 3 Ay %20 İndirim',
    description: 'Sponsorluk ağı, tavsiye programı ve ücretli abonelik araçları dahil içerik üretici fırsatı.',
    code: 'GELIR20',
    lastCheckedMinutes: 18,
    affiliateUrl: 'https://beehiiv.com',
    workedCount: 89,
    failedCount: 4,
    verified: true,
    expiryText: 'Aktif'
  },
  {
    id: 'cpn-nord-sec',
    brand: 'Proton & VPN Suite',
    category: 'Araçlar',
    discountRate: '%60 İNDİRİM',
    title: 'Şifreli Bulut + VPN Geliştirici Paketinde %60 Avantaj',
    description: 'Uzaktan çalışan ekipler için şifreli parola yöneticisi ve yüksek hızlı VPN paketi.',
    code: 'SAFE60TR',
    lastCheckedMinutes: 16,
    affiliateUrl: 'https://proton.me',
    workedCount: 132,
    failedCount: 11,
    verified: true,
    expiryText: 'Sınırlı Süre'
  },
  {
    id: 'cpn-ledger-15',
    brand: 'Ledger Flex',
    category: 'Kripto & Web3',
    discountRate: '%15 + 30$ BTC',
    title: 'Ledger Donanım Cüzdan Alımında %15 İndirim + 30$ Bonus',
    description: 'Soğuk cüzdan güvenliği arayan yatırımcılar için resmi mağaza doğrulamalı avantaj kodu.',
    code: 'WEB3SAFE15',
    lastCheckedMinutes: 22,
    affiliateUrl: 'https://shop.ledger.com',
    workedCount: 103,
    failedCount: 8,
    verified: true,
    expiryText: 'Doğrulandı'
  },
  {
    id: 'cpn-tradingview-40',
    brand: 'TradingView Plus',
    category: 'Finans & Ekonomi',
    discountRate: '%40 İNDİRİM',
    title: 'TradingView Yıllık Grafik & Alarm Paketinde %40 İndirim',
    description: 'BIST 100, ABD borsaları ve kripto teknik göstergeleri için çoklu ekran kampanyası.',
    code: 'BISTPRO40',
    lastCheckedMinutes: 8,
    affiliateUrl: 'https://tr.tradingview.com',
    workedCount: 195,
    failedCount: 10,
    verified: true,
    expiryText: 'Editör Onaylı'
  },
  {
    id: 'cpn-ev-charge',
    brand: 'ZES & Trugo Aksesuar',
    category: 'Otomotiv',
    discountRate: '750 TL İNDİRİM',
    title: 'Taşınabilir 22kW Tip-2 EV Şarj Kablosunda Net 750 TL',
    description: 'Togg T10X, Tesla Model Y ve tüm Tip-2 uyumlu elektrikli araçlarda geçerli aksesuar kodu.',
    code: 'EVSARJ750',
    lastCheckedMinutes: 27,
    affiliateUrl: 'https://amazon.com.tr',
    workedCount: 74,
    failedCount: 6,
    verified: true,
    expiryText: 'Stokla Sınırlı'
  },
  {
    id: 'cpn-ahrefs-seo',
    brand: 'Semrush & SEO Suite',
    category: 'Dijital Gelir Modelleri',
    discountRate: '14 GÜN PRO',
    title: 'Programatik SEO & Anahtar Kelime Aracı 14 Gün Ücretsiz',
    description: 'Rakip trafik analizi, backlink takibi ve düşük rekabetli niş keşfi için genişletilmiş deneme.',
    code: 'PSEOPRO14',
    lastCheckedMinutes: 19,
    affiliateUrl: 'https://semrush.com',
    workedCount: 112,
    failedCount: 7,
    verified: true,
    expiryText: 'Doğrulandı'
  },
  {
    id: 'cpn-claude-api',
    brand: 'OpenRouter API',
    category: 'Yapay Zeka & Ajanlar',
    discountRate: '%20 BONUS',
    title: 'Çoklu LLM API Kredi Yüklemesinde %20 Ekstra Bakiye',
    description: 'Tek API anahtarıyla önde gelen tüm dil modellerine düşük gecikmeli erişim kredisi.',
    code: 'LLMROUTER20',
    lastCheckedMinutes: 5,
    affiliateUrl: 'https://openrouter.ai',
    workedCount: 184,
    failedCount: 6,
    verified: true,
    expiryText: 'Az Önce Test Edildi'
  }
];

export const COMPARISON_TOOLS: ComparisonToolOption[] = [
  {
    id: 'cursor-pro',
    name: 'Cursor Pro',
    category: 'Teknoloji & Kodlama',
    tagline: 'Agentik çoklu dosya düzenleme lideri AI IDE',
    overallScore: 9.6,
    speedScore: 95,
    pricePerfScore: 89,
    ecosystemScore: 96,
    startingPrice: '20$/ay',
    pros: [
      'Composer modu ile tüm repoda tutarlı mimari değişiklikler yapar',
      'VS Code eklentileri ve kısayollarıyla %100 uyumlu geçiş',
      'Çoklu model seçimi ve hızlı bağlam indeksleme'
    ],
    cons: [
      'Yoğun ajan kullanımında hızlı istek kotası erken dolabilir',
      'Kurumsal gizlilik ayarları için Teams planı gerekir'
    ],
    couponCode: 'WHSKDEV25',
    couponDiscount: 'Yıllık Planda %25 İndirim',
    affiliateUrl: 'https://cursor.com',
    bestFor: 'Hızlı ürün çıkaran Full-Stack geliştiriciler ve startup ekipleri'
  },
  {
    id: 'windsurf-pro',
    name: 'Windsurf IDE',
    category: 'Teknoloji & Kodlama',
    tagline: 'Cascade motorlu derin bağlam odaklı AI editör',
    overallScore: 9.2,
    speedScore: 92,
    pricePerfScore: 94,
    ecosystemScore: 88,
    startingPrice: '15$/ay',
    pros: [
      'Daha erişilebilir aylık fiyatlandırma ve yüksek kredi verimliliği',
      'Cascade ajan akışı terminal komutlarını otomatik doğrulayabiliyor',
      'Temiz arayüz ve düşük RAM tüketimi'
    ],
    cons: [
      'Büyük monorepo projelerinde indeksleme süresi bazen uzayabiliyor',
      'Topluluk eklenti rehberleri Cursor kadar geniş değil'
    ],
    couponCode: 'SEEKCODE15',
    couponDiscount: 'İlk Ay %15 Avantaj',
    affiliateUrl: 'https://codeium.com/windsurf',
    bestFor: 'Bütçe dostu otonom kodlama deneyimi arayan geliştiriciler'
  },
  {
    id: 'claude-37',
    name: 'Claude Sonnet 4',
    category: 'Yapay Zeka & Ajanlar',
    tagline: 'Yazılım mimarisi ve uzun bağlamda lider akıl yürütme modeli',
    overallScore: 9.7,
    speedScore: 91,
    pricePerfScore: 90,
    ecosystemScore: 93,
    startingPrice: '20$/ay',
    pros: [
      'Kod kalitesi, refactoring ve doğal Türkçe anlatımda zirve performans',
      'MCP (Model Context Protocol) ile yerel araçlara doğrudan bağlanır',
      'Uzun dokümanlarda düşük halüsinasyon oranı'
    ],
    cons: [
      'Yoğun saatlerde mesaj limitine daha hızlı ulaşılabiliyor',
      'Yerleşik görsel/video üretimi sınırlı'
    ],
    couponCode: 'LLMROUTER20',
    couponDiscount: 'API Kredisinde %20 Bonus',
    affiliateUrl: 'https://claude.ai',
    bestFor: 'Yazılım geliştirme, teknik analiz ve uzun rapor yazarlığı'
  },
  {
    id: 'gpt-4o',
    name: 'ChatGPT Plus (o3 / 4o)',
    category: 'Yapay Zeka & Ajanlar',
    tagline: 'Çok modlu ses, görsel ve derin araştırma ekosistemi',
    overallScore: 9.4,
    speedScore: 94,
    pricePerfScore: 88,
    ecosystemScore: 98,
    startingPrice: '20$/ay',
    pros: [
      'Gerçek zamanlı sesli asistan, görsel üretim ve web araştırması tek çatı altında',
      'Özel GPT mağazası ve gelişmiş veri analizi (Python sandbox)',
      'Mobil uygulamada yüksek stabilite'
    ],
    cons: [
      'Büyük kod tabanlarında zaman zaman gereksiz özetleme yapabiliyor',
      'Pro katmanı kurumsal olmayan kullanıcılar için yüksek maliyetli'
    ],
    couponCode: 'SEEKAI10',
    couponDiscount: 'AI Araştırma Paketinde 10$',
    affiliateUrl: 'https://chatgpt.com',
    bestFor: 'Çok modlu günlük üretkenlik, görsel ve derin web araştırması'
  },
  {
    id: 'n8n-self',
    name: 'n8n (Self-Hosted / Cloud)',
    category: 'Otomasyon',
    tagline: 'Geliştirici dostu, sınırsız düğümlü açık kaynak otomasyon',
    overallScore: 9.6,
    speedScore: 93,
    pricePerfScore: 98,
    ecosystemScore: 91,
    startingPrice: '5€/ay (VPS)',
    pros: [
      'Kendi sunucunuzda aylık 5€ maliyetle milyonlarca işlem çalıştırabilirsiniz',
      'Yerleşik AI Agent düğümleri, LangChain ve özel JavaScript/Python desteği',
      'Veri egemenliği ve KVKK uyumluluğu açısından tam kontrol'
    ],
    cons: [
      'İlk kurulumda temel Docker/VPS bilgisi gerektirir',
      'Görsel şablon pazarı Make.com kadar başlangıç dostu değil'
    ],
    couponCode: 'N8NCLOUD20',
    couponDiscount: '20€ Sunucu Kredisi',
    affiliateUrl: 'https://n8n.io',
    bestFor: 'Yüksek hacimli AI iş akışları ve sıfır işlem kısıtı isteyen ekipler'
  },
  {
    id: 'make-com',
    name: 'Make.com',
    category: 'Otomasyon',
    tagline: 'Sürükle-bırak görsel senaryo ve 2000+ hazır uygulama ağı',
    overallScore: 9.1,
    speedScore: 90,
    pricePerfScore: 85,
    ecosystemScore: 96,
    startingPrice: '9$/ay',
    pros: [
      'Kod yazmadan dakikalar içinde Google Sheets, CRM ve webhook bağlanır',
      'Hata yakalama, zamanlayıcı ve router görselleştirmesi çok akıcı',
      'Bakım ve sunucu yönetimi gerektirmez'
    ],
    cons: [
      'Yüksek frekanslı senaryolarda işlem (operation) maliyeti hızla artar',
      'Kurumsal olmayan planlarda log saklama süresi kısa'
    ],
    couponCode: 'AUTOWHSK',
    couponDiscount: '1 Ay Pro + 10.000 İşlem',
    affiliateUrl: 'https://make.com',
    bestFor: 'Pazarlama ekipleri, ajanslar ve no-code otomasyon uzmanları'
  },
  {
    id: 'beehiiv-scale',
    name: 'Beehiiv Scale',
    category: 'Dijital Gelir Modelleri',
    tagline: 'Sponsorluk ve tavsiye ağı yerleşik büyüme odaklı bülten platformu',
    overallScore: 9.4,
    speedScore: 93,
    pricePerfScore: 91,
    ecosystemScore: 94,
    startingPrice: '39$/ay',
    pros: [
      'Yerleşik Reklam Ağı (Ad Network) ve Boosts ile ilk günden gelir modeli',
      'Abone büyüme analitiği, A/B konu testi ve anket otomasyonu',
      'Özel alan adı ve SEO uyumlu web arşivi'
    ],
    cons: [
      'Tasarım şablonları tamamen özel CSS isteyenler için kısmen sınırlı',
      'Ücretsiz planda gelir araçları kapalı'
    ],
    couponCode: 'GELIR20',
    couponDiscount: '3 Ay %20 İndirim',
    affiliateUrl: 'https://beehiiv.com',
    bestFor: 'Hızlı abone büyümesi ve sponsorlu bülten geliri hedefleyen yayıncılar'
  },
  {
    id: 'ghost-pro',
    name: 'Ghost Pro',
    category: 'Dijital Gelir Modelleri',
    tagline: 'Açık kaynak, sıfır komisyonlu yayıncılık ve üyelik altyapısı',
    overallScore: 9.2,
    speedScore: 96,
    pricePerfScore: 90,
    ecosystemScore: 89,
    startingPrice: '15$/ay',
    pros: [
      'Ücretli abonelik gelirlerinden %0 platform komisyonu alır',
      'Ultra hızlı sayfa açılışı ve güçlü yerleşik SEO şemaları',
      'Tam özelleştirilebilir tema ve self-host seçeneği'
    ],
    cons: [
      'Yerleşik reklam/sponsorluk pazaryeri bulunmuyor',
      'Özel temalar için Handlebars bilgisi gerekebilir'
    ],
    couponCode: 'WHSKHOST30',
    couponDiscount: 'Self-Host Sunucuda %30',
    affiliateUrl: 'https://ghost.org',
    bestFor: 'Uzun ömürlü bağımsız medya ve ücretli içerik kulüpleri'
  },
  {
    id: 'togg-t10x',
    name: 'Togg T10X V2 Uzun Menzil',
    category: 'Otomotiv',
    tagline: '523 km WLTP menzil ve yerli Trugo hızlı şarj ekosistemi',
    overallScore: 9.1,
    speedScore: 86,
    pricePerfScore: 93,
    ecosystemScore: 92,
    startingPrice: '1.862.000 ₺',
    pros: [
      'Türkiye genelinde yaygın Trugo 180kW+ hızlı şarj ağı avantajı',
      'Geniş iç hacim, uçtan uca akıllı ekran ve %10 ÖTV dilimi',
      'Yerli servis ve yazılım güncelleme desteği (OTA)'
    ],
    cons: [
      'Isı pompası opsiyonel veya üst donanımda sunuluyor',
      'Otoyol hızlarında tüketim aerodinamik sedanlara göre biraz yüksek'
    ],
    couponCode: 'EVSARJ750',
    couponDiscount: 'Tip-2 Şarj Kablosunda 750 TL',
    affiliateUrl: 'https://togg.com.tr',
    bestFor: 'Aile SUV konforu ve yaygın yerel şarj ağı arayan kullanıcılar'
  },
  {
    id: 'tesla-model-y',
    name: 'Tesla Model Y Juniper SR',
    category: 'Otomotiv',
    tagline: 'Yüksek verimlilik, ısı pompası standart ve Supercharger ağı',
    overallScore: 9.4,
    speedScore: 93,
    pricePerfScore: 91,
    ecosystemScore: 95,
    startingPrice: '1.918.000 ₺',
    pros: [
      'Sınıf lideri enerji verimliliği ve standart ısı pompası',
      'Yenilenen Juniper süspansiyon konforu ve kabin ses yalıtımı',
      'Gelişmiş mobil uygulama ve kesintisiz OTA yazılım deneyimi'
    ],
    cons: [
      'Fiziksel tuş azlığı alışma süreci gerektirir',
      'Yetkili servis noktaları büyükşehirlerle sınırlı'
    ],
    couponCode: 'EVSARJ750',
    couponDiscount: 'EV Aksesuarlarında 750 TL',
    affiliateUrl: 'https://tesla.com/tr_tr',
    bestFor: 'Maksimum verimlilik, akıcı yazılım ve uzun yol performansı isteyenler'
  },
  {
    id: 'ledger-flex',
    name: 'Ledger Flex',
    category: 'Kripto & Web3',
    tagline: 'E-Ink dokunmatik ekranlı güvenli çipli soğuk cüzdan',
    overallScore: 9.3,
    speedScore: 90,
    pricePerfScore: 87,
    ecosystemScore: 96,
    startingPrice: '249$',
    pros: [
      'CC EAL6+ güvenlik çipi ve Clear Signing ile akıllı kontrat doğrulama',
      'Ledger Live üzerinden 5.500+ coin ve DeFi staking desteği',
      'NFC ve Bluetooth ile mobilde hızlı imzalama'
    ],
    cons: [
      'Firmware tamamen açık kaynak değil',
      'Giriş seviyesi cüzdanlara kıyasla fiyatı daha yüksek'
    ],
    couponCode: 'WEB3SAFE15',
    couponDiscount: '%15 İndirim + 30$ BTC',
    affiliateUrl: 'https://shop.ledger.com',
    bestFor: 'Mobil kullanım kolaylığı ve geniş ağ desteği isteyen yatırımcılar'
  },
  {
    id: 'trezor-safe5',
    name: 'Trezor Safe 5',
    category: 'Kripto & Web3',
    tagline: '%100 açık kaynak donanım ve dokunsal geri bildirimli güvenlik',
    overallScore: 9.2,
    speedScore: 88,
    pricePerfScore: 92,
    ecosystemScore: 90,
    startingPrice: '169$',
    pros: [
      'Tamamen açık kaynak yazılım ve bağımsız denetlenebilir güvenlik mimarisi',
      'Shamir Backup (20 kelimelik çoklu parça kurtarma) desteği',
      'Gorilla Glass renkli ekran ve uygun fiyat/performans oranı'
    ],
    cons: [
      'Bluetooth bağlantısı bulunmuyor (sadece USB-C)',
      'Bazı yeni Layer-2 ağları için üçüncü parti cüzdan köprüsü gerekir'
    ],
    couponCode: 'WEB3SAFE15',
    couponDiscount: 'Güvenlik Paketinde %15',
    affiliateUrl: 'https://trezor.io',
    bestFor: 'Açık kaynak şeffaflığı ve maksimum soğuk saklama güvenliği arayanlar'
  },
  {
    id: 'midas-app',
    name: 'Midas Yatırım',
    category: 'Finans & Ekonomi',
    tagline: 'BIST + ABD borsaları tek ekranda, düşük komisyonlu fintech',
    overallScore: 9.3,
    speedScore: 95,
    pricePerfScore: 94,
    ecosystemScore: 92,
    startingPrice: '0 ₺ Hesap Ücreti',
    pros: [
      'Borsa İstanbul işlemlerinde sıfır komisyon ve canlı veri akışı',
      'ABD borsalarına sabit 1,5$ komisyonla kesirli hisse erişimi',
      'SPK lisanslı yapı ve sade mobil arayüz'
    ],
    cons: [
      'Opsiyon ve ileri seviye türev araçları henüz kısıtlı',
      'Çok uluslu Avrupa/Asya borsalarına doğrudan erişim yok'
    ],
    couponCode: 'BISTPRO40',
    couponDiscount: 'TradingView Grafikte %40',
    affiliateUrl: 'https://getmidas.com',
    bestFor: 'BIST ve ABD hisselerini tek uygulamada yöneten bireysel yatırımcılar'
  },
  {
    id: 'ibkr-pro',
    name: 'Interactive Brokers (IBKR)',
    category: 'Finans & Ekonomi',
    tagline: '150+ küresel borsa, ETF ve kurumsal likidite erişimi',
    overallScore: 9.5,
    speedScore: 91,
    pricePerfScore: 92,
    ecosystemScore: 97,
    startingPrice: 'İşlem Bazlı ~0.35$',
    pros: [
      'İrlanda merkezli vergi avantajlı UCITS ETF ve küresel tahvillere erişim',
      'Çok düşük döviz dönüşüm makası ve API tabanlı algoritmik işlem',
      'Yüksek kurumsal sermaye yeterliliği ve SIPC koruması'
    ],
    cons: [
      'Arayüzü yeni başlayanlar için karmaşık gelebilir',
      'SWIFT para transfer süreçleri ek planlama gerektirir'
    ],
    couponCode: 'BISTPRO40',
    couponDiscount: 'Analiz Paketi %40 İndirim',
    affiliateUrl: 'https://interactivebrokers.com',
    bestFor: 'Küresel ETF portföyü kuran ileri düzey yatırımcılar'
  }
];

export const FALLBACK_COMPARISONS: ComparisonPreset[] = [
  {
    id: 'cmp-cursor-windsurf',
    title: 'Cursor Pro vs Windsurf IDE',
    category: 'Teknoloji & Kodlama',
    toolAId: 'cursor-pro',
    toolBId: 'windsurf-pro',
    verdict: 'Karmaşık monorepo mimarilerinde Cursor Pro yarım adım önde; bütçe odaklı günlük kodlamada Windsurf yüksek fiyat/performans sunuyor.',
    worthItVotes: 312,
    expensiveVotes: 64
  },
  {
    id: 'cmp-claude-gpt',
    title: 'Claude Sonnet 4 vs ChatGPT Plus',
    category: 'Yapay Zeka & Ajanlar',
    toolAId: 'claude-37',
    toolBId: 'gpt-4o',
    verdict: 'Kodlama, ajan orkestrasyonu ve uzun teknik metinlerde Claude lider; sesli etkileşim ve çok modlu araştırmada ChatGPT Plus öne çıkıyor.',
    worthItVotes: 428,
    expensiveVotes: 89
  },
  {
    id: 'cmp-n8n-make',
    title: 'n8n Self-Hosted vs Make.com',
    category: 'Otomasyon',
    toolAId: 'n8n-self',
    toolBId: 'make-com',
    verdict: 'Aylık 50.000+ işlem yapan AI ajansları için n8n %85 maliyet avantajı sağlıyor; teknik kurulum istemeyen ekipler için Make.com en hızlı çözüm.',
    worthItVotes: 274,
    expensiveVotes: 41
  },
  {
    id: 'cmp-beehiiv-ghost',
    title: 'Beehiiv Scale vs Ghost Pro',
    category: 'Dijital Gelir Modelleri',
    toolAId: 'beehiiv-scale',
    toolBId: 'ghost-pro',
    verdict: 'Sponsorlu reklam ve hızlı abone büyümesi için Beehiiv; sıfır komisyonlu bağımsız SEO medya imparatorluğu için Ghost Pro önerilir.',
    worthItVotes: 186,
    expensiveVotes: 52
  },
  {
    id: 'cmp-togg-tesla',
    title: 'Togg T10X V2 vs Tesla Model Y Juniper',
    category: 'Otomotiv',
    toolAId: 'togg-t10x',
    toolBId: 'tesla-model-y',
    verdict: 'Şehir içi geniş aile kullanımı ve Trugo ağıyla Togg T10X güçlü; uzun yol verimliliği ve yazılım akıcılığında Tesla Model Y önde.',
    worthItVotes: 394,
    expensiveVotes: 118
  },
  {
    id: 'cmp-ledger-trezor',
    title: 'Ledger Flex vs Trezor Safe 5',
    category: 'Kripto & Web3',
    toolAId: 'ledger-flex',
    toolBId: 'trezor-safe5',
    verdict: 'Mobil Bluetooth konforu ve geniş DeFi ağları için Ledger Flex; %100 açık kaynak felsefesi ve uygun fiyat için Trezor Safe 5 tercih edilmeli.',
    worthItVotes: 231,
    expensiveVotes: 47
  },
  {
    id: 'cmp-midas-ibkr',
    title: 'Midas Yatırım vs Interactive Brokers',
    category: 'Finans & Ekonomi',
    toolAId: 'midas-app',
    toolBId: 'ibkr-pro',
    verdict: 'BIST + ABD hisselerinde hızlı başlangıç için Midas rakipsiz; büyük portföyler ve küresel UCITS ETF yatırımı için IBKR kurumsal standart.',
    worthItVotes: 356,
    expensiveVotes: 73
  }
];

export const FALLBACK_AFFILIATE_TOOLS: AffiliateToolRecommendation[] = [
  {
    id: 'aff-tech',
    category: 'Teknoloji & Kodlama',
    name: 'Cursor Pro + Bulut Geliştirici Paketi',
    badge: 'EDİTÖR ÖNERİSİ',
    description: 'Kod yazma hızını 3 kat artıran agentik IDE ve anlık deploy altyapısı tek pakette.',
    discountNote: 'WHSKDEV25 koduyla yıllık planda %25 indirim',
    couponCode: 'WHSKDEV25',
    buttonText: 'Fırsatı İncele',
    affiliateUrl: 'https://cursor.com'
  },
  {
    id: 'aff-ai',
    category: 'Yapay Zeka & Ajanlar',
    name: 'Perplexity Pro + Çoklu LLM API Kredisi',
    badge: 'DOĞRULANMIŞ ARAÇ',
    description: 'Kaynaklı derin araştırma ve tek anahtarla tüm öncü dil modellerine düşük gecikmeli erişim.',
    discountNote: 'SEEKAI10 ile ilk ayda 10$ anında indirim',
    couponCode: 'SEEKAI10',
    buttonText: 'Aracı Dene',
    affiliateUrl: 'https://perplexity.ai'
  },
  {
    id: 'aff-tools',
    category: 'Araçlar',
    name: 'Hostinger Cloud + Kurumsal SaaS Kiti',
    badge: 'YÜKSEK DÖNÜŞÜM',
    description: 'Mikro-SaaS, bülten ve portfolyo projeleri için yüksek NVMe hızında bulut altyapısı.',
    discountNote: 'WHSKHOST30 ile net %30 ekstra indirim',
    couponCode: 'WHSKHOST30',
    buttonText: 'Pakete Git',
    affiliateUrl: 'https://hostinger.com'
  },
  {
    id: 'aff-automation',
    category: 'Otomasyon',
    name: 'Make.com Pro + n8n Sunucu Kredisi',
    badge: 'OTOMASYON SEÇİMİ',
    description: 'Google Sheets, WhatsApp, Telegram ve AI ajanlarını dakikalar içinde otomatikleştirin.',
    discountNote: 'AUTOWHSK ile 10.000 işlem ücretsiz',
    couponCode: 'AUTOWHSK',
    buttonText: 'Ücretsiz Başla',
    affiliateUrl: 'https://make.com'
  },
  {
    id: 'aff-income',
    category: 'Dijital Gelir Modelleri',
    name: 'Beehiiv Scale Bülten & Gelir Motoru',
    badge: 'GELİR MOTORU',
    description: 'Sponsorluk ağı, tavsiye programı ve ücretli aboneliklerle ilk aydan gelir elde edin.',
    discountNote: 'GELIR20 ile 3 ay boyunca %20 indirim',
    couponCode: 'GELIR20',
    buttonText: 'Bültenini Kur',
    affiliateUrl: 'https://beehiiv.com'
  },
  {
    id: 'aff-coupons',
    category: 'Canlı Kuponlar',
    name: 'Doğrulanmış Yazılım & Bulut İndirim Havuzu',
    badge: 'CANLI DOĞRULAMA',
    description: 'Topluluk tarafından her saat test edilen %60’a varan yazılım ve donanım fırsatları.',
    discountNote: 'SAFE60TR kodu bugün %94 başarıyla çalıştı',
    couponCode: 'SAFE60TR',
    buttonText: 'İndirimi Uygula',
    affiliateUrl: 'https://proton.me'
  },
  {
    id: 'aff-compare',
    category: 'Kıyaslamalar',
    name: 'OpenRouter Çoklu Model Benchmark Erişimi',
    badge: 'KIYASLAMA ARACI',
    description: 'Claude, GPT ve Gemini modellerini tek API üzerinden canlı maliyetle kıyaslayın.',
    discountNote: 'LLMROUTER20 ile %20 bonus API kredisi',
    couponCode: 'LLMROUTER20',
    buttonText: 'Modelleri Test Et',
    affiliateUrl: 'https://openrouter.ai'
  },
  {
    id: 'aff-auto',
    category: 'Otomotiv',
    name: '22kW Akıllı Tip-2 Taşınabilir EV Şarj İstasyonu',
    badge: 'EV EDİTÖR SEÇİMİ',
    description: 'Togg T10X ve Tesla Model Y uyumlu, akım korumalı ve mobil uygulamalı hızlı şarj kiti.',
    discountNote: 'EVSARJ750 ile sepette anında 750 TL indirim',
    couponCode: 'EVSARJ750',
    buttonText: 'Fiyatı Gör',
    affiliateUrl: 'https://amazon.com.tr'
  },
  {
    id: 'aff-crypto',
    category: 'Kripto & Web3',
    name: 'Ledger Flex Soğuk Cüzdan Güvenlik Paketi',
    badge: 'GÜVENLİK ONAYLI',
    description: 'E-Ink dokunmatik ekran ve EAL6+ güvenlik çipiyle dijital varlıklarınızı çevrimdışı koruyun.',
    discountNote: 'WEB3SAFE15 ile %15 indirim + 30$ BTC bonusu',
    couponCode: 'WEB3SAFE15',
    buttonText: 'Resmi Mağazaya Git',
    affiliateUrl: 'https://shop.ledger.com'
  },
  {
    id: 'aff-finance',
    category: 'Finans & Ekonomi',
    name: 'TradingView Plus Profesyonel Grafik Paketi',
    badge: 'ANALİST ARACI',
    description: 'BIST 100, küresel endeksler ve makro alarmlar için çoklu grafik ve Pine Script desteği.',
    discountNote: 'BISTPRO40 koduyla yıllık planda %40 indirim',
    couponCode: 'BISTPRO40',
    buttonText: 'İndirimi Kullan',
    affiliateUrl: 'https://tr.tradingview.com'
  }
];

function makeArticle(
  id: string,
  category: string,
  subcategory: string,
  title: string,
  excerpt: string,
  imageUrl: string,
  readTime: string,
  author: string,
  date: string,
  isEditorsChoice = false
): NewsItem {
  const aff = FALLBACK_AFFILIATE_TOOLS.find(t => t.category === category) || FALLBACK_AFFILIATE_TOOLS[0];
  return {
    id,
    title,
    excerpt,
    category,
    subcategory,
    subCategory: subcategory,
    date,
    imageUrl,
    readTime,
    author,
    authorTitle: 'Kıdemli Teknoloji & Analiz Editörü',
    authorBio: 'WebdeHepSeeK bünyesinde yazılım, yapay zeka, otomasyon ve finansal teknoloji testleri hazırlayan uzman editör.',
    verifiedSource: true,
    isEditorsChoice,
    sentiment: 'Pozitif (Yüksek İlgi)',
    executiveSummary: `${title} kapsamında yapılan güncel 2026 teknik testler ve maliyet analizleri, ${subcategory} alanında verimliliği %35 ile %60 arasında artıran uygulanabilir stratejileri ortaya koyuyor.`,
    canonicalUrl: `https://webdehepseek.com/haber/${id}`,
    sharesCount: 140 + (id.length * 13),
    affiliateCta: {
      title: aff.name,
      text: aff.description,
      badge: aff.badge,
      buttonText: aff.buttonText,
      link: aff.affiliateUrl
    },
    sections: [
      {
        id: `${id}-s1`,
        heading: 'Öne Çıkan Teknik Bulgular ve 2026 Mimari Yaklaşımı',
        body: `${excerpt} Bağımsız test ortamımızda ölçülen performans metrikleri, doğru araç seçimi ve otomasyon kurgusunun hem geliştirme süresini hem de aylık bulut/operasyon maliyetlerini belirgin biçimde düşürdüğünü gösteriyor.`
      },
      {
        id: `${id}-s2`,
        heading: 'Uygulama Rehberi ve Maliyet/Performans Dengesi',
        body: `${category} kategorisinde karar verirken yalnızca liste fiyatına değil, ölçeklenme esnekliğine, topluluk desteğine ve API sınırlarına bakmak kritik önem taşır. Editör ekibimiz bu rehberdeki tüm araçları aktif üretim senaryolarında doğrulayarak puanlamıştır.`
      },
      {
        id: `${id}-s3`,
        heading: 'Editör Kararı ve Önerilen Sonraki Adım',
        body: `Kısa vadede hızlı sonuç almak isteyen ekipler için hazır şablonlar ve doğrulanmış indirim kodları başlangıç maliyetini sıfıra yaklaştırırken, uzun vadede modüler veri senkronizasyonu (Google Sheets / API / Webhook) sürdürülebilir rekabet avantajı yaratır.`
      }
    ]
  };
}

// 60 rich fallback articles (6 guaranteed per each of the 10 platform tabs)
export const FALLBACK_NEWS_ITEMS: NewsItem[] = [
  // 1. Teknoloji & Kodlama (6)
  makeArticle(
    'TECH-101',
    'Teknoloji & Kodlama',
    'Full-Stack & TypeScript',
    'TypeScript 5.8 ve Vite 6 İle Sıfır Gecikmeli Modern Web Mimarisi',
    'Yeni derleyici optimizasyonları, rolldown paketleyici geçişi ve büyük projelerde derleme süresini %68 azaltan pratik yapılandırmalar.',
    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&h=675&q=80',
    '6 dk',
    'Ahmet Karadağ',
    'Bugün, 14:20',
    true
  ),
  makeArticle(
    'TECH-102',
    'Teknoloji & Kodlama',
    'Donanım & Çipler',
    'Apple M4 Max vs AMD Ryzen AI Max+ 395: Yerel Model ve Derleme Testi',
    'Unified bellek bant genişliği, Docker konteyner performansı ve 70B parametreli yerel modellerde watt başına performans kıyaslaması.',
    'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&h=675&q=80',
    '8 dk',
    'Caner Aksoy',
    'Bugün, 12:45'
  ),
  makeArticle(
    'TECH-103',
    'Teknoloji & Kodlama',
    'Bulut & DevOps',
    'Edge Computing 2026: Cloudflare Workers ve Vercel Edge Maliyet Rehberi',
    'Aylık 5 milyon istekte geleneksel VPS ile serverless edge mimarileri arasındaki gerçek fatura farkını satır satır inceledik.',
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&h=675&q=80',
    '7 dk',
    'Selin Yılmaz',
    'Bugün, 10:15'
  ),
  makeArticle(
    'TECH-104',
    'Teknoloji & Kodlama',
    'Açık Kaynak',
    'PostgreSQL 17 + pgvector İle Harici Vektör Veritabanına Gerek Kalmadı mı?',
    'Hibrit tam metin + anlamsal arama kurulumlarında tek veritabanı mimarisiyle gecikmeyi 18 ms altına indiren indeksleme stratejileri.',
    'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&h=675&q=80',
    '5 dk',
    'Ahmet Karadağ',
    'Dün, 19:30'
  ),
  makeArticle(
    'TECH-105',
    'Teknoloji & Kodlama',
    'Performans',
    'React 19 Compiler ve Core Web Vitals: INP Skorunu 50ms Altına İndirme',
    'Manuel memoization döneminin sonu, gerçek zamanlı akışlarda gereksiz yeniden render engelleme ve SEO tarama bütçesi optimizasyonu.',
    'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&h=675&q=80',
    '6 dk',
    'Ece Demir',
    'Dün, 16:10'
  ),
  makeArticle(
    'TECH-106',
    'Teknoloji & Kodlama',
    'Full-Stack & TypeScript',
    'Rust Tabanlı CLI ve Backend Servislerine Geçişte 5 Gerçek Vaka Analizi',
    'Bellek tüketimini %75 azaltan mikroservis dönüşümleri ve Node.js ekipleri için kademeli hibrit geçiş haritası.',
    'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&h=675&q=80',
    '7 dk',
    'Caner Aksoy',
    '2 gün önce'
  ),

  // 2. Yapay Zeka & Ajanlar (6)
  makeArticle(
    'AI-201',
    'Yapay Zeka & Ajanlar',
    'Otonom AI Ajanları',
    'MCP (Model Context Protocol) İle Kendi Çoklu AI Ajan Ekibinizi Kurun',
    'Veritabanı, GitHub, Slack ve Google Sheets araçlarına güvenli bağlanan otonom ajanların uçtan uca mimari rehberi.',
    'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&h=675&q=80',
    '7 dk',
    'Selin Yılmaz',
    'Bugün, 15:05',
    true
  ),
  makeArticle(
    'AI-202',
    'Yapay Zeka & Ajanlar',
    'Büyük Dil Modelleri',
    '2026 LLM Benchmark Raporu: Kodlama, Türkçe Doğruluk ve Token Maliyeti',
    'Claude Sonnet 4, GPT-4o, Gemini 2.5 Pro ve DeepSeek R2 modellerini 120 gerçek üretim görevinde yan yana test ettik.',
    'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&h=675&q=80',
    '9 dk',
    'Ahmet Karadağ',
    'Bugün, 11:40'
  ),
  makeArticle(
    'AI-203',
    'Yapay Zeka & Ajanlar',
    'Kodlama Asistanları',
    'Agentik Kodlama Çağı: Pull Request İnceleyen ve Test Yazan AI Boru Hattı',
    'CI/CD süreçlerine entegre edilen otonom kod inceleme ajanları hata oranını %42 azaltırken geliştirme hızını ikiye katlıyor.',
    'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&h=675&q=80',
    '6 dk',
    'Caner Aksoy',
    'Bugün, 09:20'
  ),
  makeArticle(
    'AI-204',
    'Yapay Zeka & Ajanlar',
    'Yerel LLM',
    'Ollama ve vLLM İle İnternetsiz Kurumsal Yapay Zeka Sunucusu Kurulumu',
    'Hassas şirket verilerini buluta göndermeden tek RTX 5090 veya Mac Studio üzerinde çalışan özel RAG altyapısı.',
    'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&h=675&q=80',
    '8 dk',
    'Selin Yılmaz',
    'Dün, 18:50'
  ),
  makeArticle(
    'AI-205',
    'Yapay Zeka & Ajanlar',
    'Prompt Mühendisliği',
    'Yapısal JSON Çıktı ve Sistem Talimatı Tasarımında Altın Kurallar',
    'Üretim ortamında LLM API çağrılarından %99.8 şema uyumlu veri almanızı sağlayan doğrulama ve fallback kalıpları.',
    'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&h=675&q=80',
    '5 dk',
    'Ece Demir',
    'Dün, 14:15'
  ),
  makeArticle(
    'AI-206',
    'Yapay Zeka & Ajanlar',
    'Otonom AI Ajanları',
    'Sesli AI Müşteri Temsilcileri: 300ms Altı Gecikmeyle Canlı Destek',
    'Gerçek zamanlı ses modelleri, CRM senkronizasyonu ve Türkçe telaffuz kalitesinde öne çıkan 2026 platformları.',
    'https://images.unsplash.com/photo-1589254065878-42c9da997008?auto=format&fit=crop&w=1200&h=675&q=80',
    '6 dk',
    'Selin Yılmaz',
    '2 gün önce'
  ),

  // 3. Araçlar (6)
  makeArticle(
    'TOOL-301',
    'Araçlar',
    'Geliştirici IDE',
    '2026’nın En İyi 10 Geliştirici ve Üretkenlik Aracı: Gerçek Test Skorları',
    'Cursor, Linear, Raycast, Warp ve Supabase gibi araçların tek kişilik ve 20 kişilik ekiplerde yarattığı saatlik zaman tasarrufu.',
    'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=1200&h=675&q=80',
    '7 dk',
    'Caner Aksoy',
    'Bugün, 13:50',
    true
  ),
  makeArticle(
    'TOOL-302',
    'Araçlar',
    'AI Üretkenlik',
    'Perplexity Pro, NotebookLM ve Notion AI: Araştırma Yığını Nasıl Kurulur?',
    'PDF raporlarını, YouTube derslerini ve akademik kaynakları dakikalar içinde eyleme dönük özetlere çeviren araç kombinasyonu.',
    'https://images.unsplash.com/photo-1484417894907-623942c8ee29?auto=format&fit=crop&w=1200&h=675&q=80',
    '6 dk',
    'Ece Demir',
    'Bugün, 10:30'
  ),
  makeArticle(
    'TOOL-303',
    'Araçlar',
    'Tasarım & UI',
    'Figma AI, Framer ve Tailwind v4 İle 1 Günde Landing Page Yayına Alma',
    'Tasarım sisteminden doğrudan temiz React bileşenine geçişte dönüşüm oranını yükselten modern UI araçları.',
    'https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?auto=format&fit=crop&w=1200&h=675&q=80',
    '5 dk',
    'Ece Demir',
    'Dün, 20:00'
  ),
  makeArticle(
    'TOOL-304',
    'Araçlar',
    'SEO & Analitik',
    'Google Search Console + Looker Studio İle Ücretsiz SEO Radar Paneli',
    'Tıklama kaybeden sayfaları otomatik tespit eden ve pSEO fırsatlarını önceliklendiren ücretsiz analitik araç seti.',
    'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&h=675&q=80',
    '6 dk',
    'Ahmet Karadağ',
    'Dün, 15:40'
  ),
  makeArticle(
    'TOOL-305',
    'Araçlar',
    'Veri & API',
    'Postman Alternatifi Açık Kaynak API İstemcileri: Bruno, Hoppscotch ve Yaak',
    'Bulut zorunluluğu olmadan Git reposu içinde çalışan hafif ve hızlı API test araçlarını karşılaştırdık.',
    'https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&w=1200&h=675&q=80',
    '5 dk',
    'Caner Aksoy',
    '2 gün önce'
  ),
  makeArticle(
    'TOOL-306',
    'Araçlar',
    'AI Üretkenlik',
    'Geliştiriciler İçin En İyi Şifre Yöneticisi ve Gizlilik Araçları 2026',
    'Bitwarden, 1Password ve Proton Pass arasında SSH anahtar yönetimi, ekip paylaşımı ve güvenlik denetimi kıyaslaması.',
    'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=1200&h=675&q=80',
    '6 dk',
    'Selin Yılmaz',
    '3 gün önce'
  ),

  // 4. Otomasyon (6)
  makeArticle(
    'AUTO-401',
    'Otomasyon',
    'n8n İş Akışları',
    'n8n + Telegram + AI Ajanı İle 7/24 Fırsat ve Fiyat Takip Botu Kurulumu',
    'RSS, mağaza API’leri ve webhook verilerini filtreleyip gerçek indirimleri anında kanalınıza gönderen hazır n8n şablonu.',
    'https://images.unsplash.com/photo-1518432031352-d6fc5c10da5a?auto=format&fit=crop&w=1200&h=675&q=80',
    '8 dk',
    'Selin Yılmaz',
    'Bugün, 14:45',
    true
  ),
  makeArticle(
    'AUTO-402',
    'Otomasyon',
    'Apps Script & Sheets',
    'Google Sheets + Apps Script İle Sıfır Sunucu Maliyetli Canlı CMS ve API',
    'Icerikler, Kuponlar ve Kiyaslamalar sekmelerini tek tıkla JSON REST API’ye çeviren çift yönlü Apps Script mimarisi.',
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&h=675&q=80',
    '7 dk',
    'Ahmet Karadağ',
    'Bugün, 11:10'
  ),
  makeArticle(
    'AUTO-403',
    'Otomasyon',
    'Make & Zapier',
    'Make.com İle Sıfır Kodla Sosyal Medya, Bülten ve CRM Senkronizasyonu',
    'Yeni blog yazısı yayınlandığında LinkedIn, X ve e-posta bültenini otomatik oluşturan 5 adımlı editoryal otomasyon.',
    'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?auto=format&fit=crop&w=1200&h=675&q=80',
    '6 dk',
    'Ece Demir',
    'Dün, 17:20'
  ),
  makeArticle(
    'AUTO-404',
    'Otomasyon',
    'AI İçerik Boru Hattı',
    'Otomatik Kupon Doğrulama Botu: Kırık Kodları 15 Dakikada Temizleyin',
    'Headless tarayıcı ve topluluk geri bildirimiyle çalışan kupon sağlık skoru algoritması nasıl tasarlanır?',
    'https://images.unsplash.com/photo-1555949963-aa79dcee981c?auto=format&fit=crop&w=1200&h=675&q=80',
    '6 dk',
    'Caner Aksoy',
    'Dün, 13:05'
  ),
  makeArticle(
    'AUTO-405',
    'Otomasyon',
    'CRM Otomasyonu',
    'B2B Lead Yakalama ve Otomatik Teklif PDF Üretim Akışı (Webhook Rehberi)',
    'Web formundan gelen kurumsal talepleri saniyeler içinde puanlayıp Notion + Slack + E-posta zincirine aktaran yapı.',
    'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&h=675&q=80',
    '5 dk',
    'Ece Demir',
    '2 gün önce'
  ),
  makeArticle(
    'AUTO-406',
    'Otomasyon',
    'n8n İş Akışları',
    'Fatura, Dekont ve E-Posta Eklerini AI İle Otomatik Muhasebeleştirme',
    'Gmail gelen kutusundaki PDF faturaları ayrıştırıp aylık gider tablosuna işleyen tam otomatik finans boru hattı.',
    'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1200&h=675&q=80',
    '6 dk',
    'Metin Şahin',
    '3 gün önce'
  ),

  // 5. Dijital Gelir Modelleri (6)
  makeArticle(
    'INC-501',
    'Dijital Gelir Modelleri',
    'Affiliate & Kupon',
    'Doğrulanmış Kupon ve Kıyaslama Siteleri İle Yüksek Dönüşümlü Affiliate Modeli',
    'Klasik banner reklamların 6 katı dönüşüm sağlayan X vs Y karar motoru ve topluluk onaylı kupon hunisi stratejisi.',
    'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&w=1200&h=675&q=80',
    '8 dk',
    'Ahmet Karadağ',
    'Bugün, 15:15',
    true
  ),
  makeArticle(
    'INC-502',
    'Dijital Gelir Modelleri',
    'Mikro-SaaS',
    'Tek Kişilik Mikro-SaaS İle Aylık 5.000$ MRR: 2026 Niş Seçim Matrisi',
    'Yapay zeka API sarmalayıcıları yerine gerçek iş akışı problemi çözen B2B mikro araçlarda müşteri tutundurma verileri.',
    'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1200&h=675&q=80',
    '7 dk',
    'Ece Demir',
    'Bugün, 12:00'
  ),
  makeArticle(
    'INC-503',
    'Dijital Gelir Modelleri',
    'Bülten Ekonomisi',
    'Haftalık AI & Fırsat Bülteni İle Sponsorluk Geliri Oluşturma Rehberi',
    'İlk 2.500 aktif aboneye ulaşma, %48 açılma oranı koruma ve doğrudan teknoloji markalarına sponsorluk satışı.',
    'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&h=675&q=80',
    '6 dk',
    'Ahmet Karadağ',
    'Dün, 18:10'
  ),
  makeArticle(
    'INC-504',
    'Dijital Gelir Modelleri',
    'Programatik SEO',
    'Programatik SEO (pSEO) 2026: Spam Olmadan Binlerce Sayfa İle Trafik',
    'Özgün kıyaslama verisi, canlı topluluk oylaması ve zengin JSON-LD şemalarıyla Google’da kalıcı üst sıra formülü.',
    'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=1200&h=675&q=80',
    '7 dk',
    'Selin Yılmaz',
    'Dün, 14:30'
  ),
  makeArticle(
    'INC-505',
    'Dijital Gelir Modelleri',
    'Dijital Ürünler',
    'Otomasyon Şablonları, Notion Sistemleri ve Prompt Paketleri Satış Rehberi',
    'Lemon Squeezy ve Paddle üzerinden küresel ödeme alarak düşük iade oranlı dijital ürün ekosistemi kurmak.',
    'https://images.unsplash.com/photo-1553729459-efe14ef6055d?auto=format&fit=crop&w=1200&h=675&q=80',
    '5 dk',
    'Ece Demir',
    '2 gün önce'
  ),
  makeArticle(
    'INC-506',
    'Dijital Gelir Modelleri',
    'Affiliate & Kupon',
    'SaaS Tekrarlayan Komisyon (Recurring Affiliate) Programları 2026 Listesi',
    '%20 ile %40 arası ömür boyu tekrarlayan gelir sunan en güvenilir yazılım, bulut ve AI ortaklık programları.',
    'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&w=1200&h=675&q=80',
    '6 dk',
    'Metin Şahin',
    '3 gün önce'
  ),

  // 6. Canlı Kuponlar (6)
  makeArticle(
    'CPN-601',
    'Canlı Kuponlar',
    'AI & SaaS Kuponları',
    'Nisan–Mayıs 2026 Aktif Yapay Zeka ve Kodlama Aracı İndirim Kodları',
    'Cursor, Perplexity, OpenRouter ve Claude API ekosisteminde bugün topluluk tarafından test edilmiş çalışan fırsatlar.',
    'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=1200&h=675&q=80',
    '4 dk',
    'Fırsat Masası',
    'Bugün, 15:30',
    true
  ),
  makeArticle(
    'CPN-602',
    'Canlı Kuponlar',
    'Hosting & Bulut',
    'Geliştiriciler İçin Ücretsiz Bulut Kredileri ve %30 Hosting İndirimleri',
    'Hetzner, Hostinger, Cloudflare ve startup programlarından toplam 5.000$ değerinde doğrulanmış sunucu avantajları.',
    'https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&w=1200&h=675&q=80',
    '5 dk',
    'Fırsat Masası',
    'Bugün, 13:15'
  ),
  makeArticle(
    'CPN-603',
    'Canlı Kuponlar',
    'Teknoloji Mağazaları',
    'NVMe SSD, 4K Monitör ve Ergonomik Klavyelerde Haftanın Sıcak İndirimleri',
    'Amazon TR, Hepsiburada ve resmi distribütör mağazalarında son 90 günün en düşük fiyatına inen donanım listesi.',
    'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=1200&h=675&q=80',
    '4 dk',
    'Caner Aksoy',
    'Bugün, 10:50'
  ),
  makeArticle(
    'CPN-604',
    'Canlı Kuponlar',
    'Eğitim & Araçlar',
    'Öğrenci ve Bağımsız Geliştirici Paketleriyle 18 Premium Aracı Ücretsiz Alın',
    'GitHub Student, JetBrains, Figma Pro ve bulut servislerinde doğrulanmış indirim başvuru adımları.',
    'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&h=675&q=80',
    '5 dk',
    'Ece Demir',
    'Dün, 19:00'
  ),
  makeArticle(
    'CPN-605',
    'Canlı Kuponlar',
    'AI & SaaS Kuponları',
    'Otomasyon Platformlarında İlk Ay Ücretsiz ve Ekstra İşlem Kodları',
    'Make.com, n8n Cloud ve Zapier alternatiflerinde kurulum maliyetini sıfırlayan aktif promosyon listesi.',
    'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&h=675&q=80',
    '4 dk',
    'Fırsat Masası',
    'Dün, 15:20'
  ),
  makeArticle(
    'CPN-606',
    'Canlı Kuponlar',
    'Teknoloji Mağazaları',
    'Finans & Borsa Veri Terminallerinde Yıllık %40 İndirim Nasıl Yakalanır?',
    'TradingView, Matriks ve kurumsal tarama araçlarında dönemsel indirim takvimi ve doğrulama ipuçları.',
    'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=1200&h=675&q=80',
    '5 dk',
    'Metin Şahin',
    '2 gün önce'
  ),

  // 7. Kıyaslamalar (6)
  makeArticle(
    'CMP-701',
    'Kıyaslamalar',
    'Kodlama Araçları',
    'Cursor Pro vs Windsurf IDE (2026): Gerçek Proje Hızı ve Fiyat Kararı',
    '50.000 satırlık TypeScript reposunda hata ayıklama, refactoring ve aylık kredi tüketimi bazlı kapsamlı karşılaştırma.',
    'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&h=675&q=80',
    '8 dk',
    'Caner Aksoy',
    'Bugün, 14:10',
    true
  ),
  makeArticle(
    'CMP-702',
    'Kıyaslamalar',
    'LLM Kıyaslama',
    'Claude Sonnet 4 vs ChatGPT Plus vs Gemini 2.5 Pro: Hangisine Abone Olunmalı?',
    'Aylık 20$ bütçeyle en yüksek verimi almak isteyen yazılımcılar, araştırmacılar ve içerik üreticileri için karar matrisi.',
    'https://images.unsplash.com/photo-1676299081847-824916de030a?auto=format&fit=crop&w=1200&h=675&q=80',
    '9 dk',
    'Selin Yılmaz',
    'Bugün, 11:30'
  ),
  makeArticle(
    'CMP-703',
    'Kıyaslamalar',
    'Otomasyon Platformları',
    'n8n Self-Hosted vs Make.com vs Zapier: 100.000 İşlemde Maliyet Şoku',
    'Ölçeklenen ajanslar ve SaaS projeleri için işlem başı maliyet, hata yönetimi ve AI ajan entegrasyonu kıyası.',
    'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&h=675&q=80',
    '7 dk',
    'Ahmet Karadağ',
    'Dün, 18:00'
  ),
  makeArticle(
    'CMP-704',
    'Kıyaslamalar',
    'Bulut & EV',
    'Togg T10X V2 vs Tesla Model Y Juniper: 1.000 Km Uzun Yol ve Şarj Testi',
    'Kış tüketimi, Trugo vs Supercharger durak süreleri, kabin sessizliği ve toplam 3 yıllık sahip olma maliyeti.',
    'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=1200&h=675&q=80',
    '8 dk',
    'Caner Aksoy',
    'Dün, 13:45'
  ),
  makeArticle(
    'CMP-705',
    'Kıyaslamalar',
    'Kodlama Araçları',
    'Supabase vs Firebase Firestore (2026): Gerçek Zamanlı Uygulama Seçimi',
    'SQL esnekliği, fiyat öngörülebilirliği, kimlik doğrulama ve edge fonksiyon hızı bazlı teknik karne.',
    'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=1200&h=675&q=80',
    '7 dk',
    'Ahmet Karadağ',
    '2 gün önce'
  ),
  makeArticle(
    'CMP-706',
    'Kıyaslamalar',
    'Bulut & EV',
    'Ledger Flex vs Trezor Safe 5: Donanım Cüzdan Güvenlik ve Kullanım Testi',
    'Açık kaynak doğrulama, mobil bağlantı konforu ve uzun vadeli soğuk saklama senaryolarında kazanan kim?',
    'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=1200&h=675&q=80',
    '6 dk',
    'Metin Şahin',
    '2 gün önce'
  ),

  // 8. Otomotiv (6)
  makeArticle(
    'AUTOEV-801',
    'Otomotiv',
    'Elektrikli Araçlar',
    '2026 Türkiye Elektrikli Araç Rehberi: %10 ÖTV Dilimindeki En İyi 8 Model',
    'Menzil, DC şarj hızı, ısı pompası donanımı ve ikinci el değer korumasına göre güncel EV satın alma analizi.',
    'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1200&h=675&q=80',
    '7 dk',
    'Caner Aksoy',
    'Bugün, 13:20',
    true
  ),
  makeArticle(
    'AUTOEV-802',
    'Otomotiv',
    'Batarya & Şarj',
    'Katı Hal ve 5C LFP Bataryalar: 10 Dakikada 500 Km Menzil Gerçek Oldu',
    'CATL ve BYD’nin yeni nesil hızlı şarj mimarilerinin batarya sağlığına ve Türkiye şarj istasyonlarına etkisi.',
    'https://images.unsplash.com/photo-1593941707874-ef25b8b4a92b?auto=format&fit=crop&w=1200&h=675&q=80',
    '6 dk',
    'Selin Yılmaz',
    'Bugün, 09:50'
  ),
  makeArticle(
    'AUTOEV-803',
    'Otomotiv',
    'Otonom Sürüş',
    'Seviye 3 Otonom Sürüş ve Uçtan Uca Yapay Zeka Kokpitleri Avrupa Yollarında',
    'Kamera tabanlı sinir ağları ile LiDAR füzyonu arasındaki rekabette 2026 güvenlik regülasyonları ne diyor?',
    'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&h=675&q=80',
    '6 dk',
    'Caner Aksoy',
    'Dün, 17:15'
  ),
  makeArticle(
    'AUTOEV-804',
    'Otomotiv',
    'Batarya & Şarj',
    'Evde Wallbox Kurulum Maliyeti 2026: 100 Km Elektrik vs Benzin Hesabı',
    'Gece tarifesiyle kilometrede 0,65 TL maliyet sağlayan ev tipi şarj kurulumu ve site yönetimi izin süreçleri.',
    'https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=1200&h=675&q=80',
    '5 dk',
    'Metin Şahin',
    'Dün, 12:30'
  ),
  makeArticle(
    'AUTOEV-805',
    'Otomotiv',
    'Akıllı Kokpit',
    'Android Automotive ve Yeni Nesil CarPlay Ultra: Araç İçi Yazılım Yarışı',
    'OTA güncellemeleri, sesli AI asistanlar ve araç içi uygulama mağazalarının sürüş deneyimine katkısı.',
    'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&h=675&q=80',
    '5 dk',
    'Ece Demir',
    '2 gün önce'
  ),
  makeArticle(
    'AUTOEV-806',
    'Otomotiv',
    'Elektrikli Araçlar',
    'İkinci El Elektrikli Araç Alırken Batarya SOH (Sağlık) Testi Nasıl Yapılır?',
    'OBD cihazı, şarj eğrisi kontrolü ve garanti transferi dahil ekspertiz öncesi kritik 7 kontrol maddesi.',
    'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&h=675&q=80',
    '6 dk',
    'Caner Aksoy',
    '3 gün önce'
  ),

  // 9. Kripto & Web3 (6)
  makeArticle(
    'CRP-901',
    'Kripto & Web3',
    'Bitcoin & ETF',
    'Spot Bitcoin ETF Kurumsal Akışları ve 2026 Likidite Döngüsü Analizi',
    'BlackRock ve küresel varlık fonlarının net giriş verileri, borsalardaki BTC arz daralması ve zincir-üstü metrikler.',
    'https://images.unsplash.com/photo-1518546305927-5a555bb7020d?auto=format&fit=crop&w=1200&h=675&q=80',
    '7 dk',
    'Metin Şahin',
    'Bugün, 14:55',
    true
  ),
  makeArticle(
    'CRP-902',
    'Kripto & Web3',
    'Ethereum & Layer 2',
    'Ethereum Pectra Sonrası Layer 2 Ekosistemi: Base, Arbitrum ve Optimism',
    '0,001$ altı işlem ücretleri, hesap soyutlama (Account Abstraction) ve gerçek dünya varlık (RWA) tokenizasyonu.',
    'https://images.unsplash.com/photo-1622630998477-20aa696ecb05?auto=format&fit=crop&w=1200&h=675&q=80',
    '6 dk',
    'Metin Şahin',
    'Bugün, 11:25'
  ),
  makeArticle(
    'CRP-903',
    'Kripto & Web3',
    'Cüzdan Güvenliği',
    'Web3 Güvenlik Rehberi: Drainer Saldırılarına Karşı Soğuk Cüzdan Stratejisi',
    'Çoklu imza (Multisig), onay iptali (Revoke) ve donanım cüzdan izolasyonuyla varlıklarınızı koruma adımları.',
    'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=1200&h=675&q=80',
    '6 dk',
    'Caner Aksoy',
    'Dün, 19:45'
  ),
  makeArticle(
    'CRP-904',
    'Kripto & Web3',
    'DeFi & Staking',
    'DeFi 2026: Gerçek Getiri (Real Yield) Sunan Likidite ve Staking Protokolleri',
    'Enflasyonist token ödülleri yerine protokol ücret gelirine dayalı sürdürülebilir zincir-üstü getiri modelleri.',
    'https://images.unsplash.com/photo-1642790106117-e829e14a795f?auto=format&fit=crop&w=1200&h=675&q=80',
    '7 dk',
    'Metin Şahin',
    'Dün, 15:00'
  ),
  makeArticle(
    'CRP-905',
    'Kripto & Web3',
    'Bitcoin & ETF',
    'Türkiye Kripto Varlık Regülasyonu ve SPK Lisanslı Borsalar İçin Yeni Dönem',
    'Saklama standartları, seyahat kuralı (Travel Rule) ve yatırımcı güvenliği açısından değişen kurallar özeti.',
    'https://images.unsplash.com/photo-1621761191319-c6fb62004040?auto=format&fit=crop&w=1200&h=675&q=80',
    '5 dk',
    'Ahmet Karadağ',
    '2 gün önce'
  ),
  makeArticle(
    'CRP-906',
    'Kripto & Web3',
    'Ethereum & Layer 2',
    'AI Ajanları İçin Otonom Kripto Ödeme Altyapısı: Mikro İşlemler Dönemi',
    'Stablecoin tabanlı makineden makineye (M2M) API ödeme protokolleri ve geliştiriciler için yeni gelir kanalları.',
    'https://images.unsplash.com/photo-1642790106117-e829e14a795f?auto=format&fit=crop&w=1200&h=675&q=80',
    '6 dk',
    'Selin Yılmaz',
    '3 gün önce'
  ),

  // 10. Finans & Ekonomi (6)
  makeArticle(
    'FIN-1001',
    'Finans & Ekonomi',
    'Borsa İstanbul',
    'BIST 100 2026 Strateji Raporu: Yabancı Girişi, Bankacılık ve Teknoloji Hisseleri',
    'F/K iskontoları, temettü verimliliği yüksek şirketler ve bilanço döneminde öne çıkan nakit zengini sektörler.',
    'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&h=675&q=80',
    '7 dk',
    'Metin Şahin',
    'Bugün, 15:00',
    true
  ),
  makeArticle(
    'FIN-1002',
    'Finans & Ekonomi',
    'Merkez Bankası & Faiz',
    'TCMB ve Fed Faiz Patikası: Mevduat, Para Piyasası Fonu ve Tahvil Dengesi',
    'Stopaj oranları sonrası net mevduat getirisi ile kısa vadeli para piyasası fonlarının karşılaştırmalı tablosu.',
    'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=1200&h=675&q=80',
    '6 dk',
    'Metin Şahin',
    'Bugün, 12:15'
  ),
  makeArticle(
    'FIN-1003',
    'Finans & Ekonomi',
    'Döviz & Altın',
    'Ons Altın ve Gümüşte Merkez Bankası Talebi: Portföyde Emtia Ağırlığı',
    'Jeopolitik risk primi, reel faiz korelasyonu ve fiziksel altın ile altın sertifikası (ALTIN.S1) arasındaki makas analizi.',
    'https://images.unsplash.com/photo-1610375461246-83df859d849d?auto=format&fit=crop&w=1200&h=675&q=80',
    '6 dk',
    'Ahmet Karadağ',
    'Dün, 18:40'
  ),
  makeArticle(
    'FIN-1004',
    'Finans & Ekonomi',
    'Fintech & Mevduat',
    'ABD Teknoloji ETF’leri (QQQ / S&P 500) ve Türkiye’den Vergi Beyan Rehberi',
    'Yurt dışı hisse senedi ve temettü gelirlerinde enflasyon düzeltmesi, beyan sınırları ve komisyon optimizasyonu.',
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&h=675&q=80',
    '8 dk',
    'Metin Şahin',
    'Dün, 14:00'
  ),
  makeArticle(
    'FIN-1005',
    'Finans & Ekonomi',
    'Fintech & Mevduat',
    'Yüksek Enflasyondan Korunmak İçin 4 Varlıklı Dengeli Portföy Modeli',
    'Hisse senedi, altın, Eurobond ve para piyasası fonlarının çeyreklik yeniden dengeleme (rebalancing) sonuçları.',
    'https://images.unsplash.com/photo-1579532537598-459ecdaf39cc?auto=format&fit=crop&w=1200&h=675&q=80',
    '6 dk',
    'Metin Şahin',
    '2 gün önce'
  ),
  makeArticle(
    'FIN-1006',
    'Finans & Ekonomi',
    'Borsa İstanbul',
    'Algoritmik Portföy Takibi: Google Sheets İle Canlı BIST & Dolar Panosu',
    'GOOGLEFINANCE ve Apps Script kullanarak kendi portföy kâr/zarar ve temettü takviminizi oluşturun.',
    'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&h=675&q=80',
    '5 dk',
    'Ahmet Karadağ',
    '3 gün önce'
  )
];

/**
 * Normalizes any legacy or external category label into one of our 10 platform tabs.
 */
export function matchArticleToPlatformTab(article: NewsItem, tabName: string): boolean {
  const cat = (article.category || '').toLowerCase();
  const sub = (article.subcategory || article.subCategory || '').toLowerCase();
  const title = (article.title || '').toLowerCase();
  const target = tabName.toLowerCase();

  if (cat === target) return true;

  if (target === 'teknoloji & kodlama') {
    return (
      cat.includes('teknoloji') ||
      cat.includes('kodlama') ||
      cat.includes('donanım') ||
      cat.includes('yazılım') ||
      cat.includes('saas') ||
      cat.includes('bulut')
    );
  }
  if (target === 'yapay zeka & ajanlar') {
    return cat.includes('yapay zeka') || cat.includes('ajan') || cat.includes('llm') || sub.includes('ai');
  }
  if (target === 'araçlar') {
    return cat.includes('araç') || cat.includes('saas') || title.includes('araç') || sub.includes('ide');
  }
  if (target === 'otomasyon') {
    return cat.includes('otomasyon') || sub.includes('n8n') || sub.includes('make') || title.includes('otomasyon');
  }
  if (target === 'dijital gelir modelleri') {
    return (
      cat.includes('gelir') ||
      cat.includes('girişim') ||
      cat.includes('e-ticaret') ||
      cat.includes('pazarlama') ||
      title.includes('affiliate')
    );
  }
  if (target === 'canlı kuponlar') {
    return cat.includes('kupon') || cat.includes('indirim') || title.includes('indirim') || title.includes('kupon');
  }
  if (target === 'kıyaslamalar') {
    return cat.includes('kıyaslama') || title.includes(' vs ') || article.pSeoType === 'comparison';
  }
  if (target === 'otomotiv') {
    return cat.includes('otomotiv') || cat.includes('mobilite') || cat.includes('enerji') || title.includes('elektrikli');
  }
  if (target === 'kripto & web3') {
    return cat.includes('kripto') || cat.includes('web3') || cat.includes('bitcoin');
  }
  if (target === 'finans & ekonomi') {
    return cat.includes('finans') || cat.includes('ekonomi') || cat.includes('piyasa') || cat.includes('borsa');
  }
  return cat.includes(target);
}

/**
 * Guarantees EVERY category tab returns at least `minItems` (default 6) rich, unique cards.
 * Never returns an empty state for a tab!
 */
export function getGuaranteedTabArticles(
  pool: NewsItem[],
  tabName: string | null,
  subCategory: string | null,
  minItems = 6
): NewsItem[] {
  const combinedPool = [...pool];
  const seenIds = new Set(combinedPool.map(a => a.id));
  for (const fb of FALLBACK_NEWS_ITEMS) {
    if (!seenIds.has(fb.id)) {
      combinedPool.push(fb);
      seenIds.add(fb.id);
    }
  }

  if (!tabName) {
    return combinedPool;
  }

  // Primary matches for the selected tab
  let matches = combinedPool.filter(item => matchArticleToPlatformTab(item, tabName));

  // If a subcategory is chosen, prioritize matching subcategory items first while keeping >= minItems
  if (subCategory) {
    const subLower = subCategory.toLowerCase();
    const exactSub = matches.filter(
      item =>
        (item.subcategory || '').toLowerCase().includes(subLower) ||
        (item.title || '').toLowerCase().includes(subLower) ||
        (item.excerpt || '').toLowerCase().includes(subLower)
    );
    const restOfTab = matches.filter(item => !exactSub.some(e => e.id === item.id));
    matches = [...exactSub, ...restOfTab];
  }

  // Ensure at least minItems using built-in fallback for this tab, then general pool
  if (matches.length < minItems) {
    const usedIds = new Set(matches.map(m => m.id));
    for (const item of FALLBACK_NEWS_ITEMS) {
      if (!usedIds.has(item.id) && matchArticleToPlatformTab(item, tabName)) {
        matches.push(item);
        usedIds.add(item.id);
      }
      if (matches.length >= minItems) break;
    }
    for (const item of combinedPool) {
      if (!usedIds.has(item.id)) {
        matches.push(item);
        usedIds.add(item.id);
      }
      if (matches.length >= minItems) break;
    }
  }

  return matches;
}

export function getCouponsForCategory(coupons: LiveCoupon[], category: string | null, limit = 4): LiveCoupon[] {
  const safeList = Array.isArray(coupons) ? coupons.filter(Boolean) : [];
  if (!category || category === 'Canlı Kuponlar') {
    return safeList.slice(0, limit);
  }
  const lower = String(category).toLowerCase();
  const direct = safeList.filter(c => {
    const cat = String(c.category ?? '').toLowerCase();
    return cat.includes(lower) || lower.includes(cat);
  });
  if (direct.length >= limit) return direct.slice(0, limit);
  const used = new Set(direct.map(c => c.id));
  const fill = safeList.filter(c => !used.has(c.id));
  return [...direct, ...fill].slice(0, limit);
}

export function getFeaturedComparisonForCategory(
  comparisons: ComparisonPreset[],
  category: string | null
): ComparisonPreset {
  const safeList = Array.isArray(comparisons) && comparisons.length > 0 ? comparisons : FALLBACK_COMPARISONS;
  if (!category) return safeList[0] || FALLBACK_COMPARISONS[0];
  const lower = String(category).toLowerCase();
  const found = safeList.find(c => {
    const cat = String(c?.category ?? '').toLowerCase();
    return (
      cat.includes(lower) ||
      lower.includes(cat) ||
      (lower.includes('araç') && c.id === 'cmp-cursor-windsurf') ||
      (lower.includes('kupon') && c.id === 'cmp-beehiiv-ghost') ||
      (lower.includes('kıyaslama') && c.id === 'cmp-claude-gpt')
    );
  });
  return found || safeList[0] || FALLBACK_COMPARISONS[0];
}

export function getAffiliateToolForCategory(
  tools: AffiliateToolRecommendation[],
  category: string | null
): AffiliateToolRecommendation {
  const list = Array.isArray(tools) && tools.length > 0 ? tools : FALLBACK_AFFILIATE_TOOLS;
  if (!category) return list[0] || FALLBACK_AFFILIATE_TOOLS[0];
  const lower = String(category).toLowerCase();
  return (
    list.find(t => {
      const cat = String(t?.category ?? '').toLowerCase();
      return cat === lower || (cat && lower.includes(cat)) || cat.includes(lower);
    }) ||
    list[0] ||
    FALLBACK_AFFILIATE_TOOLS[0]
  );
}
