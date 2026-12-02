import React, { useState, useEffect } from 'react';
import { X, Flame, Sparkles, TrendingUp, ArrowRight } from 'lucide-react';

export interface ExitIntentRetentionProps {
  onSelectArticle: (articleId: string) => void;
  onShowToast: (msg: string) => void;
}

export const ExitIntentRetention: React.FC<ExitIntentRetentionProps> = ({
  onSelectArticle,
  onShowToast
}) => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const wasShown = localStorage.getItem('whsk_exit_intent_shown_2026');
    if (wasShown) return;

    const handleMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 0) {
        setIsOpen(true);
        localStorage.setItem('whsk_exit_intent_shown_2026', 'true');
        onShowToast('⚡ Ayrılmadan önce doğrulanan kupon ve kıyaslamaları inceleyin!');
      }
    };

    document.addEventListener('mouseleave', handleMouseLeave);
    return () => document.removeEventListener('mouseleave', handleMouseLeave);
  }, [onShowToast]);

  const handleClose = () => setIsOpen(false);

  const handleArticleClick = (id: string) => {
    setIsOpen(false);
    onSelectArticle(id);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-[#0D1526]/95 border-t border-[#38BDF8]/50 shadow-2xl backdrop-blur-md p-4 sm:p-5 text-left font-sans">
      <div className="max-w-7xl mx-auto relative flex flex-col lg:flex-row items-center justify-between gap-4 pr-10">
        <button
          onClick={handleClose}
          className="absolute -top-1 -right-1 p-1.5 rounded-full bg-[#111C33] border border-[#1E293B] hover:border-[#334155] text-[#94A3B8] hover:text-[#F8FAFC] transition-all"
          title="Kapat"
        >
          <X size={14} />
        </button>

        <div className="space-y-1 max-w-xl text-center lg:text-left shrink-0">
          <div className="inline-flex items-center gap-1.5 text-[10px] font-mono text-[#34D399] font-bold bg-[#10B981]/15 px-2.5 py-0.5 rounded-full border border-[#10B981]/30 uppercase tracking-wider">
            <Flame size={11} />
            Ayrılmadan Önce Öne Çıkanlar
          </div>
          <h3 className="text-sm font-bold text-[#F8FAFC] leading-tight">
            2026’nın En Çok Tıklanan <span className="text-[#38BDF8]">AI Kıyaslamaları ve Doğrulanmış Kuponları</span>
          </h3>
          <p className="text-xs text-[#94A3B8]">
            Güncel yazılım indirimlerini ve yan yana araç analizlerini tek tıkla inceleyin.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-2xl">
          <div
            onClick={() => handleArticleClick('CMP-701')}
            className="group cursor-pointer p-3 bg-[#111C33] hover:bg-[#16233E] border border-[#1E293B] hover:border-[#F59E0B]/50 rounded-xl transition-all flex items-center gap-3"
          >
            <div className="w-8 h-8 rounded-lg bg-[#F59E0B]/15 border border-[#F59E0B]/30 flex items-center justify-center text-[#F59E0B] shrink-0">
              <Sparkles size={14} />
            </div>
            <div className="truncate text-left">
              <span className="text-[9px] font-mono text-[#FBBF24] uppercase tracking-wider block">X vs Y Kıyaslama</span>
              <h4 className="text-xs font-bold text-[#F8FAFC] group-hover:text-[#FBBF24] transition-colors truncate">
                Cursor Pro vs Windsurf IDE (2026)
              </h4>
            </div>
          </div>

          <div
            onClick={() => handleArticleClick('CPN-601')}
            className="group cursor-pointer p-3 bg-[#111C33] hover:bg-[#16233E] border border-[#1E293B] hover:border-[#10B981]/50 rounded-xl transition-all flex items-center gap-3"
          >
            <div className="w-8 h-8 rounded-lg bg-[#10B981]/15 border border-[#10B981]/30 flex items-center justify-center text-[#10B981] shrink-0">
              <TrendingUp size={14} />
            </div>
            <div className="truncate text-left">
              <span className="text-[9px] font-mono text-[#34D399] uppercase tracking-wider block">Canlı Kuponlar</span>
              <h4 className="text-xs font-bold text-[#F8FAFC] group-hover:text-[#34D399] transition-colors truncate">
                Aktif Yapay Zeka & Kodlama İndirim Kodları
              </h4>
            </div>
          </div>
        </div>

        <div className="flex gap-2 w-full lg:w-auto shrink-0 justify-end">
          <button
            onClick={() => handleArticleClick('CPN-601')}
            className="px-4 py-2.5 bg-[#10B981] hover:bg-[#059669] text-[#060913] text-xs font-extrabold rounded-xl transition-all flex items-center gap-1.5 shadow-md whitespace-nowrap"
          >
            <span>Fırsatları İncele</span>
            <ArrowRight size={13} />
          </button>
        </div>
      </div>
    </div>
  );
};
