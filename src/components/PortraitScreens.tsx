import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Calendar,
  Check,
  ChevronLeft,
  Clock,
  Coins,
  Crown,
  Download,
  Flame,
  Ghost,
  Gift,
  Heart,
  Infinity as InfinityIcon,
  Lock,
  LogIn,
  LogOut,
  Map as MapIcon,
  Music,
  Package,
  RefreshCw,
  Settings as SettingsIcon,
  Sparkles,
  Star,
  Store,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  ALL_INVENTORY_ITEMS,
  MAX_HEARTS,
  getBossEntryCost,
  isUsablePotionItem,
  type InventoryItemId,
} from '../game';
import { getChapterTitle, i18n, type Lang } from '../i18n';
import {
  ALL_TILE_TYPES,
  GHOST_BADGES,
  ItemIcon,
  SKULL_CANDLE_IMG,
  TileIcon,
  type GhostBadge,
} from '../tileArt';
import {
  getItemCountFromProgress,
  type DailyLeaderboardRow,
  type LeaderboardRow,
  type PlayerProgress,
} from '../firebase';

function getItemCardBorderClass(itemId: InventoryItemId): string {
  if (itemId === 'potion') {
    return 'border-2 border-emerald-400/85 bg-emerald-950/25 shadow-[0_0_14px_rgba(16,185,129,0.2)]';
  }
  if (itemId === 'highPotion') {
    return 'border-2 border-purple-400/90 bg-purple-950/25 shadow-[0_0_16px_rgba(192,132,252,0.24)]';
  }
  return 'border border-stone-800 bg-[#14111e]';
}

function formatSeconds(totalSec: number): string {
  const s = Math.max(0, Math.ceil(totalSec));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatDurationMs(ms: number): string {
  const sec = Math.max(0, ms) / 1000;
  if (sec < 60) return `${sec.toFixed(1)}s`;
  const mins = Math.floor(sec / 60);
  const rem = (sec % 60).toFixed(1).padStart(4, '0');
  return `${mins}:${rem}`;
}

export function formatRecoveryCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

interface PortraitTopBarProps {
  title: string;
  backLabel: string;
  onBack?: () => void;
  icon?: React.ReactNode;
  rightSlot?: React.ReactNode;
}

const PortraitTopBar: React.FC<PortraitTopBarProps> = ({
  title,
  backLabel,
  onBack,
  icon,
  rightSlot,
}) => (
  <header className="shrink-0 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 border-b border-stone-800/85 bg-[#0b0912]/90 backdrop-blur-md flex items-center justify-between gap-2">
    <div className="min-w-[44px] flex items-center justify-start">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="min-w-[44px] min-h-[44px] -ml-1 rounded-xl flex items-center justify-center text-stone-300 hover:text-white hover:bg-stone-900/80 transition cursor-pointer shrink-0"
          aria-label={backLabel}
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
      )}
    </div>

    <div className="flex items-center gap-2 min-w-0 justify-center">
      {icon}
      <h1 className="font-display text-lg font-bold text-stone-50 truncate">{title}</h1>
    </div>

    <div className="min-w-[44px] flex items-center justify-end shrink-0">{rightSlot}</div>
  </header>
);

/* === VICTORY PORTRAIT SCREEN === */
interface VictoryScreenProps {
  lang: Lang;
  level: number;
  isBoss: boolean;
  isDaily: boolean;
  stars: number;
  coinsEarned: number;
  droppedItems: InventoryItemId[];
  timeRemainingSec: number;
  clearTimeMs: number;
  maxCombo: number;
  onNextLevel: () => void;
  onOpenDailyRankings: () => void;
  onMenu: () => void;
}

export const VictoryView: React.FC<VictoryScreenProps> = ({
  lang,
  level,
  isBoss,
  isDaily,
  stars,
  coinsEarned,
  droppedItems,
  timeRemainingSec,
  clearTimeMs,
  maxCombo,
  onNextLevel,
  onOpenDailyRankings,
  onMenu,
}) => {
  const t = i18n[lang];
  const nextBossCost = !isDaily ? getBossEntryCost(level + 1) : 0;

  return (
    <div className="relative z-10 flex-1 flex flex-col min-h-0 animate-fade-in">
      <PortraitTopBar
        title={isDaily ? t.dailyBannerLabel : `${t.level} ${level}`}
        backLabel={t.menu}
        onBack={onMenu}
        icon={
          isDaily ? (
            <Calendar className="w-4 h-4 text-purple-300 shrink-0" />
          ) : isBoss ? (
            <Crown className="w-4 h-4 text-amber-400 shrink-0" />
          ) : (
            <Sparkles className="w-4 h-4 text-cyan-300 shrink-0" />
          )
        }
        rightSlot={
          <span className="font-mono text-xs font-bold text-amber-300 flex items-center gap-1 tabular-nums px-2 py-1 rounded-lg bg-stone-950/90 border border-stone-800">
            <Coins className="w-3.5 h-3.5 text-amber-400" />+{coinsEarned}
          </span>
        }
      />

      <main className="flex-1 min-h-0 overflow-y-auto px-5 py-6 flex flex-col items-center text-center">
        <div
          className={`mb-4 w-16 h-16 rounded-2xl flex items-center justify-center border shrink-0 ${
            isDaily
              ? 'bg-purple-950/60 border-purple-400/50 text-purple-300 shadow-[0_0_28px_rgba(168,85,247,0.28)]'
              : isBoss
                ? 'bg-red-950/60 border-amber-400/50 text-amber-300 shadow-[0_0_28px_rgba(251,191,36,0.28)]'
                : 'bg-cyan-950/50 border-cyan-400/40 text-cyan-300 shadow-[0_0_24px_rgba(34,211,238,0.24)]'
          }`}
        >
          {isDaily ? (
            <Calendar className="w-8 h-8" />
          ) : isBoss ? (
            <Crown className="w-8 h-8" />
          ) : (
            <Sparkles className="w-8 h-8" />
          )}
        </div>

        {/* 3-Star Spirit Mastery Row */}
        <div
          className="flex items-center justify-center gap-2.5 mb-3 shrink-0"
          aria-label={`${stars}/3 ${t.starsLabel}`}
        >
          {[1, 2, 3].map((idx) => {
            const lit = idx <= stars;
            return (
              <div
                key={idx}
                className={`w-11 h-11 rounded-xl flex items-center justify-center border transition-transform ${
                  lit
                    ? 'bg-amber-500/20 border-amber-400/70 text-amber-300 shadow-[0_0_18px_rgba(251,191,36,0.35)] scale-105'
                    : 'bg-stone-900/80 border-stone-800 text-stone-600'
                }`}
              >
                <Star className={`w-5 h-5 ${lit ? 'fill-amber-300' : ''}`} />
              </div>
            );
          })}
        </div>

        <h2 className="font-display text-2xl font-bold text-stone-50 mb-1.5 text-balance">
          {isDaily ? t.dailyVictoryTitle : isBoss ? t.victoryBossTitle : t.victoryTitle}
        </h2>
        <p className="text-sm text-stone-400 mb-5">{t.victorySub}</p>

        <div className="w-full mb-3 grid grid-cols-2 gap-2.5 text-left">
          <div className="py-3 px-3.5 rounded-2xl bg-[#14111e] border border-stone-800/90">
            <div className="text-[11px] text-stone-400 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-cyan-300" />
              <span>{isDaily ? t.dailyClearTimeStat : t.timeRemainingStat}</span>
            </div>
            <div className="mt-1 font-mono text-lg font-bold text-stone-100 tabular-nums">
              {isDaily ? formatDurationMs(clearTimeMs) : formatSeconds(timeRemainingSec)}
            </div>
          </div>
          <div className="py-3 px-3.5 rounded-2xl bg-[#14111e] border border-stone-800/90">
            <div className="text-[11px] text-stone-400 flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              <span>{t.maxComboStat}</span>
            </div>
            <div className="mt-1 font-mono text-lg font-bold text-amber-300 tabular-nums">
              x{Math.max(1, maxCombo)}
            </div>
          </div>
        </div>

        {/* Spirit Coins + Stage-End Dropped Loot */}
        <div className="w-full py-3.5 px-4 rounded-2xl bg-[#14111e] border border-amber-500/20 space-y-3 text-sm text-left">
          <div className="flex items-center justify-between gap-2">
            <span className="text-stone-400 shrink-0">{t.spiritCoinsLabel}</span>
            <span className="font-mono font-bold text-amber-300 flex items-center gap-1 tabular-nums">
              <Coins className="w-4 h-4 text-amber-300" />+{coinsEarned}
            </span>
          </div>

          <div className="pt-3 border-t border-stone-800/80">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <span className="text-xs font-semibold text-stone-300 flex items-center gap-1.5">
                <Package className="w-4 h-4 text-cyan-300" />
                <span>{t.droppedLoot}</span>
              </span>
              {droppedItems.length > 0 && (
                <span className="text-xs font-mono font-bold text-cyan-300 tabular-nums">
                  +{droppedItems.length}
                </span>
              )}
            </div>

            {droppedItems.length === 0 ? (
              <p className="text-xs text-stone-500 py-1">{t.noLootDropped}</p>
            ) : (
              <div className="space-y-2">
                {droppedItems.map((itemId, idx) => {
                  const meta = t.items[itemId];
                  return (
                    <div
                      key={`${itemId}_${idx}`}
                      className={`p-3 rounded-xl flex items-center gap-3 ${getItemCardBorderClass(
                        itemId
                      )}`}
                    >
                      <div className="w-10 h-10 rounded-lg bg-[#0a0811] p-1 shrink-0 flex items-center justify-center">
                        <ItemIcon itemId={itemId} className="w-full h-full" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-stone-100 truncate">
                            {meta.name}
                          </span>
                          <span className="text-xs font-mono font-bold text-amber-300 shrink-0">
                            +1
                          </span>
                        </div>
                        <p className="text-[11px] text-stone-400 leading-snug line-clamp-2 mt-0.5">
                          {meta.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="shrink-0 px-5 pt-3 pb-[max(1.5rem,calc(env(safe-area-inset-bottom)+0.5rem))] border-t border-stone-800/75 bg-[#09080f]/95 space-y-2">
        {isDaily ? (
          <button
            type="button"
            onClick={onOpenDailyRankings}
            className="w-full min-h-[48px] rounded-xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-amber-500 text-white font-bold text-base shadow-[0_6px_24px_rgba(168,85,247,0.35)] hover:brightness-110 active:scale-[0.98] transition cursor-pointer whitespace-nowrap flex items-center justify-center gap-2"
          >
            <Trophy className="w-4 h-4" />
            <span>{t.lbTabDaily}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onNextLevel}
            className="w-full min-h-[48px] rounded-xl bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-500 text-stone-950 font-bold text-base shadow-[0_6px_24px_rgba(245,158,11,0.35)] hover:brightness-110 active:scale-[0.98] transition cursor-pointer whitespace-nowrap flex items-center justify-center gap-2"
          >
            <span>
              {t.nextLevel} ({t.level} {level + 1})
            </span>
            {nextBossCost > 0 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-stone-950/20 text-xs font-mono font-extrabold tabular-nums">
                <Coins className="w-3.5 h-3.5" />
                {nextBossCost}
              </span>
            )}
          </button>
        )}
        <button
          type="button"
          onClick={onMenu}
          className="w-full min-h-[42px] rounded-xl bg-stone-900/90 hover:bg-stone-800 border border-stone-700/60 text-stone-300 font-medium text-sm transition cursor-pointer whitespace-nowrap"
        >
          {t.menu}
        </button>
      </footer>
    </div>
  );
};

/* === GAME OVER PORTRAIT SCREEN === */
interface GameOverScreenProps {
  lang: Lang;
  reason: 'tray' | 'timeout';
  level: number;
  isBoss: boolean;
  isDaily: boolean;
  bossCost: number;
  spiritCoins: number;
  hearts: number;
  nextHeartInMs: number;
  potionCount: number;
  highPotionCount: number;
  onUsePotion: (itemId: 'potion' | 'highPotion') => void;
  onOpenInventory: () => void;
  onOpenMarket: () => void;
  onStartEndless: () => void;
  onRetry: () => void;
  onOpenChapters: () => void;
  onMenu: () => void;
}

const BLOOD_DRIPS = [
  { x: 34, len: 24, width: 4.5, dropDelay: '0.25s', dropDur: '2.7s' },
  { x: 68, len: 36, width: 5.5, dropDelay: '0.95s', dropDur: '2.4s' },
  { x: 108, len: 18, width: 4, dropDelay: '1.65s', dropDur: '3.1s' },
  { x: 156, len: 42, width: 6, dropDelay: '0.55s', dropDur: '2.3s' },
  { x: 198, len: 28, width: 4.5, dropDelay: '1.35s', dropDur: '2.9s' },
  { x: 242, len: 34, width: 5, dropDelay: '0.75s', dropDur: '2.6s' },
  { x: 274, len: 22, width: 4, dropDelay: '1.85s', dropDur: '3.0s' },
];

export const GameOverView: React.FC<GameOverScreenProps> = ({
  lang,
  reason,
  level,
  isBoss,
  isDaily,
  bossCost,
  spiritCoins,
  hearts,
  nextHeartInMs,
  potionCount,
  highPotionCount,
  onUsePotion,
  onOpenInventory,
  onOpenMarket,
  onStartEndless,
  onRetry,
  onOpenChapters,
  onMenu,
}) => {
  const t = i18n[lang];
  const isTimeout = reason === 'timeout';
  const needsCoinsForRetry = isBoss && !isDaily && bossCost > 0;
  const canAffordRetry = !needsCoinsForRetry || spiritCoins >= bossCost;
  const hasHeartsForRetry = hearts > 0;
  const shortageCopy = t.notEnoughCoinsDesc
    .replace('{cost}', String(bossCost))
    .replace('{have}', String(spiritCoins));
  const heartLossCopy = t.heartLostNotice.replace('{hearts}', String(hearts));

  return (
    <div className="relative z-10 flex-1 flex flex-col min-h-0 animate-fade-in">
      {/* Sudden Arterial Blood-Vignette Flash on Loss */}
      <div
        className="pointer-events-none absolute inset-0 z-20 animate-blood-flash-vignette"
        style={{
          boxShadow: 'inset 0 0 96px 20px rgba(153, 27, 27, 0.85)',
          background:
            'radial-gradient(ellipse at 50% 34%, transparent 38%, rgba(127, 29, 29, 0.35) 100%)',
        }}
      />

      <PortraitTopBar
        title={isDaily ? t.dailyBannerLabel : `${t.level} ${level}`}
        backLabel={t.menu}
        onBack={onMenu}
        icon={<AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />}
      />

      <main className="relative z-10 flex-1 min-h-0 overflow-y-auto px-5 py-4 flex flex-col items-center text-center">
        <div className="my-auto w-full flex flex-col items-center">
          {/* Haunted Skull & Melting Red Candle Portrait */}
          <div className="relative mx-auto mb-2.5">
            <div
              className="pointer-events-none absolute -inset-4 rounded-full animate-candle-ambience"
              style={{
                background:
                  'radial-gradient(circle at center, rgba(185, 28, 28, 0.55), transparent 68%)',
                filter: 'blur(12px)',
              }}
            />
            <div className="relative w-20 h-20 rounded-2xl bg-black border border-red-600/65 overflow-hidden flex items-center justify-center shadow-[0_0_38px_rgba(185,28,28,0.6),0_14px_30px_rgba(0,0,0,0.96)] shrink-0">
              <img
                src={SKULL_CANDLE_IMG}
                alt={t.youDiedHeadline}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover contrast-115"
              />
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  boxShadow: 'inset 0 0 16px 3px rgba(12, 2, 4, 0.82)',
                }}
              />
            </div>
          </div>

          {/* Animated "YOU DIED!" Headline with Dripping Blood & Falling Blood Drops */}
          <div className="relative w-full max-w-[310px] flex flex-col items-center mb-2 select-none">
            {/* Ghostly Blood Echo Behind Text */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 font-display text-[36px] sm:text-[40px] font-bold tracking-[0.14em] text-red-600/70 whitespace-nowrap animate-you-died-echo"
              style={{ textShadow: '0 0 28px rgba(220,38,38,0.9)' }}
            >
              {t.youDiedHeadline}
            </span>

            <h2
              className="relative z-10 font-display text-[36px] sm:text-[40px] font-bold tracking-[0.14em] leading-none whitespace-nowrap animate-you-died-slam bg-gradient-to-b from-red-200 via-red-500 to-red-900 bg-clip-text text-transparent"
              style={{
                filter:
                  'drop-shadow(0 3px 6px rgba(0,0,0,0.98)) drop-shadow(0 0 22px rgba(220,38,38,0.72))',
              }}
            >
              {t.youDiedHeadline}
            </h2>

            {/* SVG Blood Tendrils & Falling Glossy Blood Drops Hanging Off "YOU DIED!" */}
            <svg
              viewBox="0 0 300 92"
              className="pointer-events-none -mt-1.5 w-[270px] sm:w-[296px] h-[74px] overflow-visible"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="bloodDripGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7f1d1d" />
                  <stop offset="45%" stopColor="#dc2626" />
                  <stop offset="100%" stopColor="#ef4444" />
                </linearGradient>
                <radialGradient id="bloodDropSpec" cx="35%" cy="35%" r="65%">
                  <stop offset="0%" stopColor="#fca5a5" />
                  <stop offset="38%" stopColor="#dc2626" />
                  <stop offset="100%" stopColor="#450a0a" />
                </radialGradient>
              </defs>

              {/* Soft Crimson Pool Mist Underneath */}
              <ellipse cx="150" cy="8" rx="126" ry="7" fill="rgba(153,27,27,0.35)" />

              {BLOOD_DRIPS.map((drip, idx) => {
                const half = drip.width / 2;
                return (
                  <g key={idx}>
                    {/* Dripping Blood Strand Anchored to Bottom of Letters */}
                    <g className="animate-blood-tendril">
                      <path
                        d={`M${drip.x - half * 1.45} 0 Q${drip.x - half * 0.4} 7 ${drip.x - half * 0.55} ${drip.len - 4} C${drip.x - half * 0.65} ${drip.len + 2}, ${drip.x + half * 0.65} ${drip.len + 2}, ${drip.x + half * 0.55} ${drip.len - 4} Q${drip.x + half * 0.4} 7 ${drip.x + half * 1.45} 0 Z`}
                        fill="url(#bloodDripGrad)"
                      />
                      <circle cx={drip.x - 0.6} cy={drip.len - 1.5} r={0.9} fill="#fecaca" opacity="0.65" />
                    </g>

                    {/* Detaching & Falling Blood Droplet */}
                    <g
                      className="animate-blood-drop-fall"
                      style={{
                        animationDelay: drip.dropDelay,
                        animationDuration: drip.dropDur,
                      }}
                    >
                      <path
                        d={`M${drip.x} ${drip.len - 2} C${drip.x + 2.8} ${drip.len + 4}, ${drip.x + 3.4} ${drip.len + 8.5}, ${drip.x} ${drip.len + 9.5} C${drip.x - 3.4} ${drip.len + 8.5}, ${drip.x - 2.8} ${drip.len + 4}, ${drip.x} ${drip.len - 2} Z`}
                        fill="url(#bloodDropSpec)"
                      />
                      <circle cx={drip.x - 0.9} cy={drip.len + 5.8} r={0.85} fill="#fecaca" opacity="0.85" />
                    </g>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="text-xs font-bold tracking-wider uppercase text-red-300/95 mb-1">
            {isTimeout ? t.timeoutTitle : t.gameOverTitle}
          </div>
          <p className="text-sm text-stone-300 mb-4 max-w-[320px] leading-relaxed">
            {isTimeout ? t.timeoutSub : t.gameOverSub}
          </p>

          {/* Hearts Status Row */}
          <div className="w-full mb-3 py-3 px-4 rounded-2xl bg-[#0a0508]/88 backdrop-blur-md border border-red-900/45 flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5">
              {Array.from({ length: MAX_HEARTS }).map((_, idx) => {
                const filled = idx < hearts;
                return (
                  <Heart
                    key={idx}
                    className={`w-4 h-4 ${
                      filled ? 'text-red-600 fill-red-600' : 'text-stone-800'
                    }`}
                  />
                );
              })}
              <span className="font-semibold text-red-300 ml-1 tabular-nums">
                {heartLossCopy}
              </span>
            </div>
            {hearts < MAX_HEARTS && nextHeartInMs > 0 && (
              <span className="font-mono text-[11px] text-stone-400 tabular-nums whitespace-nowrap">
                {formatRecoveryCountdown(nextHeartInMs)}
              </span>
            )}
          </div>

          {needsCoinsForRetry && !canAffordRetry && (
            <div className="w-full mb-3 p-4 rounded-2xl bg-amber-950/45 backdrop-blur-md border border-amber-500/40 text-left">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                <Coins className="w-4 h-4 text-amber-300 shrink-0" />
                <span>{t.notEnoughCoinsTitle}</span>
              </div>
              <p className="mt-1.5 text-xs text-stone-200 leading-relaxed tabular-nums">
                {shortageCopy}
              </p>
            </div>
          )}

          {!hasHeartsForRetry && (
            <div className="w-full space-y-2.5 text-left">
              <div className="w-full p-3.5 rounded-2xl bg-red-950/45 backdrop-blur-md border border-red-700/45 space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs font-bold text-red-300">
                  <span>{t.outOfHeartsTitle}</span>
                  <span className="font-mono text-stone-200 tabular-nums">
                    {t.nextHeartIn} {formatRecoveryCountdown(nextHeartInMs)}
                  </span>
                </div>
                <p className="text-xs text-stone-300 leading-relaxed">{t.outOfHeartsDesc}</p>
              </div>

              <div className="w-full p-3.5 rounded-2xl bg-amber-950/40 backdrop-blur-md border border-amber-500/40 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                  <InfinityIcon className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>{t.endlessTipTitle}</span>
                </div>
                <p className="text-xs text-stone-200 leading-relaxed">{t.endlessTipDesc}</p>
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="relative z-10 shrink-0 px-5 pt-2.5 pb-[max(1.5rem,calc(env(safe-area-inset-bottom)+0.5rem))] border-t border-red-950/60 bg-[#050306]/95 space-y-2">
        {!hasHeartsForRetry ? (
          <>
            <button
              type="button"
              onClick={onStartEndless}
              className="w-full min-h-[46px] rounded-xl bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-500 text-stone-950 font-bold text-sm flex items-center justify-center gap-2 shadow-[0_6px_22px_rgba(245,158,11,0.35)] hover:brightness-110 active:scale-[0.98] transition cursor-pointer whitespace-nowrap"
            >
              <InfinityIcon className="w-4 h-4 shrink-0" />
              <span>{t.playEndlessBtn}</span>
            </button>
            {(potionCount > 0 || highPotionCount > 0) && (
              <div
                className={
                  potionCount > 0 && highPotionCount > 0 ? 'grid grid-cols-2 gap-2' : 'space-y-2'
                }
              >
                {potionCount > 0 && (
                  <button
                    type="button"
                    onClick={() => onUsePotion('potion')}
                    className="w-full min-h-[42px] px-2 rounded-xl bg-emerald-950/75 hover:bg-emerald-900/80 border-2 border-emerald-400/85 text-emerald-100 font-semibold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap"
                  >
                    <ItemIcon itemId="potion" className="w-4 h-4 shrink-0" />
                    <span className="truncate">
                      {t.usePotionBtn} ({potionCount})
                    </span>
                  </button>
                )}
                {highPotionCount > 0 && (
                  <button
                    type="button"
                    onClick={() => onUsePotion('highPotion')}
                    className="w-full min-h-[42px] px-2 rounded-xl bg-purple-950/75 hover:bg-purple-900/80 border-2 border-purple-400/90 text-purple-100 font-semibold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap"
                  >
                    <ItemIcon itemId="highPotion" className="w-4 h-4 shrink-0" />
                    <span className="truncate">
                      {t.useHighPotionBtn} ({highPotionCount})
                    </span>
                  </button>
                )}
              </div>
            )}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onOpenInventory}
                className="min-h-[42px] rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-100 font-semibold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap"
              >
                <Package className="w-4 h-4 text-emerald-300" />
                <span>{t.inventory}</span>
              </button>
              <button
                type="button"
                onClick={onOpenMarket}
                className="min-h-[42px] rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-100 font-semibold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap"
              >
                <Store className="w-4 h-4 text-amber-300" />
                <span>{t.market}</span>
              </button>
            </div>
          </>
        ) : canAffordRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="w-full min-h-[48px] rounded-xl bg-gradient-to-r from-[#45070c] via-[#7c0e17] to-[#34060a] hover:brightness-115 border border-red-500/45 text-white font-display font-bold text-base tracking-wider shadow-[0_10px_28px_rgba(127,29,29,0.5)] flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className="w-4 h-4 text-amber-300" />
            <span>{t.retry}</span>
            {needsCoinsForRetry && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-black/35 text-xs font-mono text-amber-300 tabular-nums">
                <Coins className="w-3.5 h-3.5" />
                {bossCost}
              </span>
            )}
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenChapters}
            className="w-full min-h-[48px] rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-base flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer whitespace-nowrap"
          >
            <MapIcon className="w-4 h-4" />
            <span>{t.openChapters}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onMenu}
          className="w-full min-h-[42px] rounded-xl bg-black/75 hover:bg-stone-900 border border-stone-800 text-stone-300 font-medium text-sm transition cursor-pointer"
        >
          {t.menu}
        </button>
      </footer>
    </div>
  );
};

/* === LEADERBOARD PORTRAIT SCREEN (All-Time Ranked by Total Stars + Daily Shrine) === */
interface LeaderboardScreenProps {
  lang: Lang;
  activeTab: 'allTime' | 'daily';
  dailyDateKey: string;
  rows: LeaderboardRow[];
  dailyRows: DailyLeaderboardRow[];
  loading: boolean;
  error: string | null;
  isOnline: boolean;
  currentUser: User | null;
  onChangeTab: (tab: 'allTime' | 'daily') => void;
  onRefresh: () => void;
  onBack: () => void;
}

export const LeaderboardView: React.FC<LeaderboardScreenProps> = ({
  lang,
  activeTab,
  dailyDateKey,
  rows,
  dailyRows,
  loading,
  error,
  isOnline,
  currentUser,
  onChangeTab,
  onRefresh,
  onBack,
}) => {
  const t = i18n[lang];

  return (
    <div className="relative z-10 flex-1 flex flex-col min-h-0 animate-fade-in">
      <PortraitTopBar
        title={t.lbTitle}
        backLabel={t.close}
        onBack={onBack}
        icon={<Trophy className="w-4 h-4 text-amber-400 shrink-0" />}
        rightSlot={
          <button
            type="button"
            onClick={onRefresh}
            className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-stone-400 hover:text-stone-100 hover:bg-stone-900/80 transition cursor-pointer"
            aria-label="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        }
      />

      {/* Mode Switcher Tabs */}
      <div className="shrink-0 px-4 pt-3 pb-2 space-y-2 bg-[#09080f]/80">
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-stone-950 border border-stone-800/90">
          <button
            type="button"
            onClick={() => onChangeTab('allTime')}
            className={`min-h-[40px] rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap px-2 ${
              activeTab === 'allTime'
                ? 'bg-amber-500 text-stone-950 shadow-sm'
                : 'text-stone-400 hover:text-stone-100'
            }`}
          >
            {t.lbTabAllTime}
          </button>
          <button
            type="button"
            onClick={() => onChangeTab('daily')}
            className={`min-h-[40px] rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap px-2 ${
              activeTab === 'daily'
                ? 'bg-purple-500 text-white shadow-sm'
                : 'text-stone-400 hover:text-stone-100'
            }`}
          >
            {t.lbTabDaily}
          </button>
        </div>

        {activeTab === 'daily' && (
          <div className="text-center text-[11px] text-purple-300/90 tabular-nums">
            {t.dailyBannerLabel} · {dailyDateKey}
          </div>
        )}
      </div>

      <main className="flex-1 min-h-0 overflow-y-auto px-4 pt-2 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-3">
        {!isOnline ? (
          <div className="py-16 text-center text-sm text-stone-400">{t.lbOffline}</div>
        ) : loading ? (
          <div className="py-16 text-center text-sm text-stone-400">{t.lbLoading}</div>
        ) : error ? (
          <div className="py-10 text-center text-xs text-red-400 break-words">{error}</div>
        ) : activeTab === 'allTime' ? (
          rows.length === 0 ? (
            <div className="py-14 px-4 text-center text-sm text-stone-400 rounded-2xl border border-stone-800/70 bg-[#120f1a]">
              {t.lbEmpty}
            </div>
          ) : (
            <div className="divide-y divide-stone-800/70">
              <div className="grid grid-cols-[40px_1fr_84px] pb-2 px-1.5 text-xs font-medium text-stone-500">
                <span>{t.lbRank}</span>
                <span>{t.lbPlayer}</span>
                <span className="text-right">{t.lbStars}</span>
              </div>
              <div className="divide-y divide-stone-800/60">
                {rows.map((row, idx) => {
                  const rank = idx + 1;
                  const isMe = Boolean(currentUser && currentUser.uid === row.uid);
                  const rankColor =
                    rank === 1
                      ? 'text-amber-300 font-bold'
                      : rank === 2
                        ? 'text-stone-200 font-bold'
                        : rank === 3
                          ? 'text-amber-600 font-bold'
                          : 'text-stone-400';

                  return (
                    <div
                      key={row.uid}
                      className={`grid grid-cols-[40px_1fr_84px] items-center py-3 px-2 rounded-xl ${
                        isMe
                          ? 'bg-cyan-950/50 border border-cyan-500/35 my-0.5'
                          : 'hover:bg-stone-900/50'
                      }`}
                    >
                      <span className={`text-sm tabular-nums ${rankColor}`}>{rank}</span>

                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-black border border-stone-700/75 p-[1.5px] shrink-0 overflow-hidden flex items-center justify-center">
                          <TileIcon type={row.avatarBadge} className="w-full h-full rounded-[9px]" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-stone-100 truncate">
                            {row.displayName}
                            {isMe && (
                              <span className="ml-1.5 text-xs font-semibold text-cyan-300">
                                ({t.lbYou})
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-1 font-mono tabular-nums text-sm font-bold text-amber-300">
                        <Star className="w-3.5 h-3.5 text-amber-300 fill-amber-300 shrink-0" />
                        <span>{row.totalStars}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )
        ) : dailyRows.length === 0 ? (
          <div className="py-14 px-4 text-center text-sm text-stone-400 rounded-2xl border border-stone-800/70 bg-[#120f1a]">
            {t.lbDailyEmpty}
          </div>
        ) : (
          <div className="divide-y divide-stone-800/70">
            <div className="grid grid-cols-[36px_1fr_84px] pb-2 px-1.5 text-xs font-medium text-stone-500">
              <span>{t.lbRank}</span>
              <span>{t.lbPlayer}</span>
              <span className="text-right">{t.lbTime}</span>
            </div>
            <div className="divide-y divide-stone-800/60">
              {dailyRows.map((row, idx) => {
                const rank = idx + 1;
                const isMe = Boolean(currentUser && currentUser.uid === row.uid);
                const rankColor =
                  rank === 1
                    ? 'text-amber-300 font-bold'
                    : rank === 2
                      ? 'text-stone-200 font-bold'
                      : rank === 3
                        ? 'text-amber-600 font-bold'
                        : 'text-stone-400';

                return (
                  <div
                    key={`${row.dateKey}_${row.uid}`}
                    className={`grid grid-cols-[36px_1fr_84px] items-center py-3 px-2 rounded-xl ${
                      isMe
                        ? 'bg-purple-950/50 border border-purple-400/40 my-0.5'
                        : 'hover:bg-stone-900/50'
                    }`}
                  >
                    <span className={`text-sm tabular-nums ${rankColor}`}>{rank}</span>

                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-black border border-stone-700/75 p-[1.5px] shrink-0 overflow-hidden flex items-center justify-center">
                        <TileIcon type={row.avatarBadge} className="w-full h-full rounded-[9px]" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-stone-100 truncate">
                          {row.displayName}
                          {isMe && (
                            <span className="ml-1.5 text-xs font-semibold text-purple-300">
                              ({t.lbYou})
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-stone-400 tabular-nums">
                          x{row.maxCombo} · {'★'.repeat(row.stars)}
                        </div>
                      </div>
                    </div>

                    <div className="text-right font-mono tabular-nums text-sm font-bold text-cyan-300">
                      {formatDurationMs(row.clearTimeMs)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

/* === SPIRIT COMPENDIUM (BESTIARY) PORTRAIT SCREEN === */
interface CompendiumScreenProps {
  lang: Lang;
  progress: PlayerProgress;
  onBack: () => void;
}

export const CompendiumView: React.FC<CompendiumScreenProps> = ({
  lang,
  progress,
  onBack,
}) => {
  const t = i18n[lang];
  const unlockedCount = ALL_TILE_TYPES.filter(
    (type) => (progress.banishedCounts[type] ?? 0) > 0
  ).length;

  return (
    <div className="relative z-10 flex-1 flex flex-col min-h-0 animate-fade-in">
      <PortraitTopBar
        title={t.compendium}
        backLabel={t.close}
        onBack={onBack}
        icon={<Ghost className="w-4 h-4 text-rose-300 shrink-0" />}
        rightSlot={
          <span className="font-mono text-xs font-bold text-amber-300 tabular-nums px-2 py-1 rounded-lg bg-stone-950/90 border border-stone-800">
            {unlockedCount}/{ALL_TILE_TYPES.length}
          </span>
        }
      />

      <main className="flex-1 min-h-0 overflow-y-auto px-4 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-3">
        <p className="text-xs text-stone-400 leading-relaxed px-0.5">{t.compendiumSub}</p>

        <div className="space-y-2.5">
          {ALL_TILE_TYPES.map((type) => {
            const count = progress.banishedCounts[type] ?? 0;
            const unlocked = count > 0;
            const entry = t.spiritLore[type];
            return (
              <div
                key={type}
                className={`p-3.5 rounded-2xl border flex items-start gap-3.5 ${
                  unlocked
                    ? 'bg-[#14111e] border-amber-500/25'
                    : 'bg-stone-950/75 border-stone-800/80'
                }`}
              >
                <div
                  className={`w-14 h-14 rounded-xl bg-black border border-stone-800 p-[2px] overflow-hidden shrink-0 flex items-center justify-center ${
                    unlocked ? '' : 'brightness-0 opacity-35'
                  }`}
                >
                  <TileIcon type={type} className="w-full h-full rounded-[9px]" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-stone-100 truncate">
                      {unlocked ? entry.title : '???'}
                    </span>
                    <span className="text-[11px] font-mono text-amber-300 tabular-nums whitespace-nowrap">
                      {t.banishedCountLabel}: {count}
                    </span>
                  </div>
                  <div className="text-[11px] text-cyan-300/85 mt-0.5">
                    {unlocked ? entry.danger : t.lockedLevel}
                  </div>
                  <p className="text-xs text-stone-400 mt-1.5 leading-relaxed">
                    {unlocked ? entry.lore : t.compendiumLocked}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
};

/* === CHAPTER MAP & 3-STAR REPLAY PORTRAIT SCREEN === */
interface ChapterMapScreenProps {
  lang: Lang;
  progress: PlayerProgress;
  onSelectLevel: (level: number) => void;
  onClaimChapterChest: (chapter: number) => void;
  onBack: () => void;
}

export const ChapterMapView: React.FC<ChapterMapScreenProps> = ({
  lang,
  progress,
  onSelectLevel,
  onClaimChapterChest,
  onBack,
}) => {
  const t = i18n[lang];
  const maxChapter = Math.max(4, Math.ceil(progress.highestLevel / 10));
  const initialChapter = Math.min(maxChapter, Math.max(1, Math.ceil(progress.currentLevel / 10)));
  const [selectedChapter, setSelectedChapter] = useState<number>(initialChapter);
  const [chestToast, setChestToast] = useState<string | null>(null);
  const chestToastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (chestToastTimerRef.current !== null) {
        window.clearTimeout(chestToastTimerRef.current);
      }
    };
  }, []);

  const startLvl = (selectedChapter - 1) * 10 + 1;
  const levels = Array.from({ length: 10 }, (_, i) => startLvl + i);
  const chapterStars = levels.reduce(
    (sum, lvl) => sum + (progress.levelStars[String(lvl)] ?? 0),
    0
  );
  const chestClaimed = progress.claimedChapters.includes(selectedChapter);
  const canClaimChest = chapterStars >= 15 && !chestClaimed;

  const handleClaim = () => {
    if (!canClaimChest) return;
    onClaimChapterChest(selectedChapter);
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
      <PortraitTopBar
        title={t.chapterMap}
        backLabel={t.close}
        onBack={onBack}
        icon={<MapIcon className="w-4 h-4 text-emerald-300 shrink-0" />}
        rightSlot={
          <div className="flex items-center gap-1.5 font-mono text-xs font-bold tabular-nums px-2 py-1 rounded-lg bg-stone-950/90 border border-stone-800">
            <span className="text-amber-300">{progress.totalStars} ★</span>
            <span className="text-stone-600">·</span>
            <span className="inline-flex items-center gap-0.5 text-amber-300">
              <Coins className="w-3 h-3" />
              {progress.spiritCoins}
            </span>
          </div>
        }
      />

      {/* Chapter Selector Strip */}
      <div className="shrink-0 px-4 pt-3 pb-2 bg-[#09080f]/80">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {Array.from({ length: maxChapter }, (_, idx) => idx + 1).map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => setSelectedChapter(ch)}
              className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition cursor-pointer ${
                selectedChapter === ch
                  ? 'bg-amber-500 text-stone-950 shadow-sm'
                  : 'bg-stone-950 text-stone-300 border border-stone-800 hover:border-stone-600'
              }`}
            >
              {t.chapterPrefix} {ch}
            </button>
          ))}
        </div>
      </div>

      <main className="flex-1 min-h-0 overflow-y-auto px-4 pt-2 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-4">
        <p className="text-xs text-stone-400 px-0.5">{t.chapterMapSub}</p>

        {/* Chapter Summary + 15-Star Chest */}
        <div className="p-3.5 rounded-2xl bg-[#14111e] border border-stone-800 flex items-center justify-between gap-2.5">
          <div className="min-w-0">
            <div className="text-sm font-bold text-stone-100 truncate">
              {getChapterTitle(selectedChapter, lang)}
            </div>
            <div className="text-xs text-amber-300/90 tabular-nums mt-0.5">
              {chapterStars}/30 ★ · {t.chapterStarsReq}
            </div>
          </div>
          <button
            type="button"
            onClick={handleClaim}
            disabled={!canClaimChest}
            className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 whitespace-nowrap transition ${
              chestClaimed
                ? 'bg-stone-800 text-emerald-300 border border-emerald-500/30 cursor-default'
                : canClaimChest
                  ? 'bg-amber-500 hover:bg-amber-400 text-stone-950 cursor-pointer shadow-[0_0_16px_rgba(245,158,11,0.35)]'
                  : 'bg-stone-900 text-stone-500 border border-stone-800 cursor-not-allowed'
            }`}
          >
            <Gift className="w-3.5 h-3.5" />
            <span>{chestClaimed ? t.chestClaimed : t.claimChest}</span>
          </button>
        </div>

        {chestToast && (
          <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-400/40 text-xs font-semibold text-emerald-200 text-center">
            {chestToast}
          </div>
        )}

        {/* 10 Levels Grid */}
        <div className="grid grid-cols-5 gap-2.5">
          {levels.map((lvl) => {
            const unlocked = lvl <= progress.highestLevel;
            const stars = progress.levelStars[String(lvl)] ?? 0;
            const isBoss = lvl % 10 === 0;
            const bossCost = isBoss ? getBossEntryCost(lvl) : 0;
            const isCurrent = lvl === progress.currentLevel;

            return (
              <button
                key={lvl}
                type="button"
                disabled={!unlocked}
                onClick={() => onSelectLevel(lvl)}
                className={`min-h-[76px] rounded-2xl p-1.5 flex flex-col items-center justify-center gap-1 border transition ${
                  !unlocked
                    ? 'bg-stone-950/60 border-stone-800/70 text-stone-600 cursor-not-allowed'
                    : isBoss
                      ? 'bg-red-950/60 hover:bg-red-900/60 border-rose-500/50 text-rose-100 cursor-pointer'
                      : isCurrent
                        ? 'bg-amber-950/55 hover:bg-amber-900/50 border-amber-400/70 text-amber-100 cursor-pointer'
                        : 'bg-[#171324] hover:bg-[#211c33] border-stone-700/70 text-stone-100 cursor-pointer'
                }`}
              >
                <div className="flex items-center gap-0.5 text-xs font-bold tabular-nums">
                  {isBoss && <Crown className="w-3 h-3 text-amber-400" />}
                  {!unlocked && <Lock className="w-3 h-3 text-stone-600" />}
                  <span>{lvl}</span>
                </div>
                {isBoss && unlocked && (
                  <div className="flex items-center gap-0.5 text-[10px] font-mono text-amber-300 tabular-nums">
                    <Coins className="w-2.5 h-2.5" />
                    <span>{bossCost}</span>
                  </div>
                )}
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3].map((s) => (
                    <Star
                      key={s}
                      className={`w-2.5 h-2.5 ${
                        s <= stars ? 'text-amber-300 fill-amber-300' : 'text-stone-700'
                      }`}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </main>
    </div>
  );
};

/* === INSUFFICIENT SPIRIT COINS PORTRAIT SCREEN === */
interface InsufficientCoinsScreenProps {
  lang: Lang;
  neededCost: number;
  currentCoins: number;
  onOpenChapters: () => void;
  onStartDaily: () => void;
  onBack: () => void;
}

export const InsufficientCoinsView: React.FC<InsufficientCoinsScreenProps> = ({
  lang,
  neededCost,
  currentCoins,
  onOpenChapters,
  onStartDaily,
  onBack,
}) => {
  const t = i18n[lang];
  const copy = t.notEnoughCoinsDesc
    .replace('{cost}', String(neededCost))
    .replace('{have}', String(currentCoins));

  return (
    <div className="relative z-10 flex-1 flex flex-col min-h-0 animate-fade-in">
      <PortraitTopBar
        title={t.notEnoughCoinsTitle}
        backLabel={t.close}
        onBack={onBack}
        icon={<Coins className="w-4 h-4 text-amber-300 shrink-0" />}
      />

      <main className="flex-1 min-h-0 overflow-y-auto px-6 py-6 flex flex-col items-center text-center">
        <div className="my-auto w-full flex flex-col items-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-400/50 flex items-center justify-center text-amber-300 shadow-[0_0_24px_rgba(245,158,11,0.22)]">
            <Coins className="w-8 h-8" />
          </div>
          <h2 className="font-display text-2xl font-bold text-amber-300">{t.notEnoughCoinsTitle}</h2>
          <p className="text-sm text-stone-300 leading-relaxed tabular-nums max-w-[320px]">{copy}</p>
        </div>
      </main>

      <footer className="shrink-0 px-5 pt-3 pb-[max(1.5rem,calc(env(safe-area-inset-bottom)+0.5rem))] border-t border-stone-800/75 bg-[#09080f]/95 space-y-2">
        <button
          type="button"
          onClick={onOpenChapters}
          className="w-full min-h-[48px] rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
        >
          <MapIcon className="w-4 h-4" />
          <span>{t.openChapters}</span>
        </button>
        <button
          type="button"
          onClick={onStartDaily}
          className="w-full min-h-[44px] rounded-xl bg-purple-950/80 hover:bg-purple-900/80 border border-purple-400/40 text-purple-200 font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
        >
          <Calendar className="w-4 h-4" />
          <span>{t.dailyShrine}</span>
        </button>
      </footer>
    </div>
  );
};

/* === SETTINGS PORTRAIT SCREEN === */
interface SettingsScreenProps {
  lang: Lang;
  progress: PlayerProgress;
  currentUser: User | null;
  firebaseReady: boolean;
  isInstallable: boolean;
  isIOS: boolean;
  isInstalled: boolean;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  onSetLang: (lang: Lang) => void;
  onSaveProfile: (displayName: string, badge: GhostBadge) => Promise<void>;
  onSignOut: () => void;
  onInstallApp: () => void;
  onOpenIOSGuide: () => void;
  onBack: () => void;
}

export const SettingsView: React.FC<SettingsScreenProps> = ({
  lang,
  progress,
  currentUser,
  firebaseReady,
  isInstallable,
  isIOS,
  isInstalled,
  onToggleMusic,
  onToggleSfx,
  onSetLang,
  onSaveProfile,
  onSignOut,
  onInstallApp,
  onOpenIOSGuide,
  onBack,
}) => {
  const t = i18n[lang];
  const [nameInput, setNameInput] = useState(progress.displayName);
  const [badgeInput, setBadgeInput] = useState<GhostBadge>(progress.avatarBadge);
  const [isSaving, setIsSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const savedNoticeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setNameInput(progress.displayName);
    setBadgeInput(progress.avatarBadge);
  }, [progress.avatarBadge, progress.displayName]);

  useEffect(() => {
    return () => {
      if (savedNoticeTimerRef.current !== null) {
        window.clearTimeout(savedNoticeTimerRef.current);
      }
    };
  }, []);

  const handleSave = async () => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      await onSaveProfile(nameInput, badgeInput);
      setSavedNotice(true);
      if (savedNoticeTimerRef.current !== null) {
        window.clearTimeout(savedNoticeTimerRef.current);
      }
      savedNoticeTimerRef.current = window.setTimeout(() => {
        savedNoticeTimerRef.current = null;
        setSavedNotice(false);
      }, 1800);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="relative z-10 flex-1 flex flex-col min-h-0 animate-fade-in">
      <PortraitTopBar
        title={t.settings}
        backLabel={t.close}
        onBack={onBack}
        icon={<SettingsIcon className="w-4 h-4 text-cyan-300 shrink-0" />}
      />

      <main className="flex-1 min-h-0 overflow-y-auto px-4 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-5">
        {/* Audio & Language */}
        <section className="p-4 rounded-2xl bg-[#14111e] border border-stone-800 space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 text-sm text-stone-200">
              <Music className="w-4 h-4 text-amber-400" />
              <span>{t.music}</span>
            </div>
            <button
              type="button"
              onClick={onToggleMusic}
              className={`min-h-[38px] px-4 rounded-xl text-xs font-semibold transition cursor-pointer ${
                progress.musicEnabled
                  ? 'bg-cyan-900/70 text-cyan-200 border border-cyan-400/40'
                  : 'bg-stone-900 text-stone-400 border border-stone-700'
              }`}
            >
              {progress.musicEnabled ? t.on : t.off}
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 text-sm text-stone-200">
              {progress.sfxEnabled ? (
                <Volume2 className="w-4 h-4 text-amber-400" />
              ) : (
                <VolumeX className="w-4 h-4 text-stone-500" />
              )}
              <span>{t.sfx}</span>
            </div>
            <button
              type="button"
              onClick={onToggleSfx}
              className={`min-h-[38px] px-4 rounded-xl text-xs font-semibold transition cursor-pointer ${
                progress.sfxEnabled
                  ? 'bg-cyan-900/70 text-cyan-200 border border-cyan-400/40'
                  : 'bg-stone-900 text-stone-400 border border-stone-700'
              }`}
            >
              {progress.sfxEnabled ? t.on : t.off}
            </button>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-stone-200">{t.language}</span>
            <div className="flex items-center gap-1 p-1 bg-stone-950 rounded-xl border border-stone-800">
              <button
                type="button"
                onClick={() => onSetLang('th')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition cursor-pointer ${
                  lang === 'th' ? 'bg-amber-500 text-stone-950' : 'text-stone-400 hover:text-stone-200'
                }`}
              >
                ไทย
              </button>
              <button
                type="button"
                onClick={() => onSetLang('en')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition cursor-pointer ${
                  lang === 'en' ? 'bg-amber-500 text-stone-950' : 'text-stone-400 hover:text-stone-200'
                }`}
              >
                EN
              </button>
            </div>
          </div>
        </section>

        {/* Profile & Spirit Badge (Syncs to Leaderboard) */}
        <section className="p-4 rounded-2xl bg-[#14111e] border border-stone-800 space-y-3.5">
          <label className="block">
            <span className="text-xs font-medium text-stone-400">{t.displayName}</span>
            <input
              type="text"
              maxLength={40}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="mt-1.5 w-full h-11 px-3.5 rounded-xl bg-[#09080f] border border-stone-700 focus:border-amber-400 focus:outline-none text-sm text-stone-100"
            />
          </label>

          <div>
            <span className="text-xs font-medium text-stone-400 block mb-2">{t.ghostBadge}</span>
            <div className="grid grid-cols-4 gap-2">
              {GHOST_BADGES.map((badge) => (
                <button
                  key={badge}
                  type="button"
                  onClick={() => setBadgeInput(badge)}
                  className={`aspect-square rounded-xl p-[2px] overflow-hidden flex items-center justify-center border transition cursor-pointer ${
                    badgeInput === badge
                      ? 'bg-red-950/40 border-amber-400 shadow-[0_0_14px_rgba(251,191,36,0.35)]'
                      : 'bg-black border-stone-800 hover:border-stone-600'
                  }`}
                  aria-label={t.tiles[badge]}
                >
                  <TileIcon type={badge} className="w-full h-full rounded-[9px]" />
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleSave()}
            disabled={isSaving}
            className="w-full min-h-[46px] rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-65 text-stone-950 font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
          >
            {savedNotice ? (
              <>
                <Check className="w-4 h-4 text-stone-950" />
                <span>{t.saved}</span>
              </>
            ) : (
              <span>{isSaving ? t.syncing : t.saveProfile}</span>
            )}
          </button>
        </section>

        {/* Account & PWA Install */}
        <section className="p-4 rounded-2xl bg-[#14111e] border border-stone-800 space-y-2.5">
          {firebaseReady && currentUser && (
            <div className="space-y-2.5">
              <div className="text-xs text-stone-400 flex items-center justify-between gap-2">
                <span>{t.signedInAs}</span>
                <span className="text-stone-200 font-medium truncate max-w-[210px]">
                  {currentUser.email || progress.displayName || currentUser.displayName}
                </span>
              </div>
              <button
                type="button"
                onClick={onSignOut}
                className="w-full min-h-[44px] rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-700 text-stone-300 text-sm font-medium flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>{t.signOut}</span>
              </button>
            </div>
          )}

          {!isInstalled && isInstallable && (
            <button
              type="button"
              onClick={onInstallApp}
              className="w-full min-h-[44px] rounded-xl bg-cyan-950/70 hover:bg-cyan-900/70 border border-cyan-500/40 text-cyan-200 font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{t.installApp}</span>
            </button>
          )}

          {!isInstalled && !isInstallable && isIOS && (
            <button
              type="button"
              onClick={onOpenIOSGuide}
              className="w-full min-h-[44px] rounded-xl bg-cyan-950/70 hover:bg-cyan-900/70 border border-cyan-500/40 text-cyan-200 font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{t.installIOS}</span>
            </button>
          )}
        </section>
      </main>
    </div>
  );
};

/* === HOW TO PLAY PORTRAIT SCREEN === */
interface HowToPlayScreenProps {
  lang: Lang;
  onBack: () => void;
}

export const HowToPlayView: React.FC<HowToPlayScreenProps> = ({ lang, onBack }) => {
  const t = i18n[lang];
  return (
    <div className="relative z-10 flex-1 flex flex-col min-h-0 animate-fade-in">
      <PortraitTopBar
        title={t.howToPlay}
        backLabel={t.close}
        onBack={onBack}
        icon={<BookOpen className="w-4 h-4 text-amber-400 shrink-0" />}
      />

      <main className="flex-1 min-h-0 overflow-y-auto px-4 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-4">
        <div className="p-4 rounded-2xl bg-[#14111e] border border-stone-800">
          <ol className="space-y-3 text-xs sm:text-sm text-stone-300 leading-relaxed list-decimal list-inside">
            <li>{t.rule1}</li>
            <li>{t.rule2}</li>
            <li>{t.rule3}</li>
            <li>{t.rule4}</li>
            <li>{t.rule5}</li>
            <li className="text-amber-200/95">{t.rule6}</li>
            <li className="text-purple-200/95">{t.rule7}</li>
            <li className="text-emerald-200/95">{t.endlessRule}</li>
          </ol>
        </div>

        <div className="p-4 rounded-2xl bg-[#14111e] border border-stone-800 space-y-3 text-xs">
          <div className="flex items-start gap-2.5">
            <span className="font-semibold text-amber-300 whitespace-nowrap">{t.rewind}:</span>
            <span className="text-stone-400 leading-relaxed">{t.rewindDesc}</span>
          </div>
          <div className="flex items-start gap-2.5">
            <span className="font-semibold text-cyan-300 whitespace-nowrap">{t.spiritWind}:</span>
            <span className="text-stone-400 leading-relaxed">{t.spiritWindDesc}</span>
          </div>
          <div className="flex items-start gap-2.5">
            <span className="font-semibold text-purple-300 whitespace-nowrap">{t.thirdEye}:</span>
            <span className="text-stone-400 leading-relaxed">{t.thirdEyeDesc}</span>
          </div>
          <div className="flex items-start gap-2.5">
            <span className="font-semibold text-emerald-300 whitespace-nowrap">
              {t.spiritPocket}:
            </span>
            <span className="text-stone-400 leading-relaxed">{t.spiritPocketDesc}</span>
          </div>
        </div>
      </main>
    </div>
  );
};

/* === iOS INSTALL GUIDE PORTRAIT SCREEN === */
interface IOSInstallScreenProps {
  lang: Lang;
  onBack: () => void;
}

export const IOSInstallView: React.FC<IOSInstallScreenProps> = ({ lang, onBack }) => {
  const t = i18n[lang];
  return (
    <div className="relative z-10 flex-1 flex flex-col min-h-0 animate-fade-in">
      <PortraitTopBar
        title={t.iosInstallTitle}
        backLabel={t.close}
        onBack={onBack}
        icon={<Download className="w-4 h-4 text-cyan-300 shrink-0" />}
      />

      <main className="flex-1 min-h-0 overflow-y-auto px-6 py-6 flex flex-col items-center text-center">
        <div className="my-auto w-full flex flex-col items-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-cyan-950/70 border border-cyan-500/40 flex items-center justify-center text-cyan-300">
            <Download className="w-8 h-8" />
          </div>
          <h2 className="font-display text-xl font-bold text-amber-300">{t.iosInstallTitle}</h2>
          <div className="w-full max-w-[340px] p-4 rounded-2xl bg-[#14111e] border border-stone-800 text-left">
            <ol className="text-sm text-stone-300 space-y-3 list-decimal list-inside leading-relaxed">
              <li>{t.iosInstallStep1}</li>
              <li>{t.iosInstallStep2}</li>
            </ol>
          </div>
        </div>
      </main>

      <footer className="shrink-0 px-5 pt-3 pb-[max(1.5rem,calc(env(safe-area-inset-bottom)+0.5rem))] border-t border-stone-800/75 bg-[#09080f]/95">
        <button
          type="button"
          onClick={onBack}
          className="w-full min-h-[48px] rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-100 font-semibold text-sm transition cursor-pointer"
        >
          {t.close}
        </button>
      </footer>
    </div>
  );
};

/* === FORCE UPDATE PORTRAIT SCREEN (NON-DISMISSIBLE GATE) === */
interface ForceUpdateScreenProps {
  lang: Lang;
  isUpdating: boolean;
  onUpdateNow: () => void;
}

export const ForceUpdateView: React.FC<ForceUpdateScreenProps> = ({
  lang,
  isUpdating,
  onUpdateNow,
}) => {
  const t = i18n[lang];
  return (
    <div className="relative z-20 flex-1 flex flex-col min-h-0 justify-between px-6 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(1.5rem,calc(env(safe-area-inset-bottom)+0.5rem))] animate-fade-in">
      <div className="flex-1 min-h-0 overflow-y-auto flex flex-col items-center justify-center text-center">
        <div className="mb-5 w-20 h-20 rounded-3xl bg-amber-500/15 border border-amber-400/50 flex items-center justify-center text-amber-300 shadow-[0_0_32px_rgba(245,158,11,0.28)] shrink-0">
          <RefreshCw className={`w-10 h-10 ${isUpdating ? 'animate-spin' : ''}`} />
        </div>

        <h1 className="font-display text-2xl font-bold text-amber-300 mb-2 text-balance">
          {t.forceUpdateTitle}
        </h1>
        <p className="text-sm text-stone-300 leading-relaxed max-w-[320px]">
          {t.forceUpdateDesc}
        </p>
      </div>

      <button
        type="button"
        onClick={onUpdateNow}
        disabled={isUpdating}
        className="shrink-0 w-full min-h-[52px] rounded-xl bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-500 disabled:opacity-70 text-stone-950 font-bold text-base shadow-[0_8px_28px_rgba(245,158,11,0.4)] hover:brightness-110 active:scale-[0.98] transition cursor-pointer flex items-center justify-center gap-2"
      >
        <RefreshCw className={`w-4 h-4 ${isUpdating ? 'animate-spin' : ''}`} />
        <span>{isUpdating ? t.updatingLabel : t.forceUpdateButton}</span>
      </button>
    </div>
  );
};

/* === INVENTORY PORTRAIT SCREEN === */
interface InventoryScreenProps {
  lang: Lang;
  progress: PlayerProgress;
  nextHeartInMs: number;
  onUsePotion: (itemId: 'potion' | 'highPotion') => void;
  onOpenMarket: () => void;
  onBack: () => void;
}

export const InventoryView: React.FC<InventoryScreenProps> = ({
  lang,
  progress,
  nextHeartInMs,
  onUsePotion,
  onOpenMarket,
  onBack,
}) => {
  const t = i18n[lang];
  const ownedItems = ALL_INVENTORY_ITEMS.filter(
    (itemId) => getItemCountFromProgress(progress, itemId) > 0
  );

  return (
    <div className="relative z-10 flex-1 flex flex-col min-h-0 animate-fade-in">
      <PortraitTopBar
        title={t.inventory}
        backLabel={t.close}
        onBack={onBack}
        icon={<Package className="w-4 h-4 text-emerald-300 shrink-0" />}
        rightSlot={
          <div className="flex items-center gap-1 font-mono text-xs font-bold text-amber-300 tabular-nums px-2 py-1.5 rounded-lg bg-stone-950/90 border border-stone-800">
            <Coins className="w-3.5 h-3.5 text-amber-400" />
            <span>{progress.spiritCoins}</span>
          </div>
        }
      />

      {/* Hearts Status Sub-header */}
      <div className="shrink-0 px-4 pt-3 pb-2 bg-[#09080f]/80">
        <div className="p-3 rounded-2xl bg-[#14111e] border border-rose-500/25 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {Array.from({ length: MAX_HEARTS }).map((_, idx) => {
              const filled = idx < progress.hearts;
              return (
                <Heart
                  key={idx}
                  className={`w-4 h-4 ${
                    filled ? 'text-rose-500 fill-rose-500' : 'text-stone-700'
                  }`}
                />
              );
            })}
            <span className="ml-1.5 text-xs font-bold text-stone-100 tabular-nums">
              {progress.hearts}/{MAX_HEARTS} {t.heartsLabel}
            </span>
          </div>
          <span className="text-[11px] font-mono text-stone-400 tabular-nums whitespace-nowrap">
            {progress.hearts >= MAX_HEARTS
              ? t.heartsFull
              : `${t.nextHeartIn} ${formatRecoveryCountdown(nextHeartInMs)}`}
          </span>
        </div>
      </div>

      <main className="flex-1 min-h-0 overflow-y-auto px-4 pt-2 pb-4 space-y-3">
        <p className="text-xs text-stone-400 leading-relaxed px-0.5">{t.inventorySub}</p>

        {ownedItems.length === 0 ? (
          <div className="py-14 px-4 text-center text-sm text-stone-400 bg-[#120f1a] rounded-2xl border border-stone-800/70">
            {t.inventoryEmpty}
          </div>
        ) : (
          <div className="space-y-2.5">
            {ownedItems.map((itemId) => {
              const count = getItemCountFromProgress(progress, itemId);
              const meta = t.items[itemId];
              const isPotion = isUsablePotionItem(itemId);
              const canDrink = isPotion && progress.hearts < MAX_HEARTS && count > 0;

              return (
                <div
                  key={itemId}
                  className={`p-3.5 rounded-2xl flex items-start gap-3.5 ${getItemCardBorderClass(
                    itemId
                  )}`}
                >
                  <div className="w-12 h-12 rounded-xl bg-[#0a0811] border border-white/10 p-1.5 shrink-0 flex items-center justify-center">
                    <ItemIcon itemId={itemId} className="w-full h-full" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-stone-100 truncate">
                        {meta.name}
                      </span>
                      <span className="font-mono text-xs font-extrabold text-amber-300 tabular-nums whitespace-nowrap">
                        x{count}
                      </span>
                    </div>
                    <div
                      className={`text-[11px] font-medium mt-0.5 ${
                        itemId === 'potion'
                          ? 'text-emerald-300'
                          : itemId === 'highPotion'
                            ? 'text-purple-300'
                            : 'text-cyan-300/85'
                      }`}
                    >
                      {meta.tag}
                    </div>
                    <p className="text-xs text-stone-300/90 mt-1.5 leading-relaxed">{meta.desc}</p>

                    {isPotion && (
                      <div className="mt-2.5">
                        <button
                          type="button"
                          disabled={!canDrink}
                          onClick={() => onUsePotion(itemId as 'potion' | 'highPotion')}
                          className={`min-h-[38px] px-4 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                            canDrink
                              ? itemId === 'highPotion'
                                ? 'bg-purple-500 hover:bg-purple-400 text-white cursor-pointer'
                                : 'bg-emerald-500 hover:bg-emerald-400 text-stone-950 cursor-pointer'
                              : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                          }`}
                        >
                          {progress.hearts >= MAX_HEARTS ? t.heartsFull : t.useItem}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <footer className="shrink-0 px-4 pt-3 pb-[max(1.5rem,calc(env(safe-area-inset-bottom)+0.5rem))] border-t border-stone-800/75 bg-[#09080f]/95">
        <button
          type="button"
          onClick={onOpenMarket}
          className="w-full min-h-[48px] rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/45 text-amber-200 font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap"
        >
          <Store className="w-4 h-4 text-amber-300" />
          <span>{t.market}</span>
        </button>
      </footer>
    </div>
  );
};

/* === OUT OF HEARTS PORTRAIT SCREEN === */
interface OutOfHeartsScreenProps {
  lang: Lang;
  nextHeartInMs: number;
  potionCount: number;
  highPotionCount: number;
  onUsePotion: (itemId: 'potion' | 'highPotion') => void;
  onStartEndless: () => void;
  onOpenInventory: () => void;
  onOpenMarket: () => void;
  onBack: () => void;
}

export const OutOfHeartsView: React.FC<OutOfHeartsScreenProps> = ({
  lang,
  nextHeartInMs,
  potionCount,
  highPotionCount,
  onUsePotion,
  onStartEndless,
  onOpenInventory,
  onOpenMarket,
  onBack,
}) => {
  const t = i18n[lang];

  return (
    <div className="relative z-10 flex-1 flex flex-col min-h-0 animate-fade-in">
      <PortraitTopBar
        title={t.outOfHeartsTitle}
        backLabel={t.close}
        onBack={onBack}
        icon={<Heart className="w-4 h-4 text-rose-400 shrink-0" />}
      />

      <main className="flex-1 min-h-0 overflow-y-auto px-5 py-5 flex flex-col items-center text-center">
        <div className="my-auto w-full flex flex-col items-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-rose-950/70 border border-rose-500/45 flex items-center justify-center text-rose-400 shadow-[0_0_24px_rgba(244,63,94,0.28)] shrink-0">
            <Heart className="w-8 h-8" />
          </div>

          <div>
            <h2 className="font-display text-2xl font-bold text-rose-300">{t.outOfHeartsTitle}</h2>
            <p className="mt-2 text-sm text-stone-300 leading-relaxed max-w-[320px]">
              {t.outOfHeartsDesc}
            </p>
          </div>

          <div className="w-full max-w-[360px] py-3 px-4 rounded-2xl bg-[#14111e] border border-rose-500/25 flex items-center justify-between text-xs">
            <span className="text-stone-400">{t.nextHeartIn}</span>
            <span className="font-mono text-base font-bold text-rose-300 tabular-nums">
              {formatRecoveryCountdown(nextHeartInMs)}
            </span>
          </div>

          {/* Tip: Farm Spirit Gold in Endless Mode & Buy Potions in the Spirit Market */}
          <div className="w-full max-w-[360px] p-4 rounded-2xl bg-amber-950/35 border border-amber-400/40 text-left space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
              <InfinityIcon className="w-4 h-4 text-amber-300 shrink-0" />
              <span>{t.endlessTipTitle}</span>
            </div>
            <p className="text-xs text-stone-200 leading-relaxed">{t.endlessTipDesc}</p>
          </div>
        </div>
      </main>

      <footer className="shrink-0 px-5 pt-2.5 pb-[max(1.5rem,calc(env(safe-area-inset-bottom)+0.5rem))] border-t border-stone-800/75 bg-[#09080f]/95 space-y-2">
        <button
          type="button"
          onClick={onStartEndless}
          className="w-full min-h-[46px] rounded-xl bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-500 text-stone-950 font-bold text-sm flex items-center justify-center gap-2 shadow-[0_6px_22px_rgba(245,158,11,0.35)] hover:brightness-110 active:scale-[0.98] transition cursor-pointer whitespace-nowrap"
        >
          <InfinityIcon className="w-4 h-4 shrink-0" />
          <span>{t.playEndlessBtn}</span>
        </button>

        {(potionCount > 0 || highPotionCount > 0) && (
          <div
            className={
              potionCount > 0 && highPotionCount > 0 ? 'grid grid-cols-2 gap-2' : 'space-y-2'
            }
          >
            {potionCount > 0 && (
              <button
                type="button"
                onClick={() => onUsePotion('potion')}
                className="w-full min-h-[42px] px-2 rounded-xl bg-emerald-950/75 hover:bg-emerald-900/80 border-2 border-emerald-400/85 text-emerald-100 font-semibold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap"
              >
                <ItemIcon itemId="potion" className="w-4 h-4 shrink-0" />
                <span className="truncate">
                  {t.usePotionBtn} ({potionCount})
                </span>
              </button>
            )}
            {highPotionCount > 0 && (
              <button
                type="button"
                onClick={() => onUsePotion('highPotion')}
                className="w-full min-h-[42px] px-2 rounded-xl bg-purple-950/75 hover:bg-purple-900/80 border-2 border-purple-400/90 text-purple-100 font-semibold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap"
              >
                <ItemIcon itemId="highPotion" className="w-4 h-4 shrink-0" />
                <span className="truncate">
                  {t.useHighPotionBtn} ({highPotionCount})
                </span>
              </button>
            )}
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onOpenInventory}
            className="min-h-[42px] rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-100 font-semibold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap"
          >
            <Package className="w-4 h-4 text-emerald-300" />
            <span>{t.inventory}</span>
          </button>
          <button
            type="button"
            onClick={onOpenMarket}
            className="min-h-[42px] rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-100 font-semibold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap"
          >
            <Store className="w-4 h-4 text-amber-300" />
            <span>{t.market}</span>
          </button>
        </div>
      </footer>
    </div>
  );
};

/* === ENDLESS SURVIVAL SUMMARY PORTRAIT SCREEN === */
interface EndlessSummaryScreenProps {
  lang: Lang;
  reason: 'tray' | 'timeout';
  goldEarned: number;
  totalSpiritCoins: number;
  survivedMs: number;
  wavesCleared: number;
  maxCombo: number;
  onPlayAgain: () => void;
  onOpenMarket: () => void;
  onMenu: () => void;
}

export const EndlessSummaryView: React.FC<EndlessSummaryScreenProps> = ({
  lang,
  reason,
  goldEarned,
  totalSpiritCoins,
  survivedMs,
  wavesCleared,
  maxCombo,
  onPlayAgain,
  onOpenMarket,
  onMenu,
}) => {
  const t = i18n[lang];

  return (
    <div className="relative z-10 flex-1 flex flex-col min-h-0 animate-fade-in">
      <PortraitTopBar
        title={t.endlessMode}
        backLabel={t.menu}
        onBack={onMenu}
        icon={<InfinityIcon className="w-4 h-4 text-amber-300 shrink-0" />}
        rightSlot={
          <span className="font-mono text-xs font-bold text-amber-300 flex items-center gap-1 tabular-nums px-2 py-1 rounded-lg bg-stone-950/90 border border-stone-800">
            <Coins className="w-3.5 h-3.5 text-amber-400" />
            <span>{totalSpiritCoins}</span>
          </span>
        }
      />

      <main className="flex-1 min-h-0 overflow-y-auto px-5 py-5 flex flex-col items-center text-center">
        <div className="my-auto w-full flex flex-col items-center">
          <div className="mb-4 w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-400/50 text-amber-300 flex items-center justify-center shadow-[0_0_28px_rgba(245,158,11,0.28)] shrink-0">
            <InfinityIcon className="w-8 h-8" />
          </div>

          <h2 className="font-display text-2xl font-bold text-amber-300 mb-1.5 text-balance">
            {t.endlessSummaryTitle}
          </h2>
          <p className="text-xs text-stone-400 mb-1">
            {reason === 'timeout' ? t.timeoutTitle : t.gameOverTitle}
          </p>
          <p className="text-sm text-stone-300 mb-5 max-w-[320px] leading-relaxed">
            {t.endlessSummarySub}
          </p>

          {/* Big Gold Reward Card */}
          <div className="w-full mb-3 py-4 px-4 rounded-2xl bg-gradient-to-br from-amber-950/60 via-[#191326] to-stone-950 border border-amber-400/45 flex items-center justify-between gap-3">
            <div className="text-left">
              <div className="text-xs font-semibold text-amber-200/85">{t.endlessGoldLabel}</div>
              <div className="text-[11px] text-stone-400 mt-0.5">{t.endlessNoHeartsTag}</div>
            </div>
            <div className="font-mono text-2xl font-extrabold text-amber-300 flex items-center gap-1.5 tabular-nums">
              <Coins className="w-6 h-6 text-amber-400 shrink-0" />
              <span>+{goldEarned}</span>
            </div>
          </div>

          {/* Survival Stats Grid */}
          <div className="w-full mb-3 grid grid-cols-3 gap-2 text-left">
            <div className="py-3 px-3 rounded-2xl bg-[#14111e] border border-stone-800/90">
              <div className="text-[11px] text-stone-400 flex items-center gap-1 truncate">
                <Clock className="w-3 h-3 text-cyan-300 shrink-0" />
                <span className="truncate">{t.endlessSurvivedStat}</span>
              </div>
              <div className="mt-1 font-mono text-base font-bold text-stone-100 tabular-nums">
                {formatDurationMs(survivedMs)}
              </div>
            </div>
            <div className="py-3 px-3 rounded-2xl bg-[#14111e] border border-stone-800/90">
              <div className="text-[11px] text-stone-400 flex items-center gap-1 truncate">
                <Sparkles className="w-3 h-3 text-emerald-300 shrink-0" />
                <span className="truncate">{t.endlessWavesClearedStat}</span>
              </div>
              <div className="mt-1 font-mono text-base font-bold text-emerald-300 tabular-nums">
                {wavesCleared}
              </div>
            </div>
            <div className="py-3 px-3 rounded-2xl bg-[#14111e] border border-stone-800/90">
              <div className="text-[11px] text-stone-400 flex items-center gap-1 truncate">
                <Flame className="w-3 h-3 text-amber-400 shrink-0" />
                <span className="truncate">{t.maxComboStat}</span>
              </div>
              <div className="mt-1 font-mono text-base font-bold text-amber-300 tabular-nums">
                x{Math.max(1, maxCombo)}
              </div>
            </div>
          </div>

          {/* Explicit No Loot Drops Notice */}
          <div className="w-full py-3 px-4 rounded-2xl bg-[#14111e] border border-stone-800/80 flex items-center gap-2.5 text-left">
            <Package className="w-4 h-4 text-stone-500 shrink-0" />
            <span className="text-xs text-stone-400 leading-snug">{t.endlessNoLootNotice}</span>
          </div>
        </div>
      </main>

      <footer className="shrink-0 px-5 pt-3 pb-[max(1.5rem,calc(env(safe-area-inset-bottom)+0.5rem))] border-t border-stone-800/75 bg-[#09080f]/95 space-y-2">
        <button
          type="button"
          onClick={onPlayAgain}
          className="w-full min-h-[48px] rounded-xl bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-500 text-stone-950 font-bold text-base shadow-[0_6px_24px_rgba(245,158,11,0.35)] hover:brightness-110 active:scale-[0.98] transition cursor-pointer whitespace-nowrap flex items-center justify-center gap-2"
        >
          <InfinityIcon className="w-4 h-4" />
          <span>{t.endlessPlayAgain}</span>
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onOpenMarket}
            className="min-h-[42px] rounded-xl bg-stone-800 hover:bg-stone-700 border border-amber-400/35 text-amber-200 font-semibold text-sm flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap"
          >
            <Store className="w-4 h-4 text-amber-300" />
            <span>{t.market}</span>
          </button>
          <button
            type="button"
            onClick={onMenu}
            className="min-h-[42px] rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-700/60 text-stone-300 font-medium text-sm transition cursor-pointer whitespace-nowrap"
          >
            {t.menu}
          </button>
        </div>
      </footer>
    </div>
  );
};

/* === MANDATORY GOOGLE AUTH & CLOUD SYNC GATE SCREEN === */
interface AuthGateScreenProps {
  lang: Lang;
  authReady: boolean;
  currentUser: User | null;
  firebaseReady: boolean;
  isOnline: boolean;
  cloudSyncing: boolean;
  cloudSyncError: string | null;
  authActionPending: boolean;
  authError: string | null;
  onSetLang: (lang: Lang) => void;
  onSignIn: () => void;
  onRetrySync: () => void;
  onSignOut: () => void;
}

export const AuthGateView: React.FC<AuthGateScreenProps> = ({
  lang,
  authReady,
  currentUser,
  firebaseReady,
  isOnline,
  cloudSyncing,
  cloudSyncError,
  authActionPending,
  authError,
  onSetLang,
  onSignIn,
  onRetrySync,
  onSignOut,
}) => {
  const t = i18n[lang];

  return (
    <div className="relative z-10 flex-1 min-h-0 overflow-y-auto px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.5rem,calc(env(safe-area-inset-bottom)+0.5rem))] animate-fade-in">
      <div className="min-h-full flex flex-col justify-between gap-4">
        <header className="flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onSetLang(lang === 'th' ? 'en' : 'th')}
            className="min-h-[40px] px-3 rounded-xl bg-black/70 backdrop-blur-md border border-stone-800/90 text-xs font-bold text-amber-200/90 hover:border-red-800/80 transition cursor-pointer whitespace-nowrap"
          >
            {lang === 'th' ? 'ไทย · EN' : 'EN · ไทย'}
          </button>
        </header>

        <div className="my-auto py-4 flex flex-col items-center text-center">
          <div className="relative flex items-end justify-center gap-2.5 mb-4">
            <div
              className="pointer-events-none absolute -inset-x-10 -inset-y-6 rounded-full opacity-80"
              style={{
                background:
                  'radial-gradient(circle at 50% 55%, rgba(153, 27, 27, 0.34), rgba(12, 8, 14, 0) 68%)',
                filter: 'blur(16px)',
              }}
            />
            <div className="relative w-14 h-16 rounded-xl bg-[#070509] border border-stone-700/80 border-b-4 border-b-black p-[2px] overflow-hidden shadow-[0_14px_30px_rgba(0,0,0,0.95)] -rotate-8">
              <TileIcon type="phitakhon" className="w-full h-full rounded-[9px]" />
            </div>
            <div className="relative w-[74px] h-[84px] rounded-2xl bg-[#070408] border border-red-600/65 border-b-4 border-b-black p-[2px] overflow-hidden shadow-[0_0_38px_rgba(185,28,28,0.45),0_18px_36px_rgba(0,0,0,0.98)] animate-ghost-hover">
              <TileIcon type="krasue" className="w-full h-full rounded-[13px]" />
            </div>
            <div className="relative w-14 h-16 rounded-xl bg-[#070509] border border-amber-700/65 border-b-4 border-b-black p-[2px] overflow-hidden shadow-[0_14px_30px_rgba(0,0,0,0.95)] rotate-8">
              <TileIcon type="incense" className="w-full h-full rounded-[9px]" />
            </div>
          </div>

          <h1
            className="font-display text-4xl font-bold tracking-wider text-stone-100 text-balance"
            style={{
              textShadow: '0 4px 24px rgba(0,0,0,0.98), 0 0 28px rgba(153,27,27,0.42)',
            }}
          >
            {t.appTitle}
          </h1>
          <p className="mt-1.5 text-sm font-medium text-red-200/80 tracking-wide drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
            {t.appSubtitle}
          </p>

          <div className="mt-3.5 h-px w-32 bg-gradient-to-r from-transparent via-red-700/85 to-transparent" />

          {!authReady ? (
            <div className="mt-8 flex flex-col items-center gap-3 text-sm text-stone-300">
              <RefreshCw className="w-6 h-6 text-red-400 animate-spin" />
              <span>{t.authChecking}</span>
            </div>
          ) : currentUser && cloudSyncing ? (
            <div className="mt-8 flex flex-col items-center gap-3 text-sm text-stone-300">
              <RefreshCw className="w-6 h-6 text-amber-400 animate-spin" />
              <span>{t.authSyncing}</span>
            </div>
          ) : currentUser && cloudSyncError ? (
            <div className="mt-6 w-full max-w-[360px] p-4 rounded-2xl bg-red-950/55 backdrop-blur-md border border-red-600/45 space-y-3 text-center">
              <div className="text-sm font-bold text-red-300">{t.authSyncFailedTitle}</div>
              <p className="text-xs text-stone-300 leading-relaxed">{t.authSyncFailedDesc}</p>
            </div>
          ) : (
            <div className="mt-6 w-full max-w-[360px] p-4 rounded-2xl bg-[#09060d]/85 backdrop-blur-md border border-red-900/50 space-y-2 text-center shadow-[0_12px_32px_rgba(0,0,0,0.85)]">
              <div className="text-sm font-bold text-amber-200">{t.authGateTitle}</div>
              <p className="text-xs text-stone-300 leading-relaxed">{t.authGateDesc}</p>
              {authError && (
                <p className="pt-1 text-xs text-red-300 break-words">{authError}</p>
              )}
            </div>
          )}
        </div>

        <footer className="shrink-0 space-y-2">
          {!authReady || (currentUser && cloudSyncing) ? null : currentUser && cloudSyncError ? (
            <>
              <button
                type="button"
                onClick={onRetrySync}
                disabled={!isOnline}
                className="w-full min-h-[52px] rounded-2xl bg-gradient-to-r from-[#45070c] via-[#7c0e17] to-[#34060a] hover:brightness-115 disabled:opacity-50 border border-red-500/45 text-stone-100 font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>{t.retrySync}</span>
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="w-full min-h-[44px] rounded-xl bg-black/75 hover:bg-stone-900 border border-stone-800 text-stone-300 text-sm font-medium flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>{t.signOut}</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              disabled={!firebaseReady || !isOnline || authActionPending}
              className="w-full min-h-[54px] rounded-2xl bg-gradient-to-r from-[#3f070c] via-[#7c0e17] to-[#320509] disabled:opacity-55 border border-red-500/45 text-stone-50 font-display font-bold text-base tracking-wider shadow-[0_12px_36px_rgba(127,29,29,0.55),inset_0_1px_0_rgba(254,202,202,0.18)] hover:brightness-115 active:scale-[0.98] transition cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
            >
              {authActionPending ? (
                <RefreshCw className="w-5 h-5 animate-spin shrink-0 text-amber-300" />
              ) : (
                <LogIn className="w-5 h-5 shrink-0 text-amber-400" />
              )}
              <span>{t.signInGoogle}</span>
            </button>
          )}
        </footer>
      </div>
    </div>
  );
};
