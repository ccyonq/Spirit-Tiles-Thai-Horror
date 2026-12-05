import React from 'react';
import { Flame, Sparkles } from 'lucide-react';
import type { EndlessBlessingId } from '../game';
import { i18n, type Lang } from '../i18n';
import { TileIcon, type TileType } from '../tileArt';

interface EndlessBlessingModalProps {
  lang: Lang;
  clearedWave: number;
  choices: EndlessBlessingId[];
  activeBlessings: EndlessBlessingId[];
  onSelect: (blessingId: EndlessBlessingId) => void;
}

const BLESSING_TILE_ICON: Record<EndlessBlessingId, TileType> = {
  waveRewind: 'incense',
  comboExtend: 'lantern',
  autoSnap: 'lotus',
  doubleGold: 'kuman',
  mirrorSight: 'mirror',
  pocketSanctuary: 'sanphraphum',
};

const BLESSING_ACCENT: Record<EndlessBlessingId, string> = {
  waveRewind: 'border-orange-400/50 hover:border-orange-300 bg-orange-950/30',
  comboExtend: 'border-sky-400/50 hover:border-sky-300 bg-sky-950/30',
  autoSnap: 'border-emerald-400/50 hover:border-emerald-300 bg-emerald-950/30',
  doubleGold: 'border-amber-400/50 hover:border-amber-300 bg-amber-950/30',
  mirrorSight: 'border-purple-400/50 hover:border-purple-300 bg-purple-950/30',
  pocketSanctuary: 'border-cyan-400/50 hover:border-cyan-300 bg-cyan-950/30',
};

export const EndlessBlessingModal: React.FC<EndlessBlessingModalProps> = ({
  lang,
  clearedWave,
  choices,
  activeBlessings,
  onSelect,
}) => {
  const t = i18n[lang];

  const activeCounts = activeBlessings.reduce<Record<string, number>>((acc, id) => {
    acc[id] = (acc[id] || 0) + 1;
    return acc;
  }, {});

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#090412]/90 px-3 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-[430px] max-h-[90dvh] flex flex-col rounded-2xl border border-amber-500/40 bg-[#100a0e] shadow-[0_24px_70px_rgba(0,0,0,0.95)] overflow-hidden">
        {/* Header */}
        <div className="shrink-0 px-4 py-3.5 text-center border-b border-amber-500/20 bg-gradient-to-b from-amber-950/45 to-transparent">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-[10px] font-bold uppercase tracking-widest text-amber-300 mb-1.5">
            <Sparkles className="w-3 h-3" />
            <span>{t.blessingPickHint}</span>
          </div>
          <h2 className="text-lg sm:text-xl font-black text-amber-200 tracking-tight">
            {t.blessingModalTitle}
          </h2>
          <p className="text-xs text-stone-300 mt-0.5">
            {t.blessingModalSub.replace('{wave}', String(clearedWave))}
          </p>
        </div>

        {/* 3 Blessing Choices */}
        <div className="p-3 sm:p-3.5 space-y-2.5 overflow-y-auto flex-1 min-h-0">
          {choices.map((id) => {
            const meta = t.blessings[id];
            const ownedCount = activeCounts[id] || 0;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelect(id)}
                className={`w-full min-h-[64px] text-left flex items-center gap-3 p-3 rounded-xl border-2 transition-all active:scale-[0.98] cursor-pointer ${BLESSING_ACCENT[id]}`}
              >
                <div className="w-11 h-11 sm:w-12 sm:h-12 shrink-0 rounded-xl bg-black/50 border border-white/15 flex items-center justify-center shadow-inner">
                  <TileIcon type={BLESSING_TILE_ICON[id]} className="w-8 h-8 sm:w-9 sm:h-9" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-black text-amber-100 leading-tight">
                      {meta.name}
                    </span>
                    {ownedCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded bg-amber-400/20 border border-amber-400/40 text-[10px] font-extrabold text-amber-200">
                        {t.blessingStackTag.replace('{count}', String(ownedCount + 1))}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-stone-200/90 leading-snug mt-0.5">{meta.desc}</p>
                </div>
                <Flame className="w-4 h-4 text-amber-400 shrink-0 opacity-80" />
              </button>
            );
          })}
        </div>

        {/* Active Blessings Footer */}
        {activeBlessings.length > 0 && (
          <div className="shrink-0 px-4 py-2.5 border-t border-stone-800/80 bg-[#0b070a]">
            <div className="text-[10px] font-bold uppercase tracking-wider text-stone-500 mb-1.5">
              {t.blessingActiveTitle}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(activeCounts).map(([id, cnt]) => {
                const bid = id as EndlessBlessingId;
                return (
                  <span
                    key={id}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-950/50 border border-amber-500/30 text-[10px] font-bold text-amber-200"
                  >
                    <span>{t.blessings[bid].shortTag}</span>
                    {cnt > 1 && <span className="text-amber-400">x{cnt}</span>}
                  </span>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
