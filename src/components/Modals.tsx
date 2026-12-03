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
} from 'lucide-react';
import { i18n, type Lang } from '../i18n';
import { GHOST_BADGES, TileIcon, type GhostBadge } from '../tileArt';
import type { LeaderboardRow, PlayerProgress } from '../firebase';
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
      className="w-full max-w-[400px] max-h-[86dvh] overflow-y-auto rounded-2xl bg-[#110f19] border border-amber-500/20 shadow-[0_24px_64px_rgba(0,0,0,0.85)] text-stone-100"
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
  rewardText: string;
  timeRemainingSec: number;
  maxCombo: number;
  onNextLevel: () => void;
  onMenu: () => void;
}

function formatSeconds(totalSec: number): string {
  const s = Math.max(0, Math.ceil(totalSec));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  lang,
  level,
  isBoss,
  rewardText,
  timeRemainingSec,
  maxCombo,
  onNextLevel,
  onMenu,
}) => {
  const t = i18n[lang];
  return (
    <ModalBackdrop>
      <div className="p-6 text-center">
        <div
          className={`mx-auto mb-4 w-16 h-16 rounded-2xl flex items-center justify-center border ${
            isBoss
              ? 'bg-red-950/60 border-amber-400/50 text-amber-300 shadow-[0_0_28px_rgba(251,191,36,0.28)]'
              : 'bg-cyan-950/50 border-cyan-400/40 text-cyan-300 shadow-[0_0_24px_rgba(34,211,238,0.24)]'
          }`}
        >
          {isBoss ? <Crown className="w-8 h-8" /> : <Sparkles className="w-8 h-8" />}
        </div>

        <p className="text-xs font-medium tracking-wider text-amber-300/90 mb-1 tabular-nums">
          {t.level} {level} {isBoss ? `· ${t.bossLevel}` : ''}
        </p>
        <h2 className="font-display text-2xl font-bold text-stone-50 mb-1.5 text-balance">
          {isBoss ? t.victoryBossTitle : t.victoryTitle}
        </h2>
        <p className="text-sm text-stone-400 mb-4">{t.victorySub}</p>

        <div className="mb-3 grid grid-cols-2 gap-2 text-left">
          <div className="py-2.5 px-3 rounded-xl bg-[#191624] border border-stone-800/90">
            <div className="text-[11px] text-stone-400 flex items-center gap-1">
              <Clock className="w-3 h-3 text-cyan-300" />
              <span>{t.timeRemainingStat}</span>
            </div>
            <div className="mt-0.5 font-mono text-base font-bold text-stone-100 tabular-nums">
              {formatSeconds(timeRemainingSec)}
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

        <div className="mb-6 py-3 px-4 rounded-xl bg-[#191624] border border-amber-500/20 flex items-center justify-between text-sm">
          <span className="text-stone-400">{t.rewardEarned}</span>
          <span className="font-semibold text-amber-300">{rewardText}</span>
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onNextLevel}
            className="w-full min-h-[48px] rounded-xl bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-500 text-stone-950 font-bold text-base shadow-[0_6px_24px_rgba(245,158,11,0.35)] hover:brightness-110 active:scale-[0.98] transition cursor-pointer whitespace-nowrap"
          >
            {t.nextLevel} ({t.level} {level + 1})
          </button>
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
  fallbackLevel: number;
  rewindCount: number;
  thirdEyeCount: number;
  canThirdEye: boolean;
  onRescueRewind: () => void;
  onRescueThirdEye: () => void;
  onRetry: () => void;
  onMenu: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  lang,
  reason,
  level,
  isBoss,
  fallbackLevel,
  rewindCount,
  thirdEyeCount,
  canThirdEye,
  onRescueRewind,
  onRescueThirdEye,
  onRetry,
  onMenu,
}) => {
  const t = i18n[lang];
  const isTimeout = reason === 'timeout';
  const penaltyCopy = t.bossPenaltyDesc
    .replace('{from}', String(level))
    .replace('{to}', String(fallbackLevel));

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

        {isBoss && (
          <div className="mb-5 p-3.5 rounded-xl bg-red-950/55 border border-red-500/45 text-left animate-penalty-drop">
            <div className="flex items-center gap-2 text-xs font-bold text-red-300">
              <Crown className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{t.bossPenaltyTitle}</span>
            </div>
            <p className="mt-1 text-xs text-stone-200 leading-relaxed tabular-nums">
              {penaltyCopy}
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
          <button
            type="button"
            onClick={onRetry}
            className="w-full min-h-[48px] rounded-xl bg-red-800 hover:bg-red-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>{isBoss ? `${t.fallBackToLevel} ${fallbackLevel}` : t.retry}</span>
          </button>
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

/* === LEADERBOARD MODAL === */
interface LeaderboardModalProps {
  lang: Lang;
  rows: LeaderboardRow[];
  loading: boolean;
  error: string | null;
  isOnline: boolean;
  currentUser: User | null;
  onSignIn: () => void;
  onRefresh: () => void;
  onClose: () => void;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  lang,
  rows,
  loading,
  error,
  isOnline,
  currentUser,
  onSignIn,
  onRefresh,
  onClose,
}) => {
  const t = i18n[lang];

  return (
    <ModalBackdrop onClose={onClose}>
      <div className="p-5">
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-stone-800">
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

        {!currentUser && (
          <div className="mt-4 p-3.5 rounded-xl bg-[#1a1626] border border-amber-500/25 flex flex-col gap-2.5">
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

        <div className="mt-4">
          {!isOnline ? (
            <div className="py-10 text-center text-sm text-stone-400">{t.lbOffline}</div>
          ) : loading ? (
            <div className="py-10 text-center text-sm text-stone-400">{t.lbLoading}</div>
          ) : error ? (
            <div className="py-8 text-center text-xs text-red-400 break-words">{error}</div>
          ) : rows.length === 0 ? (
            <div className="py-10 text-center text-sm text-stone-400">{t.lbEmpty}</div>
          ) : (
            <div className="divide-y divide-stone-800/70">
              <div className="grid grid-cols-[40px_1fr_72px] pb-2 text-xs font-medium text-stone-500">
                <span>{t.lbRank}</span>
                <span>{t.lbPlayer}</span>
                <span className="text-right">{t.lbLevel}</span>
              </div>
              <div className="max-h-[46dvh] overflow-y-auto divide-y divide-stone-800/60">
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
          )}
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

        <ol className="space-y-3 text-sm text-stone-300 leading-relaxed list-decimal list-inside">
          <li>{t.rule1}</li>
          <li>{t.rule2}</li>
          <li>{t.rule3}</li>
          <li>{t.rule4}</li>
          <li>{t.rule5}</li>
          <li className="text-amber-200/95">{t.rule6}</li>
        </ol>

        <div className="pt-3 border-t border-stone-800 space-y-2.5 text-xs">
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
