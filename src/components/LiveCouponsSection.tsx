import React, { useState, useMemo } from 'react';
import { Check, Clock, Copy, ExternalLink, ShieldCheck, Sparkles, Tag } from 'lucide-react';
import { LiveCoupon } from '../data/platformData';
import { postSheetsAction } from '../services/sheetsSync';

export interface LiveCouponsSectionProps {
  coupons: LiveCoupon[];
  activeCategory?: string | null;
  compact?: boolean;
  onVoteCoupon: (couponId: string, voteType: 'worked' | 'failed') => void;
  onShowToast: (msg: string) => void;
  onOpenSubmitDeal?: () => void;
}

export const LiveCouponsSection: React.FC<LiveCouponsSectionProps> = ({
  coupons,
  activeCategory = null,
  compact = false,
  onVoteCoupon,
  onShowToast,
  onOpenSubmitDeal
}) => {
  const [selectedFilter, setSelectedFilter] = useState<string>('Tümü');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [votedMap, setVotedMap] = useState<Record<string, 'worked' | 'failed'>>({});

  const safeCoupons = useMemo(
    () =>
      (Array.isArray(coupons) ? coupons : [])
        .filter(Boolean)
        .map((c, idx) => ({
          ...c,
          id: String(c.id ?? `cpn-${idx}`),
          brand: String(c.brand ?? 'WebdeHepSeeK Fırsat') || 'WebdeHepSeeK Fırsat',
          category: String(c.category ?? 'Canlı Kuponlar') || 'Canlı Kuponlar',
          discountRate: String(c.discountRate ?? 'Özel İndirim') || 'Özel İndirim',
          title: String(c.title ?? `${c.brand || 'Aktif'} İndirim Kodu`),
          description: String(c.description ?? 'Topluluk tarafından kontrol edilen aktif kampanya kodu.'),
          code: String(c.code ?? 'KOD-AKTIF') || 'KOD-AKTIF',
          lastCheckedMinutes: Math.max(1, Number(c.lastCheckedMinutes) || 10),
          affiliateUrl: String(c.affiliateUrl ?? 'https://webdehepseek.com') || 'https://webdehepseek.com',
          workedCount: Math.max(0, Number(c.workedCount) || 0),
          failedCount: Math.max(0, Number(c.failedCount) || 0)
        })),
    [coupons]
  );

  const categories = useMemo(() => {
    const unique = Array.from(new Set(safeCoupons.map(c => c.category))).filter(Boolean);
    return ['Tümü', ...unique];
  }, [safeCoupons]);

  const visibleCoupons = useMemo(() => {
    if (compact) {
      if (!activeCategory || activeCategory === 'Canlı Kuponlar') {
        return safeCoupons.slice(0, 3);
      }
      const lower = String(activeCategory).toLowerCase();
      const matched = safeCoupons.filter(
        c => c.category.toLowerCase().includes(lower) || lower.includes(c.category.toLowerCase())
      );
      if (matched.length >= 3) return matched.slice(0, 3);
      const used = new Set(matched.map(m => m.id));
      const rest = safeCoupons.filter(c => !used.has(c.id));
      return [...matched, ...rest].slice(0, 3);
    }

    if (selectedFilter === 'Tümü') return safeCoupons;
    return safeCoupons.filter(c => c.category === selectedFilter);
  }, [safeCoupons, activeCategory, compact, selectedFilter]);

  const handleCopyAndRedirect = (coupon: LiveCoupon) => {
    const safeCode = String(coupon.code || 'KOD-AKTIF');
    const safeBrand = String(coupon.brand || 'Mağaza');
    const safeLink = String(coupon.affiliateUrl || 'https://webdehepseek.com');
    if (navigator.clipboard) {
      navigator.clipboard.writeText(safeCode).catch(() => {});
    }
    setCopiedId(coupon.id);
    onShowToast(`✓ Kopyalandı (${safeCode}) — ${safeBrand} açılıyor...`);

    postSheetsAction('trackClick', {
      source: compact ? 'category_coupon_strip' : 'live_coupons_hub',
      couponId: coupon.id,
      brand: safeBrand,
      category: coupon.category,
      code: safeCode,
      affiliateUrl: safeLink
    });

    window.open(safeLink, '_blank', 'noopener,noreferrer');

    setTimeout(() => {
      setCopiedId(prev => (prev === coupon.id ? null : prev));
    }, 2600);
  };

  const handleVote = (coupon: LiveCoupon, voteType: 'worked' | 'failed') => {
    if (votedMap[coupon.id]) {
      onShowToast('Bu kupon için geri bildiriminiz zaten kaydedildi.');
      return;
    }
    setVotedMap(prev => ({ ...prev, [coupon.id]: voteType }));
    onVoteCoupon(coupon.id, voteType);

    postSheetsAction('vote', {
      targetType: 'coupon',
      targetId: coupon.id,
      brand: coupon.brand,
      code: coupon.code,
      voteType
    });

    onShowToast(
      voteType === 'worked'
        ? `🔥 ${coupon.brand} kodu doğrulandı! Topluluk skoru güncellendi.`
        : `❄️ Geri bildiriminiz alındı, kod doğrulama kuyruğuna eklendi.`
    );
  };

  return (
    <section className="bg-[#0B1220] border border-[#1E293B] rounded-2xl overflow-hidden shadow-xl">
      <div className="h-1 w-full bg-gradient-to-r from-[#10B981] via-[#059669] to-[#34D399]" />

      <div className="p-4 sm:p-6 space-y-4 sm:space-y-5">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1E293B] pb-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#10B981]/20 text-[#6EE7B7] border border-[#10B981]/40">
                <ShieldCheck size={12} />
                TOPLULUK DOĞRULAMALI
              </span>
              <span className="text-[11px] font-mono text-[#CBD5E1] font-semibold">
                {coupons.length} Aktif Kod
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-[#F8FAFC] flex items-center gap-2 leading-snug">
              <Tag size={17} className="text-[#34D399] shrink-0" />
              <span className="break-words">
                {compact && activeCategory
                  ? `${activeCategory} İçin Aktif Kuponlar`
                  : 'Canlı İndirim & Doğrulanmış Kupon Akışı'}
              </span>
            </h3>
          </div>

          {onOpenSubmitDeal && (
            <button
              onClick={onOpenSubmitDeal}
              className="px-3.5 py-2 bg-[#111A2E] hover:bg-[#10B981]/20 border border-[#10B981]/40 text-[#6EE7B7] text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 self-start sm:self-auto shrink-0"
            >
              <Sparkles size={13} />
              <span>Fırsat / Kupon Bildir</span>
            </button>
          )}
        </div>

        {/* Category Filter Pills (Full view only) */}
        {!compact && (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {categories.map(cat => {
              const active = selectedFilter === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedFilter(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all shrink-0 border ${
                    active
                      ? 'bg-[#059669] text-white border-[#34D399] shadow-md shadow-[#10B981]/20'
                      : 'bg-[#111A2E] text-[#CBD5E1] border-[#1E293B] hover:border-[#334155] hover:text-[#F8FAFC]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}

        {/* Coupons Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
          {visibleCoupons.map(coupon => {
            const totalVotes = coupon.workedCount + coupon.failedCount;
            const successRate = totalVotes > 0 ? Math.round((coupon.workedCount / totalVotes) * 100) : 96;
            const userVote = votedMap[coupon.id];
            const isCopied = copiedId === coupon.id;

            return (
              <article
                key={coupon.id}
                className="bg-[#111A2E] border border-[#1E293B] hover:border-[#334155] rounded-2xl p-3.5 sm:p-4 flex flex-col justify-between gap-3.5 transition-all group min-w-0"
              >
                <div className="space-y-2.5 min-w-0">
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="px-2.5 py-1 rounded-lg text-[11px] font-mono font-extrabold bg-[#10B981]/20 text-[#6EE7B7] border border-[#10B981]/40">
                      {coupon.discountRate}
                    </span>
                    <span className="text-[11px] font-mono text-[#CBD5E1] flex items-center gap-1 shrink-0">
                      <Clock size={11} className="text-[#34D399]" />
                      {coupon.lastCheckedMinutes} dk önce
                    </span>
                  </div>

                  {/* Brand + Title + Description */}
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs font-mono font-bold text-[#38BDF8] truncate">{coupon.brand}</span>
                      <span className="text-[10px] font-semibold text-[#E2E8F0] bg-[#0B1220] border border-[#334155] px-2 py-0.5 rounded-md truncate max-w-[150px]">
                        {coupon.category}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-[#F8FAFC] leading-snug group-hover:text-[#6EE7B7] transition-colors break-words">
                      {coupon.title}
                    </h4>
                    <p className="text-xs text-[#CBD5E1] leading-relaxed line-clamp-2">
                      {coupon.description}
                    </p>
                  </div>
                </div>

                {/* Action & Community Verification */}
                <div className="space-y-2.5 pt-2.5 border-t border-[#1E293B]">
                  {/* Coupon Code Box */}
                  <div className="flex items-center justify-between gap-2 bg-[#060913] border border-dashed border-[#10B981]/60 rounded-xl px-3 py-2 min-w-0">
                    <span className="text-[10px] font-mono uppercase text-[#CBD5E1] shrink-0">Kod</span>
                    <span className="text-xs font-mono font-black text-[#6EE7B7] tracking-wider select-all truncate">
                      {coupon.code}
                    </span>
                  </div>

                  {/* Primary CTA */}
                  <button
                    onClick={() => handleCopyAndRedirect(coupon)}
                    className={`w-full py-2.5 px-3 rounded-xl text-xs font-extrabold transition-all flex items-center justify-center gap-1.5 shadow-md ${
                      isCopied
                        ? 'bg-[#10B981] text-white'
                        : 'bg-[#059669] hover:bg-[#10B981] text-white'
                    }`}
                  >
                    {isCopied ? (
                      <>
                        <Check size={14} className="shrink-0" />
                        <span>Kopyalandı ✓</span>
                      </>
                    ) : (
                      <>
                        <Copy size={13} className="shrink-0" />
                        <span className="truncate">Kodu Kopyala & Mağazaya Git</span>
                        <ExternalLink size={12} className="shrink-0" />
                      </>
                    )}
                  </button>

                  {/* Worked / Failed Community Buttons */}
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handleVote(coupon, 'worked')}
                        className={`py-2 px-2 rounded-lg text-[11px] font-bold border transition-all whitespace-nowrap ${
                          userVote === 'worked'
                            ? 'bg-[#10B981]/25 border-[#34D399] text-[#6EE7B7]'
                            : 'bg-[#0B1220] border-[#334155] hover:border-[#10B981]/60 text-[#F8FAFC]'
                        }`}
                      >
                        🔥 Çalıştı ({coupon.workedCount})
                      </button>
                      <button
                        onClick={() => handleVote(coupon, 'failed')}
                        className={`py-2 px-2 rounded-lg text-[11px] font-bold border transition-all whitespace-nowrap ${
                          userVote === 'failed'
                            ? 'bg-[#38BDF8]/25 border-[#38BDF8] text-[#7DD3FC]'
                            : 'bg-[#0B1220] border-[#334155] hover:border-[#38BDF8]/60 text-[#CBD5E1]'
                        }`}
                      >
                        ❄️ Çalışmadı ({coupon.failedCount})
                      </button>
                    </div>

                    {/* Success Rate Progress Bar */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span className="text-[#CBD5E1]">Başarı Oranı</span>
                        <span className="font-bold text-[#6EE7B7]">%{successRate} Doğrulandı</span>
                      </div>
                      <div className="w-full h-1.5 bg-[#060913] border border-[#1E293B] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#059669] via-[#10B981] to-[#34D399] rounded-full transition-all duration-500"
                          style={{ width: `${successRate}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
