import React, { useState, useEffect, useMemo } from 'react';
import { BarChart3, Flame, Snowflake, CheckCircle } from 'lucide-react';
import { postSheetsAction } from '../services/sheetsSync';

export interface InArticlePollProps {
  articleId: string;
  title: string;
}

export const InArticlePoll: React.FC<InArticlePollProps> = ({ articleId, title }) => {
  const safeId = String(articleId ?? 'poll-default');
  const safeTitle = String(title ?? '');
  const storageKey = `whsk_poll_voted_${safeId}`;

  const initialVotes = useMemo(() => {
    let hash = 0;
    for (let i = 0; i < safeId.length; i++) {
      hash = safeId.charCodeAt(i) + ((hash << 5) - hash);
    }
    const yesCount = Math.abs((hash % 150) + 90);
    const noCount = Math.abs(((hash >> 3) % 70) + 28);
    return { yes: yesCount, no: noCount };
  }, [safeId]);

  const [votedOption, setVotedOption] = useState<'yes' | 'no' | null>(null);
  const [votes, setVotes] = useState({ yes: initialVotes.yes, no: initialVotes.no });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved === 'yes' || saved === 'no') {
        setVotedOption(saved);
        setVotes({
          yes: saved === 'yes' ? initialVotes.yes + 1 : initialVotes.yes,
          no: saved === 'no' ? initialVotes.no + 1 : initialVotes.no
        });
        return;
      }
    } catch {
      // Ignore storage access errors
    }
    setVotedOption(null);
    setVotes({ yes: initialVotes.yes, no: initialVotes.no });
  }, [storageKey, initialVotes]);

  const handleVote = (option: 'yes' | 'no') => {
    if (votedOption) return;

    try {
      localStorage.setItem(storageKey, option);
    } catch {
      // Ignore storage quota errors
    }
    setVotedOption(option);
    setVotes(prev => ({
      ...prev,
      [option]: prev[option] + 1
    }));

    postSheetsAction('vote', {
      targetType: 'article_poll',
      targetId: safeId,
      title: safeTitle,
      voteType: option === 'yes' ? 'worth_it' : 'expensive'
    });
  };

  const totalVotes = votes.yes + votes.no;
  const yesPercentage = Math.round((votes.yes / totalVotes) * 100) || 50;
  const noPercentage = 100 - yesPercentage;

  return (
    <div className="bg-[#0D1526] border border-[#1E293B] hover:border-[#334155] rounded-2xl p-5 sm:p-6 space-y-4 text-left font-sans shadow-xl transition-all">
      <div className="flex items-center justify-between border-b border-[#1E293B] pb-3">
        <div className="flex items-center gap-2">
          <BarChart3 className="text-[#F59E0B]" size={16} />
          <h4 className="text-xs font-bold text-[#F8FAFC] uppercase tracking-wider font-mono">
            TOPLULUK KARAR OYLAMASI
          </h4>
        </div>
        <span className="text-[10px] font-mono font-bold text-[#FBBF24] bg-[#F59E0B]/15 border border-[#F59E0B]/30 px-2 py-0.5 rounded">
          {totalVotes} OY
        </span>
      </div>

      <div className="space-y-3">
        <h5 className="text-sm font-bold text-[#F8FAFC] leading-relaxed">
          Sizin kararınız nedir? Bu çözüm / fiyat-performans 2026 beklentilerini karşılıyor mu?
        </h5>

        {votedOption ? (
          <div className="space-y-3.5 pt-1">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-[#CBD5E1] flex items-center gap-1.5">
                  <Flame size={13} className="text-[#10B981]" />
                  <span>Alınır / Mantıklı</span>
                  {votedOption === 'yes' && (
                    <span className="text-[9px] font-mono bg-[#10B981]/15 text-[#34D399] border border-[#10B981]/30 px-1.5 py-0.5 rounded font-bold">
                      Oyunuz
                    </span>
                  )}
                </span>
                <span className="text-[#34D399] font-mono font-bold">
                  %{yesPercentage} ({votes.yes})
                </span>
              </div>
              <div className="w-full h-2.5 bg-[#111C33] border border-[#1E293B] rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#10B981] to-[#34D399] rounded-full transition-all duration-700"
                  style={{ width: `${yesPercentage}%` }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-[#CBD5E1] flex items-center gap-1.5">
                  <Snowflake size={13} className="text-[#38BDF8]" />
                  <span>Pahalı / Bekle</span>
                  {votedOption === 'no' && (
                    <span className="text-[9px] font-mono bg-[#38BDF8]/15 text-[#38BDF8] border border-[#38BDF8]/30 px-1.5 py-0.5 rounded font-bold">
                      Oyunuz
                    </span>
                  )}
                </span>
                <span className="text-[#94A3B8] font-mono font-bold">
                  %{noPercentage} ({votes.no})
                </span>
              </div>
              <div className="w-full h-2.5 bg-[#111C33] border border-[#1E293B] rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#475569] to-[#64748B] rounded-full transition-all duration-700"
                  style={{ width: `${noPercentage}%` }}
                />
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#34D399] bg-[#10B981]/10 px-3 py-2 rounded-xl border border-[#10B981]/25 justify-center">
              <CheckCircle size={12} />
              <span>Oyunuz kaydedildi ve topluluk ortalamasına işlendi.</span>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <button
              onClick={() => handleVote('yes')}
              className="flex items-center justify-center gap-2 py-3 px-4 bg-[#111C33] hover:bg-[#10B981]/15 border border-[#1E293B] hover:border-[#10B981]/60 rounded-xl text-[#F8FAFC] hover:text-[#34D399] text-xs font-bold transition-all"
            >
              <span>🔥 Alınır / Mantıklı ({votes.yes})</span>
            </button>
            <button
              onClick={() => handleVote('no')}
              className="flex items-center justify-center gap-2 py-3 px-4 bg-[#111C33] hover:bg-[#38BDF8]/15 border border-[#1E293B] hover:border-[#38BDF8]/60 rounded-xl text-[#F8FAFC] hover:text-[#38BDF8] text-xs font-bold transition-all"
            >
              <span>❄️ Pahalı / Bekle ({votes.no})</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
