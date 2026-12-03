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
} from 'lucide-react';
import { getBossEntryCost } from '../game';
import { getChapterTitle, i18n, type Lang } from '../i18n';
import { ALL_TILE_TYPES, GHOST_BADGES, TileIcon, type GhostBadge } from '../tileArt';
import type { DailyLeaderboardRow, LeaderboardRow, PlayerProgress } from '../firebase';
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
  rewardText: string;
  timeRemainingSec: number;
  clearTimeMs: number;
  maxCombo: number;
  onNextLevel: () => void;
  onOpenDailyRankings: () => void;
  onMenu: () => void;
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

export const VictoryModal: React.FC<VictoryModalProps> = ({
  lang,
  level,
  isBoss,
  isDaily,
  stars,
  coinsEarned,
  rewardText,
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

        <div className="mb-5 py-3 px-4 rounded-xl bg-[#191624] border border-amber-500/20 space-y-1.5 text-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-stone-400 shrink-0">{t.spiritCoinsLabel}</span>
            <span className="font-mono font-bold text-amber-300 flex items-center gap-1 tabular-nums">
              <Coins className="w-3.5 h-3.5 text-amber-300" />
              +{coinsEarned}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-stone-400 shrink-0">{t.rewardEarned}</span>
            <span className="font-semibold text-cyan-200 text-right">{rewardText}</span>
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
  rewindCount: number;
  thirdEyeCount: number;
  canThirdEye: boolean;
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
  rewindCount,
  thirdEyeCount,
  canThirdEye,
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
  const shortageCopy = t.notEnoughCoinsDesc
    .replace('{cost}', String(bossCost))
    .replace('{have}', String(spiritCoins));

  return (
    <ModalBackdrop>
      <div className="p-6 text-center">
        <div className="mx-auto mb-4 w-16 h-16 rounded-2xl bg-red-950/70 border border-red-500/40 flex items-center justify-center text-red-400 shadow-[0_0_28px_rgba(220,38,38,0.3)]">
          {isTimeout ? <Clock className="w-8 h-8" /> : <AlertTriangle className="w-8 h-8" />}
        </div>

        <h2 className="font-display text-2xl font-bold text-red-400 mb-1.5 text-balance">
          {isTimeout ? t.timeoutTitle : t.gameOverTitle}
        </h2>
        <p className="text-sm text-stone-300 mb-4">
          {isTimeout ? t.timeoutSub : t.gameOverSub}
        </p>

        {needsCoinsForRetry && !canAffordRetry && (
          <div className="mb-5 p-3.5 rounded-xl bg-amber-950/45 border border-amber-500/40 text-left">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
              <Coins className="w-4 h-4 text-amber-300 shrink-0" />
              <span>{t.notEnoughCoinsTitle}</span>
            </div>
            <p className="mt-1 text-xs text-stone-200 leading-relaxed tabular-nums">
              {shortageCopy}
            </p>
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

          {canAffordRetry ? (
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
