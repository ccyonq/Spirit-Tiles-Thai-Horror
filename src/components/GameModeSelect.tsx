import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import { getChapterTitle, i18n, type Lang } from '../i18n';
import type { PlayerProgress } from '../firebase';
import { audioEngine, triggerHaptic } from '../audio';
import {
  StatusEmblem,
  TILE_ACCENT_COLORS,
  TileIcon,
  type StatusEmblemKind,
  type TileType,
} from '../tileArt';
import { formatDurationMs } from './PortraitScreens';
import { buildSpiritTileButtonStyle } from './MainMenuView';

export interface GameModeSelectProps {
  lang: Lang;
  progress: PlayerProgress;
  hearts: number;
  maxHearts: number;
  todayDateKey: string;
  isBusy?: boolean;
  topBar: React.ReactNode;
  onSelectCampaign: () => void;
  onSelectEndless: () => void;
  onSelectChallenge: () => void;
  onSelectPvp: () => void;
}

interface TileThemeModeCard {
  id: 'campaign' | 'endless' | 'challenge' | 'pvp';
  title: string;
  meta: string;
  description: string;
  accentTile: TileType;
  leftFlankTile: TileType;
  rightFlankTile: TileType;
  centerTile?: TileType;
  centerEmblem?: StatusEmblemKind;
  accentTextClass: string;
  ctaClass: string;
  onSelect: () => void;
}

export const GameModeSelect: React.FC<GameModeSelectProps> = ({
  lang,
  progress,
  hearts,
  maxHearts,
  todayDateKey,
  isBusy = false,
  topBar,
  onSelectCampaign,
  onSelectEndless,
  onSelectChallenge,
  onSelectPvp,
}) => {
  const t = i18n[lang];
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const prevIdxRef = useRef<number>(0);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  const currentChapter = Math.max(1, Math.ceil(progress.currentLevel / 10));
  const chapterTitle = getChapterTitle(currentChapter, lang);
  const hasTodayBest = progress.dailyBestDate === todayDateKey && progress.dailyBestTimeMs > 0;

  const modes: TileThemeModeCard[] = [
    {
      id: 'campaign',
      title: t.modeCampaignTitle,
      meta: `${t.chapterPrefix} ${currentChapter}: ${chapterTitle} · ${t.level} ${progress.currentLevel}`,
      description: t.modeCampaignDesc,
      accentTile: 'krasue',
      leftFlankTile: 'phitakhon',
      centerTile: 'krasue',
      rightFlankTile: 'sanphraphum',
      accentTextClass: 'text-emerald-200',
      ctaClass:
        'bg-gradient-to-b from-emerald-300 via-emerald-400 to-teal-500 border-emerald-100/80 border-b-[#06332a] text-[#05241e]',
      onSelect: onSelectCampaign,
    },
    {
      id: 'endless',
      title: t.modeEndlessTitle,
      meta: t.endlessNoHeartsTag,
      description: t.modeEndlessDesc,
      accentTile: 'kuman',
      leftFlankTile: 'lotus',
      centerEmblem: 'endless',
      rightFlankTile: 'lantern',
      accentTextClass: 'text-amber-200',
      ctaClass:
        'bg-gradient-to-b from-amber-300 via-amber-400 to-amber-500 border-amber-100/80 border-b-[#4a2805] text-[#211204]',
      onSelect: onSelectEndless,
    },
    {
      id: 'challenge',
      title: t.modeChallengeTitle,
      meta: hasTodayBest
        ? `${t.dailyModeDesc} · ${t.dailyBestLabel} ${formatDurationMs(progress.dailyBestTimeMs)}`
        : `${t.dailyShrineSub} · ${hearts}/${maxHearts} ♥`,
      description: t.modeChallengeDesc,
      accentTile: 'phitakhon',
      leftFlankTile: 'yant',
      centerEmblem: 'dailyVictory',
      rightFlankTile: 'incense',
      accentTextClass: 'text-purple-200',
      ctaClass:
        'bg-gradient-to-b from-fuchsia-300 via-purple-400 to-purple-500 border-fuchsia-100/80 border-b-[#2c0947] text-[#1c062e]',
      onSelect: onSelectChallenge,
    },
    {
      id: 'pvp',
      title: t.modePvpTitle,
      meta: t.pvpMenuSub,
      description: t.modePvpDesc,
      accentTile: 'incense',
      leftFlankTile: 'kris',
      centerEmblem: 'pvpVictory',
      rightFlankTile: 'mirror',
      accentTextClass: 'text-rose-200',
      ctaClass:
        'bg-gradient-to-b from-rose-400 via-rose-500 to-rose-600 border-rose-200/80 border-b-[#4c0519] text-amber-50',
      onSelect: onSelectPvp,
    },
  ];

  // Play crisp directional card-switch SFX & subtle haptic whenever active card changes
  useEffect(() => {
    if (prevIdxRef.current !== activeIdx) {
      const dir = activeIdx > prevIdxRef.current ? 'right' : 'left';
      prevIdxRef.current = activeIdx;
      audioEngine.playCardSwitch(dir);
      triggerHaptic('tap');
    }
  }, [activeIdx]);

  const scrollToCard = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(modes.length - 1, idx));
      setActiveIdx(clamped);
      const el = cardRefs.current[clamped];
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    },
    [modes.length]
  );

  // Sync activeIdx while user swipes horizontally
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let rafId: number | null = null;
    const syncActiveCard = () => {
      rafId = null;
      const trackRect = track.getBoundingClientRect();
      const centerX = trackRect.left + trackRect.width * 0.5;
      let nearestIdx = 0;
      let minDist = Number.POSITIVE_INFINITY;

      cardRefs.current.forEach((el, idx) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const cardCenterX = r.left + r.width * 0.5;
        const dist = Math.abs(cardCenterX - centerX);
        if (dist < minDist) {
          minDist = dist;
          nearestIdx = idx;
        }
      });

      setActiveIdx(nearestIdx);
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(syncActiveCard);
    };

    track.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      track.removeEventListener('scroll', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="relative z-10 flex-1 flex flex-col min-h-0 animate-fade-in">
      {topBar}

      {/* Quiet Mode Header */}
      <div className="shrink-0 px-5 pt-3 pb-1 flex items-center justify-between gap-2 text-xs text-purple-200/75">
        <span className="truncate">{t.selectModeSub}</span>
        <span className="font-mono text-[11px] font-bold text-amber-200/85 tabular-nums shrink-0">
          {activeIdx + 1} / {modes.length}
        </span>
      </div>

      {/* Portrait Spirit-Tile Mode Carousel with Side Navigation Arrows Next to Card */}
      <main className="relative flex-1 min-h-0 flex items-center justify-center">
        {/* Left Navigation Arrow positioned right beside the active card */}
        <button
          type="button"
          disabled={activeIdx <= 0}
          onClick={() => scrollToCard(activeIdx - 1)}
          aria-label="Previous mode"
          style={buildSpiritTileButtonStyle('phitakhon', { lipPx: 4 })}
          className={`absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-[14px] text-amber-100 flex items-center justify-center hover:brightness-115 active:translate-y-[calc(-50%+2px)] transition-all duration-150 cursor-pointer ${
            activeIdx <= 0 ? 'opacity-20 pointer-events-none' : 'opacity-100'
          }`}
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* Right Navigation Arrow positioned right beside the active card */}
        <button
          type="button"
          disabled={activeIdx >= modes.length - 1}
          onClick={() => scrollToCard(activeIdx + 1)}
          aria-label="Next mode"
          style={buildSpiritTileButtonStyle('phitakhon', { lipPx: 4 })}
          className={`absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-[14px] text-amber-100 flex items-center justify-center hover:brightness-115 active:translate-y-[calc(-50%+2px)] transition-all duration-150 cursor-pointer ${
            activeIdx >= modes.length - 1 ? 'opacity-20 pointer-events-none' : 'opacity-100'
          }`}
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Horizontal Scroll-Snap Carousel Track */}
        <div
          ref={trackRef}
          className="w-full flex items-center gap-4 overflow-x-auto snap-x snap-mandatory px-[13%] py-3 no-scrollbar"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          {modes.map((mode, idx) => {
            const isActive = activeIdx === idx;
            const accent = TILE_ACCENT_COLORS[mode.accentTile];
            const leftAccent = TILE_ACCENT_COLORS[mode.leftFlankTile];
            const rightAccent = TILE_ACCENT_COLORS[mode.rightFlankTile];
            const lowHeartHighlight = mode.id === 'endless' && hearts <= 0;

            return (
              <div
                key={mode.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                className="shrink-0 snap-center w-[74vw] max-w-[292px]"
              >
                {/* Giant Tactile 3D Spirit Tile Card */}
                <div
                  role="button"
                  tabIndex={0}
                  aria-disabled={isBusy}
                  onClick={() => {
                    if (isBusy) return;
                    if (!isActive) {
                      scrollToCard(idx);
                    } else {
                      mode.onSelect();
                    }
                  }}
                  onKeyDown={(e) => {
                    if (isBusy) return;
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      if (!isActive) scrollToCard(idx);
                      else mode.onSelect();
                    }
                  }}
                  style={{
                    background: `linear-gradient(180deg, ${accent.bgTop} 0%, ${accent.bgBottom} 100%)`,
                    borderTop: `2.5px solid ${lowHeartHighlight ? '#fde047' : accent.rim}`,
                    borderLeft: `2px solid ${lowHeartHighlight ? '#fde047' : accent.rim}`,
                    borderRight: `2px solid ${lowHeartHighlight ? '#fde047' : accent.rim}`,
                    borderBottom: `8px solid ${accent.edgeBottom}`,
                    boxShadow: isActive
                      ? `0 20px 42px rgba(5,2,14,0.78), 0 0 28px ${accent.glow}, inset 0 1px 0 rgba(255,255,255,0.28)`
                      : `0 10px 24px rgba(5,2,14,0.58), inset 0 1px 0 rgba(255,255,255,0.14)`,
                  }}
                  className={`relative w-full aspect-[3/4.15] max-h-[60dvh] rounded-[28px] overflow-hidden transition-all duration-200 ease-out cursor-pointer select-none flex flex-col justify-between p-4 ${
                    isActive ? 'scale-100 opacity-100' : 'scale-[0.91] opacity-60'
                  }`}
                >
                  {/* Soft Radial Spirit Tile Glow & Subtle Corner Thai Filigree Lines */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background: `radial-gradient(circle at 50% 31%, ${accent.aura} 0%, transparent 62%)`,
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-2.5 rounded-[20px] border border-white/10"
                  />

                  {/* Top Showcase Zone: Tactile Fanned Spirit Tile Trio matching the game tiles */}
                  <div className="relative z-10 flex-1 flex items-center justify-center pt-2 pb-1">
                    <div className="relative flex items-center justify-center">
                      {/* Left Flank Spirit Tile */}
                      <div
                        style={{
                          background: `linear-gradient(180deg, ${leftAccent.bgTop} 0%, ${leftAccent.bgBottom} 100%)`,
                          borderTop: `2px solid ${leftAccent.rim}`,
                          borderLeft: `1.5px solid ${leftAccent.rim}`,
                          borderRight: `1.5px solid ${leftAccent.rim}`,
                          borderBottom: `4.5px solid ${leftAccent.edgeBottom}`,
                          boxShadow: `0 8px 18px rgba(4,2,10,0.68), 0 0 12px ${leftAccent.glow}`,
                        }}
                        className="w-[62px] h-[68px] rounded-2xl p-1 -mr-4 -rotate-12 translate-y-2 flex items-center justify-center shrink-0"
                      >
                        <TileIcon
                          type={mode.leftFlankTile}
                          className="w-full h-full rounded-[10px]"
                        />
                      </div>

                      {/* Center Hero Spirit Tile / Chibi Emblem */}
                      <div
                        style={{
                          background: `linear-gradient(180deg, ${accent.bgTop} 0%, ${accent.bgBottom} 100%)`,
                          borderTop: `2.5px solid ${accent.rim}`,
                          borderLeft: `2px solid ${accent.rim}`,
                          borderRight: `2px solid ${accent.rim}`,
                          borderBottom: `6px solid ${accent.edgeBottom}`,
                          boxShadow: `0 14px 28px rgba(4,2,10,0.78), 0 0 26px ${accent.glow}`,
                        }}
                        className="relative z-10 w-[98px] h-[106px] rounded-[22px] p-1.5 -translate-y-1 flex items-center justify-center shrink-0"
                      >
                        {mode.centerTile ? (
                          <TileIcon
                            type={mode.centerTile}
                            className="w-full h-full rounded-[14px]"
                          />
                        ) : (
                          <StatusEmblem
                            kind={mode.centerEmblem ?? 'endless'}
                            className="w-full h-full rounded-[14px]"
                          />
                        )}
                      </div>

                      {/* Right Flank Spirit Tile */}
                      <div
                        style={{
                          background: `linear-gradient(180deg, ${rightAccent.bgTop} 0%, ${rightAccent.bgBottom} 100%)`,
                          borderTop: `2px solid ${rightAccent.rim}`,
                          borderLeft: `1.5px solid ${rightAccent.rim}`,
                          borderRight: `1.5px solid ${rightAccent.rim}`,
                          borderBottom: `4.5px solid ${rightAccent.edgeBottom}`,
                          boxShadow: `0 8px 18px rgba(4,2,10,0.68), 0 0 12px ${rightAccent.glow}`,
                        }}
                        className="w-[62px] h-[68px] rounded-2xl p-1 -ml-4 rotate-12 translate-y-2 flex items-center justify-center shrink-0"
                      >
                        <TileIcon
                          type={mode.rightFlankTile}
                          className="w-full h-full rounded-[10px]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Subtle Hairline Divider */}
                  <div className="relative z-10 h-px w-full bg-gradient-to-r from-transparent via-white/18 to-transparent my-2" />

                  {/* Bottom Text & Play CTA Zone */}
                  <div className="relative z-10 flex flex-col gap-1.5 text-center">
                    <div
                      className={`text-[11px] font-semibold truncate tabular-nums ${mode.accentTextClass}`}
                    >
                      {mode.meta}
                    </div>

                    <h2 className="font-display text-2xl font-bold text-amber-50 leading-tight">
                      {mode.title}
                    </h2>

                    <p className="text-xs text-purple-100/80 leading-relaxed line-clamp-3 min-h-[3.4rem]">
                      {mode.description}
                    </p>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (isBusy) return;
                        mode.onSelect();
                      }}
                      className={`mt-1.5 w-full min-h-[46px] rounded-2xl border border-b-[4px] font-bold text-sm flex items-center justify-center gap-2 transition hover:brightness-105 active:translate-y-[1px] cursor-pointer whitespace-nowrap shadow-md ${mode.ctaClass}`}
                    >
                      <Play className="w-4 h-4 fill-current shrink-0" />
                      <span>{t.playBtn}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Clean Bottom Mode Dots & Quick-Jump Labels */}
      <footer className="shrink-0 px-4 pt-1 pb-[max(1.25rem,env(safe-area-inset-bottom))] flex flex-col items-center gap-2.5">
        <div className="flex items-center gap-1.5">
          {modes.map((m, idx) => {
            const selected = activeIdx === idx;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => scrollToCard(idx)}
                aria-label={m.title}
                className={`h-2 rounded-full transition-all duration-200 cursor-pointer ${
                  selected
                    ? 'w-7 bg-amber-300'
                    : 'w-2 bg-purple-200/30 hover:bg-purple-200/55'
                }`}
              />
            );
          })}
        </div>

        <div className="flex items-center justify-center gap-3.5 text-xs font-semibold">
          {modes.map((m, idx) => (
            <button
              key={m.id}
              type="button"
              onClick={() => scrollToCard(idx)}
              className={`py-1 transition cursor-pointer whitespace-nowrap ${
                activeIdx === idx
                  ? 'text-amber-200 underline underline-offset-4 decoration-amber-300/80'
                  : 'text-purple-200/55 hover:text-purple-100'
              }`}
            >
              {m.title}
            </button>
          ))}
        </div>
      </footer>
    </div>
  );
};
