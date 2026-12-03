import React, { useState } from 'react';
import {
  X,
  Trophy,
  Volume2,
  VolumeX,
  Music,
  LogIn,
  LogOut,
  RotateCcw,
  Eye,
  Download,
  RefreshCw,
  Crown,
  BookOpen,
  Sparkles,
  Check,
  AlertTriangle,
  Clock,
  Flame,
  Star,
  Map as MapIcon,
  Lock,
  Gift,
  Calendar,
  Coins,
  Heart,
  Package,
  Store,
  ArrowUpDown,
} from 'lucide-react';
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
  TileIcon,
  type GhostBadge,
} from '../tileArt';
import {
  getItemCountFromProgress,
  type DailyLeaderboardRow,
  type LeaderboardRow,
  type MarketListing,
  type PlayerProgress,
} from '../firebase';
import type { User } from 'firebase/auth';

interface ModalBackdropProps {
  onClose?: () => void;
  children: React.ReactNode;
}

const ModalBackdrop: React.FC<ModalBackdropProps> = ({ onClose, children }) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in"
    onClick={onClose}
    role="dialog"
    aria-modal="true"
  >
    <div
      className="w-full max-w-[420px] max-h-[86dvh] overflow-y-auto rounded-2xl bg-[#110f19] border border-amber-500/20 shadow-[0_24px_64px_rgba(0,0,0,0.85)] text-stone-100"
      onClick={(e) => e.stopPropagation()}
    >
      {children}
    </div>
  </div>
);

/* === VICTORY MODAL === */
interface VictoryModalProps {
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

function getItemCardBorderClass(itemId: InventoryItemId): string {
  if (itemId === 'potion') {
    return 'border-2 border-emerald-400/85 bg-emerald-950/25 shadow-[0_0_14px_rgba(16,185,129,0.2)]';
  }
  if (itemId === 'highPotion') {
    return 'border-2 border-purple-400/90 bg-purple-950/25 shadow-[0_0_16px_rgba(192,132,252,0.24)]';
  }
  return 'border border-stone-700/80 bg-[#171322]';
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

export const VictoryModal: React.FC<VictoryModalProps> = ({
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
    <ModalBackdrop>
      <div className="p-6 text-center">
        <div
          className={`mx-auto mb-3 w-16 h-16 rounded-2xl flex items-center justify-center border ${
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
        <div className="flex items-center justify-center gap-2 mb-3" aria-label={`${stars}/3 ${t.starsLabel}`}>
          {[1, 2, 3].map((idx) => {
            const lit = idx <= stars;
            return (
              <div
                key={idx}
                className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-transform ${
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

        <p className="text-xs font-medium tracking-wider text-amber-300/90 mb-1 tabular-nums">
          {isDaily
            ? t.dailyBannerLabel
            : `${t.level} ${level}${isBoss ? ` · ${t.bossLevel}` : ''}`}
        </p>
        <h2 className="font-display text-2xl font-bold text-stone-50 mb-1.5 text-balance">
          {isDaily ? t.dailyVictoryTitle : isBoss ? t.victoryBossTitle : t.victoryTitle}
        </h2>
        <p className="text-sm text-stone-400 mb-4">{t.victorySub}</p>

        <div className="mb-3 grid grid-cols-2 gap-2 text-left">
          <div className="py-2.5 px-3 rounded-xl bg-[#191624] border border-stone-800/90">
            <div className="text-[11px] text-stone-400 flex items-center gap-1">
              <Clock className="w-3 h-3 text-cyan-300" />
              <span>{isDaily ? t.dailyClearTimeStat : t.timeRemainingStat}</span>
            </div>
            <div className="mt-0.5 font-mono text-base font-bold text-stone-100 tabular-nums">
              {isDaily ? formatDurationMs(clearTimeMs) : formatSeconds(timeRemainingSec)}
            </div>
          </div>
          <div className="py-2.5 px-3 rounded-xl bg-[#191624] border border-stone-800/90">
            <div className="text-[11px] text-stone-400 flex items-center gap-1">
              <Flame className="w-3 h-3 text-amber-400" />
              <span>{t.maxComboStat}</span>
            </div>
            <div className="mt-0.5 font-mono text-base font-bold text-amber-300 tabular-nums">
              x{Math.max(1, maxCombo)}
            </div>
          </div>
        </div>

        {/* Spirit Coins + Stage-End Dropped Loot */}
        <div className="mb-5 py-3 px-4 rounded-xl bg-[#191624] border border-amber-500/20 space-y-3 text-sm text-left">
          <div className="flex items-center justify-between gap-2">
            <span className="text-stone-400 shrink-0">{t.spiritCoinsLabel}</span>
            <span className="font-mono font-bold text-amber-300 flex items-center gap-1 tabular-nums">
              <Coins className="w-3.5 h-3.5 text-amber-300" />
              +{coinsEarned}
            </span>
          </div>

          <div className="pt-2.5 border-t border-stone-800/80">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-semibold text-stone-300 flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5 text-cyan-300" />
                <span>{t.droppedLoot}</span>
              </span>
              {droppedItems.length > 0 && (
                <span className="text-[11px] font-mono font-bold text-cyan-300 tabular-nums">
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
                      className={`p-2.5 rounded-xl flex items-center gap-2.5 ${getItemCardBorderClass(
                        itemId
                      )}`}
                    >
                      <div className="w-9 h-9 rounded-lg bg-[#0c0914] p-1 shrink-0 flex items-center justify-center">
                        <ItemIcon itemId={itemId} className="w-full h-full" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-stone-100 truncate">
                            {meta.name}
                          </span>
                          <span className="text-[11px] font-mono font-bold text-amber-300 shrink-0">
                            +1
                          </span>
                        </div>
                        <p className="text-[11px] text-stone-400 leading-snug line-clamp-2">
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

        <div className="flex flex-col gap-2.5">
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
            className="w-full min-h-[44px] rounded-xl bg-stone-900/90 hover:bg-stone-800 border border-stone-700/60 text-stone-300 font-medium text-sm transition cursor-pointer whitespace-nowrap"
          >
            {t.menu}
          </button>
        </div>
      </div>
    </ModalBackdrop>
  );
};

/* === GAME OVER MODAL === */
interface GameOverModalProps {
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
  rewindCount: number;
  thirdEyeCount: number;
  canThirdEye: boolean;
  onUsePotion: (itemId: 'potion' | 'highPotion') => void;
  onOpenInventory: () => void;
  onRescueRewind: () => void;
  onRescueThirdEye: () => void;
  onRetry: () => void;
  onOpenChapters: () => void;
  onMenu: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  lang,
  reason,
  isBoss,
  isDaily,
  bossCost,
  spiritCoins,
  hearts,
  nextHeartInMs,
  potionCount,
  highPotionCount,
  rewindCount,
  thirdEyeCount,
  canThirdEye,
  onUsePotion,
  onOpenInventory,
  onRescueRewind,
  onRescueThirdEye,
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
    <ModalBackdrop>
      <div className="p-6 text-center">
        <div className="mx-auto mb-4 w-16 h-16 rounded-2xl bg-red-950/70 border border-red-500/40 flex items-center justify-center text-red-400 shadow-[0_0_28px_rgba(220,38,38,0.3)]">
          {isTimeout ? <Clock className="w-8 h-8" /> : <AlertTriangle className="w-8 h-8" />}
        </div>

        <h2 className="font-display text-2xl font-bold text-red-400 mb-1.5 text-balance">
          {isTimeout ? t.timeoutTitle : t.gameOverTitle}
        </h2>
        <p className="text-sm text-stone-300 mb-3">
          {isTimeout ? t.timeoutSub : t.gameOverSub}
        </p>

        {/* Hearts Status Row */}
        <div className="mb-4 py-2.5 px-3 rounded-xl bg-[#191422] border border-rose-500/25 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5">
            {Array.from({ length: MAX_HEARTS }).map((_, idx) => {
              const filled = idx < hearts;
              return (
                <Heart
                  key={idx}
                  className={`w-4 h-4 ${
                    filled ? 'text-rose-500 fill-rose-500' : 'text-stone-700'
                  }`}
                />
              );
            })}
            <span className="font-semibold text-rose-300 ml-1 tabular-nums">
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
          <div className="mb-4 p-3.5 rounded-xl bg-amber-950/45 border border-amber-500/40 text-left">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
              <Coins className="w-4 h-4 text-amber-300 shrink-0" />
              <span>{t.notEnoughCoinsTitle}</span>
            </div>
            <p className="mt-1 text-xs text-stone-200 leading-relaxed tabular-nums">
              {shortageCopy}
            </p>
          </div>
        )}

        {!hasHeartsForRetry && (
          <div className="mb-4 p-3.5 rounded-xl bg-rose-950/45 border border-rose-500/40 text-left space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs font-bold text-rose-300">
              <span>{t.outOfHeartsTitle}</span>
              <span className="font-mono text-stone-200 tabular-nums">
                {t.nextHeartIn} {formatRecoveryCountdown(nextHeartInMs)}
              </span>
            </div>
            <p className="text-xs text-stone-300 leading-relaxed">{t.outOfHeartsDesc}</p>
          </div>
        )}

        <div className="flex flex-col gap-2.5">
          {!isTimeout && thirdEyeCount > 0 && canThirdEye && (
            <button
              type="button"
              onClick={onRescueThirdEye}
              className="w-full min-h-[48px] rounded-xl bg-cyan-900/80 hover:bg-cyan-800 border border-cyan-400/40 text-cyan-100 font-semibold text-sm flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer"
            >
              <Eye className="w-4 h-4 text-cyan-300" />
              <span>
                {t.rescueWithThirdEye} ({thirdEyeCount})
              </span>
            </button>
          )}
          {!isTimeout && rewindCount > 0 && (
            <button
              type="button"
              onClick={onRescueRewind}
              className="w-full min-h-[48px] rounded-xl bg-amber-900/70 hover:bg-amber-800 border border-amber-400/40 text-amber-100 font-semibold text-sm flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-amber-300" />
              <span>
                {t.rescueWithRewind} ({rewindCount})
              </span>
            </button>
          )}

          {!hasHeartsForRetry ? (
            <>
              {potionCount > 0 && (
                <button
                  type="button"
                  onClick={() => onUsePotion('potion')}
                  className="w-full min-h-[46px] rounded-xl bg-emerald-950/75 hover:bg-emerald-900/80 border-2 border-emerald-400/85 text-emerald-100 font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap"
                >
                  <ItemIcon itemId="potion" className="w-5 h-5" />
                  <span>
                    {t.usePotionBtn} ({potionCount})
                  </span>
                </button>
              )}
              {highPotionCount > 0 && (
                <button
                  type="button"
                  onClick={() => onUsePotion('highPotion')}
                  className="w-full min-h-[46px] rounded-xl bg-purple-950/75 hover:bg-purple-900/80 border-2 border-purple-400/90 text-purple-100 font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap"
                >
                  <ItemIcon itemId="highPotion" className="w-5 h-5" />
                  <span>
                    {t.useHighPotionBtn} ({highPotionCount})
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={onOpenInventory}
                className="w-full min-h-[44px] rounded-xl bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-100 font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap"
              >
                <Package className="w-4 h-4 text-emerald-300" />
                <span>{t.inventory}</span>
              </button>
            </>
          ) : canAffordRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="w-full min-h-[48px] rounded-xl bg-red-800 hover:bg-red-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className="w-4 h-4" />
              <span>{t.retry}</span>
              {needsCoinsForRetry && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-black/25 text-xs font-mono text-amber-300 tabular-nums">
                  <Coins className="w-3.5 h-3.5" />
                  {bossCost}
                </span>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenChapters}
              className="w-full min-h-[48px] rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-sm flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer whitespace-nowrap"
            >
              <MapIcon className="w-4 h-4" />
              <span>{t.openChapters}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onMenu}
            className="w-full min-h-[44px] rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-700/60 text-stone-300 font-medium text-sm transition cursor-pointer"
          >
            {t.menu}
          </button>
        </div>
      </div>
    </ModalBackdrop>
  );
};

/* === LEADERBOARD MODAL (All-Time Top 50 + Daily Cursed Shrine) === */
interface LeaderboardModalProps {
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
  onSignIn: () => void;
  onRefresh: () => void;
  onClose: () => void;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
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
  onSignIn,
  onRefresh,
  onClose,
}) => {
  const t = i18n[lang];

  return (
    <ModalBackdrop onClose={onClose}>
      <div className="p-5">
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-stone-800">
          <div className="flex items-center gap-2.5">
            <Trophy className="w-5 h-5 text-amber-400 shrink-0" />
            <h2 className="font-display text-lg font-bold text-stone-50">{t.lbTitle}</h2>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onRefresh}
              className="min-w-[40px] min-h-[40px] rounded-lg flex items-center justify-center text-stone-400 hover:text-stone-100 hover:bg-stone-800/70 transition cursor-pointer"
              aria-label="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-w-[40px] min-h-[40px] rounded-lg flex items-center justify-center text-stone-400 hover:text-stone-100 hover:bg-stone-800/70 transition cursor-pointer"
              aria-label={t.close}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Interactive Mode Switcher Tabs */}
        <div className="mt-3 grid grid-cols-2 gap-1 p-1 rounded-xl bg-stone-950 border border-stone-800">
          <button
            type="button"
            onClick={() => onChangeTab('allTime')}
            className={`min-h-[38px] rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap px-2 ${
              activeTab === 'allTime'
                ? 'bg-amber-500 text-stone-950'
                : 'text-stone-400 hover:text-stone-100'
            }`}
          >
            {t.lbTabAllTime}
          </button>
          <button
            type="button"
            onClick={() => onChangeTab('daily')}
            className={`min-h-[38px] rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap px-2 ${
              activeTab === 'daily'
                ? 'bg-purple-500 text-white'
                : 'text-stone-400 hover:text-stone-100'
            }`}
          >
            {t.lbTabDaily}
          </button>
        </div>

        {activeTab === 'daily' && (
          <div className="mt-2.5 text-center text-[11px] text-purple-300/90 tabular-nums">
            {t.dailyBannerLabel} · {dailyDateKey}
          </div>
        )}

        {!currentUser && (
          <div className="mt-3 p-3.5 rounded-xl bg-[#1a1626] border border-amber-500/25 flex flex-col gap-2.5">
            <p className="text-xs text-stone-300 leading-relaxed">{t.lbSyncPrompt}</p>
            <button
              type="button"
              onClick={onSignIn}
              className="w-full min-h-[42px] rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>{t.signInGoogle}</span>
            </button>
          </div>
        )}

        <div className="mt-3">
          {!isOnline ? (
            <div className="py-10 text-center text-sm text-stone-400">{t.lbOffline}</div>
          ) : loading ? (
            <div className="py-10 text-center text-sm text-stone-400">{t.lbLoading}</div>
          ) : error ? (
            <div className="py-8 text-center text-xs text-red-400 break-words">{error}</div>
          ) : activeTab === 'allTime' ? (
            rows.length === 0 ? (
              <div className="py-10 text-center text-sm text-stone-400">{t.lbEmpty}</div>
            ) : (
              <div className="divide-y divide-stone-800/70">
                <div className="grid grid-cols-[40px_1fr_72px] pb-2 text-xs font-medium text-stone-500">
                  <span>{t.lbRank}</span>
                  <span>{t.lbPlayer}</span>
                  <span className="text-right">{t.lbLevel}</span>
                </div>
                <div className="max-h-[44dvh] overflow-y-auto divide-y divide-stone-800/60">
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
                        className={`grid grid-cols-[40px_1fr_72px] items-center py-2.5 px-1.5 rounded-lg ${
                          isMe
                            ? 'bg-cyan-950/50 border border-cyan-500/35 my-0.5'
                            : 'hover:bg-stone-900/50'
                        }`}
                      >
                        <span className={`text-sm tabular-nums ${rankColor}`}>{rank}</span>

                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-[#1b1727] border border-stone-700/70 p-1 shrink-0 overflow-hidden flex items-center justify-center">
                            {row.photoURL ? (
                              <img
                                src={row.photoURL}
                                alt={row.displayName}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover rounded"
                              />
                            ) : (
                              <TileIcon type={row.avatarBadge} className="w-full h-full" />
                            )}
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

                        <div className="text-right font-mono tabular-nums text-sm font-bold text-amber-300">
                          {row.highestLevel}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )
          ) : dailyRows.length === 0 ? (
            <div className="py-10 text-center text-sm text-stone-400">{t.lbDailyEmpty}</div>
          ) : (
            <div className="divide-y divide-stone-800/70">
              <div className="grid grid-cols-[36px_1fr_84px] pb-2 text-xs font-medium text-stone-500">
                <span>{t.lbRank}</span>
                <span>{t.lbPlayer}</span>
                <span className="text-right">{t.lbTime}</span>
              </div>
              <div className="max-h-[44dvh] overflow-y-auto divide-y divide-stone-800/60">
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
                      className={`grid grid-cols-[36px_1fr_84px] items-center py-2.5 px-1.5 rounded-lg ${
                        isMe
                          ? 'bg-purple-950/50 border border-purple-400/40 my-0.5'
                          : 'hover:bg-stone-900/50'
                      }`}
                    >
                      <span className={`text-sm tabular-nums ${rankColor}`}>{rank}</span>

                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-[#1b1727] border border-stone-700/70 p-1 shrink-0 overflow-hidden flex items-center justify-center">
                          {row.photoURL ? (
                            <img
                              src={row.photoURL}
                              alt={row.displayName}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover rounded"
                            />
                          ) : (
                            <TileIcon type={row.avatarBadge} className="w-full h-full" />
                          )}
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
        </div>
      </div>
    </ModalBackdrop>
  );
};

/* === SPIRIT COMPENDIUM (BESTIARY) MODAL === */
interface CompendiumModalProps {
  lang: Lang;
  progress: PlayerProgress;
  onClose: () => void;
}

export const CompendiumModal: React.FC<CompendiumModalProps> = ({
  lang,
  progress,
  onClose,
}) => {
  const t = i18n[lang];
  const unlockedCount = ALL_TILE_TYPES.filter(
    (type) => (progress.banishedCounts[type] ?? 0) > 0
  ).length;

  return (
    <ModalBackdrop onClose={onClose}>
      <div className="p-5 space-y-4">
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-stone-800">
          <div>
            <h2 className="font-display text-lg font-bold text-stone-50">{t.compendium}</h2>
            <p className="text-xs text-stone-400 mt-0.5 tabular-nums">
              {t.compendiumProgress}: {unlockedCount}/{ALL_TILE_TYPES.length}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] rounded-lg flex items-center justify-center text-stone-400 hover:text-stone-100 hover:bg-stone-800/70 transition cursor-pointer"
            aria-label={t.close}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-stone-400 leading-relaxed">{t.compendiumSub}</p>

        <div className="space-y-2.5 max-h-[54dvh] overflow-y-auto pr-1">
          {ALL_TILE_TYPES.map((type) => {
            const count = progress.banishedCounts[type] ?? 0;
            const unlocked = count > 0;
            const entry = t.spiritLore[type];
            return (
              <div
                key={type}
                className={`p-3 rounded-xl border flex items-start gap-3 ${
                  unlocked
                    ? 'bg-[#171423] border-amber-500/25'
                    : 'bg-stone-950/70 border-stone-800/80'
                }`}
              >
                <div
                  className={`w-12 h-12 rounded-xl bg-[#0e0b16] border border-stone-800 p-1.5 shrink-0 flex items-center justify-center ${
                    unlocked ? '' : 'brightness-0 opacity-40'
                  }`}
                >
                  <TileIcon type={type} className="w-full h-full" />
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
                  <p className="text-xs text-stone-400 mt-1 leading-relaxed">
                    {unlocked ? entry.lore : t.compendiumLocked}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[44px] rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-100 font-semibold text-sm transition cursor-pointer"
        >
          {t.close}
        </button>
      </div>
    </ModalBackdrop>
  );
};

/* === CHAPTER MAP & 3-STAR REPLAY MODAL === */
interface ChapterMapModalProps {
  lang: Lang;
  progress: PlayerProgress;
  onSelectLevel: (level: number) => void;
  onClaimChapterChest: (chapter: number) => void;
  onClose: () => void;
}

export const ChapterMapModal: React.FC<ChapterMapModalProps> = ({
  lang,
  progress,
  onSelectLevel,
  onClaimChapterChest,
  onClose,
}) => {
  const t = i18n[lang];
  const maxChapter = Math.max(4, Math.ceil(progress.highestLevel / 10));
  const initialChapter = Math.min(maxChapter, Math.max(1, Math.ceil(progress.currentLevel / 10)));
  const [selectedChapter, setSelectedChapter] = useState<number>(initialChapter);
  const [chestToast, setChestToast] = useState<string | null>(null);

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
    setTimeout(() => setChestToast(null), 2600);
  };

  return (
    <ModalBackdrop onClose={onClose}>
      <div className="p-5 space-y-4">
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-stone-800">
          <div className="flex items-center gap-2">
            <MapIcon className="w-5 h-5 text-amber-400 shrink-0" />
            <div>
              <h2 className="font-display text-lg font-bold text-stone-50">{t.chapterMap}</h2>
              <p className="text-[11px] text-stone-400 tabular-nums flex items-center gap-2">
                <span>{progress.totalStars} ★</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
                  <Coins className="w-3 h-3" />
                  {progress.spiritCoins}
                </span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] rounded-lg flex items-center justify-center text-stone-400 hover:text-stone-100 hover:bg-stone-800/70 transition cursor-pointer"
            aria-label={t.close}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Chapter Selector Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {Array.from({ length: maxChapter }, (_, idx) => idx + 1).map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => setSelectedChapter(ch)}
              className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition cursor-pointer ${
                selectedChapter === ch
                  ? 'bg-amber-500 text-stone-950'
                  : 'bg-stone-900 text-stone-300 border border-stone-800 hover:border-stone-600'
              }`}
            >
              {t.chapterPrefix} {ch}
            </button>
          ))}
        </div>

        {/* Chapter Summary + 15-Star Chest */}
        <div className="p-3 rounded-xl bg-[#171423] border border-stone-800 flex items-center justify-between gap-2">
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
            className={`min-h-[38px] px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 shrink-0 whitespace-nowrap transition ${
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
          <div className="p-2.5 rounded-lg bg-emerald-950/80 border border-emerald-400/40 text-xs font-semibold text-emerald-200 text-center">
            {chestToast}
          </div>
        )}

        {/* 10 Levels Grid */}
        <div className="grid grid-cols-5 gap-2">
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
                onClick={() => {
                  onClose();
                  onSelectLevel(lvl);
                }}
                className={`min-h-[68px] rounded-xl p-1.5 flex flex-col items-center justify-center gap-0.5 border transition ${
                  !unlocked
                    ? 'bg-stone-950/60 border-stone-800/70 text-stone-600 cursor-not-allowed'
                    : isBoss
                      ? 'bg-red-950/60 hover:bg-red-900/60 border-rose-500/50 text-rose-100 cursor-pointer'
                      : isCurrent
                        ? 'bg-amber-950/55 hover:bg-amber-900/50 border-amber-400/70 text-amber-100 cursor-pointer'
                        : 'bg-[#1a1628] hover:bg-[#231e36] border-stone-700/70 text-stone-100 cursor-pointer'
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
                        s <= stars
                          ? 'text-amber-300 fill-amber-300'
                          : 'text-stone-700'
                      }`}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[44px] rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-100 font-semibold text-sm transition cursor-pointer"
        >
          {t.close}
        </button>
      </div>
    </ModalBackdrop>
  );
};

/* === INSUFFICIENT SPIRIT COINS MODAL === */
interface InsufficientCoinsModalProps {
  lang: Lang;
  neededCost: number;
  currentCoins: number;
  onOpenChapters: () => void;
  onStartDaily: () => void;
  onClose: () => void;
}

export const InsufficientCoinsModal: React.FC<InsufficientCoinsModalProps> = ({
  lang,
  neededCost,
  currentCoins,
  onOpenChapters,
  onStartDaily,
  onClose,
}) => {
  const t = i18n[lang];
  const copy = t.notEnoughCoinsDesc
    .replace('{cost}', String(neededCost))
    .replace('{have}', String(currentCoins));

  return (
    <ModalBackdrop onClose={onClose}>
      <div className="p-6 text-center space-y-4">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-400/50 flex items-center justify-center text-amber-300">
          <Coins className="w-7 h-7" />
        </div>
        <h2 className="font-display text-xl font-bold text-amber-300">{t.notEnoughCoinsTitle}</h2>
        <p className="text-sm text-stone-300 leading-relaxed tabular-nums">{copy}</p>
        <div className="flex flex-col gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenChapters();
            }}
            className="w-full min-h-[46px] rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <MapIcon className="w-4 h-4" />
            <span>{t.openChapters}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onStartDaily();
            }}
            className="w-full min-h-[44px] rounded-xl bg-purple-950/80 hover:bg-purple-900/80 border border-purple-400/40 text-purple-200 font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Calendar className="w-4 h-4" />
            <span>{t.dailyShrine}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[42px] rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-700/60 text-stone-300 font-medium text-sm transition cursor-pointer"
          >
            {t.close}
          </button>
        </div>
      </div>
    </ModalBackdrop>
  );
};

/* === SETTINGS MODAL === */
interface SettingsModalProps {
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
  onSignIn: () => void;
  onSignOut: () => void;
  onInstallApp: () => void;
  onOpenIOSGuide: () => void;
  onResetDemo: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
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
  onSignIn,
  onSignOut,
  onInstallApp,
  onOpenIOSGuide,
  onResetDemo,
  onClose,
}) => {
  const t = i18n[lang];
  const [nameInput, setNameInput] = useState(progress.displayName);
  const [badgeInput, setBadgeInput] = useState<GhostBadge>(progress.avatarBadge);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSave = async () => {
    await onSaveProfile(nameInput, badgeInput);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <ModalBackdrop onClose={onClose}>
      <div className="p-5 space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-stone-800">
          <h2 className="font-display text-lg font-bold text-stone-50">{t.settings}</h2>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] rounded-lg flex items-center justify-center text-stone-400 hover:text-stone-100 hover:bg-stone-800/70 transition cursor-pointer"
            aria-label={t.close}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Audio & Language */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 text-sm text-stone-200">
              <Music className="w-4 h-4 text-amber-400" />
              <span>{t.music}</span>
            </div>
            <button
              type="button"
              onClick={onToggleMusic}
              className={`min-h-[38px] px-4 rounded-lg text-xs font-semibold transition cursor-pointer ${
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
              className={`min-h-[38px] px-4 rounded-lg text-xs font-semibold transition cursor-pointer ${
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
            <div className="flex items-center gap-1 p-1 bg-stone-900 rounded-lg border border-stone-800">
              <button
                type="button"
                onClick={() => onSetLang('th')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition cursor-pointer ${
                  lang === 'th' ? 'bg-amber-500 text-stone-950' : 'text-stone-400 hover:text-stone-200'
                }`}
              >
                ไทย
              </button>
              <button
                type="button"
                onClick={() => onSetLang('en')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition cursor-pointer ${
                  lang === 'en' ? 'bg-amber-500 text-stone-950' : 'text-stone-400 hover:text-stone-200'
                }`}
              >
                EN
              </button>
            </div>
          </div>
        </div>

        {/* Profile & Spirit Badge */}
        <div className="pt-4 border-t border-stone-800 space-y-3">
          <label className="block">
            <span className="text-xs font-medium text-stone-400">{t.displayName}</span>
            <input
              type="text"
              maxLength={40}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="mt-1.5 w-full h-11 px-3 rounded-xl bg-[#09080f] border border-stone-700 focus:border-amber-400 focus:outline-none text-sm text-stone-100"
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
                  className={`h-12 rounded-xl p-1.5 flex items-center justify-center border transition cursor-pointer ${
                    badgeInput === badge
                      ? 'bg-amber-500/20 border-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.3)]'
                      : 'bg-[#171422] border-stone-800 hover:border-stone-600'
                  }`}
                  aria-label={t.tiles[badge]}
                >
                  <TileIcon type={badge} className="w-8 h-8" />
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleSave}
            className="w-full min-h-[44px] rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-100 font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
          >
            {savedNotice ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
                <span className="text-emerald-300">{t.saved}</span>
              </>
            ) : (
              <span>{t.saveProfile}</span>
            )}
          </button>
        </div>

        {/* Account & PWA Install */}
        <div className="pt-4 border-t border-stone-800 space-y-2.5">
          {firebaseReady && (
            currentUser ? (
              <div className="space-y-2">
                <div className="text-xs text-stone-400 flex items-center justify-between">
                  <span>{t.signedInAs}</span>
                  <span className="text-stone-200 font-medium truncate max-w-[190px]">
                    {currentUser.displayName || progress.displayName}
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
            ) : (
              <button
                type="button"
                onClick={onSignIn}
                className="w-full min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>{t.signInGoogle}</span>
              </button>
            )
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

          {!currentUser && (
            confirmReset ? (
              <div className="p-3 rounded-xl bg-red-950/50 border border-red-700/50 space-y-2">
                <p className="text-xs text-red-200">{t.resetConfirm}</p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="flex-1 min-h-[38px] rounded-lg bg-stone-800 text-stone-300 text-xs font-medium cursor-pointer"
                  >
                    {t.cancel}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmReset(false);
                      onResetDemo();
                    }}
                    className="flex-1 min-h-[38px] rounded-lg bg-red-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    {t.confirm}
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="w-full min-h-[40px] rounded-xl text-xs text-red-400/90 hover:text-red-300 hover:bg-red-950/30 transition cursor-pointer"
              >
                {t.resetDemoProgress}
              </button>
            )
          )}
        </div>
      </div>
    </ModalBackdrop>
  );
};

/* === HOW TO PLAY MODAL === */
interface HowToPlayModalProps {
  lang: Lang;
  onClose: () => void;
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({ lang, onClose }) => {
  const t = i18n[lang];
  return (
    <ModalBackdrop onClose={onClose}>
      <div className="p-5 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-stone-800">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-amber-400" />
            <h2 className="font-display text-lg font-bold text-stone-50">{t.howToPlay}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] rounded-lg flex items-center justify-center text-stone-400 hover:text-stone-100 hover:bg-stone-800/70 transition cursor-pointer"
            aria-label={t.close}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <ol className="space-y-2.5 text-xs sm:text-sm text-stone-300 leading-relaxed list-decimal list-inside">
          <li>{t.rule1}</li>
          <li>{t.rule2}</li>
          <li>{t.rule3}</li>
          <li>{t.rule4}</li>
          <li>{t.rule5}</li>
          <li className="text-amber-200/95">{t.rule6}</li>
          <li className="text-purple-200/95">{t.rule7}</li>
        </ol>

        <div className="pt-3 border-t border-stone-800 space-y-2 text-xs">
          <div className="flex items-start gap-2.5">
            <span className="font-semibold text-amber-300 whitespace-nowrap">{t.rewind}:</span>
            <span className="text-stone-400">{t.rewindDesc}</span>
          </div>
          <div className="flex items-start gap-2.5">
            <span className="font-semibold text-cyan-300 whitespace-nowrap">{t.spiritWind}:</span>
            <span className="text-stone-400">{t.spiritWindDesc}</span>
          </div>
          <div className="flex items-start gap-2.5">
            <span className="font-semibold text-purple-300 whitespace-nowrap">{t.thirdEye}:</span>
            <span className="text-stone-400">{t.thirdEyeDesc}</span>
          </div>
          <div className="flex items-start gap-2.5">
            <span className="font-semibold text-emerald-300 whitespace-nowrap">{t.spiritPocket}:</span>
            <span className="text-stone-400">{t.spiritPocketDesc}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-sm transition cursor-pointer"
        >
          {t.close}
        </button>
      </div>
    </ModalBackdrop>
  );
};

/* === iOS INSTALL GUIDE MODAL === */
interface IOSInstallModalProps {
  lang: Lang;
  onClose: () => void;
}

export const IOSInstallModal: React.FC<IOSInstallModalProps> = ({ lang, onClose }) => {
  const t = i18n[lang];
  return (
    <ModalBackdrop onClose={onClose}>
      <div className="p-6 text-center space-y-4">
        <h2 className="font-display text-lg font-bold text-amber-300">{t.iosInstallTitle}</h2>
        <ol className="text-left text-sm text-stone-300 space-y-2.5 list-decimal list-inside">
          <li>{t.iosInstallStep1}</li>
          <li>{t.iosInstallStep2}</li>
        </ol>
        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[44px] rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-100 font-semibold text-sm transition cursor-pointer"
        >
          {t.close}
        </button>
      </div>
    </ModalBackdrop>
  );
};

/* === FORCE UPDATE MODAL (NON-DISMISSIBLE GATE) === */
interface ForceUpdateModalProps {
  lang: Lang;
  isUpdating: boolean;
  onUpdateNow: () => void;
}

export const ForceUpdateModal: React.FC<ForceUpdateModalProps> = ({
  lang,
  isUpdating,
  onUpdateNow,
}) => {
  const t = i18n[lang];
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-fade-in"
      role="alertdialog"
      aria-modal="true"
    >
      <div className="w-full max-w-[380px] rounded-2xl bg-[#120e1b] border border-amber-500/45 shadow-[0_24px_72px_rgba(0,0,0,0.95),0_0_40px_rgba(245,158,11,0.2)] p-6 text-center text-stone-100">
        <div className="mx-auto mb-4 w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-400/50 flex items-center justify-center text-amber-300 shadow-[0_0_28px_rgba(245,158,11,0.28)]">
          <RefreshCw className={`w-8 h-8 ${isUpdating ? 'animate-spin' : ''}`} />
        </div>

        <h2 className="font-display text-2xl font-bold text-amber-300 mb-2 text-balance">
          {t.forceUpdateTitle}
        </h2>
        <p className="text-sm text-stone-300 leading-relaxed mb-6">
          {t.forceUpdateDesc}
        </p>

        <button
          type="button"
          onClick={onUpdateNow}
          disabled={isUpdating}
          className="w-full min-h-[50px] rounded-xl bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-500 disabled:opacity-70 text-stone-950 font-bold text-base shadow-[0_8px_28px_rgba(245,158,11,0.4)] hover:brightness-110 active:scale-[0.98] transition cursor-pointer flex items-center justify-center gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${isUpdating ? 'animate-spin' : ''}`} />
          <span>{isUpdating ? t.updatingLabel : t.forceUpdateButton}</span>
        </button>
      </div>
    </div>
  );
};

/* === INVENTORY MODAL === */
interface InventoryModalProps {
  lang: Lang;
  progress: PlayerProgress;
  nextHeartInMs: number;
  onUsePotion: (itemId: 'potion' | 'highPotion') => void;
  onOpenMarket: () => void;
  onClose: () => void;
}

export const InventoryModal: React.FC<InventoryModalProps> = ({
  lang,
  progress,
  nextHeartInMs,
  onUsePotion,
  onOpenMarket,
  onClose,
}) => {
  const t = i18n[lang];
  const ownedItems = ALL_INVENTORY_ITEMS.filter(
    (itemId) => getItemCountFromProgress(progress, itemId) > 0
  );

  return (
    <ModalBackdrop onClose={onClose}>
      <div className="p-5 space-y-4">
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-stone-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <Package className="w-5 h-5 text-emerald-300 shrink-0" />
            <div className="min-w-0">
              <h2 className="font-display text-lg font-bold text-stone-50 truncate">
                {t.inventory}
              </h2>
              <p className="text-[11px] text-stone-400 truncate">{t.inventorySub}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] rounded-lg flex items-center justify-center text-stone-400 hover:text-stone-100 hover:bg-stone-800/70 transition cursor-pointer shrink-0"
            aria-label={t.close}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Hearts Status Banner */}
        <div className="p-3 rounded-xl bg-[#171323] border border-rose-500/25 flex items-center justify-between gap-2">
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

        {/* Owned Items List (only shows items player currently owns, each with description) */}
        {ownedItems.length === 0 ? (
          <div className="py-10 px-4 text-center text-sm text-stone-400 bg-stone-950/50 rounded-xl border border-stone-800/70">
            {t.inventoryEmpty}
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[46dvh] overflow-y-auto pr-1">
            {ownedItems.map((itemId) => {
              const count = getItemCountFromProgress(progress, itemId);
              const meta = t.items[itemId];
              const isPotion = isUsablePotionItem(itemId);
              const canDrink = isPotion && progress.hearts < MAX_HEARTS && count > 0;

              return (
                <div
                  key={itemId}
                  className={`p-3 rounded-xl flex items-start gap-3 ${getItemCardBorderClass(
                    itemId
                  )}`}
                >
                  <div className="w-12 h-12 rounded-xl bg-[#0b0913] border border-white/10 p-1.5 shrink-0 flex items-center justify-center">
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
                    <p className="text-xs text-stone-300/90 mt-1 leading-relaxed">{meta.desc}</p>

                    {isPotion && (
                      <div className="mt-2.5">
                        <button
                          type="button"
                          disabled={!canDrink}
                          onClick={() => onUsePotion(itemId as 'potion' | 'highPotion')}
                          className={`min-h-[36px] px-3.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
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

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenMarket();
            }}
            className="flex-1 min-h-[44px] rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/45 text-amber-200 font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap"
          >
            <Store className="w-4 h-4 text-amber-300" />
            <span>{t.market}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-[44px] rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-100 font-semibold text-sm transition cursor-pointer whitespace-nowrap"
          >
            {t.close}
          </button>
        </div>
      </div>
    </ModalBackdrop>
  );
};

/* === SPIRIT MARKET MODAL (Player-to-Player Item Marketplace) === */
interface MarketModalProps {
  lang: Lang;
  progress: PlayerProgress;
  listings: MarketListing[];
  sortDir: 'asc' | 'desc';
  loading: boolean;
  actionPendingId: string | null;
  error: string | null;
  isOnline: boolean;
  currentUser: User | null;
  onChangeSort: (dir: 'asc' | 'desc') => void;
  onRefresh: () => void;
  onSignIn: () => void;
  onBuyListing: (listing: MarketListing) => Promise<void>;
  onCreateListing: (itemId: InventoryItemId, price: number) => Promise<boolean>;
  onCancelListing: (listing: MarketListing) => Promise<void>;
  onClose: () => void;
}

export const MarketModal: React.FC<MarketModalProps> = ({
  lang,
  progress,
  listings,
  sortDir,
  loading,
  actionPendingId,
  error,
  isOnline,
  currentUser,
  onChangeSort,
  onRefresh,
  onSignIn,
  onBuyListing,
  onCreateListing,
  onCancelListing,
  onClose,
}) => {
  const t = i18n[lang];
  const [tab, setTab] = useState<'browse' | 'sell'>('browse');
  const ownedItems = ALL_INVENTORY_ITEMS.filter(
    (itemId) => getItemCountFromProgress(progress, itemId) > 0
  );
  const [selectedSellItem, setSelectedSellItem] = useState<InventoryItemId>(
    () => ownedItems[0] ?? 'rewind'
  );
  const [priceInput, setPriceInput] = useState<string>('25');
  const [localErr, setLocalErr] = useState<string | null>(null);

  const effectiveSelectedItem: InventoryItemId | null =
    ownedItems.includes(selectedSellItem) ? selectedSellItem : ownedItems[0] ?? null;

  const myActiveListings = currentUser
    ? listings.filter((l) => l.sellerUid === currentUser.uid)
    : [];

  const handleListSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalErr(null);
    if (!effectiveSelectedItem) return;
    const parsedPrice = Math.floor(Number(priceInput));
    if (!Number.isFinite(parsedPrice) || parsedPrice < 1 || parsedPrice > 99999) {
      setLocalErr(t.marketInvalidPrice);
      return;
    }
    const ok = await onCreateListing(effectiveSelectedItem, parsedPrice);
    if (ok) {
      setPriceInput('25');
    }
  };

  return (
    <ModalBackdrop onClose={onClose}>
      <div className="p-5 space-y-3.5">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-stone-800">
          <div className="flex items-center gap-2 min-w-0">
            <Store className="w-5 h-5 text-amber-400 shrink-0" />
            <div className="min-w-0">
              <h2 className="font-display text-lg font-bold text-stone-50 truncate">
                {t.market}
              </h2>
              <p className="text-[11px] text-amber-300 font-mono font-semibold flex items-center gap-1 tabular-nums">
                <Coins className="w-3 h-3" />
                <span>
                  {progress.spiritCoins} {t.marketCoinsUnit}
                </span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onRefresh}
              className="min-w-[40px] min-h-[40px] rounded-lg flex items-center justify-center text-stone-400 hover:text-stone-100 hover:bg-stone-800/70 transition cursor-pointer"
              aria-label="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-w-[40px] min-h-[40px] rounded-lg flex items-center justify-center text-stone-400 hover:text-stone-100 hover:bg-stone-800/70 transition cursor-pointer"
              aria-label={t.close}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mode Switcher Tabs: Browse vs Sell */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-stone-950 border border-stone-800">
          <button
            type="button"
            onClick={() => {
              setLocalErr(null);
              setTab('browse');
            }}
            className={`min-h-[38px] rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap px-2 ${
              tab === 'browse'
                ? 'bg-amber-500 text-stone-950'
                : 'text-stone-400 hover:text-stone-100'
            }`}
          >
            {t.marketBrowse}
          </button>
          <button
            type="button"
            onClick={() => {
              setLocalErr(null);
              setTab('sell');
            }}
            className={`min-h-[38px] rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap px-2 ${
              tab === 'sell'
                ? 'bg-emerald-500 text-stone-950'
                : 'text-stone-400 hover:text-stone-100'
            }`}
          >
            {t.marketSell}
          </button>
        </div>

        {!currentUser && (
          <div className="p-3.5 rounded-xl bg-[#1a1626] border border-amber-500/25 flex flex-col gap-2.5">
            <p className="text-xs text-stone-300 leading-relaxed">{t.marketSignInRequired}</p>
            <button
              type="button"
              onClick={onSignIn}
              className="w-full min-h-[42px] rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap"
            >
              <LogIn className="w-4 h-4" />
              <span>{t.signInGoogle}</span>
            </button>
          </div>
        )}

        {(error || localErr) && (
          <div className="p-2.5 rounded-xl bg-red-950/60 border border-red-500/40 text-xs text-red-200 break-words">
            {localErr || error}
          </div>
        )}

        {!isOnline ? (
          <div className="py-10 text-center text-sm text-stone-400">{t.marketOffline}</div>
        ) : tab === 'browse' ? (
          <div className="space-y-2.5">
            {/* Simple Price Sort Control */}
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-stone-400 flex items-center gap-1 whitespace-nowrap">
                <ArrowUpDown className="w-3.5 h-3.5 text-amber-300" />
                <span>{t.marketPriceLabel}</span>
              </span>
              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-stone-950 border border-stone-800">
                <button
                  type="button"
                  onClick={() => onChangeSort('asc')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer whitespace-nowrap ${
                    sortDir === 'asc'
                      ? 'bg-amber-500 text-stone-950'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  {t.marketSortLowHigh}
                </button>
                <button
                  type="button"
                  onClick={() => onChangeSort('desc')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer whitespace-nowrap ${
                    sortDir === 'desc'
                      ? 'bg-amber-500 text-stone-950'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  {t.marketSortHighLow}
                </button>
              </div>
            </div>

            {loading ? (
              <div className="py-10 text-center text-sm text-stone-400">{t.marketLoading}</div>
            ) : listings.length === 0 ? (
              <div className="py-10 text-center text-sm text-stone-400 bg-stone-950/40 rounded-xl border border-stone-800/70">
                {t.marketEmpty}
              </div>
            ) : (
              <div className="space-y-2 max-h-[42dvh] overflow-y-auto pr-1">
                {listings.map((listing) => {
                  const meta = t.items[listing.itemId];
                  const isMine = Boolean(currentUser && listing.sellerUid === currentUser.uid);
                  const canAfford = progress.spiritCoins >= listing.price;
                  const isBusy = actionPendingId === listing.id;

                  return (
                    <div
                      key={listing.id}
                      className={`p-3 rounded-xl flex items-center gap-3 ${getItemCardBorderClass(
                        listing.itemId
                      )}`}
                    >
                      <div className="w-11 h-11 rounded-xl bg-[#0b0913] border border-white/10 p-1.5 shrink-0 flex items-center justify-center">
                        <ItemIcon itemId={listing.itemId} className="w-full h-full" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-bold text-stone-100 truncate">{meta.name}</div>
                        <p className="text-[11px] text-stone-400 line-clamp-1">{meta.desc}</p>
                        <div className="mt-1 flex items-center gap-2 text-[11px] text-stone-400">
                          <span className="truncate">
                            {isMine ? t.marketYourListing : `${t.marketSellerLabel}: ${listing.sellerName}`}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        <div className="flex items-center gap-1 font-mono text-sm font-extrabold text-amber-300 tabular-nums">
                          <Coins className="w-3.5 h-3.5" />
                          <span>{listing.price}</span>
                        </div>
                        {isMine ? (
                          <button
                            type="button"
                            disabled={Boolean(actionPendingId)}
                            onClick={() => void onCancelListing(listing)}
                            className="min-h-[34px] px-3 rounded-lg bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-200 text-xs font-semibold transition cursor-pointer whitespace-nowrap disabled:opacity-50"
                          >
                            {isBusy ? '...' : t.marketCancelBtn}
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={!currentUser || !canAfford || Boolean(actionPendingId)}
                            onClick={() => void onBuyListing(listing)}
                            className={`min-h-[34px] px-3.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                              currentUser && canAfford
                                ? 'bg-amber-500 hover:bg-amber-400 text-stone-950 cursor-pointer'
                                : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                            }`}
                          >
                            {isBusy ? '...' : t.marketBuyBtn}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3 max-h-[48dvh] overflow-y-auto pr-1">
            {ownedItems.length === 0 ? (
              <div className="py-8 px-4 text-center text-sm text-stone-400 bg-stone-950/40 rounded-xl border border-stone-800/70">
                {t.marketNoSellItems}
              </div>
            ) : (
              <form onSubmit={(e) => void handleListSubmit(e)} className="space-y-3">
                <div>
                  <div className="text-xs font-medium text-stone-400 mb-2">
                    {t.marketSelectItem}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {ownedItems.map((itemId) => {
                      const count = getItemCountFromProgress(progress, itemId);
                      const meta = t.items[itemId];
                      const selected = effectiveSelectedItem === itemId;
                      return (
                        <button
                          key={itemId}
                          type="button"
                          onClick={() => setSelectedSellItem(itemId)}
                          className={`p-2.5 rounded-xl text-left flex items-center gap-2 transition cursor-pointer ${getItemCardBorderClass(
                            itemId
                          )} ${selected ? 'ring-2 ring-amber-400' : 'opacity-85 hover:opacity-100'}`}
                        >
                          <div className="w-8 h-8 rounded-lg bg-[#0b0913] p-1 shrink-0">
                            <ItemIcon itemId={itemId} className="w-full h-full" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-bold text-stone-100 truncate">
                              {meta.name}
                            </div>
                            <div className="text-[11px] font-mono text-amber-300 tabular-nums">
                              {t.ownedLabel}: {count}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {effectiveSelectedItem && (
                  <p className="text-xs text-stone-400 px-1">
                    {t.items[effectiveSelectedItem].desc}
                  </p>
                )}

                <div className="flex items-end gap-2">
                  <label className="flex-1 block">
                    <span className="text-xs font-medium text-stone-400">{t.marketSetPrice}</span>
                    <div className="mt-1 relative">
                      <input
                        type="number"
                        min={1}
                        max={99999}
                        step={1}
                        value={priceInput}
                        onChange={(e) => setPriceInput(e.target.value)}
                        className="w-full h-11 pl-3 pr-9 rounded-xl bg-[#09080f] border border-stone-700 focus:border-amber-400 focus:outline-none font-mono text-sm font-bold text-amber-300 tabular-nums"
                      />
                      <Coins className="w-4 h-4 text-amber-400/80 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </label>
                  <button
                    type="submit"
                    disabled={!currentUser || !effectiveSelectedItem || Boolean(actionPendingId)}
                    className="h-11 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-bold text-xs transition cursor-pointer whitespace-nowrap"
                  >
                    {actionPendingId === 'create' ? '...' : t.marketListBtn}
                  </button>
                </div>
              </form>
            )}

            {myActiveListings.length > 0 && (
              <div className="pt-3 border-t border-stone-800 space-y-2">
                <div className="text-xs font-semibold text-stone-300">{t.marketMyListings}</div>
                {myActiveListings.map((listing) => (
                  <div
                    key={listing.id}
                    className={`p-2.5 rounded-xl flex items-center justify-between gap-2 ${getItemCardBorderClass(
                      listing.itemId
                    )}`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-[#0b0913] p-1 shrink-0">
                        <ItemIcon itemId={listing.itemId} className="w-full h-full" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-stone-100 truncate">
                          {t.items[listing.itemId].name}
                        </div>
                        <div className="text-[11px] font-mono text-amber-300 tabular-nums">
                          {listing.price} {t.marketCoinsUnit}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={Boolean(actionPendingId)}
                      onClick={() => void onCancelListing(listing)}
                      className="min-h-[34px] px-3 rounded-lg bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-200 text-xs font-semibold transition cursor-pointer whitespace-nowrap"
                    >
                      {actionPendingId === listing.id ? '...' : t.marketCancelBtn}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </ModalBackdrop>
  );
};

/* === OUT OF HEARTS MODAL === */
interface OutOfHeartsModalProps {
  lang: Lang;
  nextHeartInMs: number;
  potionCount: number;
  highPotionCount: number;
  onUsePotion: (itemId: 'potion' | 'highPotion') => void;
  onOpenInventory: () => void;
  onOpenMarket: () => void;
  onClose: () => void;
}

export const OutOfHeartsModal: React.FC<OutOfHeartsModalProps> = ({
  lang,
  nextHeartInMs,
  potionCount,
  highPotionCount,
  onUsePotion,
  onOpenInventory,
  onOpenMarket,
  onClose,
}) => {
  const t = i18n[lang];

  return (
    <ModalBackdrop onClose={onClose}>
      <div className="p-6 text-center space-y-4">
        <div className="mx-auto w-16 h-16 rounded-2xl bg-rose-950/70 border border-rose-500/45 flex items-center justify-center text-rose-400 shadow-[0_0_24px_rgba(244,63,94,0.28)]">
          <Heart className="w-8 h-8" />
        </div>

        <div>
          <h2 className="font-display text-xl font-bold text-rose-300">{t.outOfHeartsTitle}</h2>
          <p className="mt-1.5 text-sm text-stone-300 leading-relaxed">{t.outOfHeartsDesc}</p>
        </div>

        <div className="py-2.5 px-4 rounded-xl bg-[#191422] border border-rose-500/25 flex items-center justify-between text-xs">
          <span className="text-stone-400">{t.nextHeartIn}</span>
          <span className="font-mono text-sm font-bold text-rose-300 tabular-nums">
            {formatRecoveryCountdown(nextHeartInMs)}
          </span>
        </div>

        <div className="flex flex-col gap-2.5">
          {potionCount > 0 && (
            <button
              type="button"
              onClick={() => onUsePotion('potion')}
              className="w-full min-h-[46px] rounded-xl bg-emerald-950/75 hover:bg-emerald-900/80 border-2 border-emerald-400/85 text-emerald-100 font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap"
            >
              <ItemIcon itemId="potion" className="w-5 h-5" />
              <span>
                {t.usePotionBtn} ({potionCount})
              </span>
            </button>
          )}
          {highPotionCount > 0 && (
            <button
              type="button"
              onClick={() => onUsePotion('highPotion')}
              className="w-full min-h-[46px] rounded-xl bg-purple-950/75 hover:bg-purple-900/80 border-2 border-purple-400/90 text-purple-100 font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap"
            >
              <ItemIcon itemId="highPotion" className="w-5 h-5" />
              <span>
                {t.useHighPotionBtn} ({highPotionCount})
              </span>
            </button>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenInventory();
              }}
              className="min-h-[44px] rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-100 font-semibold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap"
            >
              <Package className="w-4 h-4 text-emerald-300" />
              <span>{t.inventory}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenMarket();
              }}
              className="min-h-[44px] rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-100 font-semibold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap"
            >
              <Store className="w-4 h-4 text-amber-300" />
              <span>{t.market}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[42px] rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-700/60 text-stone-300 font-medium text-sm transition cursor-pointer"
          >
            {t.close}
          </button>
        </div>
      </div>
    </ModalBackdrop>
  );
};

