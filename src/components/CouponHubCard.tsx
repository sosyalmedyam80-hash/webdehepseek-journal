import React, { useState } from 'react';
import { Gift, Copy, Check, ExternalLink, Clock } from 'lucide-react';
import { FALLBACK_COUPONS, LiveCoupon } from '../data/platformData';
import { postSheetsAction } from '../services/sheetsSync';

export interface CouponHubCardProps {
  coupons?: LiveCoupon[];
  title?: string;
  onShowToast: (msg: string) => void;
  onVoteCoupon?: (couponId: string, voteType: 'worked' | 'failed') => void;
  onViewAllCoupons?: () => void;
}

export const CouponHubCard: React.FC<CouponHubCardProps> = ({
  coupons = FALLBACK_COUPONS.slice(0, 4),
  title = 'Canlı İndirim & Doğrulanmış Kuponlar',
  onShowToast,
  onVoteCoupon,
  onViewAllCoupons
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [votedMap, setVotedMap] = useState<Record<string, 'worked' | 'failed'>>({});

  const safeCoupons = (Array.isArray(coupons) ? coupons : [])
    .filter(Boolean)
    .map((c, idx) => ({
      ...c,
      id: String(c.id ?? `hub-cpn-${idx}`),
      brand: String(c.brand ?? 'WebdeHepSeeK') || 'WebdeHepSeeK',
      discountRate: String(c.discountRate ?? 'Özel İndirim') || 'Özel İndirim',
      title: String(c.title ?? 'Aktif İndirim Fırsatı'),
      description: String(c.description ?? 'Topluluk tarafından doğrulanan indirim kodu.'),
      code: String(c.code ?? 'KOD-AKTIF') || 'KOD-AKTIF',
      lastCheckedMinutes: Math.max(1, Number(c.lastCheckedMinutes) || 10),
      affiliateUrl: String(c.affiliateUrl ?? 'https://webdehepseek.com') || 'https://webdehepseek.com',
      workedCount: Math.max(0, Number(c.workedCount) || 0),
      failedCount: Math.max(0, Number(c.failedCount) || 0)
    }));

  const handleCopyAndGo = (coupon: LiveCoupon) => {
    const safeCode = String(coupon.code || 'KOD-AKTIF');
    const safeBrand = String(coupon.brand || 'Mağaza');
    const safeLink = String(coupon.affiliateUrl || 'https://webdehepseek.com');
    if (navigator.clipboard) {
      navigator.clipboard.writeText(safeCode).catch(() => {});
    }
    setCopiedId(coupon.id);
    onShowToast(`✓ Kopyalandı (${safeCode}) — ${safeBrand} mağazasına yönlendiriliyor...`);

    postSheetsAction('trackClick', {
      source: 'sidebar_coupon_hub',
      couponId: coupon.id,
      brand: safeBrand,
      code: safeCode,
      affiliateUrl: safeLink
    });

    window.open(safeLink, '_blank', 'noopener,noreferrer');

    setTimeout(() => {
      setCopiedId(prev => (prev === coupon.id ? null : prev));
    }, 2500);
  };

  const handleVote = (coupon: LiveCoupon, type: 'worked' | 'failed') => {
    if (votedMap[coupon.id]) {
      onShowToast('Bu kupon için oyunuzu zaten kaydettik.');
      return;
    }
    setVotedMap(prev => ({ ...prev, [coupon.id]: type }));
    onVoteCoupon?.(coupon.id, type);
    postSheetsAction('vote', {
      targetType: 'coupon',
      targetId: coupon.id,
      brand: coupon.brand,
      code: coupon.code,
      voteType: type
    });
    onShowToast(type === 'worked' ? '🔥 Kuponun çalıştığı doğrulandı!' : '❄️ Geri bildiriminiz kaydedildi.');
  };

  return (
    <div className="bg-[#0B1220] border border-[#1E293B] hover:border-[#334155] rounded-2xl overflow-hidden shadow-xl text-left font-sans transition-all">
      <div className="h-1 w-full bg-gradient-to-r from-[#10B981] via-[#059669] to-[#34D399]" />

      <div className="p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2 border-b border-[#1E293B] pb-3">
          <div className="flex items-center gap-2 min-w-0">
            <Gift size={16} className="text-[#34D399] shrink-0" />
            <h4 className="font-bold text-[#F8FAFC] text-xs uppercase tracking-wider truncate">
              {title}
            </h4>
          </div>
          <span className="text-[10px] font-mono text-[#6EE7B7] bg-[#10B981]/20 border border-[#10B981]/40 px-2 py-0.5 rounded font-bold shrink-0">
            DOĞRULANDI
          </span>
        </div>

        <div className="space-y-3">
          {safeCoupons.map((coupon) => {
            const total = coupon.workedCount + coupon.failedCount;
            const successRate = total > 0 ? Math.round((coupon.workedCount / total) * 100) : 95;
            const userVote = votedMap[coupon.id];

            return (
              <div
                key={coupon.id}
                className="p-3.5 bg-[#111A2E] border border-[#1E293B] hover:border-[#10B981]/40 rounded-xl space-y-2.5 transition-all min-w-0"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-[11px] font-extrabold text-[#6EE7B7] bg-[#10B981]/20 border border-[#10B981]/40 px-2 py-0.5 rounded-md font-mono">
                    {coupon.discountRate}
                  </span>
                  <span className="text-[10px] font-mono text-[#CBD5E1] flex items-center gap-1 shrink-0">
                    <Clock size={10} className="text-[#34D399]" />
                    {coupon.lastCheckedMinutes} dk önce
                  </span>
                </div>

                <div className="space-y-1 min-w-0">
                  <div className="text-[11px] font-mono font-bold text-[#38BDF8] truncate">{coupon.brand}</div>
                  <h5 className="text-xs font-bold text-[#F8FAFC] leading-snug break-words">{coupon.title}</h5>
                  <p className="text-[11px] text-[#CBD5E1] leading-relaxed line-clamp-2">{coupon.description}</p>
                </div>

                {/* Code + Copy & Go Button */}
                <div className="flex items-center justify-between gap-2 bg-[#060913] border border-[#1E293B] rounded-xl p-1.5 min-w-0">
                  <span className="text-xs font-mono font-extrabold text-[#6EE7B7] tracking-wider pl-2 select-all truncate min-w-0">
                    {coupon.code}
                  </span>
                  <button
                    onClick={() => handleCopyAndGo(coupon)}
                    className={`px-3 py-1.5 text-[11px] font-extrabold rounded-lg transition-all flex items-center gap-1 shrink-0 ${
                      copiedId === coupon.id
                        ? 'bg-[#10B981] text-white'
                        : 'bg-[#059669] hover:bg-[#10B981] text-white'
                    }`}
                  >
                    {copiedId === coupon.id ? (
                      <>
                        <Check size={11} />
                        <span>Kopyalandı ✓</span>
                      </>
                    ) : (
                      <>
                        <Copy size={11} />
                        <span>Kopyala & Git</span>
                        <ExternalLink size={10} />
                      </>
                    )}
                  </button>
                </div>

                {/* Worked / Failed + Success Bar */}
                <div className="space-y-1.5 pt-1">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleVote(coupon, 'worked')}
                      className={`py-1.5 px-2 rounded-lg text-[10px] font-bold border transition-all whitespace-nowrap ${
                        userVote === 'worked'
                          ? 'bg-[#10B981]/25 border-[#34D399] text-[#6EE7B7]'
                          : 'bg-[#0B1220] border-[#334155] hover:border-[#10B981]/60 text-[#F8FAFC]'
                      }`}
                    >
                      🔥 Çalıştı ({coupon.workedCount})
                    </button>
                    <button
                      onClick={() => handleVote(coupon, 'failed')}
                      className={`py-1.5 px-2 rounded-lg text-[10px] font-bold border transition-all whitespace-nowrap ${
                        userVote === 'failed'
                          ? 'bg-[#38BDF8]/25 border-[#38BDF8] text-[#7DD3FC]'
                          : 'bg-[#0B1220] border-[#334155] hover:border-[#38BDF8]/60 text-[#CBD5E1]'
                      }`}
                    >
                      ❄️ Çalışmadı ({coupon.failedCount})
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-[#060913] rounded-full overflow-hidden border border-[#1E293B]">
                      <div
                        className="h-full bg-gradient-to-r from-[#059669] to-[#34D399] rounded-full transition-all duration-500"
                        style={{ width: `${successRate}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-mono font-bold text-[#6EE7B7]">%{successRate}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {onViewAllCoupons && (
          <button
            onClick={onViewAllCoupons}
            className="w-full py-2.5 bg-[#111A2E] hover:bg-[#10B981]/20 border border-[#10B981]/40 text-[#6EE7B7] text-xs font-bold rounded-xl transition-all"
          >
            Tüm Canlı Kuponları Gör →
          </button>
        )}
      </div>
    </div>
  );
};
