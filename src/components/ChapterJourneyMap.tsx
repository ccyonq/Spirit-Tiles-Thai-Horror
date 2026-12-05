import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Gift,
  Lock,
  Navigation,
  Star,
} from 'lucide-react';
import { getChapterTitle, i18n, type Lang } from '../i18n';
import { TileIcon } from '../tileArt';
import type { PlayerProgress } from '../firebase';

import biomeTempleImg from '../assets/images/biome_abandoned_temple_1796458176580.jpg';
import biomeBanyanImg from '../assets/images/biome_banyan_grove_1796458177114.jpg';
import biomeCrematoriumImg from '../assets/images/biome_crematorium_mist_1796458176790.jpg';
import biomeShrineImg from '../assets/images/biome_midnight_shrine_1796458176641.jpg';
import biomeEclipseImg from '../assets/images/biome_eclipse_realms_1796458176494.jpg';

export interface ChapterJourneyMapProps {
  lang: Lang;
  progress: PlayerProgress;
  onSelectLevel: (level: number) => void;
  onClaimChapterChest: (chapter: number) => void;
  onBack: () => void;
  topBar: React.ReactNode;
}

interface BiomeVisual {
  image: string;
  alt: string;
  fallbackGradient: string;
  seamColor: string;
  accentTint: string;
}

const CHAPTER_BIOMES: BiomeVisual[] = [
  {
    image: biomeTempleImg,
    alt: 'Abandoned Temple moonlit stone courtyard',
    fallbackGradient: 'linear-gradient(180deg, #1d1824 0%, #261e29 50%, #1c1822 100%)',
    seamColor: '#1a1620',
    accentTint: 'rgba(217, 193, 152, 0.22)',
  },
  {
    image: biomeBanyanImg,
    alt: 'Forbidden Banyan Grove misty ancient forest',
    fallbackGradient: 'linear-gradient(180deg, #11201d 0%, #172b26 50%, #131f1e 100%)',
    seamColor: '#121e1c',
    accentTint: 'rgba(148, 198, 174, 0.2)',
  },
  {
    image: biomeCrematoriumImg,
    alt: 'Old Crematorium foggy twilight hillside',
    fallbackGradient: 'linear-gradient(180deg, #191d26 0%, #242934 50%, #191c24 100%)',
    seamColor: '#181b23',
    accentTint: 'rgba(186, 196, 212, 0.2)',
  },
  {
    image: biomeShrineImg,
    alt: 'Midnight Shrine lantern-lit wooden sanctuary',
    fallbackGradient: 'linear-gradient(180deg, #1c1528 0%, #271c36 50%, #1a1426 100%)',
    seamColor: '#191324',
    accentTint: 'rgba(214, 179, 154, 0.22)',
  },
  {
    image: biomeEclipseImg,
    alt: 'Eclipse of Three Realms moonlit mountain ridges',
    fallbackGradient: 'linear-gradient(180deg, #1d141d 0%, #2c1b23 50%, #1b131b 100%)',
    seamColor: '#19121a',
    accentTint: 'rgba(224, 186, 148, 0.24)',
  },
];

// Virtual SVG coordinates for each 10-level chapter section
const VIEW_W = 360;
const CHAPTER_H = 960;
const TOP_PAD = 112;
const BOTTOM_PAD = 76;
const LEVEL_STEP_Y = (CHAPTER_H - TOP_PAD - BOTTOM_PAD) / 9; // ~85.78px vertical rhythm

// Organic winding S-curve horizontal percentages (0..100) from bottom (index 0) to top (index 9).
// Even chapters mirror horizontally so the entry/exit seam at x=50% connects smoothly with matching slope!
const BASE_X_PCT = [38, 24, 27, 46, 68, 76, 66, 44, 26, 35];

interface Point2D {
  x: number;
  y: number;
}

function getChapterNodes(chapter: number) {
  const isMirrored = chapter % 2 === 0;
  const startLvl = (chapter - 1) * 10 + 1;

  return Array.from({ length: 10 }, (_, idx) => {
    const rawPct = BASE_X_PCT[idx];
    const xPct = isMirrored ? 100 - rawPct : rawPct;
    const x = (xPct / 100) * VIEW_W;
    // idx 0 = bottom of chapter, idx 9 = top of chapter (scroll UP to climb!)
    const y = CHAPTER_H - BOTTOM_PAD - idx * LEVEL_STEP_Y;
    return {
      level: startLvl + idx,
      idx,
      xPct,
      x,
      y,
    };
  });
}

/**
 * Converts a Catmull-Rom segment between p1 and p2 (using neighbors p0, p3)
 * into an exact cubic Bezier SVG path segment for organic, natural curves.
 */
function buildCatmullRomSegment(p0: Point2D, p1: Point2D, p2: Point2D, p3: Point2D): string {
  const tension = 6;
  const c1x = p1.x + (p2.x - p0.x) / tension;
  const c1y = p1.y + (p2.y - p0.y) / tension;
  const c2x = p2.x - (p3.x - p1.x) / tension;
  const c2y = p2.y - (p3.y - p1.y) / tension;
  return `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
}

function buildFullCurvePath(points: Point2D[]): string {
  if (points.length < 2) return '';
  const parts: string[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const seg = buildCatmullRomSegment(p0, p1, p2, p3);
    if (i === 0) {
      parts.push(seg);
    } else {
      // Strip leading `M x y ` so it forms one continuous SVG path
      parts.push(seg.replace(/^M\s+[\d.-]+\s+[\d.-]+\s+/, ''));
    }
  }
  return parts.join(' ');
}

export const ChapterJourneyMap: React.FC<ChapterJourneyMapProps> = ({
  lang,
  progress,
  onSelectLevel,
  onClaimChapterChest,
  topBar,
}) => {
  const t = i18n[lang];
  const maxChapter = Math.max(5, Math.ceil((progress.highestLevel + 2) / 10));
  const playerChapter = Math.min(maxChapter, Math.max(1, Math.ceil(progress.currentLevel / 10)));

  const [activeChapter, setActiveChapter] = useState<number>(playerChapter);
  const [chestToast, setChestToast] = useState<string | null>(null);
  const [showLocateBtn, setShowLocateBtn] = useState<boolean>(false);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const chapterRefs = useRef<Record<number, HTMLElement | null>>({});
  const currentNodeRef = useRef<HTMLButtonElement | null>(null);
  const chestToastTimerRef = useRef<number | null>(null);
  const didInitialScrollRef = useRef<boolean>(false);

  // Chapters ordered top-to-bottom: [maxChapter, ..., 2, 1] so Level 1 is at the bottom
  // and scrolling UP naturally ascends through higher chapters and biomes.
  const chaptersTopToBottom = useMemo(
    () => Array.from({ length: maxChapter }, (_, idx) => maxChapter - idx),
    [maxChapter]
  );

  const chaptersAsc = useMemo(
    () => Array.from({ length: maxChapter }, (_, idx) => idx + 1),
    [maxChapter]
  );

  useEffect(() => {
    return () => {
      if (chestToastTimerRef.current !== null) {
        window.clearTimeout(chestToastTimerRef.current);
      }
    };
  }, []);

  const scrollToPlayer = useCallback((behavior: ScrollBehavior = 'smooth') => {
    const node = currentNodeRef.current;
    if (!node) return;
    node.scrollIntoView({ block: 'center', behavior });
  }, []);

  const scrollToChapter = useCallback((chapter: number) => {
    setActiveChapter(chapter);
    const el = chapterRefs.current[chapter];
    if (!el) return;
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, []);

  // Automatically center the player's current location on first mount
  useEffect(() => {
    if (didInitialScrollRef.current) return;
    didInitialScrollRef.current = true;
    const raf = window.requestAnimationFrame(() => {
      scrollToPlayer('auto');
    });
    return () => window.cancelAnimationFrame(raf);
  }, [scrollToPlayer]);

  // Track which chapter is currently centered in view and whether the player pin is off-screen
  useEffect(() => {
    const scroller = scrollContainerRef.current;
    if (!scroller) return;

    let rafId: number | null = null;
    const updateScrollIndicators = () => {
      rafId = null;
      const scrollerRect = scroller.getBoundingClientRect();
      const centerY = scrollerRect.top + scrollerRect.height * 0.5;

      let closestCh = playerChapter;
      let minDist = Number.POSITIVE_INFINITY;
      for (const ch of chaptersAsc) {
        const el = chapterRefs.current[ch];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const chCenter = rect.top + rect.height * 0.5;
        const dist = Math.abs(chCenter - centerY);
        if (dist < minDist) {
          minDist = dist;
          closestCh = ch;
        }
      }
      setActiveChapter(closestCh);

      const node = currentNodeRef.current;
      if (node) {
        const nodeRect = node.getBoundingClientRect();
        const isVisible =
          nodeRect.bottom > scrollerRect.top + 36 && nodeRect.top < scrollerRect.bottom - 36;
        setShowLocateBtn(!isVisible);
      }
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateScrollIndicators);
    };

    scroller.addEventListener('scroll', handleScroll, { passive: true });
    updateScrollIndicators();

    return () => {
      scroller.removeEventListener('scroll', handleScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [chaptersAsc, playerChapter]);

  const handleClaim = (chapter: number, canClaim: boolean) => {
    if (!canClaim) return;
    onClaimChapterChest(chapter);
    setChestToast(t.chestRewardToast);
    if (chestToastTimerRef.current !== null) {
      window.clearTimeout(chestToastTimerRef.current);
    }
    chestToastTimerRef.current = window.setTimeout(() => {
      chestToastTimerRef.current = null;
      setChestToast(null);
    }, 2600);
  };

  return (
    <div className="relative z-10 flex-1 flex flex-col min-h-0 animate-fade-in">
      {topBar}

      {/* Compact Biome / Chapter Quick-Jump Strip + Locate Player Action */}
      <div className="shrink-0 px-3 py-2 bg-[#141118]/92 border-b border-stone-300/12 flex items-center gap-2">
        <div className="flex-1 min-w-0 flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          {chaptersAsc.map((ch) => {
            const isActive = activeChapter === ch;
            const hasPlayer = playerChapter === ch;
            return (
              <button
                key={ch}
                type="button"
                onClick={() => scrollToChapter(ch)}
                className={`relative min-h-[36px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 flex items-center gap-1.5 transition cursor-pointer ${
                  isActive
                    ? 'bg-stone-200/95 text-[#19161d] shadow-sm'
                    : 'bg-[#211d27]/90 text-stone-300/80 border border-stone-300/15 hover:bg-[#2c2633]'
                }`}
              >
                <span>
                  {t.chapterPrefix} {ch}
                </span>
                {hasPlayer && (
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isActive ? 'bg-amber-600' : 'bg-amber-300'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => scrollToPlayer('smooth')}
          aria-label={t.lbYou}
          title={`${t.lbYou} · ${t.level} ${progress.currentLevel}`}
          className="shrink-0 min-h-[36px] px-2.5 rounded-xl bg-[#241f2a] hover:bg-[#312a38] border border-amber-200/35 text-amber-100 text-[11px] font-semibold flex items-center gap-1.5 transition active:scale-95 cursor-pointer"
        >
          <Navigation className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          <span className="tabular-nums">{progress.currentLevel}</span>
        </button>
      </div>

      {/* Floating Chest Reward Toast */}
      {chestToast && (
        <div className="pointer-events-none absolute top-[116px] inset-x-4 z-40 flex justify-center">
          <div className="px-4 py-2.5 rounded-2xl bg-[#162823]/95 border border-emerald-300/45 text-xs font-semibold text-emerald-100 shadow-lg text-center">
            {chestToast}
          </div>
        </div>
      )}

      {/* Vertical Upward-Scrolling Biome Journey Map */}
      <main
        ref={scrollContainerRef}
        className="relative flex-1 min-h-0 overflow-y-auto overflow-x-hidden bg-[#141118]"
      >
        <div className="relative w-full">
          {chaptersTopToBottom.map((chapter) => {
            const biome = CHAPTER_BIOMES[(chapter - 1) % CHAPTER_BIOMES.length];
            const nodes = getChapterNodes(chapter);
            const chapterStars = nodes.reduce(
              (sum, n) => sum + (progress.levelStars[String(n.level)] ?? 0),
              0
            );
            const chestClaimed = progress.claimedChapters.includes(chapter);
            const canClaimChest = chapterStars >= 15 && !chestClaimed;

            const hasPrevChapter = chapter > 1;
            const hasNextChapter = chapter < maxChapter;

            // Construct continuous spline points from bottom seam -> 10 level nodes -> top seam
            const bottomSeam: Point2D = { x: VIEW_W * 0.5, y: CHAPTER_H };
            const topSeam: Point2D = { x: VIEW_W * 0.5, y: 0 };

            const pathPoints: Point2D[] = [];
            if (hasPrevChapter) pathPoints.push(bottomSeam);
            for (const n of nodes) pathPoints.push({ x: n.x, y: n.y });
            if (hasNextChapter) pathPoints.push(topSeam);

            const fullRoadPath = buildFullCurvePath(pathPoints);

            // Build unlocked/traveled road segments separately so progress glows gently
            // in warm neutral sand/gold while future stretches stay soft muted stone.
            const unlockedSegments: string[] = [];
            const pointLevels: number[] = [];
            if (hasPrevChapter) pointLevels.push(nodes[0].level - 1);
            for (const n of nodes) pointLevels.push(n.level);
            if (hasNextChapter) pointLevels.push(nodes[nodes.length - 1].level + 1);

            for (let i = 0; i < pathPoints.length - 1; i++) {
              const segStartLvl = pointLevels[i];
              const segEndLvl = pointLevels[i + 1];
              if (segEndLvl <= progress.highestLevel && segStartLvl <= progress.highestLevel) {
                const p0 = pathPoints[Math.max(0, i - 1)];
                const p1 = pathPoints[i];
                const p2 = pathPoints[i + 1];
                const p3 = pathPoints[Math.min(pathPoints.length - 1, i + 2)];
                unlockedSegments.push(buildCatmullRomSegment(p0, p1, p2, p3));
              }
            }

            return (
              <section
                key={chapter}
                ref={(el) => {
                  chapterRefs.current[chapter] = el;
                }}
                style={{
                  height: `${CHAPTER_H}px`,
                  backgroundImage: biome.fallbackGradient,
                }}
                className="relative w-full select-none"
              >
                {/* Biome Painted Backdrop + Soft Seamless Edge Blending */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                  <img
                    src={biome.image}
                    alt={biome.alt}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center opacity-80"
                  />
                  {/* Balanced atmospheric scrim so the natural path, dots, and stars stay crisp */}
                  <div
                    className="absolute inset-0"
                    style={{
                      background: `linear-gradient(180deg, ${biome.seamColor} 0%, rgba(16,14,20,0.44) 11%, rgba(16,14,20,0.34) 50%, rgba(16,14,20,0.46) 89%, ${biome.seamColor} 100%)`,
                    }}
                  />
                  {/* Gentle warm vignette around edges */}
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(ellipse at 50% 50%, transparent 45%, rgba(12,10,16,0.52) 100%)',
                    }}
                  />
                </div>

                {/* Sticky Compact Chapter Crest & 15-Star Offering Chest */}
                <div className="sticky top-2.5 z-20 px-3 pt-2.5 pointer-events-none">
                  <div
                    className="pointer-events-auto rounded-2xl bg-[#19161e]/84 backdrop-blur-md border border-stone-200/18 px-3 py-2 flex items-center justify-between gap-2.5 shadow-[0_6px_20px_rgba(0,0,0,0.45)]"
                    style={{
                      boxShadow: `0 6px 20px rgba(0,0,0,0.45), inset 0 1px 0 ${biome.accentTint}`,
                    }}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-stone-300/75 shrink-0">
                          {t.chapterPrefix} {chapter}
                        </span>
                        <span className="text-stone-400/40">·</span>
                        <span className="text-xs font-bold text-stone-100 truncate">
                          {getChapterTitle(chapter, lang)}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-amber-200/90 tabular-nums mt-0.5">
                        <Star className="w-3 h-3 text-amber-300 fill-amber-300 shrink-0" />
                        <span className="font-semibold">{chapterStars}/30</span>
                        <span className="text-stone-400/50">·</span>
                        <span className="text-stone-300/70 truncate">{t.chapterStarsReq}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleClaim(chapter, canClaimChest)}
                      disabled={!canClaimChest}
                      className={`min-h-[36px] px-3 rounded-xl text-[11px] font-bold flex items-center gap-1.5 shrink-0 whitespace-nowrap transition ${
                        chestClaimed
                          ? 'bg-emerald-950/80 text-emerald-200/90 border border-emerald-400/30 cursor-default'
                          : canClaimChest
                            ? 'bg-amber-300 hover:bg-amber-200 text-[#1b1409] border border-amber-100/70 shadow-[0_0_14px_rgba(251,191,36,0.35)] cursor-pointer active:scale-95'
                            : 'bg-[#231f2a]/85 text-stone-400/60 border border-stone-300/12 cursor-not-allowed'
                      }`}
                    >
                      <Gift className="w-3.5 h-3.5 shrink-0" />
                      <span>{chestClaimed ? t.chestClaimed : t.claimChest}</span>
                    </button>
                  </div>
                </div>

                {/* Natural Neutral Curved Winding Road (SVG) */}
                <svg
                  viewBox={`0 0 ${VIEW_W} ${CHAPTER_H}`}
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full pointer-events-none z-10"
                >
                  {/* Soft earthen shadow beneath the winding trail */}
                  <path
                    d={fullRoadPath}
                    fill="none"
                    stroke="rgba(12, 10, 15, 0.56)"
                    strokeWidth={22}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* Base neutral stone footpath */}
                  <path
                    d={fullRoadPath}
                    fill="none"
                    stroke="rgba(222, 215, 206, 0.30)"
                    strokeWidth={11}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* Subtle natural dotted pebble center line along entire road */}
                  <path
                    d={fullRoadPath}
                    fill="none"
                    stroke="rgba(244, 239, 231, 0.36)"
                    strokeWidth={2.2}
                    strokeLinecap="round"
                    strokeDasharray="2 10"
                  />

                  {/* Warm stone-sand lit path along unlocked / traveled segments */}
                  {unlockedSegments.map((d, segIdx) => (
                    <g key={segIdx}>
                      <path
                        d={d}
                        fill="none"
                        stroke="rgba(235, 214, 179, 0.58)"
                        strokeWidth={7.5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d={d}
                        fill="none"
                        stroke="rgba(255, 249, 238, 0.72)"
                        strokeWidth={2.2}
                        strokeLinecap="round"
                        strokeDasharray="3 9"
                      />
                    </g>
                  ))}
                </svg>

                {/* Circular Level Dots, Stars, and Player Current Marker */}
                <div className="absolute inset-0 z-10">
                  {nodes.map((node) => {
                    const unlocked = node.level <= progress.highestLevel;
                    const stars = progress.levelStars[String(node.level)] ?? 0;
                    const isCurrent = node.level === progress.currentLevel;
                    const isCleared = stars > 0;

                    return (
                      <div
                        key={node.level}
                        style={{
                          left: `${node.xPct}%`,
                          top: `${node.y}px`,
                        }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
                      >
                        {/* Player Current Location Pin above active node */}
                        {isCurrent && (
                          <div className="pointer-events-none absolute bottom-[calc(100%+7px)] left-1/2 -translate-x-1/2 flex flex-col items-center z-30">
                            <div className="flex items-center gap-1.5 pl-1 pr-2 py-1 rounded-full bg-[#1e1a24]/95 border border-amber-200/80 shadow-[0_6px_18px_rgba(0,0,0,0.65)] whitespace-nowrap">
                              <div className="w-6 h-6 rounded-full bg-[#2c2535] border border-amber-200/50 flex items-center justify-center overflow-hidden shrink-0">
                                <TileIcon
                                  type={progress.avatarBadge}
                                  className="w-5 h-5 rounded-full"
                                />
                              </div>
                              <span className="text-[10px] font-bold tracking-wide text-amber-100">
                                {t.lbYou}
                              </span>
                            </div>
                            {/* Pin pointer tail */}
                            <div className="w-2.5 h-2.5 -mt-1.5 rotate-45 bg-[#1e1a24] border-r border-b border-amber-200/80" />
                          </div>
                        )}

                        {/* Circular Level Dot Button (>= 44px touch target) */}
                        <button
                          ref={isCurrent ? currentNodeRef : undefined}
                          type="button"
                          disabled={!unlocked}
                          onClick={() => onSelectLevel(node.level)}
                          aria-label={`${t.level} ${node.level}${isCurrent ? ` (${t.lbYou})` : ''}`}
                          className={`relative rounded-full flex items-center justify-center transition active:scale-95 ${
                            isCurrent
                              ? 'w-[52px] h-[52px] bg-gradient-to-b from-[#3d3229] to-[#231d19] border-[2.5px] border-amber-200 text-amber-50 shadow-[0_0_0_5px_rgba(245,222,179,0.22),0_8px_18px_rgba(0,0,0,0.65)] cursor-pointer hover:brightness-110'
                              : unlocked
                                ? isCleared
                                  ? 'w-12 h-12 bg-gradient-to-b from-[#2f2b34] to-[#1e1b23] border-2 border-stone-200/70 text-stone-50 shadow-[0_5px_14px_rgba(0,0,0,0.58)] cursor-pointer hover:border-amber-200/80 hover:brightness-110'
                                  : 'w-12 h-12 bg-gradient-to-b from-[#2b2730] to-[#1b1820] border-2 border-stone-300/45 text-stone-100 shadow-[0_5px_14px_rgba(0,0,0,0.55)] cursor-pointer hover:border-stone-200/75'
                                : 'w-11 h-11 bg-[#18151d]/82 border border-stone-400/25 text-stone-400/55 shadow-[0_3px_10px_rgba(0,0,0,0.45)] cursor-not-allowed'
                          }`}
                        >
                          {unlocked ? (
                            <span
                              className={`font-bold tabular-nums leading-none ${
                                isCurrent ? 'text-[15px]' : 'text-sm'
                              }`}
                            >
                              {node.level}
                            </span>
                          ) : (
                            <div className="flex flex-col items-center justify-center leading-none gap-0.5">
                              <Lock className="w-2.5 h-2.5 text-stone-400/55" />
                              <span className="text-[10px] font-semibold tabular-nums">
                                {node.level}
                              </span>
                            </div>
                          )}
                        </button>

                        {/* 3-Star Row Directly Beneath Each Unlocked Dot */}
                        {unlocked && (
                          <div className="mt-1 px-1.5 py-0.5 rounded-full bg-[#121016]/78 border border-stone-200/12 flex items-center gap-0.5 shadow-sm pointer-events-none">
                            {[1, 2, 3].map((s) => (
                              <Star
                                key={s}
                                className={`w-2.5 h-2.5 ${
                                  s === 2 ? '-translate-y-[1px]' : ''
                                } ${
                                  s <= stars
                                    ? 'text-amber-300 fill-amber-300'
                                    : 'text-stone-500/40'
                                }`}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>

        {/* Safe-area bottom breathing space under Level 1 */}
        <div className="h-[max(1.5rem,env(safe-area-inset-bottom))] bg-[#1a1620]" />
      </main>

      {/* Floating Quick Return-to-Player Pill when scrolled away */}
      {showLocateBtn && (
        <button
          type="button"
          onClick={() => scrollToPlayer('smooth')}
          className="absolute right-4 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-30 min-h-[42px] px-3.5 rounded-full bg-[#1e1a24]/92 hover:bg-[#2a2433] border border-amber-200/55 text-amber-100 text-xs font-bold flex items-center gap-2 shadow-[0_8px_22px_rgba(0,0,0,0.6)] transition active:scale-95 cursor-pointer"
        >
          <div className="w-5 h-5 rounded-full bg-[#2c2535] border border-amber-200/45 flex items-center justify-center overflow-hidden shrink-0">
            <TileIcon type={progress.avatarBadge} className="w-4 h-4 rounded-full" />
          </div>
          <span>
            {t.lbYou} · {t.level} {progress.currentLevel}
          </span>
        </button>
      )}
    </div>
  );
};
