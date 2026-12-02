import React, { useState } from 'react';
import { Check, Copy, ExternalLink, Gift, Mail, Send, Sparkles } from 'lucide-react';
import {
  AffiliateToolRecommendation,
  LiveCoupon,
  PLATFORM_TABS,
  getAffiliateToolForCategory
} from '../data/platformData';
import { postSheetsAction } from '../services/sheetsSync';

export interface DealSubmissionAndNewsletterProps {
  category: string;
  affiliateTools: AffiliateToolRecommendation[];
  onAddSubmittedCoupon: (coupon: LiveCoupon) => void;
  onShowToast: (msg: string) => void;
}

export const DealSubmissionAndNewsletter: React.FC<DealSubmissionAndNewsletterProps> = ({
  category,
  affiliateTools,
  onAddSubmittedCoupon,
  onShowToast
}) => {
  const recommended = getAffiliateToolForCategory(affiliateTools, category);

  const [copiedRecommended, setCopiedRecommended] = useState(false);

  // Deal submission form state
  const [brand, setBrand] = useState('');
  const [discountRate, setDiscountRate] = useState('');
  const [code, setCode] = useState('');
  const [dealUrl, setDealUrl] = useState('');
  const [dealCategory, setDealCategory] = useState(category || 'Canlı Kuponlar');
  const [dealNote, setDealNote] = useState('');
  const [isSubmittingDeal, setIsSubmittingDeal] = useState(false);

  // Newsletter state
  const [email, setEmail] = useState('');
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [subscribedOk, setSubscribedOk] = useState(false);

  const handleRecommendedClick = () => {
    if (recommended.couponCode && navigator.clipboard) {
      navigator.clipboard.writeText(recommended.couponCode).catch(() => {});
      setCopiedRecommended(true);
      setTimeout(() => setCopiedRecommended(false), 2400);
    }
    postSheetsAction('trackClick', {
      source: 'detail_recommended_tool',
      category,
      toolId: recommended.id,
      name: recommended.name,
      couponCode: recommended.couponCode || '',
      affiliateUrl: recommended.affiliateUrl
    });
    onShowToast(
      recommended.couponCode
        ? `✓ ${recommended.couponCode} kopyalandı — ${recommended.name} açılıyor...`
        : `⚡ ${recommended.name} fırsatına yönlendiriliyor...`
    );
    window.open(recommended.affiliateUrl, '_blank', 'noopener,noreferrer');
  };

  const handleSubmitDeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!brand.trim() || !code.trim()) {
      onShowToast('⚠️ Marka adı ve kupon kodu zorunludur.');
      return;
    }

    setIsSubmittingDeal(true);
    const safeUrl =
      dealUrl.trim().startsWith('http://') || dealUrl.trim().startsWith('https://')
        ? dealUrl.trim()
        : 'https://webdehepseek.com';

    const newCoupon: LiveCoupon = {
      id: `user-cpn-${Date.now()}`,
      brand: brand.trim(),
      category: dealCategory || 'Canlı Kuponlar',
      discountRate: discountRate.trim() || 'TOPLULUK FIRSATI',
      title: `${brand.trim()} — ${discountRate.trim() || 'Aktif İndirim Kodu'}`,
      description: dealNote.trim() || 'Topluluk üyesi tarafından bildirilen aktif kampanya kodu.',
      code: code.trim().toUpperCase(),
      lastCheckedMinutes: 1,
      affiliateUrl: safeUrl,
      workedCount: 1,
      failedCount: 0,
      verified: true,
      expiryText: 'Yeni Bildirim'
    };

    await postSheetsAction('submitDeal', {
      brand: newCoupon.brand,
      category: newCoupon.category,
      discountRate: newCoupon.discountRate,
      code: newCoupon.code,
      url: newCoupon.affiliateUrl,
      description: newCoupon.description,
      coupon: newCoupon
    });

    onAddSubmittedCoupon(newCoupon);
    setBrand('');
    setDiscountRate('');
    setCode('');
    setDealUrl('');
    setDealNote('');
    setIsSubmittingDeal(false);
    onShowToast('🎉 Fırsatınız kaydedildi ve Canlı Kuponlar akışına eklendi!');
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      onShowToast('⚠️ Geçerli bir e-posta adresi girin.');
      return;
    }
    setIsSubscribing(true);
    await postSheetsAction('subscribe', {
      email: email.trim(),
      interest: `weekly_deals_ai:${category}`
    });
    setIsSubscribing(false);
    setSubscribedOk(true);
    setEmail('');
    onShowToast('📬 Haftalık Fırsat & AI Bülteni aboneliğiniz onaylandı!');
  };

  return (
    <div className="space-y-6 my-8 text-left font-sans">
      {/* 1. CONTEXT-AWARE RECOMMENDED TOOL / RELEVANT DEAL BOX */}
      <div className="bg-[#0D1526] border border-[#1E293B] hover:border-[#10B981]/50 rounded-2xl overflow-hidden shadow-xl transition-all">
        <div className="h-1 w-full bg-gradient-to-r from-[#10B981] via-[#38BDF8] to-[#6366F1]" />
        <div className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-mono font-bold bg-[#10B981]/15 text-[#34D399] border border-[#10B981]/30">
                ÖNERİLEN ARAÇ / İLGİLİ FIRSAT
              </span>
              <span className="text-[10px] font-mono text-[#94A3B8]">{recommended.badge}</span>
            </div>
            <h4 className="text-base font-bold text-[#F8FAFC] flex items-center gap-2">
              <Sparkles size={16} className="text-[#10B981]" />
              <span>{recommended.name}</span>
            </h4>
            <p className="text-xs text-[#CBD5E1] leading-relaxed max-w-2xl">
              {recommended.description}
            </p>
            <div className="inline-flex items-center gap-2 text-[11px] font-mono text-[#34D399] bg-[#111C33] border border-[#10B981]/30 px-3 py-1 rounded-lg">
              <Gift size={12} />
              <span>{recommended.discountNote}</span>
            </div>
          </div>

          <button
            onClick={handleRecommendedClick}
            className="px-5 py-3 bg-[#10B981] hover:bg-[#059669] text-[#060913] text-xs font-extrabold rounded-xl transition-all flex items-center justify-center gap-2 shrink-0 shadow-lg"
          >
            {copiedRecommended ? <Check size={14} /> : recommended.couponCode ? <Copy size={13} /> : <ExternalLink size={13} />}
            <span>
              {copiedRecommended
                ? 'Kopyalandı ✓'
                : recommended.couponCode
                ? `${recommended.couponCode} Kopyala & Git`
                : recommended.buttonText}
            </span>
          </button>
        </div>
      </div>

      {/* 2. COMMUNITY DEAL SUBMISSION + WEEKLY AI & DEALS NEWSLETTER GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Fırsat / Kupon Bildir */}
        <div className="bg-[#0D1526] border border-[#1E293B] rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="space-y-1 border-b border-[#1E293B] pb-3">
            <span className="text-[10px] font-mono font-bold text-[#34D399] uppercase tracking-wider">
              TOPLULUK KATKISI
            </span>
            <h4 className="text-sm font-bold text-[#F8FAFC] flex items-center gap-2">
              <Send size={15} className="text-[#10B981]" />
              <span>Fırsat / Kupon Bildir</span>
            </h4>
            <p className="text-xs text-[#94A3B8]">
              Çalışan yeni bir yazılım, bulut veya donanım indirim kodu bulduysanız toplulukla paylaşın.
            </p>
          </div>

          <form onSubmit={handleSubmitDeal} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                required
                value={brand}
                onChange={e => setBrand(e.target.value)}
                placeholder="Marka / Araç (örn: Cursor)"
                className="w-full bg-[#111C33] border border-[#1E293B] focus:border-[#10B981] rounded-xl px-3 py-2 text-xs text-[#F8FAFC] placeholder:text-[#94A3B8] outline-none"
              />
              <input
                type="text"
                required
                value={code}
                onChange={e => setCode(e.target.value)}
                placeholder="Kupon Kodu (örn: AI25)"
                className="w-full bg-[#111C33] border border-[#1E293B] focus:border-[#10B981] rounded-xl px-3 py-2 text-xs font-mono text-[#34D399] placeholder:text-[#94A3B8] outline-none uppercase"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={discountRate}
                onChange={e => setDiscountRate(e.target.value)}
                placeholder="İndirim Oranı (örn: %25 İndirim)"
                className="w-full bg-[#111C33] border border-[#1E293B] focus:border-[#10B981] rounded-xl px-3 py-2 text-xs text-[#F8FAFC] placeholder:text-[#94A3B8] outline-none"
              />
              <select
                value={dealCategory}
                onChange={e => setDealCategory(e.target.value)}
                className="w-full bg-[#111C33] border border-[#1E293B] focus:border-[#10B981] rounded-xl px-3 py-2 text-xs text-[#F8FAFC] outline-none"
              >
                {PLATFORM_TABS.map(tab => (
                  <option key={tab.id} value={tab.name}>
                    {tab.name}
                  </option>
                ))}
              </select>
            </div>

            <input
              type="url"
              value={dealUrl}
              onChange={e => setDealUrl(e.target.value)}
              placeholder="Mağaza / Kampanya Linki (https://...)"
              className="w-full bg-[#111C33] border border-[#1E293B] focus:border-[#10B981] rounded-xl px-3 py-2 text-xs text-[#F8FAFC] placeholder:text-[#94A3B8] outline-none"
            />

            <input
              type="text"
              value={dealNote}
              onChange={e => setDealNote(e.target.value)}
              placeholder="Kısa açıklama (hangi planda/üründe geçerli?)"
              className="w-full bg-[#111C33] border border-[#1E293B] focus:border-[#10B981] rounded-xl px-3 py-2 text-xs text-[#F8FAFC] placeholder:text-[#94A3B8] outline-none"
            />

            <button
              type="submit"
              disabled={isSubmittingDeal}
              className="w-full py-2.5 bg-[#10B981] hover:bg-[#059669] disabled:opacity-50 text-[#060913] text-xs font-extrabold rounded-xl transition-all"
            >
              {isSubmittingDeal ? 'Gönderiliyor...' : 'Fırsatı Canlı Akışa Gönder'}
            </button>
          </form>
        </div>

        {/* Haftalık Fırsat & AI Bülteni */}
        <div className="bg-[#0D1526] border border-[#1E293B] rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2 border-b border-[#1E293B] pb-4">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[10px] font-mono font-bold bg-[#6366F1]/15 text-[#C084FC] border border-[#A855F7]/30">
              <Mail size={11} />
              HAFTALIK ÖZET
            </span>
            <h4 className="text-base font-bold text-[#F8FAFC]">
              Haftalık Fırsat & AI Bülteni
            </h4>
            <p className="text-xs text-[#CBD5E1] leading-relaxed">
              Her Pazartesi sabahı en yüksek başarı oranlı 5 aktif yazılım kuponu, 2 yeni AI ajan otomasyon şablonu ve tarafsız X vs Y kıyaslama özeti gelen kutunuzda.
            </p>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2.5 bg-[#111C33] border border-[#1E293B] rounded-xl">
                <span className="text-sm font-mono font-black text-[#38BDF8] block">18.4K</span>
                <span className="text-[10px] text-[#94A3B8]">Aktif Okur</span>
              </div>
              <div className="p-2.5 bg-[#111C33] border border-[#1E293B] rounded-xl">
                <span className="text-sm font-mono font-black text-[#34D399] block">%94</span>
                <span className="text-[10px] text-[#94A3B8]">Kod Başarısı</span>
              </div>
              <div className="p-2.5 bg-[#111C33] border border-[#1E293B] rounded-xl">
                <span className="text-sm font-mono font-black text-[#C084FC] block">0 Spam</span>
                <span className="text-[10px] text-[#94A3B8]">Haftada 1</span>
              </div>
            </div>

            {subscribedOk ? (
              <div className="p-3.5 bg-[#10B981]/15 border border-[#10B981]/35 rounded-xl text-xs font-bold text-[#34D399] flex items-center gap-2">
                <Check size={15} />
                <span>Haftalık Fırsat & AI Bültenine kaydınız tamamlandı!</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2.5">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="E-posta adresiniz..."
                  className="w-full bg-[#111C33] border border-[#1E293B] focus:border-[#A855F7] rounded-xl px-3.5 py-2.5 text-xs text-[#F8FAFC] placeholder:text-[#94A3B8] outline-none"
                />
                <button
                  type="submit"
                  disabled={isSubscribing}
                  className="w-full py-2.5 bg-gradient-to-r from-[#6366F1] to-[#A855F7] hover:brightness-110 disabled:opacity-50 text-white text-xs font-extrabold rounded-xl transition-all"
                >
                  {isSubscribing ? 'Kaydediliyor...' : 'Ücretsiz Bültene Katıl'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
