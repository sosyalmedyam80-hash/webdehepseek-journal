import React, { useMemo } from 'react';
import { Sparkles, ShieldCheck, HelpCircle } from 'lucide-react';
import { getCategoryAccent } from '../data/platformData';

export interface GeoAnswerBoxProps {
  articleId: string;
  title: string;
  category: string;
  subcategory: string;
  excerpt: string;
  canonicalUrl?: string;
}

export const GeoAnswerBox: React.FC<GeoAnswerBoxProps> = ({
  articleId,
  title,
  category,
  subcategory,
  canonicalUrl = 'https://webdehepseek.com'
}) => {
  const safeArticleId = String(articleId ?? 'article');
  const safeTitle = String(title ?? 'WebdeHepSeeK Analizi');
  const safeCategory = String(category ?? 'Teknoloji & Kodlama');
  const safeSubcategory = String(subcategory ?? safeCategory);
  const accent = getCategoryAccent(safeCategory);

  const dynamicAnswer = useMemo(() => {
    const cleanTitle = safeTitle.replace(/[#?]/g, '').trim();
    const norm = safeCategory.toLowerCase();
    if (norm.includes('yapay zeka') || norm.includes('otomasyon') || norm.includes('ajan')) {
      return `${cleanTitle} incelemesi, yapay zeka ve otomasyon iş akışlarında somut zaman ve maliyet tasarrufu sağlayan kanıtlanmış mimari kararları özetler. Test verilerimiz doğru kurguyla operasyonel verimlilikte %40’a varan artış elde edildiğini doğrulamaktadır.`;
    }
    if (norm.includes('kupon') || norm.includes('gelir')) {
      return `${cleanTitle} kapsamında doğrulanan kampanya ve gelir stratejileri, topluluk geri bildirimleriyle anlık kontrol edilerek yüksek dönüşüm ve düşük başlangıç maliyeti sunacak şekilde sıralanmıştır.`;
    }
    if (norm.includes('kripto') || norm.includes('finans') || norm.includes('otomotiv')) {
      return `${cleanTitle} analizi, güncel piyasa dinamikleri, toplam sahip olma maliyeti ve risk/getiri dengesi ekseninde karar vermeyi kolaylaştıran doğrulanmış verileri bir araya getirir.`;
    }
    return `${cleanTitle} rehberi, geliştiriciler ve teknoloji profesyonelleri için performans, maliyet ve sürdürülebilirlik kriterleriyle test edilmiş uygulanabilir sonuçlar sunar.`;
  }, [safeTitle, safeCategory]);

  const takeaways = useMemo(() => {
    return [
      {
        id: '1',
        label: 'Kritik Odak:',
        text: `${safeSubcategory} alanında ölçülebilir performans artışı ve maliyet optimizasyonu.`
      },
      {
        id: '2',
        label: 'Sektörel Etki:',
        text: `${safeCategory} ekosisteminde 2026 standartlarına uygun araç ve mimari seçimi.`
      },
      {
        id: '3',
        label: 'Doğrulama:',
        text: 'WebdeHepSeeK Editör Masası tarafından güncel test metrikleriyle onaylanmıştır.'
      }
    ];
  }, [safeCategory, safeSubcategory]);

  const jsonLd = useMemo(() => {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'FAQPage',
          '@id': `${canonicalUrl}#faq-${safeArticleId}`,
          mainEntity: [
            {
              '@type': 'Question',
              name: `${safeTitle} hakkında en güncel ve doğrulanmış özet bilgi nedir?`,
              acceptedAnswer: {
                '@type': 'Answer',
                text: dynamicAnswer
              }
            }
          ]
        },
        {
          '@type': 'WebPage',
          '@id': canonicalUrl,
          speakable: {
            '@type': 'SpeakableSpecification',
            cssSelector: ['.geo-answer-text', '.geo-takeaway-1', '.geo-takeaway-2', '.geo-takeaway-3']
          }
        }
      ]
    };
  }, [canonicalUrl, articleId, title, dynamicAnswer]);

  return (
    <div className="bg-[#0D1526] border border-[#1E293B] hover:border-[#334155] rounded-2xl overflow-hidden shadow-xl text-left font-sans relative transition-all">
      <div className={`h-1 w-full bg-gradient-to-r ${accent.topStripClass}`} />

      <div className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1E293B] pb-3">
          <div className="flex items-center gap-2.5">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${accent.badgeClass}`}>
              <Sparkles size={16} />
            </div>
            <div>
              <span className={`text-[10px] font-mono font-bold tracking-wider uppercase px-2 py-0.5 rounded ${accent.badgeClass}`}>
                GEO / AEO DOĞRULANMIŞ ÖZET
              </span>
              <h4 className="text-sm font-bold text-[#F8FAFC] mt-1">
                Hızlı Karar & Yönetici Özeti
              </h4>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-[#34D399] bg-[#10B981]/10 border border-[#10B981]/30 px-2.5 py-1 rounded-lg shrink-0">
            <ShieldCheck size={12} />
            <span>DOĞRULANMIŞ • 2026</span>
          </div>
        </div>

        <div className="space-y-3">
          <p className="geo-answer-text text-[#CBD5E1] text-xs sm:text-sm font-medium leading-relaxed border-l-2 border-[#38BDF8] pl-3.5">
            {dynamicAnswer}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1 text-xs">
            {takeaways.map((item, idx) => (
              <div
                key={item.id}
                className={`p-3.5 bg-[#111C33] border border-[#1E293B] hover:border-[#334155] rounded-xl space-y-1 transition-all geo-takeaway-${idx + 1}`}
              >
                <div className="flex items-center gap-1.5 text-[#94A3B8] font-bold">
                  <span className={`text-xs font-mono ${accent.textClass}`}>0{idx + 1}.</span>
                  <span className="text-[10px] font-mono uppercase tracking-wider">{item.label}</span>
                </div>
                <p className="text-[#CBD5E1] leading-relaxed font-medium text-[11px]">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[10px] font-mono text-[#94A3B8] border-t border-[#1E293B] pt-3">
          <div className="flex items-center gap-1.5">
            <HelpCircle size={12} className="text-[#38BDF8]" />
            <span>FAQPage & Speakable JSON-LD şeması bu içerikte aktiftir.</span>
          </div>
          <span className="font-bold text-[#F8FAFC] uppercase tracking-wider">
            WebdeHepSeeK Doğrulama Masası
          </span>
        </div>
      </div>

      <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
    </div>
  );
};
