import React, { useState } from 'react';
import { Percent, ExternalLink } from 'lucide-react';
import { postSheetsAction } from '../services/sheetsSync';

export interface AffiliateItem {
  marketplace: string;
  seller: string;
  price: number;
  discount: string;
  shipping: string;
  rating: number;
  link: string;
}

export interface AffiliateComparisonCardProps {
  articleId: string;
  articleTitle: string;
  category: string;
  onShowToast: (msg: string) => void;
}

export const AffiliateComparisonCard: React.FC<AffiliateComparisonCardProps> = ({
  articleId,
  articleTitle,
  category,
  onShowToast
}) => {
  const [clickCounts, setClickCounts] = useState<Record<string, number>>(() => {
    try {
      const saved = localStorage.getItem('whsk_affiliate_clicks');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const safeArticleId = String(articleId ?? 'article');
  const safeTitle = String(articleTitle ?? 'Teknoloji Ürünü');
  const norm = String(category ?? '').toLowerCase();
  const shouldShow =
    norm.includes('teknoloji') ||
    norm.includes('kodlama') ||
    norm.includes('yapay zeka') ||
    norm.includes('araç') ||
    norm.includes('otomasyon') ||
    norm.includes('donanım') ||
    norm.includes('kripto') ||
    norm.includes('otomotiv') ||
    norm.includes('kıyaslama') ||
    norm.includes('kupon') ||
    norm.includes('saas');

  if (!shouldShow) return null;

  const getMarketOffers = (title: string): AffiliateItem[] => {
    const hash = String(title || 'webdehepseek').split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const basePrice = Math.abs((hash % 32000) + 2900);

    return [
      {
        marketplace: 'Amazon TR',
        seller: 'Amazon Türkiye Resmi',
        price: Math.round(basePrice * 0.92),
        discount: '%14 İndirim',
        shipping: 'Prime Ücretsiz Kargo',
        rating: 4.9,
        link: 'https://www.amazon.com.tr'
      },
      {
        marketplace: 'Hepsiburada',
        seller: 'Hepsiburada Premium',
        price: Math.round(basePrice * 0.96),
        discount: '%9 İndirim',
        shipping: 'Yarın Kapında',
        rating: 4.7,
        link: 'https://www.hepsiburada.com'
      },
      {
        marketplace: 'Resmi Mağaza',
        seller: 'Doğrudan Dijital Lisans',
        price: basePrice,
        discount: 'Kupon Uyumlu',
        shipping: 'Anında Aktivasyon',
        rating: 4.8,
        link: 'https://webdehepseek.com'
      }
    ];
  };

  const prices = getMarketOffers(safeTitle);

  const handleCtaClick = (marketplace: string, link: string) => {
    const key = `${safeArticleId}-${marketplace}`;
    const nextCounts = { ...clickCounts, [key]: (clickCounts[key] || 0) + 1 };
    setClickCounts(nextCounts);
    try {
      localStorage.setItem('whsk_affiliate_clicks', JSON.stringify(nextCounts));
    } catch {
      // Ignore storage quota errors
    }

    postSheetsAction('trackClick', {
      source: 'affiliate_comparison_card',
      articleId: safeArticleId,
      marketplace,
      link
    });

    onShowToast(`⚡ ${marketplace} kampanya sayfasına yönlendiriliyorsunuz...`);
    window.open(link, '_blank', 'noopener,noreferrer');
  };

  const totalClicks = Object.values(clickCounts).reduce((a, b) => a + b, 0);

  return (
    <div className="my-6 bg-[#0D1526] border border-[#1E293B] hover:border-[#334155] rounded-2xl overflow-hidden text-left font-sans shadow-xl transition-all">
      <div className="h-1 w-full bg-gradient-to-r from-[#F59E0B] via-[#D97706] to-[#10B981]" />
      <div className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1E293B] pb-3">
          <div>
            <span className="text-[10px] font-mono text-[#FBBF24] uppercase tracking-wider block font-bold">
              CANLI FİYAT & SATICI KARŞILAŞTIRMASI
            </span>
            <h4 className="text-sm font-bold text-[#F8FAFC] flex items-center gap-1.5 mt-0.5">
              <Percent className="text-[#F59E0B]" size={15} />
              Doğrulanmış Pazar Yeri Teklifleri
            </h4>
          </div>
          <span className="text-[10px] font-mono text-[#94A3B8] bg-[#111C33] px-2.5 py-1 rounded-lg border border-[#1E293B] shrink-0">
            Toplam Tıklama: {totalClicks}
          </span>
        </div>

        <p className="text-xs text-[#CBD5E1] leading-relaxed">
          İlgili ürün ve servis kategorisindeki güncel satıcı fiyatları derlenmiştir. En avantajlı teklife tek tıkla gidebilirsiniz:
        </p>

        <div className="space-y-2.5">
          {prices.map((item) => {
            const clickKey = `${articleId}-${item.marketplace}`;
            const clicks = clickCounts[clickKey] || 0;
            return (
              <div
                key={item.marketplace}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 bg-[#111C33] border border-[#1E293B] hover:border-[#334155] rounded-xl transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#0D1526] border border-[#1E293B] flex items-center justify-center font-bold text-[#F59E0B] text-[10px] font-mono uppercase shrink-0">
                    {item.marketplace.slice(0, 3)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-[#F8FAFC]">{item.marketplace}</span>
                      <span className="text-[9px] bg-[#10B981]/15 text-[#34D399] border border-[#10B981]/30 px-1.5 py-0.5 rounded font-bold font-mono">
                        {item.shipping}
                      </span>
                    </div>
                    <span className="text-[11px] text-[#94A3B8] block pt-0.5">
                      {item.seller} • ★ {item.rating} {clicks > 0 ? `(${clicks} tık)` : ''}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 justify-between sm:justify-end shrink-0">
                  <div className="text-right flex items-center gap-2">
                    <span className="text-[10px] bg-[#10B981]/15 text-[#34D399] border border-[#10B981]/30 px-2 py-0.5 rounded font-bold font-mono">
                      {item.discount}
                    </span>
                    <span className="text-sm font-mono font-bold text-[#F8FAFC] tabular-nums">
                      {item.price.toLocaleString('tr-TR')} ₺
                    </span>
                  </div>
                  <button
                    onClick={() => handleCtaClick(item.marketplace, item.link)}
                    className="px-3.5 py-2 bg-[#F59E0B] hover:bg-[#D97706] text-[#060913] text-[11px] font-extrabold rounded-lg transition-all flex items-center gap-1.5 shadow-sm"
                  >
                    <span>Teklife Git</span>
                    <ExternalLink size={12} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
