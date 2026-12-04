import React, { useEffect, useMemo, useRef, useState } from 'react';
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
  Shield,
  Sparkles,
  Star,
  Store,
  Trophy,
  Volume2,
  VolumeX,
  Wand2,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  ALL_AMULET_IDS,
  ALL_INVENTORY_ITEMS,
  AMULET_SPECS,
  MAX_EQUIPPED_AMULETS,
  MAX_HEARTS,
  getAmuletMilestoneProgress,
  getBossEntryCost,
  getSpiritMasteryTier,
  isAmuletMilestoneMet,
  isUsablePotionItem,
  type AmuletId,
  type InventoryItemId,
} from '../game';
import { getChapterTitle, i18n, type Lang } from '../i18n';
import {
  ALL_TILE_TYPES,
  GHOST_BADGES,
  HeroTileTrio,
  ItemIcon,
  StatusEmblem,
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
    return 'border-2 border-emerald-300/75 border-b-[4px] border-b-[#062b22] bg-[#112622]/90 shadow-[0_8px_20px_rgba(16,185,129,0.2)]';
  }
  if (itemId === 'highPotion') {
    return 'border-2 border-fuchsia-300/80 border-b-[4px] border-b-[#230b33] bg-[#241236]/90 shadow-[0_8px_22px_rgba(217,70,239,0.24)]';
  }
  return 'border border-purple-300/20 border-b-[4px] border-b-[#0a0514] bg-[#1c122e]/92 shadow-[0_8px_18px_rgba(6,3,15,0.5)]';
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
  <header className="shrink-0 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 border-b border-purple-300/20 bg-[#170e27]/92 flex items-center justify-between gap-2">
    <div className="min-w-[44px] flex items-center justify-start">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="min-w-[42px] min-h-[42px] -ml-1 rounded-2xl bg-[#24163b]/80 hover:bg-[#311f4f] border border-purple-300/20 flex items-center justify-center text-purple-100 hover:text-amber-50 transition active:scale-95 cursor-pointer shrink-0"
          aria-label={backLabel}
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
      )}
    </div>

    <div className="flex items-center gap-2 min-w-0 justify-center">
      {icon}
      <h1 className="font-display text-lg font-bold text-amber-50 truncate">
        {title}
      </h1>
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
  isPractice?: boolean;
  dailyHeartRestored?: boolean;
  stars: number;
  coinsEarned: number;
  droppedItems: InventoryItemId[];
  timeRemainingSec: number;
  clearTimeMs: number;
  maxCombo: number;
  onNextLevel: () => void;
  onChallengeRealBoss?: () => void;
  onOpenDailyRankings: () => void;
  onMenu: () => void;
}

export const VictoryView: React.FC<VictoryScreenProps> = ({
  lang,
  level,
  isBoss,
  isDaily,
  isPractice = false,
  dailyHeartRestored = false,
  stars,
  coinsEarned,
  droppedItems,
  timeRemainingSec,
  clearTimeMs,
  maxCombo,
  onNextLevel,
  onChallengeRealBoss,
  onOpenDailyRankings,
  onMenu,
}) => {
  const t = i18n[lang];
  const nextBossCost = !isDaily && !isPractice ? getBossEntryCost(level + 1) : 0;
  const realBossCost = isPractice ? getBossEntryCost(level) : 0;

  return (
    <div className="relative z-10 flex-1 flex flex-col min-h-0 animate-fade-in">
      <PortraitTopBar
        title={isDaily ? t.dailyBannerLabel : `${t.level} ${level}`}
        backLabel={t.menu}
        onBack={onMenu}
        icon={
          isDaily ? (
            <Calendar className="w-4 h-4 text-fuchsia-300 shrink-0" />
          ) : isBoss ? (
            <Crown className="w-4 h-4 text-amber-300 shrink-0" />
          ) : (
            <Sparkles className="w-4 h-4 text-emerald-300 shrink-0" />
          )
        }
        rightSlot={
          <span className="font-mono text-xs font-bold text-amber-200 flex items-center gap-1 tabular-nums">
            <Coins className="w-3.5 h-3.5 text-amber-300" />+{coinsEarned}
          </span>
        }
      />

      <main className="flex-1 min-h-0 overflow-y-auto px-5 py-6 flex flex-col items-center text-center">
        <div
          className={`mb-4 w-20 h-20 rounded-3xl overflow-hidden border-2 border-b-[5px] shrink-0 ${
            isDaily
              ? 'border-fuchsia-300/75 border-b-[#1e0b36] shadow-[0_0_30px_rgba(217,70,239,0.36)]'
              : isBoss
                ? 'border-amber-300/80 border-b-[#2b0f18] shadow-[0_0_32px_rgba(251,191,36,0.4)]'
                : 'border-emerald-300/75 border-b-[#072620] shadow-[0_0_28px_rgba(110,231,183,0.34)]'
          }`}
        >
          <StatusEmblem
            kind={isDaily ? 'dailyVictory' : isBoss ? 'bossVictory' : 'victory'}
            className="w-full h-full"
          />
        </div>

        {/* 3-Star Spirit Mastery Row */}
        {!isPractice && (
          <div
            className="flex items-center justify-center gap-3 mb-3.5 shrink-0"
            aria-label={`${stars}/3 ${t.starsLabel}`}
          >
            {[1, 2, 3].map((idx) => {
              const lit = idx <= stars;
              return (
                <div
                  key={idx}
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center border-2 border-b-[4px] transition-transform ${
                    lit
                      ? 'bg-gradient-to-b from-amber-300/30 to-amber-600/25 border-amber-300/80 border-b-amber-800/80 text-amber-200 shadow-[0_0_22px_rgba(251,191,36,0.42)] scale-105'
                      : 'bg-[#1a102b]/85 border-purple-300/15 border-b-[#0a0514] text-purple-300/25'
                  }`}
                >
                  <Star className={`w-5 h-5 ${lit ? 'fill-amber-300 text-amber-200' : ''}`} />
                </div>
              );
            })}
          </div>
        )}

        <h2 className="font-display text-2xl font-bold text-amber-50 mb-1.5 text-balance">
          {isPractice
            ? t.bossPracticeCompleteTitle
            : isDaily
              ? t.dailyVictoryTitle
              : isBoss
                ? t.victoryBossTitle
                : t.victoryTitle}
        </h2>
        <p className="text-sm text-purple-200/75 mb-4">
          {isPractice ? t.bossPracticeCompleteSub : t.victorySub}
        </p>

        {dailyHeartRestored && (
          <div className="w-full mb-3 py-2.5 px-3.5 rounded-2xl bg-emerald-950/65 border border-emerald-400/50 text-emerald-200 text-xs font-bold flex items-center justify-center gap-2">
            <Heart className="w-4 h-4 text-rose-400 fill-rose-500 shrink-0" />
            <span>{t.dailyHeartRestoredNotice}</span>
          </div>
        )}

        <div className="w-full mb-3 grid grid-cols-2 gap-2.5 text-left">
          <div className="py-3 px-3.5 rounded-2xl bg-[#1c122e]/92 border border-purple-300/20 border-b-[4px] border-b-[#0a0514]">
            <div className="text-[11px] text-purple-200/70 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-emerald-300" />
              <span>{isDaily ? t.dailyClearTimeStat : t.timeRemainingStat}</span>
            </div>
            <div className="mt-1 font-mono text-lg font-bold text-amber-50 tabular-nums">
              {isDaily ? formatDurationMs(clearTimeMs) : formatSeconds(timeRemainingSec)}
            </div>
          </div>
          <div className="py-3 px-3.5 rounded-2xl bg-[#1c122e]/92 border border-purple-300/20 border-b-[4px] border-b-[#0a0514]">
            <div className="text-[11px] text-purple-200/70 flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-amber-300" />
              <span>{t.maxComboStat}</span>
            </div>
            <div className="mt-1 font-mono text-lg font-bold text-amber-300 tabular-nums">
              x{Math.max(1, maxCombo)}
            </div>
          </div>
        </div>

        {/* Spirit Coins + Stage-End Dropped Loot */}
        {!isPractice && (
          <div className="w-full py-3.5 px-4 rounded-2xl bg-[#1c122e]/92 border border-amber-300/30 border-b-[4px] border-b-[#0a0514] space-y-3 text-sm text-left">
            <div className="flex items-center justify-between gap-2">
              <span className="text-purple-200/75 shrink-0">{t.spiritCoinsLabel}</span>
              <span className="font-mono font-bold text-amber-300 flex items-center gap-1 tabular-nums">
                <Coins className="w-4 h-4 text-amber-300" />+{coinsEarned}
              </span>
            </div>

            <div className="pt-3 border-t border-purple-300/15">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="text-xs font-semibold text-purple-100 flex items-center gap-1.5">
                  <Package className="w-4 h-4 text-emerald-300" />
                  <span>{t.droppedLoot}</span>
                </span>
                {droppedItems.length > 0 && (
                  <span className="text-xs font-mono font-bold text-emerald-300 tabular-nums">
                    +{droppedItems.length}
                  </span>
                )}
              </div>

              {droppedItems.length === 0 ? (
                <p className="text-xs text-purple-200/55 py-1">{t.noLootDropped}</p>
              ) : (
                <div className="space-y-2">
                  {droppedItems.map((itemId, idx) => {
                    const meta = t.items[itemId];
                    return (
                      <div
                        key={`${itemId}_${idx}`}
                        className={`p-3 rounded-2xl flex items-center gap-3 ${getItemCardBorderClass(
                          itemId
                        )}`}
                      >
                        <div className="w-12 h-12 rounded-xl bg-[#160a24] border border-purple-300/30 overflow-hidden shrink-0 flex items-center justify-center">
                          <ItemIcon itemId={itemId} className="w-full h-full" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-amber-50 truncate">
                              {meta.name}
                            </span>
                            <span className="text-xs font-mono font-bold text-amber-300 shrink-0">
                              +1
                            </span>
                          </div>
                          <p className="text-[11px] text-purple-200/70 leading-snug line-clamp-2 mt-0.5">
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
        )}
      </main>

      <footer className="shrink-0 px-5 pt-3 pb-[max(1.5rem,calc(env(safe-area-inset-bottom)+0.5rem))] border-t border-purple-300/15 bg-[#120a20]/95 space-y-2">
        {isPractice && onChallengeRealBoss ? (
          <button
            type="button"
            onClick={onChallengeRealBoss}
            className="w-full min-h-[50px] rounded-2xl bg-gradient-to-b from-amber-300 via-amber-400 to-amber-500 border border-amber-200/80 border-b-[4px] border-b-amber-700 text-[#1d0f05] font-bold text-base shadow-[0_8px_24px_rgba(251,191,36,0.35)] hover:brightness-105 active:translate-y-[1px] transition cursor-pointer whitespace-nowrap flex items-center justify-center gap-2"
          >
            <Crown className="w-4 h-4" />
            <span>{t.bossChallengeRealBtn}</span>
            {realBossCost > 0 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#1d0f05]/15 text-xs font-mono font-extrabold tabular-nums">
                <Coins className="w-3.5 h-3.5" />
                {realBossCost}
              </span>
            )}
          </button>
        ) : isDaily ? (
          <button
            type="button"
            onClick={onOpenDailyRankings}
            className="w-full min-h-[50px] rounded-2xl bg-gradient-to-b from-fuchsia-500 via-purple-600 to-purple-700 border border-fuchsia-300/55 border-b-[4px] border-b-purple-950 text-amber-50 font-bold text-base shadow-[0_8px_24px_rgba(192,132,252,0.35)] hover:brightness-110 active:translate-y-[1px] transition cursor-pointer whitespace-nowrap flex items-center justify-center gap-2"
          >
            <Trophy className="w-4 h-4 text-amber-200" />
            <span>{t.lbTabDaily}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onNextLevel}
            className="w-full min-h-[50px] rounded-2xl bg-gradient-to-b from-amber-300 via-amber-400 to-amber-500 border border-amber-200/80 border-b-[4px] border-b-amber-700 text-[#1d0f05] font-bold text-base shadow-[0_8px_24px_rgba(251,191,36,0.35)] hover:brightness-105 active:translate-y-[1px] transition cursor-pointer whitespace-nowrap flex items-center justify-center gap-2"
          >
            <span>
              {t.nextLevel} ({t.level} {level + 1})
            </span>
            {nextBossCost > 0 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#1d0f05]/15 text-xs font-mono font-extrabold tabular-nums">
                <Coins className="w-3.5 h-3.5" />
                {nextBossCost}
              </span>
            )}
          </button>
        )}
        <button
          type="button"
          onClick={onMenu}
          className="w-full min-h-[44px] rounded-2xl bg-[#201436]/92 hover:bg-[#2b1b47] border border-purple-300/20 border-b-[3px] border-b-[#0a0514] text-purple-100 font-semibold text-sm transition active:translate-y-[1px] cursor-pointer whitespace-nowrap"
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
  isPractice?: boolean;
  bossCost: number;
  bossRefundCoins?: number;
  spiritCoins: number;
  hearts: number;
  nextHeartInMs: number;
  potionCount: number;
  highPotionCount: number;
  onUsePotion: (itemId: 'potion' | 'highPotion') => void;
  onOpenInventory: () => void;
  onOpenMarket: () => void;
  onStartEndless: () => void;
  onPracticeBoss?: () => void;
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
  isPractice = false,
  bossCost,
  bossRefundCoins = 0,
  spiritCoins,
  hearts,
  nextHeartInMs,
  potionCount,
  highPotionCount,
  onUsePotion,
  onOpenInventory,
  onOpenMarket,
  onStartEndless,
  onPracticeBoss,
  onRetry,
  onOpenChapters,
  onMenu,
}) => {
  const t = i18n[lang];
  const isTimeout = reason === 'timeout';
  const needsCoinsForRetry = isBoss && !isDaily && !isPractice && bossCost > 0;
  const canAffordRetry = !needsCoinsForRetry || spiritCoins >= bossCost;
  const hasHeartsForRetry = isPractice || hearts > 0;
  const shortageCopy = t.notEnoughCoinsDesc
    .replace('{cost}', String(bossCost))
    .replace('{have}', String(spiritCoins));
  const heartLossCopy = t.heartLostNotice.replace('{hearts}', String(hearts));

  return (
    <div className="relative z-10 flex-1 flex flex-col min-h-0 animate-fade-in">
      {/* Velvet Berry-Crimson Vignette Flash on Loss */}
      <div
        className="pointer-events-none absolute inset-0 z-20 animate-blood-flash-vignette"
        style={{
          boxShadow: 'inset 0 0 96px 20px rgba(190, 18, 60, 0.78)',
          background:
            'radial-gradient(ellipse at 50% 34%, transparent 38%, rgba(136, 19, 55, 0.34) 100%)',
        }}
      />

      <PortraitTopBar
        title={isDaily ? t.dailyBannerLabel : `${t.level} ${level}`}
        backLabel={t.menu}
        onBack={onMenu}
        icon={<AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />}
      />

      <main className="relative z-10 flex-1 min-h-0 overflow-y-auto px-5 py-4 flex flex-col items-center text-center">
        <div className="my-auto w-full flex flex-col items-center">
          {/* Matching Chibi Teary Spirit Skull & Melting Berry Candle Emblem */}
          <div className="relative mx-auto mb-3">
            <div
              className="pointer-events-none absolute -inset-4 rounded-full"
              style={{
                background:
                  'radial-gradient(circle at center, rgba(244, 63, 94, 0.42), rgba(251, 191, 36, 0.14) 52%, transparent 72%)',
              }}
            />
            <div className="relative w-24 h-24 rounded-3xl border-2 border-rose-300/80 border-b-[5px] border-b-[#1a0511] overflow-hidden shadow-[0_0_34px_rgba(244,63,94,0.45),0_12px_24px_rgba(8,4,18,0.88)] shrink-0">
              <StatusEmblem kind="died" className="w-full h-full" />
            </div>
          </div>

          {/* Animated "YOU DIED!" Headline with Glossy Berry-Crimson Drips */}
          <div className="relative w-full max-w-[310px] flex flex-col items-center mb-2 select-none">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 font-display text-[36px] sm:text-[40px] font-bold tracking-[0.12em] text-rose-500/75 whitespace-nowrap animate-you-died-echo"
              style={{ textShadow: '0 0 28px rgba(244,63,94,0.88)' }}
            >
              {t.youDiedHeadline}
            </span>

            <h2
              className="relative z-10 font-display text-[36px] sm:text-[40px] font-bold tracking-[0.12em] leading-none whitespace-nowrap animate-you-died-slam text-rose-100"
              style={{
                textShadow:
                  '0 3px 0 #9f1239, 0 5px 12px rgba(10,5,20,0.92), 0 0 22px rgba(244,63,94,0.75)',
              }}
            >
              {t.youDiedHeadline}
            </h2>

            {/* SVG Glossy Berry-Crimson Drips Hanging Off Headline */}
            <svg
              viewBox="0 0 300 92"
              className="pointer-events-none -mt-1.5 w-[270px] sm:w-[296px] h-[72px] overflow-visible"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="bloodDripGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#881337" />
                  <stop offset="48%" stopColor="#e11d48" />
                  <stop offset="100%" stopColor="#fb7185" />
                </linearGradient>
                <radialGradient id="bloodDropSpec" cx="35%" cy="35%" r="65%">
                  <stop offset="0%" stopColor="#ffe4e6" />
                  <stop offset="40%" stopColor="#f43f5e" />
                  <stop offset="100%" stopColor="#881337" />
                </radialGradient>
              </defs>

              <ellipse cx="150" cy="8" rx="126" ry="7" fill="rgba(190,18,60,0.32)" />

              {BLOOD_DRIPS.map((drip, idx) => {
                const half = drip.width / 2;
                return (
                  <g key={idx}>
                    <g className="animate-blood-tendril">
                      <path
                        d={`M${drip.x - half * 1.45} 0 Q${drip.x - half * 0.4} 7 ${drip.x - half * 0.55} ${drip.len - 4} C${drip.x - half * 0.65} ${drip.len + 2}, ${drip.x + half * 0.65} ${drip.len + 2}, ${drip.x + half * 0.55} ${drip.len - 4} Q${drip.x + half * 0.4} 7 ${drip.x + half * 1.45} 0 Z`}
                        fill="url(#bloodDripGrad)"
                      />
                      <circle cx={drip.x - 0.6} cy={drip.len - 1.5} r={0.95} fill="#ffe4e6" opacity="0.75" />
                    </g>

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
                      <circle cx={drip.x - 0.9} cy={drip.len + 5.8} r={0.9} fill="#ffe4e6" opacity="0.9" />
                    </g>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="text-xs font-bold tracking-wider uppercase text-rose-200 mb-1">
            {isTimeout ? t.timeoutTitle : t.gameOverTitle}
          </div>
          <p className="text-sm text-purple-100/80 mb-4 max-w-[320px] leading-relaxed">
            {isTimeout ? t.timeoutSub : t.gameOverSub}
          </p>

          {/* 50% Boss Tribute Refund Notice */}
          {bossRefundCoins > 0 && !isPractice && (
            <div className="w-full mb-3 py-2.5 px-3.5 rounded-2xl bg-amber-950/60 border border-amber-400/50 text-amber-200 text-xs font-bold flex items-center justify-center gap-2">
              <Coins className="w-4 h-4 text-amber-300 shrink-0" />
              <span>{t.bossRefundNotice.replace('{coins}', String(bossRefundCoins))}</span>
            </div>
          )}

          {/* Hearts Status Row */}
          {!isPractice && (
            <div className="w-full mb-3 py-3 px-4 rounded-2xl bg-[#1c122e]/92 border border-rose-300/30 border-b-[4px] border-b-[#0a0514] flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5">
                {Array.from({ length: MAX_HEARTS }).map((_, idx) => {
                  const filled = idx < hearts;
                  return (
                    <Heart
                      key={idx}
                      className={`w-4 h-4 ${
                        filled ? 'text-rose-400 fill-rose-500' : 'text-purple-300/20'
                      }`}
                    />
                  );
                })}
                <span className="font-semibold text-rose-200 ml-1 tabular-nums">
                  {heartLossCopy}
                </span>
              </div>
              {hearts < MAX_HEARTS && nextHeartInMs > 0 && (
                <span className="font-mono text-[11px] text-purple-200/75 tabular-nums whitespace-nowrap">
                  {formatRecoveryCountdown(nextHeartInMs)}
                </span>
              )}
            </div>
          )}

          {needsCoinsForRetry && !canAffordRetry && (
            <div className="w-full mb-3 p-4 rounded-2xl bg-[#2a192e]/92 border border-amber-300/45 border-b-[4px] border-b-[#0a0514] text-left">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-200">
                <Coins className="w-4 h-4 text-amber-300 shrink-0" />
                <span>{t.notEnoughCoinsTitle}</span>
              </div>
              <p className="mt-1.5 text-xs text-purple-100/85 leading-relaxed tabular-nums">
                {shortageCopy}
              </p>
            </div>
          )}

          {!hasHeartsForRetry && (
            <div className="w-full space-y-2.5 text-left">
              <div className="w-full p-3.5 rounded-2xl bg-[#2a1126]/92 border border-rose-400/40 border-b-[4px] border-b-[#0a0514] space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs font-bold text-rose-200">
                  <span>{t.outOfHeartsTitle}</span>
                  <span className="font-mono text-amber-100 tabular-nums">
                    {t.nextHeartIn} {formatRecoveryCountdown(nextHeartInMs)}
                  </span>
                </div>
                <p className="text-xs text-purple-100/80 leading-relaxed">{t.outOfHeartsDesc}</p>
              </div>

              <div className="w-full p-3.5 rounded-2xl bg-[#261a2e]/92 border border-amber-300/40 border-b-[4px] border-b-[#0a0514] space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-200">
                  <InfinityIcon className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>{t.endlessTipTitle}</span>
                </div>
                <p className="text-xs text-purple-100/85 leading-relaxed">{t.endlessTipDesc}</p>
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="relative z-10 shrink-0 px-5 pt-2.5 pb-[max(1.5rem,calc(env(safe-area-inset-bottom)+0.5rem))] border-t border-rose-300/15 bg-[#120a20]/95 space-y-2">
        {!hasHeartsForRetry ? (
          <>
            <button
              type="button"
              onClick={onStartEndless}
              className="w-full min-h-[48px] rounded-2xl bg-gradient-to-b from-amber-300 via-amber-400 to-amber-500 border border-amber-200/80 border-b-[4px] border-b-amber-700 text-[#1d0f05] font-bold text-sm flex items-center justify-center gap-2 shadow-[0_8px_22px_rgba(251,191,36,0.32)] hover:brightness-105 active:translate-y-[1px] transition cursor-pointer whitespace-nowrap"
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
                    className="w-full min-h-[44px] px-2 rounded-2xl bg-[#112c26]/90 hover:bg-[#163a32] border-2 border-emerald-300/80 border-b-[4px] border-b-[#06221b] text-emerald-100 font-semibold text-xs flex items-center justify-center gap-1.5 transition active:translate-y-[1px] cursor-pointer whitespace-nowrap"
                  >
                    <ItemIcon itemId="potion" className="w-5 h-5 rounded-md shrink-0" />
                    <span className="truncate">
                      {t.usePotionBtn} ({potionCount})
                    </span>
                  </button>
                )}
                {highPotionCount > 0 && (
                  <button
                    type="button"
                    onClick={() => onUsePotion('highPotion')}
                    className="w-full min-h-[44px] px-2 rounded-2xl bg-[#2a1440]/90 hover:bg-[#381b54] border-2 border-fuchsia-300/85 border-b-[4px] border-b-[#19082b] text-fuchsia-100 font-semibold text-xs flex items-center justify-center gap-1.5 transition active:translate-y-[1px] cursor-pointer whitespace-nowrap"
                  >
                    <ItemIcon itemId="highPotion" className="w-5 h-5 rounded-md shrink-0" />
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
                className="min-h-[44px] rounded-2xl bg-[#201436]/92 hover:bg-[#2b1b47] border border-purple-300/20 border-b-[3px] border-b-[#0a0514] text-purple-100 font-semibold text-xs flex items-center justify-center gap-1.5 transition active:translate-y-[1px] cursor-pointer whitespace-nowrap"
              >
                <Package className="w-4 h-4 text-emerald-300" />
                <span>{t.inventory}</span>
              </button>
              <button
                type="button"
                onClick={onOpenMarket}
                className="min-h-[44px] rounded-2xl bg-[#201436]/92 hover:bg-[#2b1b47] border border-purple-300/20 border-b-[3px] border-b-[#0a0514] text-purple-100 font-semibold text-xs flex items-center justify-center gap-1.5 transition active:translate-y-[1px] cursor-pointer whitespace-nowrap"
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
            className="w-full min-h-[50px] rounded-2xl bg-gradient-to-b from-rose-500 via-rose-600 to-rose-700 hover:brightness-110 border border-rose-300/55 border-b-[4px] border-b-rose-950 text-amber-50 font-display font-bold text-base tracking-wide shadow-[0_10px_28px_rgba(244,63,94,0.45)] flex items-center justify-center gap-2 transition active:translate-y-[1px] cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className="w-4 h-4 text-amber-200" />
            <span>{t.retry}</span>
            {needsCoinsForRetry && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#1c0816]/45 text-xs font-mono text-amber-200 tabular-nums">
                <Coins className="w-3.5 h-3.5" />
                {bossCost}
              </span>
            )}
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenChapters}
            className="w-full min-h-[50px] rounded-2xl bg-gradient-to-b from-amber-300 via-amber-400 to-amber-500 border border-amber-200/80 border-b-[4px] border-b-amber-700 text-[#1d0f05] font-bold text-base flex items-center justify-center gap-2 transition active:translate-y-[1px] cursor-pointer whitespace-nowrap"
          >
            <MapIcon className="w-4 h-4" />
            <span>{t.openChapters}</span>
          </button>
        )}

        {isBoss && !isDaily && !isPractice && onPracticeBoss && (
          <button
            type="button"
            onClick={onPracticeBoss}
            className="w-full min-h-[44px] rounded-2xl bg-[#13292a]/92 hover:bg-[#1a393b] border border-cyan-300/45 border-b-[3px] border-b-[#071618] text-cyan-100 font-bold text-xs flex items-center justify-center gap-1.5 transition active:translate-y-[1px] cursor-pointer whitespace-nowrap"
          >
            <Shield className="w-4 h-4 text-cyan-300" />
            <span>{t.bossPracticeBtn}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onMenu}
          className="w-full min-h-[44px] rounded-2xl bg-[#201436]/92 hover:bg-[#2b1b47] border border-purple-300/20 border-b-[3px] border-b-[#0a0514] text-purple-100 font-semibold text-sm transition active:translate-y-[1px] cursor-pointer whitespace-nowrap"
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
        icon={<Trophy className="w-4 h-4 text-amber-300 shrink-0" />}
        rightSlot={
          <button
            type="button"
            onClick={onRefresh}
            className="min-w-[40px] min-h-[40px] rounded-2xl bg-[#24163b]/80 hover:bg-[#311f4f] border border-purple-300/20 flex items-center justify-center text-purple-100 hover:text-amber-50 transition cursor-pointer"
            aria-label="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        }
      />

      {/* Mode Switcher Tabs */}
      <div className="shrink-0 px-4 pt-3 pb-2 space-y-2 bg-[#120a20]/85">
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#190f2b] border border-purple-300/20">
          <button
            type="button"
            onClick={() => onChangeTab('allTime')}
            className={`min-h-[40px] rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap px-2 ${
              activeTab === 'allTime'
                ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-[#1d0f05] shadow-sm'
                : 'text-purple-200/70 hover:text-amber-50'
            }`}
          >
            {t.lbTabAllTime}
          </button>
          <button
            type="button"
            onClick={() => onChangeTab('daily')}
            className={`min-h-[40px] rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap px-2 ${
              activeTab === 'daily'
                ? 'bg-gradient-to-b from-fuchsia-400 to-purple-600 text-amber-50 shadow-sm'
                : 'text-purple-200/70 hover:text-amber-50'
            }`}
          >
            {t.lbTabDaily}
          </button>
        </div>

        {activeTab === 'daily' && (
          <div className="text-center text-[11px] font-medium text-fuchsia-200/90 tabular-nums">
            {t.dailyBannerLabel} · {dailyDateKey}
          </div>
        )}
      </div>

      <main className="flex-1 min-h-0 overflow-y-auto px-4 pt-2 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-3">
        {!isOnline ? (
          <div className="py-16 text-center text-sm text-purple-200/70">{t.lbOffline}</div>
        ) : loading ? (
          <div className="py-16 text-center text-sm text-purple-200/70">{t.lbLoading}</div>
        ) : error ? (
          <div className="py-10 text-center text-xs text-rose-300 break-words">{error}</div>
        ) : activeTab === 'allTime' ? (
          rows.length === 0 ? (
            <div className="py-14 px-4 text-center text-sm text-purple-200/70 rounded-2xl border border-purple-300/20 bg-[#1c122e]/90">
              {t.lbEmpty}
            </div>
          ) : (
            <div>
              <div className="grid grid-cols-[40px_1fr_84px] pb-2 px-2 text-xs font-semibold text-purple-200/60">
                <span>{t.lbRank}</span>
                <span>{t.lbPlayer}</span>
                <span className="text-right">{t.lbStars}</span>
              </div>
              <div className="space-y-1.5">
                {rows.map((row, idx) => {
                  const rank = idx + 1;
                  const isMe = Boolean(currentUser && currentUser.uid === row.uid);
                  const rankColor =
                    rank === 1
                      ? 'text-amber-300 font-extrabold'
                      : rank === 2
                        ? 'text-purple-100 font-bold'
                        : rank === 3
                          ? 'text-rose-300 font-bold'
                          : 'text-purple-200/60';

                  return (
                    <div
                      key={row.uid}
                      className={`grid grid-cols-[40px_1fr_84px] items-center py-2.5 px-2.5 rounded-2xl border ${
                        isMe
                          ? 'bg-[#173032]/85 border-emerald-300/45 shadow-[0_4px_14px_rgba(110,231,183,0.16)]'
                          : 'bg-[#1c122e]/85 border-purple-300/15'
                      }`}
                    >
                      <span className={`text-sm tabular-nums ${rankColor}`}>{rank}</span>

                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-[#120a20] border border-purple-300/25 p-[2px] shrink-0 overflow-hidden flex items-center justify-center">
                          <TileIcon type={row.avatarBadge} className="w-full h-full rounded-[9px]" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-amber-50 truncate">
                            {row.displayName}
                            {isMe && (
                              <span className="ml-1.5 text-xs font-bold text-emerald-300">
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
          <div className="py-14 px-4 text-center text-sm text-purple-200/70 rounded-2xl border border-purple-300/20 bg-[#1c122e]/90">
            {t.lbDailyEmpty}
          </div>
        ) : (
          <div>
            <div className="grid grid-cols-[36px_1fr_84px] pb-2 px-2 text-xs font-semibold text-purple-200/60">
              <span>{t.lbRank}</span>
              <span>{t.lbPlayer}</span>
              <span className="text-right">{t.lbTime}</span>
            </div>
            <div className="space-y-1.5">
              {dailyRows.map((row, idx) => {
                const rank = idx + 1;
                const isMe = Boolean(currentUser && currentUser.uid === row.uid);
                const rankColor =
                  rank === 1
                    ? 'text-amber-300 font-extrabold'
                    : rank === 2
                      ? 'text-purple-100 font-bold'
                      : rank === 3
                        ? 'text-rose-300 font-bold'
                        : 'text-purple-200/60';

                return (
                  <div
                    key={`${row.dateKey}_${row.uid}`}
                    className={`grid grid-cols-[36px_1fr_84px] items-center py-2.5 px-2.5 rounded-2xl border ${
                      isMe
                        ? 'bg-[#2a1542]/90 border-fuchsia-300/50 shadow-[0_4px_14px_rgba(217,70,239,0.18)]'
                        : 'bg-[#1c122e]/85 border-purple-300/15'
                    }`}
                  >
                    <span className={`text-sm tabular-nums ${rankColor}`}>{rank}</span>

                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-[#120a20] border border-purple-300/25 p-[2px] shrink-0 overflow-hidden flex items-center justify-center">
                        <TileIcon type={row.avatarBadge} className="w-full h-full rounded-[9px]" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-amber-50 truncate">
                          {row.displayName}
                          {isMe && (
                            <span className="ml-1.5 text-xs font-bold text-fuchsia-300">
                              ({t.lbYou})
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-purple-200/65 tabular-nums">
                          x{row.maxCombo} · {'★'.repeat(row.stars)}
                        </div>
                      </div>
                    </div>

                    <div className="text-right font-mono tabular-nums text-sm font-bold text-emerald-300">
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
  initialTab?: 'bestiary' | 'amulets';
  onToggleEquipAmulet?: (id: AmuletId) => void;
  onUnlockAmuletWithCoins?: (id: AmuletId) => void;
  onBack: () => void;
}

export const CompendiumView: React.FC<CompendiumScreenProps> = ({
  lang,
  progress,
  initialTab = 'bestiary',
  onToggleEquipAmulet,
  onUnlockAmuletWithCoins,
  onBack,
}) => {
  const t = i18n[lang];
  const [activeTab, setActiveTab] = useState<'bestiary' | 'amulets'>(initialTab);
  const unlockedCount = ALL_TILE_TYPES.filter(
    (type) => (progress.banishedCounts[type] ?? 0) > 0
  ).length;
  const equippedSet = new Set(progress.equippedAmulets || []);
  const unlockedAmuletSet = new Set(progress.unlockedAmulets || []);

  return (
    <div className="relative z-10 flex-1 flex flex-col min-h-0 animate-fade-in">
      <PortraitTopBar
        title={t.compendium}
        backLabel={t.close}
        onBack={onBack}
        icon={<Ghost className="w-4 h-4 text-rose-300 shrink-0" />}
        rightSlot={
          activeTab === 'amulets' ? (
            <span className="font-mono text-xs font-bold text-amber-200 flex items-center gap-1 tabular-nums">
              <Coins className="w-3.5 h-3.5 text-amber-300" />
              {progress.spiritCoins}
            </span>
          ) : (
            <span className="font-mono text-xs font-bold text-amber-200 tabular-nums">
              {unlockedCount}/{ALL_TILE_TYPES.length}
            </span>
          )
        }
      />

      {/* 2-Tab Switcher: Bestiary & Thai Amulets */}
      <div className="shrink-0 px-4 pt-3 pb-2 bg-[#120a20]/85 border-b border-purple-300/15">
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#0c0617] border border-purple-300/20">
          <button
            type="button"
            onClick={() => setActiveTab('bestiary')}
            className={`min-h-[38px] rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              activeTab === 'bestiary'
                ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-[#1d0f05]'
                : 'text-purple-200/75 hover:text-amber-100'
            }`}
          >
            <Ghost className="w-3.5 h-3.5" />
            <span>{t.tabBestiary}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('amulets')}
            className={`min-h-[38px] rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              activeTab === 'amulets'
                ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-[#1d0f05]'
                : 'text-purple-200/75 hover:text-amber-100'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>
              {t.tabAmulets} ({progress.equippedAmulets?.length ?? 0}/{MAX_EQUIPPED_AMULETS})
            </span>
          </button>
        </div>
      </div>

      <main className="flex-1 min-h-0 overflow-y-auto px-4 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-3">
        {activeTab === 'bestiary' ? (
          <>
            <p className="text-xs text-purple-200/75 leading-relaxed px-0.5">{t.compendiumSub}</p>

            <div className="space-y-2.5">
              {ALL_TILE_TYPES.map((type) => {
                const count = progress.banishedCounts[type] ?? 0;
                const unlocked = count > 0;
                const entry = t.spiritLore[type];
                const mastery = getSpiritMasteryTier(count);
                return (
                  <div
                    key={type}
                    style={{ contentVisibility: 'auto', containIntrinsicSize: '1px 118px' }}
                    className={`p-3.5 rounded-2xl border border-b-[4px] border-b-[#0a0514] flex items-start gap-3.5 ${
                      unlocked
                        ? 'bg-[#1c122e]/92 border-amber-300/30 shadow-[0_8px_18px_rgba(6,3,15,0.5)]'
                        : 'bg-[#140c24]/80 border-purple-300/12'
                    }`}
                  >
                    <div
                      className={`w-14 h-14 rounded-2xl bg-[#110a1f] border border-purple-300/25 p-[2px] overflow-hidden shrink-0 flex items-center justify-center ${
                        unlocked ? '' : 'brightness-0 opacity-35'
                      }`}
                    >
                      <TileIcon type={type} className="w-full h-full rounded-[12px]" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-amber-50 truncate">
                          {unlocked ? entry.title : '???'}
                        </span>
                        <span className="text-[11px] font-mono font-semibold text-amber-300 tabular-nums whitespace-nowrap">
                          {t.banishedCountLabel}: {count}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 mt-0.5">
                        <span className="text-[11px] font-medium text-emerald-300/90 truncate">
                          {unlocked ? entry.danger : t.lockedLevel}
                        </span>
                        {mastery.tier > 0 && (
                          <span className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/35 text-[10px] font-bold text-amber-200 whitespace-nowrap">
                            {mastery.tier === 3
                              ? t.masteryMaxTag
                              : t.masteryTierLabel.replace('{tier}', String(mastery.tier))}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-purple-100/75 mt-1.5 leading-relaxed">
                        {unlocked ? entry.lore : t.compendiumLocked}
                      </p>
                      {unlocked && (
                        <div className="mt-2 h-1.5 rounded-full bg-stone-900/90 overflow-hidden border border-purple-300/15">
                          <div
                            className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all"
                            style={{ width: `${Math.round(mastery.progressRatio * 100)}%` }}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-bold text-amber-200">
                {t.amuletEquippedSlots.replace(
                  '{count}',
                  String(progress.equippedAmulets?.length ?? 0)
                )}
              </span>
              <span className="text-[11px] text-purple-200/70">{t.amuletMenuEmpty}</span>
            </div>

            <div className="space-y-2.5">
              {ALL_AMULET_IDS.map((id) => {
                const spec = AMULET_SPECS[id];
                const meta = t.amulets[id];
                const milestone = getAmuletMilestoneProgress(id, progress.banishedCounts);
                const milestoneMet = isAmuletMilestoneMet(id, progress.banishedCounts);
                const isUnlocked = unlockedAmuletSet.has(id) || milestoneMet;
                const isEquipped = equippedSet.has(id);
                const canBuy = !isUnlocked && progress.spiritCoins >= spec.coinCost;
                const pct = Math.min(100, Math.round((milestone.current / milestone.target) * 100));

                return (
                  <div
                    key={id}
                    className={`p-3.5 rounded-2xl border border-b-[4px] border-b-[#0a0514] space-y-2.5 ${
                      isEquipped
                        ? 'bg-[#251833]/95 border-amber-300/70 shadow-[0_0_20px_rgba(251,191,36,0.18)]'
                        : isUnlocked
                          ? 'bg-[#1c122e]/92 border-emerald-400/35'
                          : 'bg-[#150d25]/88 border-purple-300/20'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-[#110a1f] border border-amber-300/35 p-1 shrink-0 flex items-center justify-center">
                        <TileIcon type={spec.iconTile} className="w-full h-full rounded-[10px]" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-amber-50 truncate">
                            {meta.name}
                          </span>
                          {isEquipped && (
                            <span className="px-2 py-0.5 rounded-lg bg-amber-400/20 border border-amber-300/50 text-[10px] font-extrabold text-amber-200 whitespace-nowrap">
                              {t.amuletEquippedTag}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-purple-100/80 mt-0.5 leading-snug">{meta.desc}</p>
                      </div>
                    </div>

                    {!isUnlocked ? (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-[11px] text-purple-200/75">
                          <span>{meta.milestoneHint}</span>
                          <span className="font-mono font-bold text-amber-300 tabular-nums">
                            {t.amuletMilestoneLabel
                              .replace('{cur}', String(Math.min(milestone.current, milestone.target)))
                              .replace('{target}', String(milestone.target))}
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-stone-900 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-amber-500 to-amber-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        {onUnlockAmuletWithCoins && (
                          <button
                            type="button"
                            disabled={!canBuy}
                            onClick={() => onUnlockAmuletWithCoins(id)}
                            className={`w-full min-h-[38px] rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                              canBuy
                                ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-[#1d0f05] cursor-pointer active:translate-y-[1px]'
                                : 'bg-[#120a20] text-purple-300/40 border border-purple-300/15 cursor-not-allowed'
                            }`}
                          >
                            <Coins className="w-3.5 h-3.5" />
                            <span>{t.amuletBuyBtn.replace('{cost}', String(spec.coinCost))}</span>
                          </button>
                        )}
                      </div>
                    ) : (
                      onToggleEquipAmulet && (
                        <button
                          type="button"
                          onClick={() => onToggleEquipAmulet(id)}
                          className={`w-full min-h-[38px] rounded-xl text-xs font-bold transition cursor-pointer active:translate-y-[1px] ${
                            isEquipped
                              ? 'bg-[#2a173d] hover:bg-[#381f52] border border-amber-300/45 text-amber-200'
                              : 'bg-gradient-to-b from-emerald-400 to-emerald-600 text-[#05241b] shadow-sm hover:brightness-105'
                          }`}
                        >
                          {isEquipped ? t.amuletUnequipBtn : t.amuletEquipBtn}
                        </button>
                      )
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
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
          <div className="flex items-center gap-1.5 font-mono text-xs font-bold tabular-nums">
            <span className="text-amber-300">{progress.totalStars} ★</span>
            <span className="text-purple-300/40">·</span>
            <span className="inline-flex items-center gap-0.5 text-amber-200">
              <Coins className="w-3 h-3 text-amber-300" />
              {progress.spiritCoins}
            </span>
          </div>
        }
      />

      {/* Chapter Selector Strip */}
      <div className="shrink-0 px-4 pt-3 pb-2 bg-[#120a20]/85">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {Array.from({ length: maxChapter }, (_, idx) => idx + 1).map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => setSelectedChapter(ch)}
              className={`min-h-[40px] px-3.5 rounded-2xl text-xs font-bold whitespace-nowrap shrink-0 transition cursor-pointer ${
                selectedChapter === ch
                  ? 'bg-gradient-to-b from-amber-300 to-amber-500 border border-amber-200/80 border-b-[3px] border-b-amber-700 text-[#1d0f05] shadow-sm'
                  : 'bg-[#1c122e] text-purple-200/80 border border-purple-300/20 border-b-[3px] border-b-[#0a0514] hover:bg-[#261840]'
              }`}
            >
              {t.chapterPrefix} {ch}
            </button>
          ))}
        </div>
      </div>

      <main className="flex-1 min-h-0 overflow-y-auto px-4 pt-2 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-4">
        <p className="text-xs text-purple-200/75 px-0.5">{t.chapterMapSub}</p>

        {/* Chapter Summary + 15-Star Chest */}
        <div className="p-3.5 rounded-2xl bg-[#1c122e]/92 border border-purple-300/25 border-b-[4px] border-b-[#0a0514] flex items-center justify-between gap-2.5">
          <div className="min-w-0">
            <div className="text-sm font-bold text-amber-50 truncate">
              {getChapterTitle(selectedChapter, lang)}
            </div>
            <div className="text-xs text-amber-300 tabular-nums mt-0.5">
              {chapterStars}/30 ★ · {t.chapterStarsReq}
            </div>
          </div>
          <button
            type="button"
            onClick={handleClaim}
            disabled={!canClaimChest}
            className={`min-h-[42px] px-3.5 rounded-2xl text-xs font-bold flex items-center gap-1.5 shrink-0 whitespace-nowrap transition ${
              chestClaimed
                ? 'bg-[#122a24] text-emerald-200 border border-emerald-300/35 cursor-default'
                : canClaimChest
                  ? 'bg-gradient-to-b from-amber-300 to-amber-500 border border-amber-200/80 border-b-[3px] border-b-amber-700 text-[#1d0f05] cursor-pointer shadow-[0_0_18px_rgba(251,191,36,0.38)] active:translate-y-[1px]'
                  : 'bg-[#150d24] text-purple-300/40 border border-purple-300/15 cursor-not-allowed'
            }`}
          >
            <Gift className="w-3.5 h-3.5" />
            <span>{chestClaimed ? t.chestClaimed : t.claimChest}</span>
          </button>
        </div>

        {chestToast && (
          <div className="p-3 rounded-2xl bg-[#112c26]/90 border border-emerald-300/45 text-xs font-semibold text-emerald-100 text-center">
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
                className={`min-h-[78px] rounded-2xl p-1.5 flex flex-col items-center justify-center gap-1 border border-b-[4px] transition ${
                  !unlocked
                    ? 'bg-[#130b22]/70 border-purple-300/12 border-b-[#080412] text-purple-300/30 cursor-not-allowed'
                    : isBoss
                      ? 'bg-gradient-to-b from-[#3f132c] to-[#260b1d] hover:brightness-110 border-rose-400/60 border-b-[#150510] text-rose-100 cursor-pointer active:translate-y-[1px]'
                      : isCurrent
                        ? 'bg-gradient-to-b from-[#3d2518] to-[#28151d] hover:brightness-110 border-amber-300/75 border-b-[#170a0d] text-amber-100 cursor-pointer shadow-[0_0_14px_rgba(251,191,36,0.22)] active:translate-y-[1px]'
                        : 'bg-[#201436]/92 hover:bg-[#2c1c49] border-purple-300/25 border-b-[#0a0514] text-amber-50 cursor-pointer active:translate-y-[1px]'
                }`}
              >
                <div className="flex items-center gap-0.5 text-xs font-bold tabular-nums">
                  {isBoss && <Crown className="w-3 h-3 text-amber-300" />}
                  {!unlocked && <Lock className="w-3 h-3 text-purple-300/35" />}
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
                        s <= stars ? 'text-amber-300 fill-amber-300' : 'text-purple-300/20'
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
  bossLevel?: number;
  onPracticeBoss?: (level: number) => void;
  onOpenChapters: () => void;
  onStartDaily: () => void;
  onBack: () => void;
}

export const InsufficientCoinsView: React.FC<InsufficientCoinsScreenProps> = ({
  lang,
  neededCost,
  currentCoins,
  bossLevel,
  onPracticeBoss,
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
          <div className="w-20 h-20 rounded-3xl overflow-hidden border-2 border-amber-300/75 border-b-[5px] border-b-[#1e1008] shadow-[0_0_28px_rgba(251,191,36,0.32)] shrink-0">
            <StatusEmblem kind="coins" className="w-full h-full" />
          </div>
          <h2 className="font-display text-2xl font-bold text-amber-200">{t.notEnoughCoinsTitle}</h2>
          <p className="text-sm text-purple-100/80 leading-relaxed tabular-nums max-w-[320px]">
            {copy}
          </p>
        </div>
      </main>

      <footer className="shrink-0 px-5 pt-3 pb-[max(1.5rem,calc(env(safe-area-inset-bottom)+0.5rem))] border-t border-purple-300/15 bg-[#120a20]/95 space-y-2">
        {bossLevel && bossLevel % 10 === 0 && onPracticeBoss && (
          <button
            type="button"
            onClick={() => onPracticeBoss(bossLevel)}
            className="w-full min-h-[48px] rounded-2xl bg-[#13292a]/92 hover:bg-[#1a393b] border border-cyan-300/50 border-b-[4px] border-b-[#071618] text-cyan-100 font-bold text-sm flex items-center justify-center gap-2 transition active:translate-y-[1px] cursor-pointer whitespace-nowrap"
          >
            <Shield className="w-4 h-4 text-cyan-300" />
            <span>{t.bossPracticeBtn}</span>
          </button>
        )}
        <button
          type="button"
          onClick={onOpenChapters}
          className="w-full min-h-[50px] rounded-2xl bg-gradient-to-b from-amber-300 via-amber-400 to-amber-500 border border-amber-200/80 border-b-[4px] border-b-amber-700 text-[#1d0f05] font-bold text-sm flex items-center justify-center gap-2 transition active:translate-y-[1px] cursor-pointer whitespace-nowrap"
        >
          <MapIcon className="w-4 h-4" />
          <span>{t.openChapters}</span>
        </button>
        <button
          type="button"
          onClick={onStartDaily}
          className="w-full min-h-[46px] rounded-2xl bg-[#291542]/92 hover:bg-[#361c56] border border-fuchsia-300/40 border-b-[3px] border-b-[#0a0514] text-fuchsia-100 font-semibold text-sm flex items-center justify-center gap-2 transition active:translate-y-[1px] cursor-pointer whitespace-nowrap"
        >
          <Calendar className="w-4 h-4 text-fuchsia-300" />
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
  onStartTutorial?: () => void;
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
  onStartTutorial,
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
        icon={<SettingsIcon className="w-4 h-4 text-emerald-300 shrink-0" />}
      />

      <main className="flex-1 min-h-0 overflow-y-auto px-4 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-4">
        {/* Audio & Language */}
        <section className="p-4 rounded-2xl bg-[#1c122e]/92 border border-purple-300/20 border-b-[4px] border-b-[#0a0514] space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 text-sm font-medium text-amber-50">
              <Music className="w-4 h-4 text-amber-300" />
              <span>{t.music}</span>
            </div>
            <button
              type="button"
              onClick={onToggleMusic}
              className={`min-h-[40px] px-4 rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                progress.musicEnabled
                  ? 'bg-[#12332c] text-emerald-200 border border-emerald-300/50'
                  : 'bg-[#140c24] text-purple-200/60 border border-purple-300/20'
              }`}
            >
              {progress.musicEnabled ? t.on : t.off}
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 text-sm font-medium text-amber-50">
              {progress.sfxEnabled ? (
                <Volume2 className="w-4 h-4 text-amber-300" />
              ) : (
                <VolumeX className="w-4 h-4 text-purple-300/45" />
              )}
              <span>{t.sfx}</span>
            </div>
            <button
              type="button"
              onClick={onToggleSfx}
              className={`min-h-[40px] px-4 rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                progress.sfxEnabled
                  ? 'bg-[#12332c] text-emerald-200 border border-emerald-300/50'
                  : 'bg-[#140c24] text-purple-200/60 border border-purple-300/20'
              }`}
            >
              {progress.sfxEnabled ? t.on : t.off}
            </button>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-amber-50">{t.language}</span>
            <div className="flex items-center gap-1 p-1 bg-[#120a20] rounded-xl border border-purple-300/20">
              <button
                type="button"
                onClick={() => onSetLang('th')}
                className={`min-h-[34px] px-3.5 text-xs font-bold rounded-lg transition cursor-pointer whitespace-nowrap ${
                  lang === 'th'
                    ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-[#1d0f05]'
                    : 'text-purple-200/70 hover:text-amber-50'
                }`}
              >
                ไทย
              </button>
              <button
                type="button"
                onClick={() => onSetLang('en')}
                className={`min-h-[34px] px-3.5 text-xs font-bold rounded-lg transition cursor-pointer whitespace-nowrap ${
                  lang === 'en'
                    ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-[#1d0f05]'
                    : 'text-purple-200/70 hover:text-amber-50'
                }`}
              >
                EN
              </button>
            </div>
          </div>
          {onStartTutorial && (
            <button
              type="button"
              onClick={onStartTutorial}
              className="w-full min-h-[42px] rounded-xl bg-[#27173d] hover:bg-[#341f52] border border-amber-300/40 text-amber-200 font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>{t.tutorialReplayBtn}</span>
            </button>
          )}
        </section>

        {/* Profile & Spirit Badge (Syncs to Leaderboard) */}
        <section className="p-4 rounded-2xl bg-[#1c122e]/92 border border-purple-300/20 border-b-[4px] border-b-[#0a0514] space-y-3.5">
          <label className="block">
            <span className="text-xs font-semibold text-purple-200/75">{t.displayName}</span>
            <input
              type="text"
              maxLength={40}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="mt-1.5 w-full h-11 px-3.5 rounded-xl bg-[#120a20] border border-purple-300/25 focus:border-amber-300 focus:outline-none text-sm text-amber-50"
            />
          </label>

          <div>
            <span className="text-xs font-semibold text-purple-200/75 block mb-2">
              {t.ghostBadge}
            </span>
            <div className="grid grid-cols-4 gap-2">
              {GHOST_BADGES.map((badge) => (
                <button
                  key={badge}
                  type="button"
                  onClick={() => setBadgeInput(badge)}
                  className={`aspect-square rounded-2xl p-[3px] overflow-hidden flex items-center justify-center border-2 transition cursor-pointer ${
                    badgeInput === badge
                      ? 'bg-[#2c1538] border-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.38)] scale-[1.02]'
                      : 'bg-[#120a20] border-purple-300/20 hover:border-purple-300/45'
                  }`}
                  aria-label={t.tiles[badge]}
                >
                  <TileIcon type={badge} className="w-full h-full rounded-[11px]" />
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleSave()}
            disabled={isSaving}
            className="w-full min-h-[48px] rounded-2xl bg-gradient-to-b from-amber-300 via-amber-400 to-amber-500 border border-amber-200/80 border-b-[4px] border-b-amber-700 hover:brightness-105 disabled:opacity-65 text-[#1d0f05] font-bold text-sm flex items-center justify-center gap-2 transition active:translate-y-[1px] cursor-pointer whitespace-nowrap"
          >
            {savedNotice ? (
              <>
                <Check className="w-4 h-4 text-[#1d0f05]" />
                <span>{t.saved}</span>
              </>
            ) : (
              <span>{isSaving ? t.syncing : t.saveProfile}</span>
            )}
          </button>
        </section>

        {/* Account & PWA Install */}
        <section className="p-4 rounded-2xl bg-[#1c122e]/92 border border-purple-300/20 border-b-[4px] border-b-[#0a0514] space-y-2.5">
          {firebaseReady && currentUser && (
            <div className="space-y-2.5">
              <div className="text-xs text-purple-200/70 flex items-center justify-between gap-2">
                <span>{t.signedInAs}</span>
                <span className="text-amber-50 font-medium truncate max-w-[210px]">
                  {currentUser.email || progress.displayName || currentUser.displayName}
                </span>
              </div>
              <button
                type="button"
                onClick={onSignOut}
                className="w-full min-h-[44px] rounded-2xl bg-[#24163b] hover:bg-[#311f4f] border border-purple-300/25 border-b-[3px] border-b-[#0a0514] text-purple-100 text-sm font-semibold flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap"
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
              className="w-full min-h-[44px] rounded-2xl bg-[#112c26] hover:bg-[#173a32] border border-emerald-300/45 border-b-[3px] border-b-[#06221b] text-emerald-100 font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4 text-emerald-300" />
              <span>{t.installApp}</span>
            </button>
          )}

          {!isInstalled && !isInstallable && isIOS && (
            <button
              type="button"
              onClick={onOpenIOSGuide}
              className="w-full min-h-[44px] rounded-2xl bg-[#112c26] hover:bg-[#173a32] border border-emerald-300/45 border-b-[3px] border-b-[#06221b] text-emerald-100 font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4 text-emerald-300" />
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
  onStartTutorial?: () => void;
  onBack: () => void;
}

export const HowToPlayView: React.FC<HowToPlayScreenProps> = ({
  lang,
  onStartTutorial,
  onBack,
}) => {
  const t = i18n[lang];
  return (
    <div className="relative z-10 flex-1 flex flex-col min-h-0 animate-fade-in">
      <PortraitTopBar
        title={t.howToPlay}
        backLabel={t.close}
        onBack={onBack}
        icon={<BookOpen className="w-4 h-4 text-amber-300 shrink-0" />}
      />

      <main className="flex-1 min-h-0 overflow-y-auto px-4 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-4">
        {onStartTutorial && (
          <button
            type="button"
            onClick={onStartTutorial}
            className="w-full min-h-[48px] rounded-2xl bg-gradient-to-b from-amber-300 via-amber-400 to-amber-500 border border-amber-200/80 border-b-[4px] border-b-amber-700 text-[#1d0f05] font-bold text-sm flex items-center justify-center gap-2 shadow-[0_8px_22px_rgba(251,191,36,0.3)] hover:brightness-105 active:translate-y-[1px] transition cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>{t.tutorialStartBtn}</span>
          </button>
        )}

        {/* Signature Spirit Tile Powers Guide */}
        <div className="p-4 rounded-2xl bg-[#1c122e]/92 border border-amber-300/30 border-b-[4px] border-b-[#0a0514] space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-extrabold text-amber-200">
            <Wand2 className="w-4 h-4 text-amber-300 shrink-0" />
            <span>{t.tilePowersTitle}</span>
          </div>
          <p className="text-[11px] text-purple-200/75">{t.tilePowersSub}</p>
          <div className="space-y-2 text-xs">
            {(
              [
                { type: 'lotus', label: `${t.tiles.lotus} / ${t.tiles.yant}`, desc: t.tilePowerLotusDesc, color: 'text-emerald-300' },
                { type: 'incense', label: t.tiles.incense, desc: t.tilePowerIncenseDesc, color: 'text-cyan-300' },
                { type: 'lantern', label: t.tiles.lantern, desc: t.tilePowerLanternDesc, color: 'text-sky-300' },
                { type: 'kris', label: t.tiles.kris, desc: t.tilePowerKrisDesc, color: 'text-fuchsia-300' },
                { type: 'kuman', label: t.tiles.kuman, desc: t.tilePowerKumanDesc, color: 'text-amber-300' },
              ] as const
            ).map((row) => (
              <div key={row.type} className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#110a1f] border border-purple-300/25 p-0.5 shrink-0 flex items-center justify-center">
                  <TileIcon type={row.type} className="w-full h-full rounded-[6px]" />
                </div>
                <div className="min-w-0 leading-snug">
                  <span className={`font-bold ${row.color}`}>{row.label}: </span>
                  <span className="text-purple-100/80">{row.desc}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#1c122e]/92 border border-purple-300/20 border-b-[4px] border-b-[#0a0514]">
          <ol className="space-y-3 text-xs sm:text-sm text-purple-100/85 leading-relaxed list-decimal list-inside">
            <li>{t.rule1}</li>
            <li>{t.rule2}</li>
            <li>{t.rule3}</li>
            <li>{t.rule4}</li>
            <li>{t.rule5}</li>
            <li className="text-amber-200">{t.rule6}</li>
            <li className="text-fuchsia-200">{t.rule7}</li>
            <li className="text-emerald-200">{t.endlessRule}</li>
          </ol>
        </div>

        <div className="p-4 rounded-2xl bg-[#1c122e]/92 border border-purple-300/20 border-b-[4px] border-b-[#0a0514] space-y-3 text-xs">
          <div className="flex items-center gap-3">
            <ItemIcon itemId="rewind" className="w-9 h-9 rounded-xl border border-amber-300/45 shrink-0" />
            <div className="min-w-0 leading-relaxed">
              <span className="font-bold text-amber-300">{t.rewind}: </span>
              <span className="text-purple-100/80">{t.rewindDesc}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <ItemIcon itemId="shuffle" className="w-9 h-9 rounded-xl border border-cyan-300/45 shrink-0" />
            <div className="min-w-0 leading-relaxed">
              <span className="font-bold text-cyan-300">{t.spiritWind}: </span>
              <span className="text-purple-100/80">{t.spiritWindDesc}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <ItemIcon itemId="thirdEye" className="w-9 h-9 rounded-xl border border-purple-300/50 shrink-0" />
            <div className="min-w-0 leading-relaxed">
              <span className="font-bold text-fuchsia-300">{t.thirdEye}: </span>
              <span className="text-purple-100/80">{t.thirdEyeDesc}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <ItemIcon itemId="pocket" className="w-9 h-9 rounded-xl border border-emerald-300/45 shrink-0" />
            <div className="min-w-0 leading-relaxed">
              <span className="font-bold text-emerald-300">{t.spiritPocket}: </span>
              <span className="text-purple-100/80">{t.spiritPocketDesc}</span>
            </div>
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
        icon={<Download className="w-4 h-4 text-emerald-300 shrink-0" />}
      />

      <main className="flex-1 min-h-0 overflow-y-auto px-6 py-6 flex flex-col items-center text-center">
        <div className="my-auto w-full flex flex-col items-center space-y-5">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-b from-emerald-400/25 to-teal-950/75 border-2 border-emerald-300/60 border-b-[4px] border-b-[#06221b] flex items-center justify-center text-emerald-200">
            <Download className="w-8 h-8" />
          </div>
          <h2 className="font-display text-xl font-bold text-amber-200">{t.iosInstallTitle}</h2>
          <div className="w-full max-w-[340px] p-4 rounded-2xl bg-[#1c122e]/92 border border-purple-300/20 border-b-[4px] border-b-[#0a0514] text-left">
            <ol className="text-sm text-purple-100/85 space-y-3 list-decimal list-inside leading-relaxed">
              <li>{t.iosInstallStep1}</li>
              <li>{t.iosInstallStep2}</li>
            </ol>
          </div>
        </div>
      </main>

      <footer className="shrink-0 px-5 pt-3 pb-[max(1.5rem,calc(env(safe-area-inset-bottom)+0.5rem))] border-t border-purple-300/15 bg-[#120a20]/95">
        <button
          type="button"
          onClick={onBack}
          className="w-full min-h-[48px] rounded-2xl bg-[#24163b] hover:bg-[#311f4f] border border-purple-300/25 border-b-[3px] border-b-[#0a0514] text-amber-50 font-semibold text-sm transition cursor-pointer whitespace-nowrap"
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
        <div className="mb-5 w-20 h-20 rounded-3xl overflow-hidden border-2 border-amber-300/75 border-b-[5px] border-b-[#1e1008] shadow-[0_0_32px_rgba(251,191,36,0.34)] shrink-0">
          <StatusEmblem kind="shrineUpdate" className="w-full h-full" />
        </div>

        <h1 className="font-display text-2xl font-bold text-amber-200 mb-2 text-balance">
          {t.forceUpdateTitle}
        </h1>
        <p className="text-sm text-purple-100/80 leading-relaxed max-w-[320px]">
          {t.forceUpdateDesc}
        </p>
      </div>

      <button
        type="button"
        onClick={onUpdateNow}
        disabled={isUpdating}
        className="shrink-0 w-full min-h-[52px] rounded-2xl bg-gradient-to-b from-amber-300 via-amber-400 to-amber-500 border border-amber-200/80 border-b-[4px] border-b-amber-700 disabled:opacity-70 text-[#1d0f05] font-bold text-base shadow-[0_8px_28px_rgba(251,191,36,0.4)] hover:brightness-105 active:translate-y-[1px] transition cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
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
          <div className="flex items-center gap-1 font-mono text-xs font-bold text-amber-200 tabular-nums">
            <Coins className="w-3.5 h-3.5 text-amber-300" />
            <span>{progress.spiritCoins}</span>
          </div>
        }
      />

      {/* Hearts Status Sub-header */}
      <div className="shrink-0 px-4 pt-3 pb-2 bg-[#120a20]/85">
        <div className="p-3 rounded-2xl bg-[#1c122e]/92 border border-rose-300/30 border-b-[4px] border-b-[#0a0514] flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {Array.from({ length: MAX_HEARTS }).map((_, idx) => {
              const filled = idx < progress.hearts;
              return (
                <Heart
                  key={idx}
                  className={`w-4 h-4 ${
                    filled ? 'text-rose-400 fill-rose-500' : 'text-purple-300/20'
                  }`}
                />
              );
            })}
            <span className="ml-1.5 text-xs font-bold text-amber-50 tabular-nums">
              {progress.hearts}/{MAX_HEARTS} {t.heartsLabel}
            </span>
          </div>
          <span className="text-[11px] font-mono text-purple-200/75 tabular-nums whitespace-nowrap">
            {progress.hearts >= MAX_HEARTS
              ? t.heartsFull
              : `${t.nextHeartIn} ${formatRecoveryCountdown(nextHeartInMs)}`}
          </span>
        </div>
      </div>

      <main className="flex-1 min-h-0 overflow-y-auto px-4 pt-2 pb-4 space-y-3">
        <p className="text-xs text-purple-200/75 leading-relaxed px-0.5">{t.inventorySub}</p>

        {ownedItems.length === 0 ? (
          <div className="py-14 px-4 text-center text-sm text-purple-200/70 bg-[#1c122e]/90 rounded-2xl border border-purple-300/20">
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
                  <div className="w-14 h-14 rounded-2xl bg-[#160a24] border border-purple-300/30 overflow-hidden shrink-0 flex items-center justify-center shadow-[0_4px_12px_rgba(6,3,15,0.5)]">
                    <ItemIcon itemId={itemId} className="w-full h-full" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-amber-50 truncate">
                        {meta.name}
                      </span>
                      <span className="font-mono text-xs font-extrabold text-amber-300 tabular-nums whitespace-nowrap">
                        x{count}
                      </span>
                    </div>
                    <div
                      className={`text-[11px] font-semibold mt-0.5 ${
                        itemId === 'potion'
                          ? 'text-emerald-300'
                          : itemId === 'highPotion'
                            ? 'text-fuchsia-300'
                            : 'text-sky-300'
                      }`}
                    >
                      {meta.tag}
                    </div>
                    <p className="text-xs text-purple-100/75 mt-1.5 leading-relaxed">{meta.desc}</p>

                    {isPotion && (
                      <div className="mt-2.5">
                        <button
                          type="button"
                          disabled={!canDrink}
                          onClick={() => onUsePotion(itemId as 'potion' | 'highPotion')}
                          className={`min-h-[40px] px-4 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                            canDrink
                              ? itemId === 'highPotion'
                                ? 'bg-gradient-to-b from-fuchsia-400 to-purple-600 border border-fuchsia-200/60 border-b-[3px] border-b-purple-950 text-amber-50 cursor-pointer active:translate-y-[1px]'
                                : 'bg-gradient-to-b from-emerald-300 to-emerald-500 border border-emerald-200/70 border-b-[3px] border-b-emerald-800 text-[#05241b] cursor-pointer active:translate-y-[1px]'
                              : 'bg-[#140c24] text-purple-300/40 border border-purple-300/15 cursor-not-allowed'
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

      <footer className="shrink-0 px-4 pt-3 pb-[max(1.5rem,calc(env(safe-area-inset-bottom)+0.5rem))] border-t border-purple-300/15 bg-[#120a20]/95">
        <button
          type="button"
          onClick={onOpenMarket}
          className="w-full min-h-[48px] rounded-2xl bg-[#2b1d2e] hover:bg-[#38253c] border border-amber-300/45 border-b-[4px] border-b-[#120816] text-amber-200 font-bold text-sm flex items-center justify-center gap-2 transition active:translate-y-[1px] cursor-pointer whitespace-nowrap"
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
  practiceBossLevel?: number;
  onPracticeBoss?: (level: number) => void;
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
  practiceBossLevel,
  onPracticeBoss,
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
          <div className="w-20 h-20 rounded-3xl overflow-hidden border-2 border-rose-300/75 border-b-[5px] border-b-[#1c0713] shadow-[0_0_28px_rgba(244,63,94,0.34)] shrink-0">
            <StatusEmblem kind="brokenHeart" className="w-full h-full" />
          </div>

          <div>
            <h2 className="font-display text-2xl font-bold text-rose-200">{t.outOfHeartsTitle}</h2>
            <p className="mt-2 text-sm text-purple-100/80 leading-relaxed max-w-[320px]">
              {t.outOfHeartsDesc}
            </p>
          </div>

          <div className="w-full max-w-[360px] py-3 px-4 rounded-2xl bg-[#1c122e]/92 border border-rose-300/30 border-b-[4px] border-b-[#0a0514] flex items-center justify-between text-xs">
            <span className="text-purple-200/75">{t.nextHeartIn}</span>
            <span className="font-mono text-base font-bold text-rose-300 tabular-nums">
              {formatRecoveryCountdown(nextHeartInMs)}
            </span>
          </div>

          {/* Tip: Farm Spirit Gold in Endless Mode & Buy Potions in the Spirit Market */}
          <div className="w-full max-w-[360px] p-4 rounded-2xl bg-[#271b30]/92 border border-amber-300/40 border-b-[4px] border-b-[#0a0514] text-left space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-200">
              <InfinityIcon className="w-4 h-4 text-amber-300 shrink-0" />
              <span>{t.endlessTipTitle}</span>
            </div>
            <p className="text-xs text-purple-100/85 leading-relaxed">{t.endlessTipDesc}</p>
          </div>
        </div>
      </main>

      <footer className="shrink-0 px-5 pt-2.5 pb-[max(1.5rem,calc(env(safe-area-inset-bottom)+0.5rem))] border-t border-purple-300/15 bg-[#120a20]/95 space-y-2">
        {practiceBossLevel && practiceBossLevel % 10 === 0 && onPracticeBoss && (
          <button
            type="button"
            onClick={() => onPracticeBoss(practiceBossLevel)}
            className="w-full min-h-[44px] rounded-2xl bg-[#13292a]/92 hover:bg-[#1a393b] border border-cyan-300/45 border-b-[3px] border-b-[#071618] text-cyan-100 font-bold text-xs flex items-center justify-center gap-1.5 transition active:translate-y-[1px] cursor-pointer whitespace-nowrap"
          >
            <Shield className="w-4 h-4 text-cyan-300" />
            <span>{t.bossPracticeBtn}</span>
          </button>
        )}
        <button
          type="button"
          onClick={onStartEndless}
          className="w-full min-h-[48px] rounded-2xl bg-gradient-to-b from-amber-300 via-amber-400 to-amber-500 border border-amber-200/80 border-b-[4px] border-b-amber-700 text-[#1d0f05] font-bold text-sm flex items-center justify-center gap-2 shadow-[0_8px_22px_rgba(251,191,36,0.32)] hover:brightness-105 active:translate-y-[1px] transition cursor-pointer whitespace-nowrap"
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
                className="w-full min-h-[44px] px-2 rounded-2xl bg-[#112c26]/90 hover:bg-[#163a32] border-2 border-emerald-300/80 border-b-[4px] border-b-[#06221b] text-emerald-100 font-semibold text-xs flex items-center justify-center gap-1.5 transition active:translate-y-[1px] cursor-pointer whitespace-nowrap"
              >
                <ItemIcon itemId="potion" className="w-5 h-5 rounded-md shrink-0" />
                <span className="truncate">
                  {t.usePotionBtn} ({potionCount})
                </span>
              </button>
            )}
            {highPotionCount > 0 && (
              <button
                type="button"
                onClick={() => onUsePotion('highPotion')}
                className="w-full min-h-[44px] px-2 rounded-2xl bg-[#2a1440]/90 hover:bg-[#381b54] border-2 border-fuchsia-300/85 border-b-[4px] border-b-[#19082b] text-fuchsia-100 font-semibold text-xs flex items-center justify-center gap-1.5 transition active:translate-y-[1px] cursor-pointer whitespace-nowrap"
              >
                <ItemIcon itemId="highPotion" className="w-5 h-5 rounded-md shrink-0" />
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
            className="min-h-[44px] rounded-2xl bg-[#201436]/92 hover:bg-[#2b1b47] border border-purple-300/20 border-b-[3px] border-b-[#0a0514] text-purple-100 font-semibold text-xs flex items-center justify-center gap-1.5 transition active:translate-y-[1px] cursor-pointer whitespace-nowrap"
          >
            <Package className="w-4 h-4 text-emerald-300" />
            <span>{t.inventory}</span>
          </button>
          <button
            type="button"
            onClick={onOpenMarket}
            className="min-h-[44px] rounded-2xl bg-[#201436]/92 hover:bg-[#2b1b47] border border-purple-300/20 border-b-[3px] border-b-[#0a0514] text-purple-100 font-semibold text-xs flex items-center justify-center gap-1.5 transition active:translate-y-[1px] cursor-pointer whitespace-nowrap"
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
  droppedItems: InventoryItemId[];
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
  droppedItems,
  onPlayAgain,
  onOpenMarket,
  onMenu,
}) => {
  const t = i18n[lang];

  const groupedDrops = useMemo(() => {
    const counts = new Map<InventoryItemId, number>();
    for (const id of droppedItems) {
      counts.set(id, (counts.get(id) ?? 0) + 1);
    }
    return Array.from(counts.entries());
  }, [droppedItems]);

  return (
    <div className="relative z-10 flex-1 flex flex-col min-h-0 animate-fade-in">
      <PortraitTopBar
        title={t.endlessMode}
        backLabel={t.menu}
        onBack={onMenu}
        icon={<InfinityIcon className="w-4 h-4 text-amber-300 shrink-0" />}
        rightSlot={
          <span className="font-mono text-xs font-bold text-amber-200 flex items-center gap-1 tabular-nums">
            <Coins className="w-3.5 h-3.5 text-amber-300" />
            <span>{totalSpiritCoins}</span>
          </span>
        }
      />

      <main className="flex-1 min-h-0 overflow-y-auto px-5 py-5 flex flex-col items-center text-center">
        <div className="my-auto w-full flex flex-col items-center">
          <div className="mb-4 w-20 h-20 rounded-3xl overflow-hidden border-2 border-amber-300/75 border-b-[5px] border-b-[#1e1008] shadow-[0_0_28px_rgba(251,191,36,0.34)] shrink-0">
            <StatusEmblem kind="endless" className="w-full h-full" />
          </div>

          <h2 className="font-display text-2xl font-bold text-amber-200 mb-1.5 text-balance">
            {t.endlessSummaryTitle}
          </h2>
          <p className="text-xs text-purple-200/70 mb-1">
            {reason === 'timeout' ? t.timeoutTitle : t.gameOverTitle}
          </p>
          <p className="text-sm text-purple-100/80 mb-5 max-w-[320px] leading-relaxed">
            {t.endlessSummarySub}
          </p>

          {/* Big Gold Reward Card */}
          <div className="w-full mb-3 py-4 px-4 rounded-2xl bg-gradient-to-br from-[#34212c] via-[#211535] to-[#170e27] border border-amber-300/45 border-b-[4px] border-b-[#0a0514] flex items-center justify-between gap-3">
            <div className="text-left">
              <div className="text-xs font-bold text-amber-200">{t.endlessGoldLabel}</div>
              <div className="text-[11px] text-purple-200/70 mt-0.5">{t.endlessNoHeartsTag}</div>
            </div>
            <div className="font-mono text-2xl font-extrabold text-amber-300 flex items-center gap-1.5 tabular-nums">
              <Coins className="w-6 h-6 text-amber-300 shrink-0" />
              <span>+{goldEarned}</span>
            </div>
          </div>

          {/* Survival Stats Grid */}
          <div className="w-full mb-3 grid grid-cols-3 gap-2 text-left">
            <div className="py-3 px-3 rounded-2xl bg-[#1c122e]/92 border border-purple-300/20 border-b-[4px] border-b-[#0a0514]">
              <div className="text-[11px] text-purple-200/70 flex items-center gap-1 truncate">
                <Clock className="w-3 h-3 text-sky-300 shrink-0" />
                <span className="truncate">{t.endlessSurvivedStat}</span>
              </div>
              <div className="mt-1 font-mono text-base font-bold text-amber-50 tabular-nums">
                {formatDurationMs(survivedMs)}
              </div>
            </div>
            <div className="py-3 px-3 rounded-2xl bg-[#1c122e]/92 border border-purple-300/20 border-b-[4px] border-b-[#0a0514]">
              <div className="text-[11px] text-purple-200/70 flex items-center gap-1 truncate">
                <Sparkles className="w-3 h-3 text-emerald-300 shrink-0" />
                <span className="truncate">{t.endlessWavesClearedStat}</span>
              </div>
              <div className="mt-1 font-mono text-base font-bold text-emerald-300 tabular-nums">
                {wavesCleared}
              </div>
            </div>
            <div className="py-3 px-3 rounded-2xl bg-[#1c122e]/92 border border-purple-300/20 border-b-[4px] border-b-[#0a0514]">
              <div className="text-[11px] text-purple-200/70 flex items-center gap-1 truncate">
                <Flame className="w-3 h-3 text-amber-300 shrink-0" />
                <span className="truncate">{t.maxComboStat}</span>
              </div>
              <div className="mt-1 font-mono text-base font-bold text-amber-300 tabular-nums">
                x{Math.max(1, maxCombo)}
              </div>
            </div>
          </div>

          {/* Endless Dropped Loot Panel */}
          <div className="w-full p-3.5 rounded-2xl bg-[#1c122e]/90 border border-purple-300/20 border-b-[4px] border-b-[#0a0514] text-left">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-xs font-semibold text-purple-100 flex items-center gap-1.5">
                <Package className="w-4 h-4 text-emerald-300 shrink-0" />
                <span>{t.droppedLoot}</span>
              </span>
              {droppedItems.length > 0 && (
                <span className="text-xs font-mono font-bold text-emerald-300 tabular-nums">
                  +{droppedItems.length}
                </span>
              )}
            </div>
            <p className="text-[11px] text-purple-200/65 leading-snug mb-2.5">
              {t.endlessNoLootNotice}
            </p>

            {groupedDrops.length === 0 ? (
              <p className="text-xs text-purple-200/55 py-1">{t.noLootDropped}</p>
            ) : (
              <div className="space-y-2">
                {groupedDrops.map(([itemId, qty]) => {
                  const meta = t.items[itemId];
                  return (
                    <div
                      key={itemId}
                      className={`p-2.5 rounded-2xl flex items-center gap-3 ${getItemCardBorderClass(
                        itemId
                      )}`}
                    >
                      <div className="w-11 h-11 rounded-xl bg-[#160a24] border border-purple-300/30 overflow-hidden shrink-0 flex items-center justify-center">
                        <ItemIcon itemId={itemId} className="w-full h-full" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-amber-50 truncate">
                            {meta.name}
                          </span>
                          <span className="text-xs font-mono font-bold text-amber-300 shrink-0 tabular-nums">
                            +{qty}
                          </span>
                        </div>
                        <p className="text-[11px] text-purple-200/70 leading-snug line-clamp-1 mt-0.5">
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

      <footer className="shrink-0 px-5 pt-3 pb-[max(1.5rem,calc(env(safe-area-inset-bottom)+0.5rem))] border-t border-purple-300/15 bg-[#120a20]/95 space-y-2">
        <button
          type="button"
          onClick={onPlayAgain}
          className="w-full min-h-[50px] rounded-2xl bg-gradient-to-b from-amber-300 via-amber-400 to-amber-500 border border-amber-200/80 border-b-[4px] border-b-amber-700 text-[#1d0f05] font-bold text-base shadow-[0_8px_24px_rgba(251,191,36,0.35)] hover:brightness-105 active:translate-y-[1px] transition cursor-pointer whitespace-nowrap flex items-center justify-center gap-2"
        >
          <InfinityIcon className="w-4 h-4" />
          <span>{t.endlessPlayAgain}</span>
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onOpenMarket}
            className="min-h-[44px] rounded-2xl bg-[#2b1d2e] hover:bg-[#38253c] border border-amber-300/40 border-b-[3px] border-b-[#120816] text-amber-200 font-semibold text-sm flex items-center justify-center gap-1.5 transition active:translate-y-[1px] cursor-pointer whitespace-nowrap"
          >
            <Store className="w-4 h-4 text-amber-300" />
            <span>{t.market}</span>
          </button>
          <button
            type="button"
            onClick={onMenu}
            className="min-h-[44px] rounded-2xl bg-[#201436]/92 hover:bg-[#2b1b47] border border-purple-300/20 border-b-[3px] border-b-[#0a0514] text-purple-100 font-semibold text-sm transition active:translate-y-[1px] cursor-pointer whitespace-nowrap"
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
            className="min-h-[40px] px-3.5 rounded-2xl bg-[#1c122e]/88 border border-purple-300/25 border-b-[3px] border-b-[#0a0514] text-xs font-bold text-amber-200 hover:border-amber-300/55 transition cursor-pointer whitespace-nowrap"
          >
            {lang === 'th' ? 'ไทย · EN' : 'EN · ไทย'}
          </button>
        </header>

        <div className="my-auto py-4 flex flex-col items-center text-center">
          {/* Authentic In-Game Chibi Thai Spirit Trio Matching Main Menu */}
          <HeroTileTrio className="mb-5" />

          <h1
            className="font-display text-4xl font-bold tracking-wide text-amber-50 text-balance"
            style={{
              textShadow: '0 4px 18px rgba(10,5,20,0.95)',
            }}
          >
            {t.appTitle}
          </h1>
          <p className="mt-1.5 text-sm font-medium text-rose-200/90 tracking-wide">
            {t.appSubtitle}
          </p>

          <div className="mt-3.5 h-[2px] w-28 rounded-full bg-gradient-to-r from-transparent via-amber-300/80 to-transparent" />

          {!authReady ? (
            <div className="mt-8 flex flex-col items-center gap-3 text-sm text-purple-100/85">
              <RefreshCw className="w-6 h-6 text-rose-300 animate-spin" />
              <span>{t.authChecking}</span>
            </div>
          ) : currentUser && cloudSyncing ? (
            <div className="mt-8 flex flex-col items-center gap-3 text-sm text-purple-100/85">
              <RefreshCw className="w-6 h-6 text-amber-300 animate-spin" />
              <span>{t.authSyncing}</span>
            </div>
          ) : currentUser && cloudSyncError ? (
            <div className="mt-6 w-full max-w-[360px] p-4 rounded-2xl bg-[#2a1126]/92 border border-rose-400/45 border-b-[4px] border-b-[#0a0514] space-y-2.5 text-center">
              <div className="text-sm font-bold text-rose-200">{t.authSyncFailedTitle}</div>
              <p className="text-xs text-purple-100/80 leading-relaxed">{t.authSyncFailedDesc}</p>
            </div>
          ) : (
            <div className="mt-6 w-full max-w-[360px] p-4 rounded-2xl bg-[#1c122e]/90 border border-purple-300/25 border-b-[4px] border-b-[#0a0514] space-y-2 text-center shadow-[0_12px_30px_rgba(8,4,18,0.72)]">
              <div className="text-sm font-bold text-amber-200">{t.authGateTitle}</div>
              <p className="text-xs text-purple-100/80 leading-relaxed">{t.authGateDesc}</p>
              {authError && (
                <p className="pt-1 text-xs text-rose-300 break-words">{authError}</p>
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
                className="w-full min-h-[52px] rounded-2xl bg-gradient-to-b from-rose-500 via-rose-600 to-rose-700 hover:brightness-110 disabled:opacity-50 border border-rose-300/55 border-b-[4px] border-b-rose-950 text-amber-50 font-bold text-sm flex items-center justify-center gap-2 transition active:translate-y-[1px] cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className="w-4 h-4" />
                <span>{t.retrySync}</span>
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="w-full min-h-[44px] rounded-2xl bg-[#201436]/92 hover:bg-[#2b1b47] border border-purple-300/20 border-b-[3px] border-b-[#0a0514] text-purple-100 text-sm font-semibold flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-4 h-4" />
                <span>{t.signOut}</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              disabled={!isOnline || authActionPending}
              className="w-full min-h-[54px] rounded-2xl bg-gradient-to-b from-rose-500 via-rose-600 to-rose-700 disabled:opacity-55 border border-rose-300/60 border-b-[5px] border-b-rose-950 text-amber-50 font-display font-bold text-base tracking-wide shadow-[0_12px_32px_rgba(244,63,94,0.45),inset_0_1px_0_rgba(255,228,230,0.35)] hover:brightness-110 active:translate-y-[1px] transition cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
            >
              {authActionPending ? (
                <RefreshCw className="w-5 h-5 animate-spin shrink-0 text-amber-200" />
              ) : (
                <LogIn className="w-5 h-5 shrink-0 text-amber-200" />
              )}
              <span>{t.signInGoogle}</span>
            </button>
          )}
        </footer>
      </div>
    </div>
  );
};
