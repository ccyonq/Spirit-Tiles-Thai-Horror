import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Coins,
  Gift,
  Layers,
  Lock,
  Navigation,
  Package,
  Play,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { audioEngine, triggerHaptic } from '../audio';
import {
  calculateStageCoinReward,
  getLevelConfig,
  getStagePossibleDrops,
  type InventoryItemId,
} from '../game';
import { getChapterTitle, getLevelDisplayName, i18n, type Lang } from '../i18n';
import { ItemIcon, TileIcon } from '../tileArt';
import type { PlayerProgress } from '../firebase';

import biomeTempleImg from '../assets/images/biome_abandoned_temple_1796458176580.jpg';
import biomeBanyanImg from '../assets/images/biome_banyan_grove_1796458177114.jpg';
import biomeCrematoriumImg from '../assets/images/biome_crematorium_mist_1796458176790.jpg';
import biomeShrineImg from '../assets/images/biome_midnight_shrine_1796458176641.jpg';
import biomeEclipseImg from '../assets/images/biome_eclipse_realms_1796458176494.jpg';
import biomeHeavenImg from '../assets/images/biome_celestial_heaven_1796461413718.jpg';
import biomeUnderworldImg from '../assets/images/biome_astral_underworld_1796461413907.jpg';

export interface StageAdvanceAnim {
  fromLevel: number;
  toLevel: number;
}

export interface ChapterJourneyMapProps {
  lang: Lang;
  progress: PlayerProgress;
  advanceAnim?: StageAdvanceAnim | null;
  onAdvanceComplete?: (toLevel: number) => void;
  onAdvanceArrivalSound?: () => void;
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
  midScrimOpacity?: number;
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
  {
    image: biomeHeavenImg,
    alt: 'Celestial Cloud Heaven gilded Thai pavilions above the moon',
    fallbackGradient: 'linear-gradient(180deg, #1f2238 0%, #2e2f4d 50%, #1d1828 100%)',
    seamColor: '#1e1f33',
    accentTint: 'rgba(248, 227, 176, 0.28)',
    midScrimOpacity: 0.48,
  },
  {
    image: biomeUnderworldImg,
    alt: 'Naraka Spirit Abyss cosmic obsidian gates and ember lanterns',
    fallbackGradient: 'linear-gradient(180deg, #181115 0%, #2a1816 50%, #151018 100%)',
    seamColor: '#171116',
    accentTint: 'rgba(245, 169, 108, 0.26)',
    midScrimOpacity: 0.32,
  },
];

function getBiomeForChapter(chapter: number): BiomeVisual {
  if (chapter <= CHAPTER_BIOMES.length) {
    return CHAPTER_BIOMES[Math.max(0, chapter - 1)];
  }
  // Above Chapter 7, cycle strictly within the celestial/underworld cosmic realms
  // instead of regressing visually back down to Chapter 1's earthly temple.
  return CHAPTER_BIOMES[5 + ((chapter - 6) % 2)];
}

function formatStageTimer(totalSec: number): string {
  const s = Math.max(0, Math.round(totalSec));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function getDropCardAccentClass(itemId: InventoryItemId): string {
  if (itemId === 'potion') {
    return 'border-emerald-400/40 bg-[#0d1c1b]/92';
  }
  if (itemId === 'highPotion') {
    return 'border-fuchsia-400/45 bg-[#1b1029]/92';
  }
  return 'border-amber-200/22 bg-[#141024]/92';
}

function getDropRateTextClass(itemId: InventoryItemId): string {
  if (itemId === 'potion') return 'text-emerald-300';
  if (itemId === 'highPotion') return 'text-fuchsia-300';
  return 'text-amber-300';
}

// Virtual SVG coordinates for each 10-level chapter section
const VIEW_W = 360;
const CHAPTER_H = 960;
const TOP_PAD = 112;
const BOTTOM_PAD = 76;
const LEVEL_STEP_Y = (CHAPTER_H - TOP_PAD - BOTTOM_PAD) / 9;

// Organic winding S-curve horizontal percentages (0..100) from bottom (index 0) to top (index 9).
// Even chapters mirror horizontally so entry/exit seams at x=50% connect smoothly with matching tangent.
const BASE_X_PCT = [38, 24, 27, 46, 68, 76, 66, 44, 26, 35];

interface Point2D {
  x: number;
  y: number;
}

interface CubicSegment {
  p1: Point2D;
  c1: Point2D;
  c2: Point2D;
  p2: Point2D;
}

function getChapterNodes(chapter: number) {
  const isMirrored = chapter % 2 === 0;
  const startLvl = (chapter - 1) * 10 + 1;

  return Array.from({ length: 10 }, (_, idx) => {
    const rawPct = BASE_X_PCT[idx];
    const xPct = isMirrored ? 100 - rawPct : rawPct;
    const x = (xPct / 100) * VIEW_W;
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

function getCatmullRomCubic(p0: Point2D, p1: Point2D, p2: Point2D, p3: Point2D): CubicSegment {
  const tension = 6;
  return {
    p1,
    c1: {
      x: p1.x + (p2.x - p0.x) / tension,
      y: p1.y + (p2.y - p0.y) / tension,
    },
    c2: {
      x: p2.x - (p3.x - p1.x) / tension,
      y: p2.y - (p3.y - p1.y) / tension,
    },
    p2,
  };
}

function evalCubic(seg: CubicSegment, t: number): Point2D {
  const mt = 1 - t;
  const mt2 = mt * mt;
  const t2 = t * t;
  const a = mt2 * mt;
  const b = 3 * mt2 * t;
  const c = 3 * mt * t2;
  const d = t2 * t;
  return {
    x: a * seg.p1.x + b * seg.c1.x + c * seg.c2.x + d * seg.p2.x,
    y: a * seg.p1.y + b * seg.c1.y + c * seg.c2.y + d * seg.p2.y,
  };
}

function buildCatmullRomSegment(p0: Point2D, p1: Point2D, p2: Point2D, p3: Point2D): string {
  const seg = getCatmullRomCubic(p0, p1, p2, p3);
  return `M ${seg.p1.x.toFixed(1)} ${seg.p1.y.toFixed(1)} C ${seg.c1.x.toFixed(1)} ${seg.c1.y.toFixed(1)}, ${seg.c2.x.toFixed(1)} ${seg.c2.y.toFixed(1)}, ${seg.p2.x.toFixed(1)} ${seg.p2.y.toFixed(1)}`;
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
      parts.push(seg.replace(/^M\s+[\d.-]+\s+[\d.-]+\s+/, ''));
    }
  }
  return parts.join(' ');
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Builds the exact sequence of global-space cubic Bezier segments connecting `fromLevel` to `toLevel`,
 * matching the SVG winding curves identically (even across chapter biome seams).
 */
function buildGlobalAdvanceSegments(
  fromLevel: number,
  toLevel: number,
  maxChapter: number
): CubicSegment[] {
  const segments: CubicSegment[] = [];
  const step = toLevel >= fromLevel ? 1 : -1;
  const totalSteps = Math.abs(toLevel - fromLevel);

  for (let s = 0; s < totalSteps; s++) {
    const lvlA = fromLevel + s * step;
    const lvlB = lvlA + step;
    const lowLvl = Math.min(lvlA, lvlB);
    const highLvl = Math.max(lvlA, lvlB);
    const chLow = Math.ceil(lowLvl / 10);
    const chHigh = Math.ceil(highLvl / 10);

    const buildChapterPointsGlobal = (ch: number) => {
      const stackIdx = maxChapter - ch;
      const yOffset = stackIdx * CHAPTER_H;
      const hasPrev = ch > 1;
      const hasNext = ch < maxChapter;
      const nodes = getChapterNodes(ch);
      const pts: Point2D[] = [];
      const lvls: number[] = [];
      if (hasPrev) {
        pts.push({ x: VIEW_W * 0.5, y: yOffset + CHAPTER_H });
        lvls.push(nodes[0].level - 1);
      }
      for (const n of nodes) {
        pts.push({ x: n.x, y: yOffset + n.y });
        lvls.push(n.level);
      }
      if (hasNext) {
        pts.push({ x: VIEW_W * 0.5, y: yOffset });
        lvls.push(nodes[nodes.length - 1].level + 1);
      }
      return { pts, lvls };
    };

    if (chLow === chHigh) {
      const { pts, lvls } = buildChapterPointsGlobal(chLow);
      const idxA = lvls.indexOf(lvlA);
      const idxB = lvls.indexOf(lvlB);
      if (idxA >= 0 && idxB >= 0) {
        const iLow = Math.min(idxA, idxB);
        const p0 = pts[Math.max(0, iLow - 1)];
        const p1 = pts[iLow];
        const p2 = pts[iLow + 1];
        const p3 = pts[Math.min(pts.length - 1, iLow + 2)];
        const cubic = getCatmullRomCubic(p0, p1, p2, p3);
        if (step > 0) {
          segments.push(cubic);
        } else {
          segments.push({ p1: cubic.p2, c1: cubic.c2, c2: cubic.c1, p2: cubic.p1 });
        }
      }
    } else {
      // Cross-biome transition: lvlA (top of chLow) -> seam -> lvlB (bottom of chHigh)
      const lowData = buildChapterPointsGlobal(chLow);
      const highData = buildChapterPointsGlobal(chHigh);
      const iExit = lowData.pts.length - 2; // top node -> top seam
      const exitCubic = getCatmullRomCubic(
        lowData.pts[Math.max(0, iExit - 1)],
        lowData.pts[iExit],
        lowData.pts[iExit + 1],
        lowData.pts[iExit + 1]
      );
      const entryCubic = getCatmullRomCubic(
        highData.pts[0],
        highData.pts[0],
        highData.pts[1],
        highData.pts[Math.min(highData.pts.length - 1, 2)]
      );
      if (step > 0) {
        segments.push(exitCubic, entryCubic);
      } else {
        segments.push(
          { p1: entryCubic.p2, c1: entryCubic.c2, c2: entryCubic.c1, p2: entryCubic.p1 },
          { p1: exitCubic.p2, c1: exitCubic.c2, c2: exitCubic.c1, p2: exitCubic.p1 }
        );
      }
    }
  }

  return segments;
}

interface MovingMarkerState {
  xPct: number;
  globalY: number;
  hopY: number;
  scale: number;
  phase: 'depart' | 'moving' | 'arrived';
  trailPoints: Point2D[];
}

export const ChapterJourneyMap: React.FC<ChapterJourneyMapProps> = ({
  lang,
  progress,
  advanceAnim = null,
  onAdvanceComplete,
  onAdvanceArrivalSound,
  onSelectLevel,
  onClaimChapterChest,
  topBar,
}) => {
  const t = i18n[lang];
  const highestNeededLevel = Math.max(
    progress.highestLevel + 2,
    advanceAnim ? Math.max(advanceAnim.fromLevel, advanceAnim.toLevel) + 2 : 1
  );
  const maxChapter = Math.max(6, Math.ceil(highestNeededLevel / 10));
  const focusLevel = advanceAnim ? advanceAnim.fromLevel : progress.currentLevel;
  const playerChapter = Math.min(maxChapter, Math.max(1, Math.ceil(focusLevel / 10)));

  const [activeChapter, setActiveChapter] = useState<number>(playerChapter);
  const [chestToast, setChestToast] = useState<string | null>(null);
  const [showLocateBtn, setShowLocateBtn] = useState<boolean>(false);
  const [movingMarker, setMovingMarker] = useState<MovingMarkerState | null>(null);
  const [previewLevel, setPreviewLevel] = useState<number | null>(null);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const chapterRefs = useRef<Record<number, HTMLElement | null>>({});
  const currentNodeRef = useRef<HTMLButtonElement | null>(null);
  const chestToastTimerRef = useRef<number | null>(null);
  const didInitialScrollRef = useRef<boolean>(false);
  const advanceCompletedRef = useRef<boolean>(false);

  const onAdvanceCompleteRef = useRef(onAdvanceComplete);
  onAdvanceCompleteRef.current = onAdvanceComplete;
  const onAdvanceArrivalSoundRef = useRef(onAdvanceArrivalSound);
  onAdvanceArrivalSoundRef.current = onAdvanceArrivalSound;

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

  // Dismiss stage preview whenever an advance animation runs or user presses Escape
  useEffect(() => {
    if (advanceAnim) {
      setPreviewLevel(null);
    }
  }, [advanceAnim]);

  useEffect(() => {
    if (previewLevel === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPreviewLevel(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewLevel]);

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

  // Standard initial scroll when NOT playing an advance presentation
  useEffect(() => {
    if (advanceAnim) return;
    if (didInitialScrollRef.current) return;
    didInitialScrollRef.current = true;
    const raf = window.requestAnimationFrame(() => {
      scrollToPlayer('auto');
    });
    return () => window.cancelAnimationFrame(raf);
  }, [advanceAnim, scrollToPlayer]);

  // === STAGE-ADVANCE PRESENTATION ANIMATION (Moving Along the Curved Path) ===
  useEffect(() => {
    if (!advanceAnim) {
      setMovingMarker(null);
      advanceCompletedRef.current = false;
      return;
    }

    advanceCompletedRef.current = false;
    const segments = buildGlobalAdvanceSegments(
      advanceAnim.fromLevel,
      advanceAnim.toLevel,
      maxChapter
    );
    if (segments.length === 0) {
      onAdvanceCompleteRef.current?.(advanceAnim.toLevel);
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const departMs = prefersReducedMotion ? 100 : 340;
    const travelMs = prefersReducedMotion ? 320 : segments.length > 1 ? 1320 : 1080;
    const dwellMs = prefersReducedMotion ? 260 : 620;

    const startPt = segments[0].p1;
    const endPt = segments[segments.length - 1].p2;

    const centerScrollOnY = (globalY: number) => {
      const scroller = scrollContainerRef.current;
      if (!scroller) return;
      const targetTop = Math.max(0, globalY - scroller.clientHeight * 0.5);
      scroller.scrollTop = targetTop;
    };

    // Snap camera immediately to the cleared stage before starting departure
    centerScrollOnY(startPt.y);
    setMovingMarker({
      xPct: (startPt.x / VIEW_W) * 100,
      globalY: startPt.y,
      hopY: 0,
      scale: 1,
      phase: 'depart',
      trailPoints: [startPt],
    });

    const sampleAt = (u: number): Point2D => {
      const clamped = Math.max(0, Math.min(1, u));
      const scaled = clamped * segments.length;
      const segIdx = Math.min(segments.length - 1, Math.floor(scaled));
      const localT = scaled - segIdx;
      return evalCubic(segments[segIdx], localT);
    };

    let rafId = 0;
    let arrivalSoundPlayed = false;
    const t0 = performance.now();

    const tick = (now: number) => {
      const elapsed = now - t0;

      if (elapsed < departMs) {
        const p = elapsed / departMs;
        setMovingMarker({
          xPct: (startPt.x / VIEW_W) * 100,
          globalY: startPt.y,
          hopY: -Math.sin(p * Math.PI) * 5,
          scale: 1 + Math.sin(p * Math.PI) * 0.08,
          phase: 'depart',
          trailPoints: [startPt],
        });
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      if (elapsed < departMs + travelMs) {
        const rawU = (elapsed - departMs) / travelMs;
        const easedU = easeInOutCubic(rawU);
        const pos = sampleAt(easedU);

        // Sample progressive glowing trail from start up to current avatar position
        const sampleCount = Math.max(2, Math.round(easedU * 24));
        const trail: Point2D[] = [];
        for (let i = 0; i <= sampleCount; i++) {
          trail.push(sampleAt((easedU * i) / sampleCount));
        }

        const hopCount = segments.length > 1 ? 4 : 3;
        const hopY = prefersReducedMotion ? 0 : -Math.abs(Math.sin(rawU * Math.PI * hopCount)) * 8;
        const scale = prefersReducedMotion ? 1 : 1.04 + Math.abs(Math.sin(rawU * Math.PI * hopCount)) * 0.06;

        centerScrollOnY(pos.y);
        setMovingMarker({
          xPct: (pos.x / VIEW_W) * 100,
          globalY: pos.y,
          hopY,
          scale,
          phase: 'moving',
          trailPoints: trail,
        });
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      if (!arrivalSoundPlayed) {
        arrivalSoundPlayed = true;
        onAdvanceArrivalSoundRef.current?.();
      }

      if (elapsed < departMs + travelMs + dwellMs) {
        const settleP = Math.min(1, (elapsed - departMs - travelMs) / 280);
        const bounceScale = 1 + Math.sin(settleP * Math.PI) * 0.14;

        const fullTrail: Point2D[] = [];
        for (let i = 0; i <= 24; i++) {
          fullTrail.push(sampleAt(i / 24));
        }

        centerScrollOnY(endPt.y);
        setMovingMarker({
          xPct: (endPt.x / VIEW_W) * 100,
          globalY: endPt.y,
          hopY: 0,
          scale: bounceScale,
          phase: 'arrived',
          trailPoints: fullTrail,
        });
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      if (!advanceCompletedRef.current) {
        advanceCompletedRef.current = true;
        onAdvanceCompleteRef.current?.(advanceAnim.toLevel);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [advanceAnim, maxChapter]);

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

      if (advanceAnim) {
        setShowLocateBtn(false);
        return;
      }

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
  }, [advanceAnim, chaptersAsc, playerChapter]);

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

  const handleSkipAdvance = () => {
    if (!advanceAnim || advanceCompletedRef.current) return;
    advanceCompletedRef.current = true;
    onAdvanceComplete?.(advanceAnim.toLevel);
  };

  const totalMapHeight = maxChapter * CHAPTER_H;
  const activeTrailSvgPath = useMemo(() => {
    if (!movingMarker || movingMarker.trailPoints.length < 2) return '';
    return movingMarker.trailPoints
      .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
      .join(' ');
  }, [movingMarker]);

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
                disabled={Boolean(advanceAnim)}
                onClick={() => scrollToChapter(ch)}
                className={`relative min-h-[36px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 flex items-center gap-1.5 transition cursor-pointer disabled:opacity-60 ${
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
          disabled={Boolean(advanceAnim)}
          onClick={() => scrollToPlayer('smooth')}
          aria-label={t.lbYou}
          title={`${t.lbYou} · ${t.level} ${progress.currentLevel}`}
          className="shrink-0 min-h-[36px] px-2.5 rounded-xl bg-[#241f2a] hover:bg-[#312a38] border border-amber-200/35 text-amber-100 text-[11px] font-semibold flex items-center gap-1.5 transition active:scale-95 cursor-pointer disabled:opacity-60"
        >
          <Navigation className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          <span className="tabular-nums">
            {advanceAnim ? advanceAnim.toLevel : progress.currentLevel}
          </span>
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
            const biome = getBiomeForChapter(chapter);
            const midOpacity = biome.midScrimOpacity ?? 0.34;
            const nodes = getChapterNodes(chapter);
            const chapterStars = nodes.reduce(
              (sum, n) => sum + (progress.levelStars[String(n.level)] ?? 0),
              0
            );
            const chestClaimed = progress.claimedChapters.includes(chapter);
            const canClaimChest = chapterStars >= 15 && !chestClaimed;

            const hasPrevChapter = chapter > 1;
            const hasNextChapter = chapter < maxChapter;

            const bottomSeam: Point2D = { x: VIEW_W * 0.5, y: CHAPTER_H };
            const topSeam: Point2D = { x: VIEW_W * 0.5, y: 0 };

            const pathPoints: Point2D[] = [];
            if (hasPrevChapter) pathPoints.push(bottomSeam);
            for (const n of nodes) pathPoints.push({ x: n.x, y: n.y });
            if (hasNextChapter) pathPoints.push(topSeam);

            const fullRoadPath = buildFullCurvePath(pathPoints);

            // During advance animation, hold back lighting the newest segment until the player walks it
            const staticLitCapLevel =
              advanceAnim && movingMarker?.phase !== 'arrived'
                ? Math.min(progress.highestLevel, advanceAnim.fromLevel)
                : progress.highestLevel;

            const unlockedSegments: string[] = [];
            const pointLevels: number[] = [];
            if (hasPrevChapter) pointLevels.push(nodes[0].level - 1);
            for (const n of nodes) pointLevels.push(n.level);
            if (hasNextChapter) pointLevels.push(nodes[nodes.length - 1].level + 1);

            for (let i = 0; i < pathPoints.length - 1; i++) {
              const segStartLvl = pointLevels[i];
              const segEndLvl = pointLevels[i + 1];
              if (segEndLvl <= staticLitCapLevel && segStartLvl <= staticLitCapLevel) {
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
                  <div
                    className="absolute inset-0"
                    style={{
                      background: `linear-gradient(180deg, ${biome.seamColor} 0%, rgba(16,14,20,${Math.min(0.62, midOpacity + 0.1).toFixed(2)}) 11%, rgba(16,14,20,${midOpacity.toFixed(2)}) 50%, rgba(16,14,20,${Math.min(0.62, midOpacity + 0.12).toFixed(2)}) 89%, ${biome.seamColor} 100%)`,
                    }}
                  />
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
                      disabled={!canClaimChest || Boolean(advanceAnim)}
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
                  <path
                    d={fullRoadPath}
                    fill="none"
                    stroke="rgba(12, 10, 15, 0.56)"
                    strokeWidth={22}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d={fullRoadPath}
                    fill="none"
                    stroke="rgba(222, 215, 206, 0.30)"
                    strokeWidth={11}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d={fullRoadPath}
                    fill="none"
                    stroke="rgba(244, 239, 231, 0.36)"
                    strokeWidth={2.2}
                    strokeLinecap="round"
                    strokeDasharray="2 10"
                  />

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
                    const isCurrent = !advanceAnim && node.level === progress.currentLevel;
                    const isCleared = stars > 0;
                    const isAdvanceOrigin = advanceAnim?.fromLevel === node.level;
                    const isAdvanceDest = advanceAnim?.toLevel === node.level;
                    const arrivedAtDest = isAdvanceDest && movingMarker?.phase === 'arrived';

                    return (
                      <div
                        key={node.level}
                        style={{
                          left: `${node.xPct}%`,
                          top: `${node.y}px`,
                        }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
                      >
                        {/* Departure celebration ring on cleared stage */}
                        {isAdvanceOrigin && movingMarker?.phase === 'depart' && (
                          <div className="pointer-events-none absolute w-[68px] h-[68px] rounded-full border-2 border-amber-200/80 animate-ping" />
                        )}

                        {/* Arrival celebration ring on destination stage */}
                        {arrivedAtDest && (
                          <div className="pointer-events-none absolute w-[74px] h-[74px] rounded-full border-2 border-amber-200/90 animate-ping" />
                        )}

                        {/* Static Player Current Location Pin (hidden while gliding animation runs) */}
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
                            <div className="w-2.5 h-2.5 -mt-1.5 rotate-45 bg-[#1e1a24] border-r border-b border-amber-200/80" />
                          </div>
                        )}

                        {/* Circular Level Dot Button */}
                        <button
                          ref={isCurrent ? currentNodeRef : undefined}
                          type="button"
                          disabled={!unlocked || Boolean(advanceAnim)}
                          onClick={() => {
                            audioEngine.playTileTap();
                            triggerHaptic('tap');
                            setPreviewLevel(node.level);
                          }}
                          aria-label={`${t.level} ${node.level}${isCurrent ? ` (${t.lbYou})` : ''}`}
                          className={`relative rounded-full flex items-center justify-center transition duration-200 active:scale-95 ${
                            isCurrent || arrivedAtDest
                              ? 'w-[52px] h-[52px] bg-gradient-to-b from-[#3d3229] to-[#231d19] border-[2.5px] border-amber-200 text-amber-50 shadow-[0_0_0_5px_rgba(245,222,179,0.28),0_8px_18px_rgba(0,0,0,0.65)] cursor-pointer hover:brightness-110'
                              : isAdvanceDest
                                ? 'w-[50px] h-[50px] bg-gradient-to-b from-[#332a24] to-[#1e1918] border-2 border-amber-200/65 text-amber-100 shadow-[0_0_16px_rgba(245,222,179,0.22)]'
                                : unlocked
                                  ? isCleared
                                    ? 'w-12 h-12 bg-gradient-to-b from-[#2f2b34] to-[#1e1b23] border-2 border-stone-200/70 text-stone-50 shadow-[0_5px_14px_rgba(0,0,0,0.58)] cursor-pointer hover:border-amber-200/80 hover:brightness-110'
                                    : 'w-12 h-12 bg-gradient-to-b from-[#2b2730] to-[#1b1820] border-2 border-stone-300/45 text-stone-100 shadow-[0_5px_14px_rgba(0,0,0,0.55)] cursor-pointer hover:border-stone-200/75'
                                  : 'w-11 h-11 bg-[#18151d]/82 border border-stone-400/25 text-stone-400/55 shadow-[0_3px_10px_rgba(0,0,0,0.45)] cursor-not-allowed'
                          }`}
                        >
                          {unlocked || isAdvanceDest ? (
                            <span
                              className={`font-bold tabular-nums leading-none ${
                                isCurrent || arrivedAtDest ? 'text-[15px]' : 'text-sm'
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

          {/* Global Overlay for Stage-Advance Glowing Trail & Gliding Player Avatar */}
          {advanceAnim && movingMarker && (
            <div
              className="pointer-events-none absolute inset-x-0 top-0 z-30"
              style={{ height: `${totalMapHeight}px` }}
            >
              {/* Progressive Lit Golden Trail Drawn Directly Behind the Traveling Avatar */}
              {activeTrailSvgPath && (
                <svg
                  viewBox={`0 0 ${VIEW_W} ${totalMapHeight}`}
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full"
                >
                  <path
                    d={activeTrailSvgPath}
                    fill="none"
                    stroke="rgba(251, 191, 36, 0.34)"
                    strokeWidth={14}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d={activeTrailSvgPath}
                    fill="none"
                    stroke="rgba(254, 243, 199, 0.92)"
                    strokeWidth={4.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}

              {/* Animated Traveling Player Avatar Medallion */}
              <div
                style={{
                  left: `${movingMarker.xPct}%`,
                  top: `${movingMarker.globalY}px`,
                  transform: `translate3d(-50%, calc(-100% - 14px + ${movingMarker.hopY.toFixed(1)}px), 0) scale(${movingMarker.scale.toFixed(3)})`,
                }}
                className="absolute flex flex-col items-center will-change-transform"
              >
                <div className="flex items-center gap-1.5 pl-1.5 pr-2.5 py-1 rounded-full bg-[#241d2c] border-2 border-amber-200 shadow-[0_0_24px_rgba(251,191,36,0.55),0_8px_20px_rgba(0,0,0,0.7)] whitespace-nowrap">
                  <div className="w-7 h-7 rounded-full bg-[#31273d] border border-amber-200/70 flex items-center justify-center overflow-hidden shrink-0">
                    <TileIcon type={progress.avatarBadge} className="w-6 h-6 rounded-full" />
                  </div>
                  <span className="text-[11px] font-bold tracking-wide text-amber-100">
                    {t.lbYou}
                  </span>
                </div>
                <div className="w-3 h-3 -mt-1.5 rotate-45 bg-[#241d2c] border-r-2 border-b-2 border-amber-200" />
              </div>
            </div>
          )}
        </div>

        {/* Safe-area bottom breathing space under Level 1 */}
        <div className="h-[max(1.5rem,env(safe-area-inset-bottom))] bg-[#1a1620]" />
      </main>

      {/* Stage-Advance Presentation Status Bar + Instant Enter Button */}
      {advanceAnim && (
        <div className="absolute inset-x-4 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-40 flex justify-center">
          <div className="w-full max-w-[380px] rounded-2xl bg-[#1b1623]/94 backdrop-blur-md border border-amber-200/45 px-3.5 py-2.5 flex items-center justify-between gap-3 shadow-[0_12px_30px_rgba(0,0,0,0.68)]">
            <div className="min-w-0">
              <div className="text-xs font-bold text-amber-100 truncate">
                {t.movingToStage.replace('{level}', String(advanceAnim.toLevel))}
              </div>
              <div className="text-[11px] text-stone-300/75 truncate">
                {t.chapterPrefix} {Math.ceil(advanceAnim.toLevel / 10)} ·{' '}
                {getChapterTitle(Math.ceil(advanceAnim.toLevel / 10), lang)}
              </div>
            </div>
            <button
              type="button"
              onClick={handleSkipAdvance}
              className="shrink-0 min-h-[38px] px-3 rounded-xl bg-amber-300 hover:bg-amber-200 text-[#1b1409] text-xs font-bold flex items-center gap-1 transition active:scale-95 cursor-pointer whitespace-nowrap"
            >
              <span>{t.tutorialSkipBtn}</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>
        </div>
      )}

      {/* Floating Quick Return-to-Player Pill when scrolled away */}
      {!advanceAnim && showLocateBtn && previewLevel === null && (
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

      {/* Stage Info Preview Modal (Current Stars, Stage Specs & Possible Drops) */}
      {previewLevel !== null && !advanceAnim && (() => {
        const stageCfg = getLevelConfig(previewLevel);
        const stageChapter = Math.max(1, Math.ceil(previewLevel / 10));
        const stageStars = progress.levelStars[String(previewLevel)] ?? 0;
        const isMilestone = previewLevel % 5 === 0;
        const minCoins = calculateStageCoinReward(previewLevel, false, 1);
        const maxCoins = calculateStageCoinReward(previewLevel, false, 3);
        const possibleDrops = getStagePossibleDrops(previewLevel);

        const hazards: string[] = [];
        if (stageCfg.saiSinCount > 0) {
          hazards.push(`${t.hazardSaiSin} ×${stageCfg.saiSinCount}`);
        }
        if (stageCfg.cursedCount > 0) {
          hazards.push(`${t.hazardCursed} ×${stageCfg.cursedCount}`);
        }
        if (stageCfg.shadowRatio > 0) {
          hazards.push(`${t.hazardShadow} ${Math.round(stageCfg.shadowRatio * 100)}%`);
        }
        if (stageCfg.mirageCount > 0) {
          hazards.push(`${t.hazardMirage} ×${stageCfg.mirageCount}`);
        }
        if (stageCfg.krasueRoam) {
          hazards.push(t.hazardKrasue);
        }

        const starStatusText =
          stageStars >= 3
            ? t.stagePreviewMastered
            : stageStars > 0
              ? `${stageStars} / 3 ${t.starsLabel}`
              : t.stagePreviewNotCleared;

        return (
          <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-[#06040d]/85 backdrop-blur-sm px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="stage-preview-title"
            onClick={() => setPreviewLevel(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[392px] max-h-[88dvh] flex flex-col rounded-2xl bg-[#100c1d] border border-amber-200/35 shadow-[0_24px_70px_rgba(0,0,0,0.92),0_0_32px_rgba(251,191,36,0.14)] overflow-hidden animate-fade-in"
            >
              {/* Modal Header */}
              <header className="shrink-0 px-4 py-3.5 border-b border-amber-200/20 bg-[#0b0815] flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-b from-[#2f253c] to-[#171124] border border-amber-300/70 shadow-[0_0_14px_rgba(251,191,36,0.22)] flex flex-col items-center justify-center shrink-0">
                    <span className="text-[9px] font-bold uppercase tracking-wider text-amber-200/80 leading-none">
                      LV
                    </span>
                    <span className="font-mono text-base font-extrabold text-amber-50 tabular-nums leading-tight">
                      {previewLevel}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-amber-200/80 truncate">
                      {t.chapterPrefix} {stageChapter} · {getChapterTitle(stageChapter, lang)}
                    </div>
                    <h2
                      id="stage-preview-title"
                      className="font-display text-base font-bold text-amber-50 truncate leading-tight mt-0.5"
                    >
                      {getLevelDisplayName(previewLevel, lang)}
                    </h2>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playTileTap();
                    setPreviewLevel(null);
                  }}
                  aria-label={t.close}
                  className="w-9 h-9 rounded-lg bg-[#171226] hover:bg-[#231b38] border border-white/15 flex items-center justify-center text-stone-300 hover:text-amber-100 transition cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </header>

              {/* Scrollable Stage Details & Possible Drops */}
              <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4">
                {/* Current Earned Stars Showcase */}
                <div className="flex flex-col items-center text-center py-1">
                  <div
                    className="flex items-center justify-center gap-3"
                    aria-label={`${stageStars}/3 ${t.starsLabel}`}
                  >
                    {[1, 2, 3].map((s) => {
                      const lit = s <= stageStars;
                      return (
                        <div
                          key={s}
                          className={`w-12 h-12 rounded-2xl flex items-center justify-center border-2 border-b-[4px] transition-transform ${
                            s === 2 ? '-translate-y-1' : ''
                          } ${
                            lit
                              ? 'bg-gradient-to-b from-amber-300/30 to-amber-600/25 border-amber-300/85 border-b-amber-800/85 text-amber-200 shadow-[0_0_20px_rgba(251,191,36,0.38)]'
                              : 'bg-[#171127]/90 border-white/15 border-b-[#080512] text-stone-500/40'
                          }`}
                        >
                          <Star
                            className={`w-5 h-5 ${
                              lit ? 'fill-amber-300 text-amber-200' : ''
                            }`}
                          />
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-2 text-xs font-semibold text-amber-100/90 tabular-nums">
                    {starStatusText}
                  </div>
                </div>

                {/* Compact 3-Column Stage Specs */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-xl bg-[#0b0815]/90 border border-amber-200/18 px-2.5 py-2.5 text-center">
                    <div className="flex items-center justify-center gap-1 text-[10px] font-semibold text-stone-300/75">
                      <Layers className="w-3 h-3 text-purple-300 shrink-0" />
                      <span className="truncate">{t.stagePreviewTiles}</span>
                    </div>
                    <div className="mt-1 font-mono text-sm font-bold text-amber-50 tabular-nums">
                      {stageCfg.triplets * 3}
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#0b0815]/90 border border-amber-200/18 px-2.5 py-2.5 text-center">
                    <div className="flex items-center justify-center gap-1 text-[10px] font-semibold text-stone-300/75">
                      <Clock className="w-3 h-3 text-emerald-300 shrink-0" />
                      <span className="truncate">{t.stagePreviewTime}</span>
                    </div>
                    <div className="mt-1 font-mono text-sm font-bold text-amber-50 tabular-nums">
                      {formatStageTimer(stageCfg.timeLimitSec)}
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#0b0815]/90 border border-amber-200/18 px-2.5 py-2.5 text-center">
                    <div className="flex items-center justify-center gap-1 text-[10px] font-semibold text-stone-300/75">
                      <Coins className="w-3 h-3 text-amber-300 shrink-0" />
                      <span className="truncate">{t.stagePreviewReward}</span>
                    </div>
                    <div className="mt-1 font-mono text-sm font-bold text-amber-300 tabular-nums">
                      +{minCoins}–{maxCoins}
                    </div>
                  </div>
                </div>

                {/* Active Hazards Summary (clean typographic separator line) */}
                <div className="pt-1 border-t border-white/10">
                  <div className="text-[11px] font-semibold text-stone-300/80 mb-1">
                    {t.stagePreviewHazards}
                  </div>
                  <p className="text-xs text-amber-100/90 leading-relaxed">
                    {hazards.length > 0 ? hazards.join(' · ') : t.stagePreviewNoHazards}
                  </p>
                </div>

                {/* Possible Item Drops Grid */}
                <div className="pt-1 border-t border-white/10">
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="text-xs font-semibold text-amber-50 flex items-center gap-1.5">
                      <Package className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                      <span>{t.stagePreviewPossibleDrops}</span>
                    </span>
                    {isMilestone && (
                      <span className="text-[11px] font-semibold text-amber-300 inline-flex items-center gap-1 shrink-0">
                        <Sparkles className="w-3 h-3 shrink-0" />
                        <span>{t.stagePreviewMilestoneBonus}</span>
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {possibleDrops.map((drop) => {
                      const itemMeta = t.items[drop.itemId];
                      return (
                        <div
                          key={drop.itemId}
                          className={`rounded-xl border p-2 flex items-center gap-2.5 ${getDropCardAccentClass(
                            drop.itemId
                          )}`}
                        >
                          <div className="w-10 h-10 rounded-lg bg-[#0b0815] border border-white/15 overflow-hidden shrink-0 flex items-center justify-center">
                            <ItemIcon itemId={drop.itemId} className="w-full h-full" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-[11px] font-bold text-amber-50 truncate leading-tight">
                              {itemMeta.name}
                            </div>
                            <div className="text-[10px] text-stone-300/70 truncate mt-0.5">
                              {itemMeta.tag}
                            </div>
                            <div
                              className={`text-[10px] font-mono font-bold tabular-nums mt-0.5 ${getDropRateTextClass(
                                drop.itemId
                              )}`}
                            >
                              {drop.chancePct}%
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Footer Primary Play CTA */}
              <footer className="shrink-0 px-4 pt-3 pb-4 border-t border-amber-200/20 bg-[#0b0815]">
                <button
                  type="button"
                  onClick={() => {
                    const target = previewLevel;
                    audioEngine.playTileTap();
                    triggerHaptic('tap');
                    setPreviewLevel(null);
                    onSelectLevel(target);
                  }}
                  style={{
                    background:
                      'linear-gradient(180deg, #fef08a 0%, #f59e0b 52%, #b45309 100%)',
                    boxShadow:
                      '0 8px 22px rgba(245, 158, 11, 0.36), inset 0 1px 0 rgba(255, 255, 255, 0.65)',
                  }}
                  className="w-full min-h-[48px] rounded-xl text-[#1b0f03] font-display font-extrabold text-sm tracking-wider uppercase flex items-center justify-center gap-2 hover:brightness-110 active:scale-[0.98] transition cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-4 h-4 fill-current shrink-0" />
                  <span>{stageStars > 0 ? t.replayStage : t.stagePreviewPlay}</span>
                </button>
              </footer>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
