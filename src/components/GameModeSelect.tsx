import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import { getChapterTitle, i18n, type Lang } from '../i18n';
import type { PlayerProgress } from '../firebase';
import { audioEngine, triggerHaptic } from '../audio';
import { TILE_ACCENT_COLORS, TileIcon, type TileType } from '../tileArt';
import { formatDurationMs } from './PortraitScreens';

import modeCampaignImg from '../assets/images/chibi_mode_campaign_1796466429519.jpg';
import modeEndlessImg from '../assets/images/chibi_mode_endless_1796466431837.jpg';
import modeChallengeImg from '../assets/images/chibi_mode_challenge_1796466434166.jpg';
import modePvpImg from '../assets/images/chibi_mode_pvp_1796466434193.jpg';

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

interface PortraitModeCard {
  id: 'campaign' | 'endless' | 'challenge' | 'pvp';
  tileType: TileType;
  title: string;
  meta: string;
  description: string;
  image: string;
  alt: string;
  accentTextClass: string;
  ctaBg: string;
  ctaTextClass: string;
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

  const modes: PortraitModeCard[] = [
    {
      id: 'campaign',
      tileType: 'sanphraphum',
      title: t.modeCampaignTitle,
      meta: `${t.chapterPrefix} ${currentChapter}: ${chapterTitle} · ${t.level} ${progress.currentLevel}`,
      description: t.modeCampaignDesc,
      image: modeCampaignImg,
      alt: `${chapterTitle} — chibi Thai spirit traveler holding a golden lantern on a moonlit temple stairway`,
      accentTextClass: 'text-amber-300',
      ctaBg: 'linear-gradient(180deg, #fef08a 0%, #f59e0b 55%, #b45309 100%)',
      ctaTextClass: 'text-[#1b0f03]',
      onSelect: onSelectCampaign,
    },
    {
      id: 'endless',
      tileType: 'krasue',
      title: t.modeEndlessTitle,
      meta: t.endlessNoHeartsTag,
      description: t.modeEndlessDesc,
      image: modeEndlessImg,
      alt: 'Serene chibi Thai lotus spirit meditating on a lily pad with sleepy ghost wisps',
      accentTextClass: 'text-emerald-300',
      ctaBg: 'linear-gradient(180deg, #a7f3d0 0%, #10b981 55%, #047857 100%)',
      ctaTextClass: 'text-[#042118]',
      onSelect: onSelectEndless,
    },
    {
      id: 'challenge',
      tileType: 'phitakhon',
      title: t.modeChallengeTitle,
      meta: hasTodayBest
        ? `${t.dailyModeDesc} · ${t.dailyBestLabel} ${formatDurationMs(progress.dailyBestTimeMs)}`
        : `${t.dailyShrineSub} · ${hearts}/${maxHearts} ♥`,
      description: t.modeChallengeDesc,
      image: modeChallengeImg,
      alt: 'Playful chibi Phi Ta Khon festival trickster conjuring spirit tiles and a golden hourglass',
      accentTextClass: 'text-purple-200',
      ctaBg: 'linear-gradient(180deg, #e9d5ff 0%, #a855f7 55%, #6b21a8 100%)',
      ctaTextClass: 'text-white',
      onSelect: onSelectChallenge,
    },
    {
      id: 'pvp',
      tileType: 'crow',
      title: t.modePvpTitle,
      meta: t.pvpMenuSub,
      description: t.modePvpDesc,
      image: modePvpImg,
      alt: 'Two rival chibi Thai spirit duelists clashing with glowing spirit tiles under a red moon',
      accentTextClass: 'text-rose-200',
      ctaBg: 'linear-gradient(180deg, #fda4af 0%, #e11d48 55%, #9f1239 100%)',
      ctaTextClass: 'text-white',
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

  const activePalette = TILE_ACCENT_COLORS[modes[activeIdx]?.tileType ?? 'sanphraphum'];

  return (
    <div className="relative z-10 flex-1 flex flex-col min-h-0 animate-fade-in bg-[#0b0814]/94">
      {topBar}

      {/* Quiet Mode Header */}
      <div className="shrink-0 px-5 pt-3 pb-1 flex items-center justify-between gap-2 text-xs text-stone-300/80">
        <span className="truncate">{t.selectModeSub}</span>
        <span
          className="font-mono text-[11px] font-bold tabular-nums shrink-0 transition-colors"
          style={{ color: activePalette.rim }}
        >
          {activeIdx + 1} / {modes.length}
        </span>
      </div>

      {/* Spirit-Tile Portrait Mode Carousel with Side Arrows Next to Card */}
      <main className="relative flex-1 min-h-0 flex items-center justify-center">
        {/* Left Navigation Arrow beside active tile card */}
        <button
          type="button"
          disabled={activeIdx <= 0}
          onClick={() => scrollToCard(activeIdx - 1)}
          aria-label="Previous mode"
          style={{
            borderColor: activePalette.rim,
            borderBottomColor: activePalette.edgeBottom,
            boxShadow: `0 8px 20px rgba(0,0,0,0.72), 0 0 14px ${activePalette.aura}`,
          }}
          className={`absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-2xl bg-[#110c1e]/92 hover:bg-[#1c1532] backdrop-blur-md border-2 border-b-[4px] text-amber-50 flex items-center justify-center transition-all duration-150 active:scale-90 cursor-pointer ${
            activeIdx <= 0 ? 'opacity-20 pointer-events-none' : 'opacity-100'
          }`}
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* Right Navigation Arrow beside active tile card */}
        <button
          type="button"
          disabled={activeIdx >= modes.length - 1}
          onClick={() => scrollToCard(activeIdx + 1)}
          aria-label="Next mode"
          style={{
            borderColor: activePalette.rim,
            borderBottomColor: activePalette.edgeBottom,
            boxShadow: `0 8px 20px rgba(0,0,0,0.72), 0 0 14px ${activePalette.aura}`,
          }}
          className={`absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-2xl bg-[#110c1e]/92 hover:bg-[#1c1532] backdrop-blur-md border-2 border-b-[4px] text-amber-50 flex items-center justify-center transition-all duration-150 active:scale-90 cursor-pointer ${
            activeIdx >= modes.length - 1 ? 'opacity-20 pointer-events-none' : 'opacity-100'
          }`}
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Horizontal Scroll-Snap Carousel Track */}
        <div
          ref={trackRef}
          className="w-full flex items-center gap-3.5 overflow-x-auto snap-x snap-mandatory px-[13%] py-3 no-scrollbar"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          {modes.map((mode, idx) => {
            const isActive = activeIdx === idx;
            const palette = TILE_ACCENT_COLORS[mode.tileType];
            return (
              <div
                key={mode.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                className="shrink-0 snap-center w-[74vw] max-w-[300px]"
              >
                {/* Authentic Spirit-Tile Physical 3D Frame */}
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
                    borderColor: isActive ? palette.rim : 'rgba(255,255,255,0.16)',
                    borderBottomColor: isActive ? palette.edgeBottom : '#07040e',
                    background: `linear-gradient(180deg, ${palette.bgTop} 0%, ${palette.bgBottom} 100%)`,
                    boxShadow: isActive
                      ? `0 20px 44px rgba(0,0,0,0.82), 0 0 28px ${palette.glow}, inset 0 1px 0 rgba(255,255,255,0.38)`
                      : '0 8px 20px rgba(0,0,0,0.52)',
                  }}
                  className={`relative w-full aspect-[3/4.2] max-h-[62dvh] rounded-[26px] border-2 border-b-[7px] overflow-hidden transition-all duration-200 ease-out cursor-pointer select-none flex flex-col justify-between ${
                    isActive ? 'scale-100 opacity-100' : 'scale-[0.9] opacity-55'
                  }`}
                >
                  {/* Full-Bleed Portrait Chibi Mode Artwork */}
                  <img
                    src={mode.image}
                    alt={mode.alt}
                    loading="eager"
                    decoding="sync"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.style.opacity = '0';
                    }}
                    className={`absolute inset-0 w-full h-full object-cover object-top transition-transform duration-500 ease-out ${
                      isActive ? 'scale-[1.03]' : 'scale-100'
                    }`}
                  />

                  {/* Spirit-Tile Glossy Inner Double-Ring Bevel */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[6px] rounded-[20px] border"
                    style={{
                      borderColor: isActive
                        ? `${palette.rim}55`
                        : 'rgba(255,255,255,0.12)',
                      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.22)',
                    }}
                  />

                  {/* Smooth Dark Bottom Scrim preserving upper chibi portrait clarity */}
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background: `linear-gradient(180deg, rgba(10,8,18,0.06) 0%, rgba(10,8,18,0.04) 46%, ${palette.bgBottom}dc 69%, ${palette.bgBottom}fa 100%)`,
                    }}
                  />

                  {/* Top-Left Embossed Spirit Tile Medallion */}
                  <div className="relative z-10 p-3.5 flex items-start justify-between">
                    <div
                      className="w-12 h-12 rounded-2xl p-[3px] border-2 border-b-[4px] flex items-center justify-center shrink-0"
                      style={{
                        borderColor: palette.rim,
                        borderBottomColor: palette.edgeBottom,
                        background: `linear-gradient(180deg, ${palette.bgTop} 0%, ${palette.bgBottom} 100%)`,
                        boxShadow: `0 6px 16px rgba(0,0,0,0.68), 0 0 14px ${palette.glow}`,
                      }}
                    >
                      <TileIcon type={mode.tileType} className="w-full h-full rounded-[10px]" />
                    </div>
                  </div>

                  {/* Tile-Themed Portrait Card Content */}
                  <div className="relative z-10 p-4 pt-4 flex flex-col gap-1.5 text-left">
                    <div
                      className={`text-[11px] font-semibold truncate tabular-nums ${mode.accentTextClass}`}
                    >
                      {mode.meta}
                    </div>

                    <h2 className="font-display text-2xl font-bold text-amber-50 leading-tight drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]">
                      {mode.title}
                    </h2>

                    <p className="text-xs text-stone-100/88 leading-relaxed line-clamp-3 min-h-[3.3rem]">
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
                      style={{
                        background: mode.ctaBg,
                        borderBottomColor: palette.edgeBottom,
                        boxShadow: `0 8px 20px ${palette.aura}, inset 0 1px 0 rgba(255,255,255,0.65)`,
                      }}
                      className={`mt-2 w-full min-h-[46px] rounded-2xl border-b-[4px] font-display font-extrabold text-sm tracking-wider uppercase flex items-center justify-center gap-2 hover:brightness-110 active:translate-y-[1px] transition cursor-pointer whitespace-nowrap ${mode.ctaTextClass}`}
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

      {/* Bottom Mode Indicator Dots & Quick-Jump Labels */}
      <footer className="shrink-0 px-4 pt-1 pb-[max(1.25rem,env(safe-area-inset-bottom))] flex flex-col items-center gap-2.5">
        <div className="flex items-center gap-1.5">
          {modes.map((m, idx) => {
            const selected = activeIdx === idx;
            const dotPal = TILE_ACCENT_COLORS[m.tileType];
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => scrollToCard(idx)}
                aria-label={m.title}
                style={selected ? { backgroundColor: dotPal.rim } : undefined}
                className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                  selected
                    ? 'w-7 shadow-[0_0_8px_rgba(255,255,255,0.35)]'
                    : 'w-1.5 bg-stone-400/35 hover:bg-stone-300/60'
                }`}
              />
            );
          })}
        </div>

        <div className="flex items-center justify-center gap-3.5 text-xs font-semibold">
          {modes.map((m, idx) => {
            const selected = activeIdx === idx;
            const labelPal = TILE_ACCENT_COLORS[m.tileType];
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => scrollToCard(idx)}
                style={selected ? { color: labelPal.rim } : undefined}
                className={`py-1 transition cursor-pointer whitespace-nowrap ${
                  selected
                    ? 'underline underline-offset-4'
                    : 'text-stone-400/70 hover:text-stone-200'
                }`}
              >
                {m.title}
              </button>
            );
          })}
        </div>
      </footer>
    </div>
  );
};
