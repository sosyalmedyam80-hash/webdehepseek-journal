import React, { useState } from 'react';
import { Bell, Check, Mail } from 'lucide-react';
import { postSheetsAction } from '../services/sheetsSync';

export interface PriceAlertTriggerProps {
  itemTitle: string;
  currentPrice: string;
  onShowToast: (msg: string) => void;
}

export const PriceAlertTrigger: React.FC<PriceAlertTriggerProps> = ({
  itemTitle,
  currentPrice,
  onShowToast
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      onShowToast('⚠️ Lütfen geçerli bir e-posta adresi giriniz.');
      return;
    }

    setIsSubmitting(true);
    postSheetsAction('subscribe', {
      email: email.trim(),
      interest: `price_alert:${itemTitle}`,
      currentPrice
    });

    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubscribed(true);
      onShowToast('🔔 Fiyat alarmınız kuruldu! İndirim anında bilgilendirileceksiniz.');

      try {
        const savedAlerts = JSON.parse(localStorage.getItem('whsk_price_alerts') || '[]');
        const list = Array.isArray(savedAlerts) ? savedAlerts : [];
        list.push({ email: email.trim(), itemTitle, currentPrice, date: new Date().toISOString() });
        localStorage.setItem('whsk_price_alerts', JSON.stringify(list));
      } catch {
        // Ignore storage errors
      }
    }, 500);
  };

  return (
    <div className="font-sans shrink-0">
      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-[#F59E0B]/15 hover:bg-[#F59E0B]/25 border border-[#F59E0B]/40 text-[#FBBF24] text-xs font-bold rounded-xl transition-all shrink-0"
        >
          <Bell size={13} />
          <span>Fiyatı Takip Et</span>
        </button>
      ) : (
        <div className="bg-[#0D1526] border border-[#1E293B] rounded-2xl p-3.5 space-y-2.5 max-w-xs shadow-xl relative">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-bold text-[#FBBF24] uppercase tracking-wider block">
              Fiyat Değişim Alarmı
            </span>
            <button
              onClick={() => setIsOpen(false)}
              className="text-[10px] text-[#94A3B8] hover:text-[#F8FAFC] font-mono uppercase bg-[#111C33] border border-[#1E293B] px-2 py-0.5 rounded"
            >
              Kapat
            </button>
          </div>

          {isSubscribed ? (
            <div className="flex items-center gap-2 text-xs text-[#34D399] font-semibold bg-[#10B981]/10 p-2.5 rounded-xl border border-[#10B981]/30">
              <Check size={14} className="shrink-0" />
              <span>Alarm kuruldu ({email})</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-2">
              <div className="relative">
                <input
                  type="email"
                  required
                  placeholder="E-posta adresiniz..."
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-8 pr-2.5 py-2 bg-[#111C33] border border-[#1E293B] focus:border-[#38BDF8] text-[#F8FAFC] text-xs rounded-xl outline-none transition-colors"
                />
                <Mail size={12} className="absolute left-2.5 top-2.5 text-[#94A3B8]" />
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2 bg-[#10B981] hover:bg-[#059669] disabled:opacity-50 text-[#060913] font-extrabold text-xs rounded-xl transition-all"
              >
                {isSubmitting ? 'Alarm Kuruluyor...' : 'Alarmı Aktifleştir'}
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
};
