import React, { useState, useMemo } from 'react';
import { ArrowRight, Award, Check, CheckCircle2, Copy, ExternalLink, Scale, Sparkles, XCircle } from 'lucide-react';
import {
  COMPARISON_TOOLS,
  ComparisonPreset,
  ComparisonToolOption
} from '../data/platformData';
import { postSheetsAction } from '../services/sheetsSync';

export interface ComparisonEngineProps {
  presets: ComparisonPreset[];
  initialPresetId?: string;
  onVoteComparison: (presetId: string, voteType: 'worth_it' | 'expensive') => void;
  onShowToast: (msg: string) => void;
}

export const ComparisonEngine: React.FC<ComparisonEngineProps> = ({
  presets,
  initialPresetId,
  onVoteComparison,
  onShowToast
}) => {
  const initialPreset = useMemo(() => {
    return presets.find(p => p.id === initialPresetId) || presets[0];
  }, [presets, initialPresetId]);

  const [selectedPresetId, setSelectedPresetId] = useState<string>(initialPreset?.id || 'cmp-claude-gpt');
  const [toolAId, setToolAId] = useState<string>(initialPreset?.toolAId || 'claude-37');
  const [toolBId, setToolBId] = useState<string>(initialPreset?.toolBId || 'gpt-4o');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [votedMap, setVotedMap] = useState<Record<string, 'worth_it' | 'expensive'>>({});

  const toolA: ComparisonToolOption = useMemo(
    () => COMPARISON_TOOLS.find(t => t.id === toolAId) || COMPARISON_TOOLS[0],
    [toolAId]
  );

  const toolB: ComparisonToolOption = useMemo(
    () => COMPARISON_TOOLS.find(t => t.id === toolBId) || COMPARISON_TOOLS[1],
    [toolBId]
  );

  const activePreset = useMemo(() => {
    return (
      presets.find(p => p.toolAId === toolA.id && p.toolBId === toolB.id) ||
      presets.find(p => p.id === selectedPresetId) ||
      presets[0]
    );
  }, [presets, toolA.id, toolB.id, selectedPresetId]);

  const voteKey = `${toolA.id}__vs__${toolB.id}`;
  const worthItCount = activePreset ? activePreset.worthItVotes : 240;
  const expensiveCount = activePreset ? activePreset.expensiveVotes : 58;
  const totalVotes = worthItCount + expensiveCount;
  const worthItPct = totalVotes > 0 ? Math.round((worthItCount / totalVotes) * 100) : 80;
  const expensivePct = 100 - worthItPct;

  const winner = toolA.overallScore >= toolB.overallScore ? toolA : toolB;

  const handleSelectPreset = (preset: ComparisonPreset) => {
    setSelectedPresetId(preset.id);
    setToolAId(preset.toolAId);
    setToolBId(preset.toolBId);
  };

  const handleCopyCoupon = (tool: ComparisonToolOption) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(tool.couponCode).catch(() => {});
    }
    setCopiedCode(tool.id);
    onShowToast(`✓ Kopyalandı (${tool.couponCode}) — ${tool.name} sayfası açılıyor...`);

    postSheetsAction('trackClick', {
      source: 'comparison_engine',
      toolId: tool.id,
      toolName: tool.name,
      code: tool.couponCode,
      affiliateUrl: tool.affiliateUrl
    });

    window.open(tool.affiliateUrl, '_blank', 'noopener,noreferrer');
    setTimeout(() => setCopiedCode(null), 2400);
  };

  const handleVote = (voteType: 'worth_it' | 'expensive') => {
    if (votedMap[voteKey]) {
      onShowToast('Bu kıyaslama için oyunuz zaten kaydedildi.');
      return;
    }
    setVotedMap(prev => ({ ...prev, [voteKey]: voteType }));
    if (activePreset) {
      onVoteComparison(activePreset.id, voteType);
    }
    postSheetsAction('vote', {
      targetType: 'comparison',
      targetId: activePreset?.id || voteKey,
      pair: `${toolA.name} vs ${toolB.name}`,
      voteType
    });
    onShowToast(
      voteType === 'worth_it'
        ? '🔥 "Alınır / Mantıklı" oyunuz topluluk kararına eklendi!'
        : '❄️ "Pahalı / Bekle" oyunuz kaydedildi!'
    );
  };

  const renderMetricBar = (label: string, valA: number, valB: number) => (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className="font-bold text-[#FBBF24]">{valA}/100</span>
        <span className="text-[#CBD5E1] font-sans font-semibold">{label}</span>
        <span className="font-bold text-[#38BDF8]">{valB}/100</span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className="h-2 bg-[#060913] rounded-full overflow-hidden border border-[#1E293B] flex justify-end">
          <div
            className="h-full bg-gradient-to-l from-[#F59E0B] to-[#D97706] rounded-full transition-all duration-500"
            style={{ width: `${valA}%` }}
          />
        </div>
        <div className="h-2 bg-[#060913] rounded-full overflow-hidden border border-[#1E293B]">
          <div
            className="h-full bg-gradient-to-r from-[#2563EB] to-[#38BDF8] rounded-full transition-all duration-500"
            style={{ width: `${valB}%` }}
          />
        </div>
      </div>
    </div>
  );

  return (
    <section className="bg-[#0B1220] border border-[#1E293B] rounded-2xl overflow-hidden shadow-2xl">
      <div className="h-1 w-full bg-gradient-to-r from-[#F59E0B] via-[#D97706] to-[#38BDF8]" />

      <div className="p-4 sm:p-6 space-y-5 sm:space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#1E293B] pb-4">
          <div className="space-y-1.5 min-w-0">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#F59E0B]/20 text-[#FCD34D] border border-[#F59E0B]/40">
              <Scale size={12} />
              KARAR MOTORU (X vs Y)
            </span>
            <h3 className="text-base sm:text-xl font-bold text-[#F8FAFC] leading-snug">
              İki Aracı / AI Modelini Yan Yana Kıyasla
            </h3>
            <p className="text-xs text-[#CBD5E1]">
              Hız, fiyat/performans, artı-eksi listesi ve aktif indirim kodlarıyla veriye dayalı karar verin.
            </p>
          </div>

          {/* Preset Quick Chips */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {presets.map(preset => {
              const isSelected = preset.toolAId === toolA.id && preset.toolBId === toolB.id;
              return (
                <button
                  key={preset.id}
                  onClick={() => handleSelectPreset(preset)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap border transition-all shrink-0 ${
                    isSelected
                      ? 'bg-[#D97706] text-white border-[#FBBF24] shadow-md shadow-[#F59E0B]/20'
                      : 'bg-[#111A2E] text-[#E2E8F0] border-[#334155] hover:border-[#F59E0B]/60'
                  }`}
                >
                  {preset.title}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Dual Selectors */}
        <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-center bg-[#111A2E] border border-[#1E293B] rounded-2xl p-4">
          <div className="md:col-span-5 space-y-1">
            <label className="text-[10px] font-mono uppercase font-bold text-[#FBBF24]">1. Seçim (Araç / Model X)</label>
            <select
              value={toolAId}
              onChange={(e) => setToolAId(e.target.value)}
              className="w-full bg-[#060913] border border-[#1E293B] focus:border-[#F59E0B] text-[#F8FAFC] text-xs font-bold rounded-xl px-3 py-2.5 outline-none"
            >
              {COMPARISON_TOOLS.map(tool => (
                <option key={`opt-a-${tool.id}`} value={tool.id}>
                  {tool.name} ({tool.category})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-1 flex justify-center">
            <span className="w-10 h-10 rounded-full bg-[#F59E0B]/15 border border-[#F59E0B]/40 text-[#FBBF24] font-mono font-black text-xs flex items-center justify-center">
              VS
            </span>
          </div>

          <div className="md:col-span-5 space-y-1">
            <label className="text-[10px] font-mono uppercase font-bold text-[#38BDF8]">2. Seçim (Araç / Model Y)</label>
            <select
              value={toolBId}
              onChange={(e) => setToolBId(e.target.value)}
              className="w-full bg-[#060913] border border-[#1E293B] focus:border-[#38BDF8] text-[#F8FAFC] text-xs font-bold rounded-xl px-3 py-2.5 outline-none"
            >
              {COMPARISON_TOOLS.map(tool => (
                <option key={`opt-b-${tool.id}`} value={tool.id}>
                  {tool.name} ({tool.category})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Side-by-Side Score Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {[
            { tool: toolA, accentText: 'text-[#FBBF24]', badgeBg: 'bg-[#F59E0B]/15 border-[#F59E0B]/30 text-[#FBBF24]' },
            { tool: toolB, accentText: 'text-[#38BDF8]', badgeBg: 'bg-[#2563EB]/15 border-[#38BDF8]/30 text-[#38BDF8]' }
          ].map(({ tool, accentText, badgeBg }, idx) => {
            const isWinner = winner.id === tool.id;
            const isCopied = copiedCode === tool.id;

            return (
              <div
                key={`side-${idx}-${tool.id}`}
                className="bg-[#111A2E] border border-[#1E293B] hover:border-[#334155] rounded-2xl p-5 flex flex-col justify-between gap-4 transition-all"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${badgeBg}`}>
                          {tool.category}
                        </span>
                        {isWinner && (
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#10B981]/15 text-[#34D399] border border-[#10B981]/30 flex items-center gap-1">
                            <Award size={11} />
                            EDİTÖR SEÇİMİ
                          </span>
                        )}
                      </div>
                      <h4 className="text-lg font-bold text-[#F8FAFC]">{tool.name}</h4>
                      <p className="text-xs text-[#94A3B8]">{tool.tagline}</p>
                    </div>
                    <div className="text-right shrink-0 bg-[#060913] border border-[#1E293B] rounded-xl px-3 py-2">
                      <div className={`text-xl font-mono font-black ${accentText}`}>{tool.overallScore.toFixed(1)}</div>
                      <div className="text-[9px] font-mono text-[#94A3B8]">/ 10 PUAN</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs bg-[#0B1220] border border-[#1E293B] rounded-xl px-3.5 py-2.5">
                    <span className="text-[#94A3B8]">Başlangıç Fiyatı</span>
                    <span className="font-mono font-bold text-[#F8FAFC]">{tool.startingPrice}</span>
                  </div>

                  {/* Pros & Cons */}
                  <div className="space-y-2.5">
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-mono uppercase font-bold text-[#34D399]">Artılar</span>
                      {tool.pros.map((pro, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-[#CBD5E1]">
                          <CheckCircle2 size={14} className="text-[#10B981] shrink-0 mt-0.5" />
                          <span>{pro}</span>
                        </div>
                      ))}
                    </div>
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[10px] font-mono uppercase font-bold text-[#94A3B8]">Dikkat Edilmesi Gerekenler</span>
                      {tool.cons.map((con, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-[#94A3B8]">
                          <XCircle size={14} className="text-[#F59E0B] shrink-0 mt-0.5" />
                          <span>{con}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Active Discount Code CTA */}
                <div className="pt-3 border-t border-[#1E293B] space-y-2.5">
                  <div className="text-[11px] text-[#CBD5E1]">
                    <strong className="text-[#F8FAFC]">En Uygun Profil:</strong> {tool.bestFor}
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#060913] border border-[#10B981]/35 rounded-xl p-2.5">
                    <div>
                      <span className="text-[10px] font-mono text-[#34D399] font-bold block">{tool.couponDiscount}</span>
                      <span className="text-xs font-mono font-black text-[#F8FAFC] tracking-wider">{tool.couponCode}</span>
                    </div>
                    <button
                      onClick={() => handleCopyCoupon(tool)}
                      className={`px-3 py-2 rounded-lg text-[11px] font-extrabold transition-all flex items-center justify-center gap-1.5 shrink-0 ${
                        isCopied ? 'bg-[#10B981] text-white' : 'bg-[#059669] hover:bg-[#10B981] text-white'
                      }`}
                    >
                      {isCopied ? <Check size={12} /> : <Copy size={12} />}
                      <span>{isCopied ? 'Kopyalandı ✓' : 'Kodu Kopyala & Git'}</span>
                      {!isCopied && <ExternalLink size={11} />}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Performance Metric Bars */}
        <div className="bg-[#111A2E] border border-[#1E293B] rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap text-xs font-bold text-[#F8FAFC]">
            <span className="text-[#FCD34D] truncate">{toolA.name}</span>
            <span className="text-[10px] font-mono uppercase text-[#CBD5E1] hidden sm:inline">TEKNİK METRİK KARŞILAŞTIRMASI</span>
            <span className="text-[#7DD3FC] truncate">{toolB.name}</span>
          </div>
          {renderMetricBar('Hız & Tepki Süresi', toolA.speedScore, toolB.speedScore)}
          {renderMetricBar('Fiyat / Performans', toolA.pricePerfScore, toolB.pricePerfScore)}
          {renderMetricBar('Ekosistem & Entegrasyon', toolA.ecosystemScore, toolB.ecosystemScore)}
        </div>

        {/* Editor Verdict + Community Voting */}
        <div className="bg-[#111A2E] border border-[#F59E0B]/30 rounded-2xl p-5 space-y-4">
          <div className="flex items-start gap-3">
            <Sparkles size={18} className="text-[#F59E0B] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold text-[#FBBF24] uppercase tracking-wider">
                EDİTÖR KARAR ÖZETİ
              </span>
              <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
                {activePreset?.verdict ||
                  `${winner.name}, ${winner.overallScore.toFixed(1)}/10 genel puanıyla bu ikilide öne çıkıyor. Fiyat/performans önceliğinize göre iki seçeneği de aktif kuponla test edebilirsiniz.`}
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-[#1E293B] space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#F8FAFC]">
                Topluluk Oylaması: {toolA.name} vs {toolB.name}
              </span>
              <span className="text-[11px] font-mono text-[#94A3B8]">{totalVotes} Toplam Oy</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={() => handleVote('worth_it')}
                className={`py-3 px-4 rounded-xl text-xs font-extrabold border transition-all flex items-center justify-between ${
                  votedMap[voteKey] === 'worth_it'
                    ? 'bg-[#10B981]/20 border-[#10B981] text-[#34D399]'
                    : 'bg-[#0B1220] border-[#1E293B] hover:border-[#10B981]/60 text-[#F8FAFC]'
                }`}
              >
                <span>🔥 Alınır / Mantıklı</span>
                <span className="font-mono text-[#34D399]">%{worthItPct} ({worthItCount})</span>
              </button>

              <button
                onClick={() => handleVote('expensive')}
                className={`py-3 px-4 rounded-xl text-xs font-extrabold border transition-all flex items-center justify-between ${
                  votedMap[voteKey] === 'expensive'
                    ? 'bg-[#38BDF8]/20 border-[#38BDF8] text-[#38BDF8]'
                    : 'bg-[#0B1220] border-[#1E293B] hover:border-[#38BDF8]/60 text-[#CBD5E1]'
                }`}
              >
                <span>❄️ Pahalı / Bekle</span>
                <span className="font-mono text-[#94A3B8]">%{expensivePct} ({expensiveCount})</span>
              </button>
            </div>

            <div className="w-full h-2 bg-[#060913] rounded-full overflow-hidden border border-[#1E293B] flex">
              <div
                className="h-full bg-gradient-to-r from-[#059669] to-[#10B981] transition-all duration-500"
                style={{ width: `${worthItPct}%` }}
              />
              <div
                className="h-full bg-[#334155] transition-all duration-500"
                style={{ width: `${expensivePct}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export interface FeaturedComparisonBoxProps {
  preset: ComparisonPreset;
  onOpenFullComparison: (presetId: string) => void;
  onVoteComparison: (presetId: string, voteType: 'worth_it' | 'expensive') => void;
  onShowToast: (msg: string) => void;
}

export const FeaturedComparisonBox: React.FC<FeaturedComparisonBoxProps> = ({
  preset,
  onOpenFullComparison,
  onVoteComparison,
  onShowToast
}) => {
  const [voted, setVoted] = useState<'worth_it' | 'expensive' | null>(null);
  const toolA = COMPARISON_TOOLS.find(t => t.id === preset.toolAId) || COMPARISON_TOOLS[0];
  const toolB = COMPARISON_TOOLS.find(t => t.id === preset.toolBId) || COMPARISON_TOOLS[1];

  const total = preset.worthItVotes + preset.expensiveVotes;
  const worthPct = total > 0 ? Math.round((preset.worthItVotes / total) * 100) : 78;

  const handleQuickVote = (type: 'worth_it' | 'expensive') => {
    if (voted) {
      onShowToast('Bu kıyaslama için oyunuzu zaten kaydettik.');
      return;
    }
    setVoted(type);
    onVoteComparison(preset.id, type);
    postSheetsAction('vote', {
      targetType: 'comparison',
      targetId: preset.id,
      pair: preset.title,
      voteType: type
    });
    onShowToast(type === 'worth_it' ? '🔥 Alınır / Mantıklı oyunuz kaydedildi!' : '❄️ Pahalı / Bekle oyunuz kaydedildi!');
  };

  return (
    <div className="bg-[#0B1220] border border-[#1E293B] hover:border-[#FBBF24]/50 rounded-2xl overflow-hidden shadow-xl transition-all">
      <div className="h-0.5 w-full bg-gradient-to-r from-[#FBBF24] via-[#F59E0B] to-[#D97706]" />
      <div className="p-4 sm:p-5 space-y-3.5">
        <div className="space-y-1.5 min-w-0">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-[#D97706]/25 text-[#FDE68A] border border-[#FBBF24]/40">
              KIYASLAMA (X vs Y)
            </span>
            <span className="text-[10px] font-mono text-[#CBD5E1]">{preset.category}</span>
          </div>
          <h4 className="text-sm sm:text-base font-bold text-[#F8FAFC] leading-snug break-words">{preset.title}</h4>
        </div>

        <div className="space-y-2">
          <div className="p-3 bg-[#111A2E] border border-[#1E293B] rounded-xl flex items-center justify-between gap-3 min-w-0">
            <div className="min-w-0">
              <span className="text-xs font-bold text-[#F8FAFC] block truncate">{toolA.name}</span>
              <span className="text-[11px] text-[#CBD5E1] block truncate">{toolA.startingPrice}</span>
            </div>
            <span className="text-sm font-mono font-black text-[#FDE68A] shrink-0">{toolA.overallScore.toFixed(1)}/10</span>
          </div>
          <div className="p-3 bg-[#111A2E] border border-[#1E293B] rounded-xl flex items-center justify-between gap-3 min-w-0">
            <div className="min-w-0">
              <span className="text-xs font-bold text-[#F8FAFC] block truncate">{toolB.name}</span>
              <span className="text-[11px] text-[#CBD5E1] block truncate">{toolB.startingPrice}</span>
            </div>
            <span className="text-sm font-mono font-black text-[#7DD3FC] shrink-0">{toolB.overallScore.toFixed(1)}/10</span>
          </div>
        </div>

        <p className="text-xs text-[#CBD5E1] leading-relaxed line-clamp-2">{preset.verdict}</p>

        <div className="space-y-2.5 pt-2.5 border-t border-[#1E293B]">
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleQuickVote('worth_it')}
              className={`px-2.5 py-2 rounded-lg text-[11px] font-bold border transition-all text-center whitespace-nowrap ${
                voted === 'worth_it'
                  ? 'bg-[#059669]/25 border-[#34D399] text-[#6EE7B7]'
                  : 'bg-[#111A2E] border-[#334155] hover:border-[#34D399]/60 text-[#F8FAFC]'
              }`}
            >
              🔥 Alınır ({preset.worthItVotes})
            </button>
            <button
              onClick={() => handleQuickVote('expensive')}
              className={`px-2.5 py-2 rounded-lg text-[11px] font-bold border transition-all text-center whitespace-nowrap ${
                voted === 'expensive'
                  ? 'bg-[#2563EB]/25 border-[#38BDF8] text-[#7DD3FC]'
                  : 'bg-[#111A2E] border-[#334155] hover:border-[#38BDF8]/60 text-[#CBD5E1]'
              }`}
            >
              ❄️ Bekle ({preset.expensiveVotes})
            </button>
          </div>
          <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
            <span className="text-[#6EE7B7] font-bold">%{worthPct} Alınır</span>
            <span className="text-[#94A3B8]">{total} oy</span>
          </div>
          <button
            onClick={() => onOpenFullComparison(preset.id)}
            className="w-full py-2.5 bg-[#D97706] hover:bg-[#F59E0B] text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-md"
          >
            <span>Detaylı Kıyasla</span>
            <ArrowRight size={13} />
          </button>
        </div>
      </div>
    </div>
  );
};
