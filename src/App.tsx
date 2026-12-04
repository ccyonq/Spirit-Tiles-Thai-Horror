import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Music,
  Settings,
  Trophy,
  ChevronLeft,
  Download,
  BookOpen,
  RefreshCw,
  Crown,
  WifiOff,
  Flame,
  Snowflake,
  Shield,
  Calendar,
  Map as MapIcon,
  Ghost,
  Zap,
  Coins,
  Heart,
  Infinity as InfinityIcon,
  Package,
  Store,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  CUTE_KRASUE_HERO_IMG,
  CUTE_PHITAKHON_HERO_IMG,
  ItemIcon,
  RitualCandle,
  ShadowSpiritFace,
  TILE_ACCENT_COLORS,
  TileIcon,
  type GhostBadge,
  type TileType,
} from './tileArt';
import { audioEngine, triggerHaptic } from './audio';
import {
  detectInitialLang,
  getLevelDisplayName,
  i18n,
  saveLang,
  type Lang,
} from './i18n';
import {
  ENDLESS_COUNTDOWN_SEC,
  ENDLESS_WAVE_BONUS_SEC,
  MAX_HEARTS,
  MAX_TRAY_SLOTS,
  applyHolySealBonus,
  calculateEndlessSurvivalGold,
  calculateLevelStars,
  calculateStageCoinReward,
  computeHeartState,
  findThirdEyeTriplet,
  findTrayMatchIndices,
  generateDailyShrineLevel,
  generateEndlessWave,
  generateSolvableLevel,
  getBossEntryCost,
  getEndlessWaveClearBonus,
  getSortedTrayInsertIndex,
  getTodayDateKey,
  isTileCovered,
  isTilePlayable,
  rollStageLoot,
  shroudUncoveredTiles,
  shuffleBoardTiles,
  swapUncoveredTiles,
  updateBoardAfterRemoval,
  type BoardTile,
  type GeneratedLevel,
  type InventoryItemId,
  type TrayTile,
} from './game';
import {
  buyMarketListing,
  cancelMarketListing,
  claimSoldMarketListings,
  clearLocalSaveFiles,
  computeTotalStars,
  createMarketListing,
  fetchActiveMarketListings,
  fetchDailyLeaderboard,
  fetchTop50Leaderboard,
  getDefaultProgress,
  isFirebaseAvailable,
  loadOrCreateCloudProgress,
  signInWithGoogle,
  signOutUser,
  submitDailyLeaderboardRun,
  subscribeToAuth,
  subscribeToUserProgress,
  syncProfileToCloud,
  writeCloudProgress,
  type DailyLeaderboardRow,
  type LeaderboardRow,
  type MarketListing,
  type PlayerProgress,
} from './firebase';
import { useAutoUpdater, useOnlineStatus, usePWAInstall } from './pwa';
import {
  AuthGateView,
  ChapterMapView,
  CompendiumView,
  EndlessSummaryView,
  ForceUpdateView,
  GameOverView,
  HowToPlayView,
  IOSInstallView,
  InsufficientCoinsView,
  InventoryView,
  LeaderboardView,
  OutOfHeartsView,
  SettingsView,
  VictoryView,
  formatDurationMs,
  formatRecoveryCountdown,
} from './components/PortraitScreens';
import { SpiritMarket } from './components/SpiritMarket';
import { HorrorMistAtmosphere } from './components/HorrorMistAtmosphere';

type ScreenState =
  | 'MENU'
  | 'PLAYING'
  | 'VICTORY'
  | 'GAME_OVER'
  | 'ENDLESS_OVER'
  | 'MARKET'
  | 'INVENTORY'
  | 'CHAPTER_MAP'
  | 'COMPENDIUM'
  | 'LEADERBOARD'
  | 'SETTINGS'
  | 'HOW_TO_PLAY'
  | 'IOS_INSTALL'
  | 'OUT_OF_HEARTS'
  | 'INSUFFICIENT_COINS';

interface FlyingTileAnim {
  id: string;
  type: TileType;
  startX: number;
  startY: number;
  width: number;
  height: number;
  dx: number;
  dy: number;
  scaleEnd: number;
}

interface Particle {
  id: string;
  x: number;
  y: number;
  px: number;
  py: number;
  color: string;
  size: number;
}

interface FloatingCombo {
  id: string;
  x: number;
  y: number;
  text: string;
  subtext?: string;
  color: string;
  comboNum: number;
}

interface ShockwaveRing {
  id: string;
  x: number;
  y: number;
  color: string;
}

interface TimeGainPopup {
  id: string;
  text: string;
}

interface JumpscareFlash {
  kind: TileType;
  key: number;
}

const COMBO_WINDOW_MS = 4000;
const FEVER_DURATION_MS = 6000;

export default function App() {
  // === Language & User Progress (Cloud-Only Per Authenticated Account) ===
  const [lang, setLang] = useState<Lang>(() => detectInitialLang());
  const [progress, setProgress] = useState<PlayerProgress>(() => {
    clearLocalSaveFiles();
    const initial = getDefaultProgress(detectInitialLang());
    audioEngine.setMusicEnabled(initial.musicEnabled);
    audioEngine.setSfxEnabled(initial.sfxEnabled);
    return initial;
  });
  const t = i18n[lang];

  // === Auth, Cloud Sync & Leaderboards ===
  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [cloudSyncing, setCloudSyncing] = useState(false);
  const [cloudSyncedUid, setCloudSyncedUid] = useState<string | null>(null);
  const [cloudSyncError, setCloudSyncError] = useState<string | null>(null);
  const [authActionPending, setAuthActionPending] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authToast, setAuthToast] = useState<string | null>(null);
  const [leaderboardTab, setLeaderboardTab] = useState<'allTime' | 'daily'>('allTime');
  const [leaderboardRows, setLeaderboardRows] = useState<LeaderboardRow[]>([]);
  const [dailyRows, setDailyRows] = useState<DailyLeaderboardRow[]>([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);
  const [leaderboardError, setLeaderboardError] = useState<string | null>(null);

  // === Portrait Screens Navigation & Market State ===
  const [insufficientCoinsCost, setInsufficientCoinsCost] = useState<number>(0);
  const [heartNowMs, setHeartNowMs] = useState<number>(() => Date.now());

  const [marketListings, setMarketListings] = useState<MarketListing[]>([]);
  const [marketSortDir, setMarketSortDir] = useState<'asc' | 'desc'>('asc');
  const [marketLoading, setMarketLoading] = useState(false);
  const [marketActionPendingId, setMarketActionPendingId] = useState<string | null>(null);
  const [marketError, setMarketError] = useState<string | null>(null);

  // === Core Navigation Stack & Game State ===
  const [navStack, setNavStack] = useState<ScreenState[]>(['MENU']);
  const screen: ScreenState = navStack[navStack.length - 1] ?? 'MENU';
  const pushScreen = useCallback((next: ScreenState) => {
    setNavStack((prev) => (prev[prev.length - 1] === next ? prev : [...prev, next]));
  }, []);
  const popScreen = useCallback(() => {
    setNavStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : ['MENU']));
  }, []);
  const resetToScreen = useCallback((next: ScreenState) => {
    setNavStack([next]);
  }, []);
  const [gameOverReason, setGameOverReason] = useState<'tray' | 'timeout'>('tray');
  const todayDateKey = getTodayDateKey();

  const isAuthenticatedAndSynced = Boolean(
    authReady &&
      currentUser &&
      cloudSyncedUid === currentUser.uid &&
      !cloudSyncing &&
      !cloudSyncError
  );

  const historyDepthRef = useRef<number>(0);
  const suppressPopCountRef = useRef<number>(0);

  // Sync mobile/browser hardware Back button with in-app navigation stack
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const existingState =
      window.history.state && typeof window.history.state === 'object'
        ? (window.history.state as Record<string, unknown>)
        : {};
    window.history.replaceState({ ...existingState, spiritNavDepth: 0 }, '');
    historyDepthRef.current = 0;

    const handlePopState = (event: PopStateEvent) => {
      if (suppressPopCountRef.current > 0) {
        suppressPopCountRef.current -= 1;
        return;
      }

      const state = event.state as { spiritNavDepth?: unknown } | null;
      const nextDepth =
        typeof state?.spiritNavDepth === 'number' && Number.isFinite(state.spiritNavDepth)
          ? Math.max(0, state.spiritNavDepth)
          : 0;

      const prevDepth = historyDepthRef.current;

      // Prevent browser Forward navigation into stale history entries
      if (nextDepth > prevDepth) {
        suppressPopCountRef.current += 1;
        window.history.go(prevDepth - nextDepth);
        return;
      }

      historyDepthRef.current = nextDepth;

      setNavStack((prev) => {
        const current = prev[prev.length - 1] ?? 'MENU';
        if (current === 'MENU') return prev;
        if (prev.length > 1) return prev.slice(0, -1);
        return ['MENU'];
      });
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const targetDepth = !isAuthenticatedAndSynced
      ? 0
      : screen === 'MENU'
        ? 0
        : Math.max(1, navStack.length - (navStack[0] === 'MENU' ? 1 : 0));

    if (historyDepthRef.current < targetDepth) {
      while (historyDepthRef.current < targetDepth) {
        const nextDepth = historyDepthRef.current + 1;
        window.history.pushState({ spiritNavDepth: nextDepth }, '');
        historyDepthRef.current = nextDepth;
      }
    } else if (historyDepthRef.current > targetDepth) {
      const delta = historyDepthRef.current - targetDepth;
      suppressPopCountRef.current += 1;
      historyDepthRef.current = targetDepth;
      window.history.go(-delta);
    }
  }, [isAuthenticatedAndSynced, navStack, screen]);

  // === PWA Hooks ===
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const isOnline = useOnlineStatus();
  const {
    updateAvailable,
    isCheckingUpdate,
    isApplyingUpdate,
    checkForUpdate,
    applyUpdate,
  } = useAutoUpdater({
    canAutoReload: isAuthenticatedAndSynced && screen === 'MENU',
  });
  const firebaseReady = isFirebaseAvailable();

  const [levelData, setLevelData] = useState<GeneratedLevel>(() =>
    generateSolvableLevel(progress.currentLevel)
  );
  const [boardTiles, setBoardTiles] = useState<BoardTile[]>(() => levelData.tiles);
  const [tray, setTray] = useState<TrayTile[]>([]);
  const [pocketTile, setPocketTile] = useState<TrayTile | null>(null);
  const [moveHistory, setMoveHistory] = useState<string[]>([]);
  const [droppedLoot, setDroppedLoot] = useState<InventoryItemId[]>([]);
  const [coinsEarned, setCoinsEarned] = useState<number>(0);
  const [earnedStars, setEarnedStars] = useState<number>(3);
  const [clearTimeMs, setClearTimeMs] = useState<number>(0);
  const [timeRemainingMs, setTimeRemainingMs] = useState<number>(
    () => levelData.config.timeLimitSec * 1000
  );

  // === Juice, Horror & Visual Feedback State ===
  const [flyingTiles, setFlyingTiles] = useState<FlyingTileAnim[]>([]);
  const [matchingIds, setMatchingIds] = useState<Set<string>>(new Set());
  const [unboundFlashIds, setUnboundFlashIds] = useState<Set<string>>(new Set());
  const [revealedFlashIds, setRevealedFlashIds] = useState<Set<string>>(new Set());
  const [shroudedFlashIds, setShroudedFlashIds] = useState<Set<string>>(new Set());
  const [swappedFlashIds, setSwappedFlashIds] = useState<Set<string>>(new Set());
  const [particles, setParticles] = useState<Particle[]>([]);
  const [shockwaves, setShockwaves] = useState<ShockwaveRing[]>([]);
  const [combos, setCombos] = useState<FloatingCombo[]>([]);
  const [activeCombo, setActiveCombo] = useState<number>(0);
  const [comboAnimKey, setComboAnimKey] = useState<number>(0);
  const [maxCombo, setMaxCombo] = useState<number>(1);
  const [feverRemainingMs, setFeverRemainingMs] = useState<number>(0);
  const [isShaking, setIsShaking] = useState(false);
  const [jumpscareFlash, setJumpscareFlash] = useState<JumpscareFlash | null>(null);
  const [eventToast, setEventToast] = useState<string | null>(null);
  const [isSwirling, setIsSwirling] = useState(false);
  const [isEnteringBoard, setIsEnteringBoard] = useState(false);
  const [mechanicBanner, setMechanicBanner] = useState<'saiSin' | 'shadow' | 'cursed' | 'boss' | null>(null);
  const [bossFreezeRemainingMs, setBossFreezeRemainingMs] = useState<number>(0);
  const [bossEnragedPhase, setBossEnragedPhase] = useState<number>(0);
  const [freezeSnapKey, setFreezeSnapKey] = useState<number>(0);
  const [timeGainPopups, setTimeGainPopups] = useState<TimeGainPopup[]>([]);

  // Endless Mode Survival State
  const [endlessSurvivedMs, setEndlessSurvivedMs] = useState<number>(0);
  const [endlessWavesCleared, setEndlessWavesCleared] = useState<number>(0);
  const [endlessWaveBonusGold, setEndlessWaveBonusGold] = useState<number>(0);
  const [endlessFinalGold, setEndlessFinalGold] = useState<number>(0);
  const [endlessEndReason, setEndlessEndReason] = useState<'tray' | 'timeout'>('timeout');

  // Refs for geometry, timers & race-free interval access
  const boardStageRef = useRef<HTMLDivElement | null>(null);
  const tileDomRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const traySlotRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [stageSize, setStageSize] = useState({ width: 360, height: 420 });

  const comboCountRef = useRef(0);
  const comboRemainingRef = useRef(0);
  const matchTimerRef = useRef<number | null>(null);
  const bannerTimerRef = useRef<number | null>(null);
  const boardEnterTimerRef = useRef<number | null>(null);
  const jumpscareTimerRef = useRef<number | null>(null);
  const eventToastTimerRef = useRef<number | null>(null);
  const shuffleTimerRef = useRef<number | null>(null);
  const swirlEndTimerRef = useRef<number | null>(null);

  const bossFreezeRef = useRef<number>(0);
  const bossDrainAudioAccumRef = useRef<number>(0);
  const bossAttackAccumRef = useRef<number>(0);
  const krasueRoamAccumRef = useRef<number>(0);
  const heartbeatAccumRef = useRef<number>(0);
  const feverRemainingRef = useRef<number>(0);
  const bossEnragedPhaseRef = useRef<number>(0);

  const endlessSurvivedMsRef = useRef<number>(0);
  const endlessWaveBonusGoldRef = useRef<number>(0);
  const endlessWavesClearedRef = useRef<number>(0);
  const endlessEndedRef = useRef<boolean>(false);

  const initialTileCountRef = useRef<number>(levelData.tiles.length);
  const levelStartTimeMsRef = useRef<number>(Date.now());
  const powerUpsUsedRef = useRef<number>(0);
  const heartLostThisAttemptRef = useRef<boolean>(false);
  const matchingInProgressRef = useRef(false);
  const lastWholeSecRef = useRef<number>(levelData.config.timeLimitSec);
  const warningPlayedRef = useRef<boolean>(false);

  const boardTilesRef = useRef(boardTiles);
  boardTilesRef.current = boardTiles;
  const trayRef = useRef(tray);
  trayRef.current = tray;
  const timeRemainingRef = useRef(timeRemainingMs);
  timeRemainingRef.current = timeRemainingMs;
  const progressRef = useRef(progress);
  progressRef.current = progress;
  const langRef = useRef(lang);
  langRef.current = lang;
  const userRef = useRef(currentUser);
  userRef.current = currentUser;
  const cloudSyncedUidRef = useRef(cloudSyncedUid);
  cloudSyncedUidRef.current = cloudSyncedUid;
  const userProgressUnsubRef = useRef<(() => void) | null>(null);
  const pendingCloudSyncRef = useRef(false);
  const authToastTimerRef = useRef<number | null>(null);

  // Clean up pending timers and Firestore listeners on unmount
  useEffect(() => {
    return () => {
      if (matchTimerRef.current !== null) clearTimeout(matchTimerRef.current);
      if (bannerTimerRef.current !== null) clearTimeout(bannerTimerRef.current);
      if (boardEnterTimerRef.current !== null) clearTimeout(boardEnterTimerRef.current);
      if (jumpscareTimerRef.current !== null) clearTimeout(jumpscareTimerRef.current);
      if (eventToastTimerRef.current !== null) clearTimeout(eventToastTimerRef.current);
      if (shuffleTimerRef.current !== null) clearTimeout(shuffleTimerRef.current);
      if (swirlEndTimerRef.current !== null) clearTimeout(swirlEndTimerRef.current);
      if (authToastTimerRef.current !== null) clearTimeout(authToastTimerRef.current);
      userProgressUnsubRef.current?.();
      userProgressUnsubRef.current = null;
      matchingInProgressRef.current = false;
    };
  }, []);

  // Unlock procedural Web Audio on first user interaction anywhere
  useEffect(() => {
    const unlockOnce = () => {
      audioEngine.unlock();
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('keydown', unlockOnce, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
  }, []);

  // Measure board stage dynamically so grid fits cleanly on any screen
  useEffect(() => {
    const el = boardStageRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect && rect.width > 0 && rect.height > 0) {
        setStageSize({ width: rect.width, height: rect.height });
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [isAuthenticatedAndSynced, screen]);

  const showStatusToast = useCallback((message: string, durationMs = 2600) => {
    setAuthToast(message);
    if (authToastTimerRef.current !== null) {
      clearTimeout(authToastTimerRef.current);
    }
    authToastTimerRef.current = window.setTimeout(() => {
      authToastTimerRef.current = null;
      setAuthToast(null);
    }, durationMs);
  }, []);

  const resetSessionState = useCallback((preferredLang: Lang) => {
    userProgressUnsubRef.current?.();
    userProgressUnsubRef.current = null;
    clearLocalSaveFiles();
    pendingCloudSyncRef.current = false;
    cloudSyncedUidRef.current = null;
    setCloudSyncedUid(null);
    setCloudSyncing(false);
    setCloudSyncError(null);

    if (matchTimerRef.current !== null) {
      clearTimeout(matchTimerRef.current);
      matchTimerRef.current = null;
    }
    if (bannerTimerRef.current !== null) {
      clearTimeout(bannerTimerRef.current);
      bannerTimerRef.current = null;
    }
    if (boardEnterTimerRef.current !== null) {
      clearTimeout(boardEnterTimerRef.current);
      boardEnterTimerRef.current = null;
    }
    if (jumpscareTimerRef.current !== null) {
      clearTimeout(jumpscareTimerRef.current);
      jumpscareTimerRef.current = null;
    }
    if (eventToastTimerRef.current !== null) {
      clearTimeout(eventToastTimerRef.current);
      eventToastTimerRef.current = null;
    }
    if (shuffleTimerRef.current !== null) {
      clearTimeout(shuffleTimerRef.current);
      shuffleTimerRef.current = null;
    }
    if (swirlEndTimerRef.current !== null) {
      clearTimeout(swirlEndTimerRef.current);
      swirlEndTimerRef.current = null;
    }
    matchingInProgressRef.current = false;

    const cleanDefaults = getDefaultProgress(preferredLang);
    progressRef.current = cleanDefaults;
    setProgress(cleanDefaults);
    audioEngine.setMusicEnabled(cleanDefaults.musicEnabled);
    audioEngine.setSfxEnabled(cleanDefaults.sfxEnabled);

    setNavStack(['MENU']);
    setBoardTiles([]);
    setTray([]);
    setPocketTile(null);
    setMoveHistory([]);
    setFlyingTiles([]);
    setMatchingIds(new Set());
    setParticles([]);
    setShockwaves([]);
    setCombos([]);
    setTimeGainPopups([]);
    setJumpscareFlash(null);
    setEventToast(null);
    setMechanicBanner(null);
    setLeaderboardRows([]);
    setDailyRows([]);
    setLeaderboardError(null);
    setMarketListings([]);
    setMarketError(null);
  }, []);

  const syncUserFromCloud = useCallback(
    async (user: User) => {
      userProgressUnsubRef.current?.();
      userProgressUnsubRef.current = null;

      setCloudSyncing(true);
      setCloudSyncError(null);
      setAuthError(null);
      cloudSyncedUidRef.current = null;
      setCloudSyncedUid(null);

      try {
        const cloudProgress = await loadOrCreateCloudProgress(user, langRef.current);
        if (userRef.current?.uid !== user.uid) return;

        progressRef.current = cloudProgress;
        setProgress(cloudProgress);
        setLang(cloudProgress.lang);
        saveLang(cloudProgress.lang);
        audioEngine.setMusicEnabled(cloudProgress.musicEnabled);
        audioEngine.setSfxEnabled(cloudProgress.sfxEnabled);
        cloudSyncedUidRef.current = user.uid;
        setCloudSyncedUid(user.uid);
        pendingCloudSyncRef.current = false;

        // Subscribe to real-time cloud updates while signed in
        userProgressUnsubRef.current = subscribeToUserProgress(
          user,
          cloudProgress.lang,
          (remoteProgress) => {
            if (userRef.current?.uid !== user.uid) return;
            progressRef.current = remoteProgress;
            setProgress(remoteProgress);
            if (remoteProgress.lang !== langRef.current) {
              setLang(remoteProgress.lang);
              saveLang(remoteProgress.lang);
            }
            audioEngine.setMusicEnabled(remoteProgress.musicEnabled);
            audioEngine.setSfxEnabled(remoteProgress.sfxEnabled);
          }
        );

        try {
          const claimRes = await claimSoldMarketListings(user, cloudProgress);
          if (userRef.current?.uid !== user.uid) return;
          if (claimRes.claimedCount > 0) {
            progressRef.current = claimRes.updatedProgress;
            setProgress(claimRes.updatedProgress);
            const msg = i18n[cloudProgress.lang].marketSalesClaimedToast
              .replace('{coins}', String(claimRes.claimedCoins))
              .replace('{count}', String(claimRes.claimedCount));
            showStatusToast(msg, 3200);
            return;
          }
        } catch (claimErr) {
          console.warn('Market sales claim skipped:', claimErr);
        }

        showStatusToast(i18n[cloudProgress.lang].progressMerged);
      } catch (err) {
        if (userRef.current?.uid !== user.uid) return;
        console.error('Cloud progress sync failed:', err);
        setCloudSyncError(
          err instanceof Error ? err.message : i18n[langRef.current].authSyncFailedDesc
        );
      } finally {
        if (userRef.current?.uid === user.uid || !userRef.current) {
          setCloudSyncing(false);
        }
      }
    },
    [showStatusToast]
  );

  // Subscribe to Firebase Auth — require Google sign-in and wipe all save state on sign-out
  useEffect(() => {
    const unsubscribe = subscribeToAuth((user) => {
      userRef.current = user;
      setCurrentUser(user);
      setAuthReady(true);
      setAuthActionPending(false);

      if (!user) {
        resetSessionState(langRef.current);
        return;
      }

      void syncUserFromCloud(user);
    });
    return unsubscribe;
  }, [resetSessionState, syncUserFromCloud]);

  // Flush any pending cloud progress writes automatically upon reconnecting
  useEffect(() => {
    const handleOnlineSync = () => {
      const u = userRef.current;
      if (u && cloudSyncedUidRef.current === u.uid && pendingCloudSyncRef.current) {
        pendingCloudSyncRef.current = false;
        writeCloudProgress(u, progressRef.current)
          .then(() => {
            showStatusToast(i18n[langRef.current].progressMerged);
          })
          .catch((err) => {
            pendingCloudSyncRef.current = true;
            console.warn('Reconnect Firestore sync failed:', err);
          });
      }
    };
    window.addEventListener('online', handleOnlineSync);
    return () => window.removeEventListener('online', handleOnlineSync);
  }, [showStatusToast]);

  // Sync helper: strictly persists authenticated account progress to Firestore (no local saves)
  const commitProgress = useCallback(
    (updater: (prev: PlayerProgress) => PlayerProgress): PlayerProgress | null => {
      const u = userRef.current;
      if (!u || cloudSyncedUidRef.current !== u.uid) return null;

      const next = updater(progressRef.current);
      progressRef.current = next;
      setProgress(next);

      if (isFirebaseAvailable() && navigator.onLine) {
        pendingCloudSyncRef.current = false;
        writeCloudProgress(u, next).catch((err) => {
          pendingCloudSyncRef.current = true;
          console.warn('Background Firestore sync failed:', err);
        });
      } else {
        pendingCloudSyncRef.current = true;
      }

      return next;
    },
    []
  );

  // === 3 Hearts Recovery Live Ticker (1 heart every 30 minutes) ===
  useEffect(() => {
    if (!isAuthenticatedAndSynced || progress.hearts >= MAX_HEARTS) return;
    setHeartNowMs(Date.now());
    const id = window.setInterval(() => {
      const now = Date.now();
      setHeartNowMs(now);
      const p = progressRef.current;
      const computed = computeHeartState(p.hearts, p.heartsUpdatedAtMs, now);
      if (computed.hearts !== p.hearts || computed.heartsUpdatedAtMs !== p.heartsUpdatedAtMs) {
        commitProgress((prev) => {
          const latest = computeHeartState(prev.hearts, prev.heartsUpdatedAtMs, now);
          return {
            ...prev,
            hearts: latest.hearts,
            heartsUpdatedAtMs: latest.heartsUpdatedAtMs,
          };
        });
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [commitProgress, isAuthenticatedAndSynced, progress.hearts]);

  const heartStatus = useMemo(
    () => computeHeartState(progress.hearts, progress.heartsUpdatedAtMs, heartNowMs),
    [heartNowMs, progress.hearts, progress.heartsUpdatedAtMs]
  );

  const deductHeartOnFail = useCallback(() => {
    if (heartLostThisAttemptRef.current) return;
    heartLostThisAttemptRef.current = true;
    const now = Date.now();
    setHeartNowMs(now);
    commitProgress((prev) => {
      const current = computeHeartState(prev.hearts, prev.heartsUpdatedAtMs, now);
      const nextHearts = Math.max(0, current.hearts - 1);
      const nextUpdatedAtMs =
        current.hearts >= MAX_HEARTS ? now : current.heartsUpdatedAtMs || now;
      return {
        ...prev,
        hearts: nextHearts,
        heartsUpdatedAtMs: nextUpdatedAtMs,
      };
    });
  }, [commitProgress]);

  // === Helper Effects: Toasts, Jumpscare Flash, Board Highlights ===
  const showEventToast = useCallback((message: string, durationMs = 2400) => {
    setEventToast(message);
    if (eventToastTimerRef.current !== null) {
      clearTimeout(eventToastTimerRef.current);
    }
    eventToastTimerRef.current = window.setTimeout(() => {
      eventToastTimerRef.current = null;
      setEventToast(null);
    }, durationMs);
  }, []);

  const triggerJumpscare = useCallback((kind: TileType, intensity: 'medium' | 'high' = 'high') => {
    audioEngine.playJumpscare(intensity);
    triggerHaptic('jumpscare');
    setJumpscareFlash({ kind, key: Date.now() });
    if (jumpscareTimerRef.current !== null) {
      clearTimeout(jumpscareTimerRef.current);
    }
    jumpscareTimerRef.current = window.setTimeout(() => {
      jumpscareTimerRef.current = null;
      setJumpscareFlash(null);
    }, 460);
  }, []);

  // === Audio & Language Controls ===
  const handleToggleMusic = useCallback(() => {
    audioEngine.unlock();
    const nextVal = !progressRef.current.musicEnabled;
    audioEngine.setMusicEnabled(nextVal);
    commitProgress((p) => ({ ...p, musicEnabled: nextVal }));
  }, [commitProgress]);

  const handleToggleSfx = useCallback(() => {
    audioEngine.unlock();
    const nextVal = !progressRef.current.sfxEnabled;
    audioEngine.setSfxEnabled(nextVal);
    if (nextVal) audioEngine.playTileTap();
    commitProgress((p) => ({ ...p, sfxEnabled: nextVal }));
  }, [commitProgress]);

  const handleSetLang = useCallback(
    (nextLang: Lang) => {
      setLang(nextLang);
      saveLang(nextLang);
      commitProgress((p) => ({ ...p, lang: nextLang }));
    },
    [commitProgress]
  );

  // === Initialize Level (Campaign or Daily Shrine) ===
  const initGeneratedLevel = useCallback((generated: GeneratedLevel) => {
    audioEngine.unlock();
    if (matchTimerRef.current !== null) {
      clearTimeout(matchTimerRef.current);
      matchTimerRef.current = null;
    }
    if (bannerTimerRef.current !== null) {
      clearTimeout(bannerTimerRef.current);
      bannerTimerRef.current = null;
    }
    if (boardEnterTimerRef.current !== null) {
      clearTimeout(boardEnterTimerRef.current);
      boardEnterTimerRef.current = null;
    }
    if (jumpscareTimerRef.current !== null) {
      clearTimeout(jumpscareTimerRef.current);
      jumpscareTimerRef.current = null;
    }
    if (eventToastTimerRef.current !== null) {
      clearTimeout(eventToastTimerRef.current);
      eventToastTimerRef.current = null;
    }
    if (shuffleTimerRef.current !== null) {
      clearTimeout(shuffleTimerRef.current);
      shuffleTimerRef.current = null;
    }
    if (swirlEndTimerRef.current !== null) {
      clearTimeout(swirlEndTimerRef.current);
      swirlEndTimerRef.current = null;
    }
    setIsSwirling(false);

    matchingInProgressRef.current = false;
    heartLostThisAttemptRef.current = false;
    initialTileCountRef.current = generated.tiles.length;
    levelStartTimeMsRef.current = Date.now();
    powerUpsUsedRef.current = 0;

    setLevelData(generated);
    setBoardTiles(generated.tiles);
    setTray([]);
    setPocketTile(null);
    setMoveHistory([]);
    setFlyingTiles([]);
    setMatchingIds(new Set());
    setUnboundFlashIds(new Set());
    setRevealedFlashIds(new Set());
    setShroudedFlashIds(new Set());
    setSwappedFlashIds(new Set());
    setParticles([]);
    setShockwaves([]);
    setCombos([]);
    setTimeGainPopups([]);
    setActiveCombo(0);
    setComboAnimKey(0);
    setMaxCombo(1);
    setFeverRemainingMs(0);
    feverRemainingRef.current = 0;
    setJumpscareFlash(null);
    setEventToast(null);
    setGameOverReason('tray');
    setDroppedLoot([]);
    setCoinsEarned(0);
    setEarnedStars(3);
    setClearTimeMs(0);
    setEndlessSurvivedMs(0);
    setEndlessWavesCleared(0);
    setEndlessWaveBonusGold(0);
    setEndlessFinalGold(0);
    setEndlessEndReason('timeout');
    endlessSurvivedMsRef.current = 0;
    endlessWaveBonusGoldRef.current = 0;
    endlessWavesClearedRef.current = 0;
    endlessEndedRef.current = false;
    setTimeRemainingMs(generated.config.timeLimitSec * 1000);
    bossFreezeRef.current = 0;
    bossDrainAudioAccumRef.current = generated.config.isBoss ? -1100 : 0;
    bossAttackAccumRef.current = 0;
    krasueRoamAccumRef.current = 0;
    heartbeatAccumRef.current = 0;
    bossEnragedPhaseRef.current = 0;
    setBossFreezeRemainingMs(0);
    setBossEnragedPhase(0);
    setFreezeSnapKey(0);
    lastWholeSecRef.current = generated.config.timeLimitSec;
    warningPlayedRef.current = false;
    comboCountRef.current = 0;
    comboRemainingRef.current = 0;
    resetToScreen('PLAYING');

    setIsEnteringBoard(true);
    boardEnterTimerRef.current = window.setTimeout(() => {
      boardEnterTimerRef.current = null;
      setIsEnteringBoard(false);
    }, 450);

    const lvl = generated.config.level;
    if (generated.config.isBoss) {
      audioEngine.playBossIntro();
      triggerHaptic('danger');
      setMechanicBanner('boss');
      bannerTimerRef.current = window.setTimeout(() => {
        bannerTimerRef.current = null;
        setMechanicBanner(null);
      }, 5400);
    } else if (!generated.config.isDaily && !generated.config.isEndless && lvl === 4) {
      setMechanicBanner('cursed');
      bannerTimerRef.current = window.setTimeout(() => {
        bannerTimerRef.current = null;
        setMechanicBanner(null);
      }, 4600);
    } else if (!generated.config.isDaily && !generated.config.isEndless && lvl === 6) {
      setMechanicBanner('saiSin');
      bannerTimerRef.current = window.setTimeout(() => {
        bannerTimerRef.current = null;
        setMechanicBanner(null);
      }, 4600);
    } else if (!generated.config.isDaily && !generated.config.isEndless && lvl === 11) {
      setMechanicBanner('shadow');
      bannerTimerRef.current = window.setTimeout(() => {
        bannerTimerRef.current = null;
        setMechanicBanner(null);
      }, 4600);
    } else {
      setMechanicBanner(null);
    }
  }, [resetToScreen]);

  const startLevel = useCallback(
    (lvl: number) => {
      initGeneratedLevel(generateSolvableLevel(lvl));
    },
    [initGeneratedLevel]
  );

  const startDailyShrine = useCallback(() => {
    initGeneratedLevel(generateDailyShrineLevel(getTodayDateKey()));
  }, [initGeneratedLevel]);

  const startEndlessMode = useCallback(() => {
    initGeneratedLevel(generateEndlessWave(1));
  }, [initGeneratedLevel]);

  // Check for a newer build immediately after finishing any level
  useEffect(() => {
    if (screen === 'VICTORY' || screen === 'GAME_OVER' || screen === 'ENDLESS_OVER') {
      void checkForUpdate();
    }
  }, [checkForUpdate, screen]);

  const attemptStartLevel = useCallback(
    async (lvl: number) => {
      audioEngine.unlock();
      if (updateAvailable) return;
      const hasUpdate = await checkForUpdate();
      if (hasUpdate) return;

      const currentHearts = computeHeartState(
        progressRef.current.hearts,
        progressRef.current.heartsUpdatedAtMs,
        Date.now()
      );
      if (currentHearts.hearts <= 0) {
        audioEngine.playBlockedTap();
        triggerHaptic('danger');
        pushScreen('OUT_OF_HEARTS');
        return;
      }

      const bossCost = getBossEntryCost(lvl);
      if (bossCost > 0) {
        if (progressRef.current.spiritCoins < bossCost) {
          audioEngine.playBlockedTap();
          triggerHaptic('danger');
          setInsufficientCoinsCost(bossCost);
          pushScreen('INSUFFICIENT_COINS');
          return;
        }
        commitProgress((prev) => ({
          ...prev,
          spiritCoins: Math.max(0, prev.spiritCoins - bossCost),
        }));
      }
      startLevel(lvl);
    },
    [checkForUpdate, commitProgress, pushScreen, startLevel, updateAvailable]
  );

  const attemptStartDailyShrine = useCallback(async () => {
    audioEngine.unlock();
    if (updateAvailable) return;
    const hasUpdate = await checkForUpdate();
    if (hasUpdate) return;

    const currentHearts = computeHeartState(
      progressRef.current.hearts,
      progressRef.current.heartsUpdatedAtMs,
      Date.now()
    );
    if (currentHearts.hearts <= 0) {
      audioEngine.playBlockedTap();
      triggerHaptic('danger');
      pushScreen('OUT_OF_HEARTS');
      return;
    }

    startDailyShrine();
  }, [checkForUpdate, pushScreen, startDailyShrine, updateAvailable]);

  // Endless Mode costs 0 Hearts — accessible anytime even with 0 Hearts left!
  const attemptStartEndlessMode = useCallback(async () => {
    audioEngine.unlock();
    if (updateAvailable) return;
    const hasUpdate = await checkForUpdate();
    if (hasUpdate) return;
    startEndlessMode();
  }, [checkForUpdate, startEndlessMode, updateAvailable]);

  // === Ritual Timer, Combo Freeze, Boss Attacks, Krasue Roam, Fever & Cursed Tile Loop ===
  const isTimerPaused = !isAuthenticatedAndSynced || screen !== 'PLAYING';

  useEffect(() => {
    if (isTimerPaused) return;

    let lastTick = performance.now();
    const intervalId = window.setInterval(() => {
      const now = performance.now();
      const dt = Math.min(250, Math.max(0, now - lastTick));
      lastTick = now;

      // 1. Combo Streak Countdown (drives Boss Freeze cleanly)
      let isBossFrozenByCombo = false;
      if (comboRemainingRef.current > 0) {
        const nextComboMs = Math.max(0, comboRemainingRef.current - dt);
        comboRemainingRef.current = nextComboMs;
        if (nextComboMs <= 0) {
          comboCountRef.current = 0;
          setActiveCombo(0);
          if (bossFreezeRef.current > 0) {
            bossFreezeRef.current = 0;
            setBossFreezeRemainingMs(0);
          }
        } else if (levelData.config.isBoss && comboCountRef.current > 7) {
          isBossFrozenByCombo = true;
          bossFreezeRef.current = nextComboMs;
          setBossFreezeRemainingMs(nextComboMs);
          bossDrainAudioAccumRef.current = 0;
        } else if (bossFreezeRef.current > 0) {
          bossFreezeRef.current = 0;
          setBossFreezeRemainingMs(0);
        }
      } else if (bossFreezeRef.current > 0) {
        bossFreezeRef.current = 0;
        setBossFreezeRemainingMs(0);
      }

      // 2. Overdrive Fever duration
      if (feverRemainingRef.current > 0) {
        const nextFever = Math.max(0, feverRemainingRef.current - dt);
        feverRemainingRef.current = nextFever;
        setFeverRemainingMs(nextFever);
      }

      // 3. Boss Freeze Shield, Drain & Periodic Boss Curses
      let drainFactor = 1.0;
      if (levelData.config.isBoss) {
        if (isBossFrozenByCombo) {
          drainFactor = 0;
        } else {
          drainFactor = levelData.config.bossDrainMultiplier;
          const drainCadenceMs = Math.max(
            600,
            Math.round(1150 / Math.max(1, levelData.config.bossDrainMultiplier))
          );
          bossDrainAudioAccumRef.current += dt;
          if (bossDrainAudioAccumRef.current >= drainCadenceMs) {
            bossDrainAudioAccumRef.current = 0;
            audioEngine.playBossDrainPulse(levelData.config.bossDrainMultiplier);
          }

          // Boss Unique Attack Cadence
          const bossKind = levelData.config.bossKind ?? 'krasue';
          const attackInterval =
            bossKind === 'krasue' ? 12000 : bossKind === 'phitakhon' ? 13000 : 14000;
          bossAttackAccumRef.current += dt;
          if (bossAttackAccumRef.current >= attackInterval) {
            bossAttackAccumRef.current = 0;
            const currentTiles = boardTilesRef.current;
            const dict = i18n[lang];

            if (bossKind === 'krasue') {
              // Countered when player is holding a x4+ combo!
              if (comboCountRef.current < 4) {
                const { tiles: nextBoard, shroudedIds } = shroudUncoveredTiles(currentTiles, 2);
                if (shroudedIds.length > 0) {
                  setBoardTiles(nextBoard);
                  setShroudedFlashIds(new Set(shroudedIds));
                  window.setTimeout(() => setShroudedFlashIds(new Set()), 480);
                  triggerJumpscare('krasue', 'medium');
                  showEventToast(dict.bossAttackKrasue);
                }
              }
            } else if (bossKind === 'phitakhon') {
              const { tiles: nextBoard, swappedIds } = swapUncoveredTiles(currentTiles, 2);
              if (swappedIds.length > 0) {
                setBoardTiles(nextBoard);
                setSwappedFlashIds(new Set(swappedIds));
                setIsSwirling(true);
                window.setTimeout(() => {
                  setSwappedFlashIds(new Set());
                  setIsSwirling(false);
                }, 400);
                audioEngine.playSpiritWhisper();
                showEventToast(dict.bossAttackPhiTaKhon);
              }
            } else {
              // Cursed Mirror: turn 1 uncovered normal tile into a Mirage decoy
              const candidates = currentTiles.filter(
                (t) =>
                  !t.bound &&
                  !t.shadow &&
                  !t.cursed &&
                  !t.mirageType &&
                  !isTileCovered(t, currentTiles)
              );
              if (candidates.length > 0) {
                const target = candidates[Math.floor(Math.random() * candidates.length)];
                const otherTypes = Array.from(
                  new Set(currentTiles.map((c) => c.type).filter((tp) => tp !== target.type))
                );
                if (otherTypes.length > 0) {
                  const disguise = otherTypes[Math.floor(Math.random() * otherTypes.length)];
                  setBoardTiles((prev) =>
                    prev.map((tile) =>
                      tile.id === target.id ? { ...tile, mirageType: disguise } : tile
                    )
                  );
                  audioEngine.playMirageShatter();
                  triggerJumpscare('mirror', 'medium');
                  showEventToast(dict.bossAttackMirror);
                }
              }
            }
          }
        }
      }

      // 3. Krasue Night Roam (Lv 8+ & Krasue Boss)
      if (levelData.config.krasueRoam) {
        krasueRoamAccumRef.current += dt;
        if (krasueRoamAccumRef.current >= 9500) {
          krasueRoamAccumRef.current = 0;
          const { tiles: roamed, swappedIds } = swapUncoveredTiles(
            boardTilesRef.current,
            1,
            'krasue'
          );
          if (swappedIds.length > 0) {
            setBoardTiles(roamed);
            setSwappedFlashIds(new Set(swappedIds));
            window.setTimeout(() => setSwappedFlashIds(new Set()), 420);
            audioEngine.playSpiritWhisper();
            showEventToast(i18n[lang].krasueRoamToast, 2000);
          }
        }
      }

      // 4. Tick uncovered Cursed Haunting tiles
      const snapshot = boardTilesRef.current;
      if (snapshot.some((tile) => tile.cursed && tile.cursedMs > 0 && isTilePlayable(tile, snapshot))) {
        setBoardTiles((prev) =>
          prev.map((tile) => {
            if (tile.cursed && tile.cursedMs > 0 && isTilePlayable(tile, prev)) {
              return { ...tile, cursedMs: Math.max(0, tile.cursedMs - dt) };
            }
            return tile;
          })
        );
      }

      // 5. Dynamic Horror Heartbeat Pulse when Altar is tense or Candle low
      const secLeft = Math.ceil(timeRemainingRef.current / 1000);
      const effectiveTray = trayRef.current.length;
      if (effectiveTray >= 5 || (secLeft <= 15 && secLeft > 3)) {
        const urgentBeat = effectiveTray >= 6 || secLeft <= 8;
        const beatCadence = urgentBeat ? 820 : 1180;
        heartbeatAccumRef.current += dt;
        if (heartbeatAccumRef.current >= beatCadence) {
          heartbeatAccumRef.current = 0;
          audioEngine.playHeartbeatPulse(urgentBeat);
        }
      } else {
        heartbeatAccumRef.current = 0;
      }

      // 6. Endless Survival Time Counter & Countdown Timer Tick
      if (levelData.config.isEndless) {
        endlessSurvivedMsRef.current += dt;
        setEndlessSurvivedMs(endlessSurvivedMsRef.current);
      }

      const effectiveDt = dt * drainFactor;
      setTimeRemainingMs((prev) => {
        if (prev <= 0) return 0;
        const next = Math.max(0, prev - effectiveDt);
        const wholeSec = Math.ceil(next / 1000);

        if (wholeSec < lastWholeSecRef.current) {
          lastWholeSecRef.current = wholeSec;
          if (
            !warningPlayedRef.current &&
            wholeSec === 15 &&
            levelData.config.timeLimitSec >= 25
          ) {
            warningPlayedRef.current = true;
            audioEngine.playTimerWarning();
          }
          if (wholeSec <= 10 && wholeSec >= 1) {
            audioEngine.playTimerTick(wholeSec);
            if (wholeSec <= 3) {
              triggerHaptic('tap');
            }
          }
        }

        return next;
      });
    }, 80);

    return () => window.clearInterval(intervalId);
  }, [
    isTimerPaused,
    lang,
    levelData.config.bossDrainMultiplier,
    levelData.config.bossKind,
    levelData.config.isBoss,
    levelData.config.isEndless,
    levelData.config.krasueRoam,
    levelData.config.timeLimitSec,
    showEventToast,
    triggerJumpscare,
  ]);

  // Trigger Cursed Tile Eruption cleanly when any cursedMs hits 0
  useEffect(() => {
    if (screen !== 'PLAYING') return;
    const expired = boardTiles.find((tile) => tile.cursed && tile.cursedMs <= 0);
    if (!expired) return;

    const disarmed = boardTiles.map((tile) =>
      tile.cursed && tile.cursedMs <= 0 ? { ...tile, cursed: false, cursedMs: 0 } : tile
    );
    const { tiles: shrouded, shroudedIds } = shroudUncoveredTiles(disarmed, 2, expired.id);
    setBoardTiles(shrouded);
    if (shroudedIds.length > 0) {
      setShroudedFlashIds(new Set(shroudedIds));
      window.setTimeout(() => setShroudedFlashIds(new Set()), 480);
    }
    triggerJumpscare('crow', 'high');
    showEventToast(t.cursedEruptToast);
  }, [boardTiles, screen, showEventToast, t.cursedEruptToast, triggerJumpscare]);

  // Trigger Boss Enrage Phases (<50% and <20% tiles remaining)
  useEffect(() => {
    if (screen !== 'PLAYING' || !levelData.config.isBoss || initialTileCountRef.current <= 0) {
      return;
    }
    if (boardTiles.length === 0) return;

    const ratio = boardTiles.length / initialTileCountRef.current;
    const bossTileType: TileType =
      levelData.config.bossKind === 'mirror'
        ? 'mirror'
        : levelData.config.bossKind === 'phitakhon'
          ? 'phitakhon'
          : 'krasue';

    if (ratio <= 0.2 && bossEnragedPhaseRef.current < 2) {
      bossEnragedPhaseRef.current = 2;
      setBossEnragedPhase(2);
      triggerJumpscare(bossTileType, 'high');
    } else if (ratio <= 0.5 && bossEnragedPhaseRef.current < 1) {
      bossEnragedPhaseRef.current = 1;
      setBossEnragedPhase(1);
      triggerJumpscare(bossTileType, 'medium');
    }
  }, [boardTiles.length, levelData.config.bossKind, levelData.config.isBoss, screen, triggerJumpscare]);

  // Finish Endless Survival Run (0 Hearts lost, awards Gold only, no loot drops)
  const finishEndlessRun = useCallback(
    (reason: 'tray' | 'timeout') => {
      if (endlessEndedRef.current) return;
      endlessEndedRef.current = true;

      const earnedGold = calculateEndlessSurvivalGold(
        endlessSurvivedMsRef.current,
        endlessWaveBonusGoldRef.current
      );
      setEndlessFinalGold(earnedGold);
      setEndlessEndReason(reason);

      if (earnedGold > 0) {
        commitProgress((prev) => ({
          ...prev,
          spiritCoins: Math.min(1000000, prev.spiritCoins + earnedGold),
        }));
      }

      resetToScreen('ENDLESS_OVER');
      if (reason === 'timeout') {
        audioEngine.playTimeout();
      } else {
        audioEngine.playGameOver();
      }
      triggerHaptic('danger');
    },
    [commitProgress, resetToScreen]
  );

  // Trigger Timeout Game Over immediately when countdown reaches 0
  useEffect(() => {
    if (screen !== 'PLAYING') return;
    if (timeRemainingMs <= 0) {
      if (levelData.config.isEndless) {
        finishEndlessRun('timeout');
        return;
      }
      deductHeartOnFail();
      setGameOverReason('timeout');
      resetToScreen('GAME_OVER');
      if (levelData.config.isBoss && !levelData.config.isDaily) {
        audioEngine.playBossPenalty();
      } else {
        audioEngine.playTimeout();
      }
      triggerHaptic('danger');
    }
  }, [
    deductHeartOnFail,
    finishEndlessRun,
    levelData.config.isBoss,
    levelData.config.isDaily,
    levelData.config.isEndless,
    resetToScreen,
    screen,
    timeRemainingMs,
  ]);

  // === Particle, Shockwave & Floating Combo Spawners ===
  const spawnMatchBurst = useCallback(
    (x: number, y: number, type: TileType, comboNum: number) => {
      const accent = TILE_ACCENT_COLORS[type];
      const burstId = `b_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const newParticles: Particle[] = [];
      const palette = [accent.particle, '#22d3ee', '#fbbf24', '#f8fafc'];
      const particleCount = 16 + Math.min(comboNum * 3, 18);

      for (let i = 0; i < particleCount; i++) {
        const angle = (Math.PI * 2 * i) / particleCount + (Math.random() - 0.5) * 0.35;
        const dist = 28 + Math.random() * (46 + Math.min(comboNum * 6, 30));
        newParticles.push({
          id: `${burstId}_p${i}`,
          x,
          y,
          px: Math.cos(angle) * dist,
          py: Math.sin(angle) * dist - 14,
          color: palette[i % palette.length],
          size: 4 + Math.random() * (comboNum >= 3 ? 6 : 4.5),
        });
      }

      setParticles((prev) => [...prev, ...newParticles]);
      window.setTimeout(() => {
        const idSet = new Set(newParticles.map((p) => p.id));
        setParticles((prev) => prev.filter((p) => !idSet.has(p.id)));
      }, 560);

      const ringColor =
        comboNum >= 5
          ? '#fbbf24'
          : comboNum === 4
            ? '#f43f5e'
            : comboNum === 3
              ? '#fb923c'
              : comboNum === 2
                ? '#fbbf24'
                : '#22d3ee';
      const ringObj: ShockwaveRing = {
        id: `${burstId}_r`,
        x,
        y,
        color: ringColor,
      };
      setShockwaves((prev) => [...prev, ringObj]);
      window.setTimeout(() => {
        setShockwaves((prev) => prev.filter((r) => r.id !== ringObj.id));
      }, 460);

      const dict = i18n[lang];
      let subtext: string | undefined;
      if (comboNum === 2) subtext = dict.comboFast;
      else if (comboNum === 3) subtext = dict.comboBlazing;
      else if (comboNum === 4) subtext = dict.comboFurious;
      else if (comboNum >= 5) subtext = dict.comboMythic;

      const comboObj: FloatingCombo = {
        id: `${burstId}_c`,
        x,
        y: y - 20,
        text: `x${comboNum}`,
        subtext,
        color:
          comboNum >= 5
            ? '#fde047'
            : comboNum >= 4
              ? '#fb7185'
              : comboNum === 3
                ? '#fb923c'
                : comboNum === 2
                  ? '#fbbf24'
                  : '#22d3ee',
        comboNum,
      };
      setCombos((prev) => [...prev, comboObj]);
      window.setTimeout(() => {
        setCombos((prev) => prev.filter((c) => c.id !== comboObj.id));
      }, 940);

      setIsShaking(true);
      window.setTimeout(() => setIsShaking(false), 160);
    },
    [lang]
  );

  // === Handle Level Clear (Campaign + Daily Cursed Shrine + 3 Stars + Stage Loot Drops) ===
  const triggerVictory = useCallback(
    (clearedLevel: number, isBoss: boolean, isDaily: boolean, dailyKey?: string) => {
      resetToScreen('VICTORY');
      audioEngine.playVictory(isBoss || isDaily);
      triggerHaptic('match');

      const stars = calculateLevelStars(
        timeRemainingMs,
        levelData.config.timeLimitSec,
        maxCombo,
        powerUpsUsedRef.current
      );
      setEarnedStars(stars);

      const earnedCoinReward = calculateStageCoinReward(clearedLevel, isBoss, isDaily, stars);
      setCoinsEarned(earnedCoinReward);

      const lootDrops = rollStageLoot(isBoss);
      setDroppedLoot(lootDrops);

      let addRewind = 0;
      let addShuffle = 0;
      let addThirdEye = 0;
      let addPocket = 0;
      let addPotion = 0;
      let addHighPotion = 0;
      for (const itemId of lootDrops) {
        if (itemId === 'rewind') addRewind += 1;
        else if (itemId === 'shuffle') addShuffle += 1;
        else if (itemId === 'thirdEye') addThirdEye += 1;
        else if (itemId === 'pocket') addPocket += 1;
        else if (itemId === 'potion') addPotion += 1;
        else if (itemId === 'highPotion') addHighPotion += 1;
      }

      for (let s = 1; s <= stars; s++) {
        window.setTimeout(() => {
          audioEngine.playStarChime(s);
        }, 220 + s * 160);
      }

      if (boardStageRef.current) {
        const rect = boardStageRef.current.getBoundingClientRect();
        spawnMatchBurst(
          rect.left + rect.width / 2,
          rect.top + rect.height / 2,
          isBoss ? 'lantern' : 'lotus',
          isBoss ? 5 : 3
        );
      }

      if (isDaily) {
        const elapsedMs = Math.max(1000, Date.now() - levelStartTimeMsRef.current);
        setClearTimeMs(elapsedMs);
        const key = dailyKey || getTodayDateKey();

        const nextSnapshot = commitProgress((prev) => {
          const isSameDay = prev.dailyBestDate === key;
          const nextBestTime =
            !isSameDay || prev.dailyBestTimeMs === 0
              ? elapsedMs
              : Math.min(prev.dailyBestTimeMs, elapsedMs);

          return {
            ...prev,
            totalClears: prev.totalClears + 1,
            spiritCoins: Math.min(1000000, prev.spiritCoins + earnedCoinReward),
            rewindCount: Math.min(999, prev.rewindCount + addRewind),
            shuffleCount: Math.min(999, prev.shuffleCount + addShuffle),
            thirdEyeCount: Math.min(999, prev.thirdEyeCount + addThirdEye),
            pocketCount: Math.min(999, prev.pocketCount + addPocket),
            potionCount: Math.min(999, prev.potionCount + addPotion),
            highPotionCount: Math.min(999, prev.highPotionCount + addHighPotion),
            dailyBestDate: key,
            dailyBestTimeMs: nextBestTime,
          };
        });

        const u = userRef.current;
        if (u && isFirebaseAvailable() && navigator.onLine && nextSnapshot) {
          submitDailyLeaderboardRun(u, nextSnapshot, key, elapsedMs, maxCombo, stars).catch(
            (err) => {
              console.warn('Daily speedrun upload failed:', err);
            }
          );
        }
        return;
      }

      const nextLevelNum = clearedLevel + 1;
      commitProgress((prev) => {
        const levelKey = String(clearedLevel);
        const nextLevelStars = {
          ...prev.levelStars,
          [levelKey]: Math.max(prev.levelStars[levelKey] ?? 0, stars),
        };
        const nextTotalStars = Math.max(prev.totalStars, computeTotalStars(nextLevelStars));

        return {
          ...prev,
          currentLevel: Math.max(prev.currentLevel, nextLevelNum),
          highestLevel: Math.max(prev.highestLevel, nextLevelNum),
          totalClears: prev.totalClears + 1,
          spiritCoins: Math.min(1000000, prev.spiritCoins + earnedCoinReward),
          levelStars: nextLevelStars,
          totalStars: nextTotalStars,
          rewindCount: Math.min(999, prev.rewindCount + addRewind),
          shuffleCount: Math.min(999, prev.shuffleCount + addShuffle),
          thirdEyeCount: Math.min(999, prev.thirdEyeCount + addThirdEye),
          pocketCount: Math.min(999, prev.pocketCount + addPocket),
          potionCount: Math.min(999, prev.potionCount + addPotion),
          highPotionCount: Math.min(999, prev.highPotionCount + addHighPotion),
        };
      });
    },
    [
      commitProgress,
      levelData.config.timeLimitSec,
      maxCombo,
      resetToScreen,
      spawnMatchBurst,
      timeRemainingMs,
    ]
  );

  // === Reactive Match-3 & Loss Evaluator ===
  useEffect(() => {
    if (screen !== 'PLAYING') return;
    if (matchingInProgressRef.current) return;

    const flyingIdSet = new Set(flyingTiles.map((f) => f.id));
    const match = findTrayMatchIndices(tray);

    if (match) {
      const matchedTiles = match.indices.map((i) => tray[i]);
      if (matchedTiles.some((mt) => flyingIdSet.has(mt.id))) {
        return;
      }

      const idSet = new Set(matchedTiles.map((mt) => mt.id));
      matchingInProgressRef.current = true;
      setMatchingIds(idSet);

      if (comboRemainingRef.current > 0) {
        comboCountRef.current += 1;
      } else {
        comboCountRef.current = 1;
      }
      comboRemainingRef.current = COMBO_WINDOW_MS;
      const comboNum = comboCountRef.current;

      setActiveCombo(comboNum);
      setComboAnimKey((k) => k + 1);
      setMaxCombo((prev) => Math.max(prev, comboNum));

      audioEngine.playMatchCombo(comboNum);
      triggerHaptic('match');

      // Record banished spirit count in Compendium
      const matchedType = match.type;
      commitProgress((prev) => ({
        ...prev,
        banishedCounts: {
          ...prev.banishedCounts,
          [matchedType]: Math.min(1000000, (prev.banishedCounts[matchedType] ?? 0) + 1),
        },
      }));

      // Holy Water / Monastic Seal Bonus when matching White Lotus or Sacred Yant
      if (matchedType === 'lotus' || matchedType === 'yant') {
        const { tiles: blessedBoard, unboundIds, revealedIds } = applyHolySealBonus(
          boardTilesRef.current,
          1,
          2
        );
        audioEngine.playHolyBlessing();
        if (unboundIds.length > 0 || revealedIds.length > 0) {
          setBoardTiles(blessedBoard);
          if (unboundIds.length > 0) {
            setUnboundFlashIds(new Set(unboundIds));
            window.setTimeout(() => setUnboundFlashIds(new Set()), 360);
          }
          if (revealedIds.length > 0) {
            setRevealedFlashIds(new Set(revealedIds));
            window.setTimeout(() => setRevealedFlashIds(new Set()), 360);
          }
          showEventToast(i18n[lang].holySealToast);
        }
      }

      // Every 3 combos (x3, x6, x9...) restores +3s to the stage timer
      if (comboNum % 3 === 0) {
        const maxMs = levelData.config.timeLimitSec * 1000;
        setTimeRemainingMs((prev) => {
          const updated = Math.min(maxMs, prev + 3000);
          lastWholeSecRef.current = Math.ceil(updated / 1000);
          if (lastWholeSecRef.current > 15) warningPlayedRef.current = false;
          return updated;
        });
        const popupId = `tg_c3_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
        setTimeGainPopups((prev) => [...prev, { id: popupId, text: '+3s' }]);
        window.setTimeout(() => {
          setTimeGainPopups((prev) => prev.filter((p) => p.id !== popupId));
        }, 1050);
        audioEngine.playTimeGain();
        showEventToast(i18n[lang].comboTimeToast.replace('{combo}', String(comboNum)), 1800);
      }

      // Overdrive Fever (x5+ combo)
      if (comboNum >= 5) {
        const wasFever = feverRemainingRef.current > 0;
        feverRemainingRef.current = FEVER_DURATION_MS;
        setFeverRemainingMs(FEVER_DURATION_MS);
        if (!wasFever) {
          audioEngine.playFeverStart();
          triggerHaptic('unlock');
          showEventToast(i18n[lang].feverToast);
        }

        if (!levelData.config.isBoss) {
          const maxMs = levelData.config.timeLimitSec * 1000;
          setTimeRemainingMs((prev) => {
            const updated = Math.min(maxMs, prev + 1000);
            lastWholeSecRef.current = Math.ceil(updated / 1000);
            if (lastWholeSecRef.current > 15) warningPlayedRef.current = false;
            return updated;
          });
          const popupId = `tg_f_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
          setTimeGainPopups((prev) => [...prev, { id: popupId, text: '+1.0s' }]);
          window.setTimeout(() => {
            setTimeGainPopups((prev) => prev.filter((p) => p.id !== popupId));
          }, 1050);
          audioEngine.playTimeGain();

          // Fever also snaps 1 bound thread
          const { tiles: feverBoard, unboundIds: feverUnbound } = applyHolySealBonus(
            boardTilesRef.current,
            1,
            0
          );
          if (feverUnbound.length > 0) {
            setBoardTiles(feverBoard);
            setUnboundFlashIds(new Set(feverUnbound));
            window.setTimeout(() => setUnboundFlashIds(new Set()), 360);
          }
        }
      }

      // Boss Stage Counter-Mechanics: restore time on Match-3, freeze Boss drain at x8+
      if (levelData.config.isBoss && levelData.config.matchTimeBonusSec > 0) {
        const bonusSec = levelData.config.matchTimeBonusSec;
        const maxMs = levelData.config.timeLimitSec * 1000;
        setTimeRemainingMs((prev) => {
          const updated = Math.min(maxMs, prev + Math.round(bonusSec * 1000));
          const updatedSec = Math.ceil(updated / 1000);
          lastWholeSecRef.current = updatedSec;
          if (updatedSec > 15) warningPlayedRef.current = false;
          return updated;
        });

        const popupId = `tg_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
        setTimeGainPopups((prev) => [...prev, { id: popupId, text: `+${bonusSec.toFixed(1)}s` }]);
        window.setTimeout(() => {
          setTimeGainPopups((prev) => prev.filter((p) => p.id !== popupId));
        }, 1050);

        audioEngine.playTimeGain();

        if (comboNum > 7) {
          const wasFrozen = bossFreezeRef.current > 0;
          bossFreezeRef.current = COMBO_WINDOW_MS;
          setBossFreezeRemainingMs(COMBO_WINDOW_MS);
          if (!wasFrozen) {
            setFreezeSnapKey((k) => k + 1);
            audioEngine.playBossFreeze();
            triggerHaptic('unlock');
          }
        }
      }

      const midSlotIdx = match.indices[1];
      const slotEl = traySlotRefs.current[midSlotIdx];
      if (slotEl) {
        const rect = slotEl.getBoundingClientRect();
        spawnMatchBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, match.type, comboNum);
      }

      matchTimerRef.current = window.setTimeout(() => {
        matchTimerRef.current = null;
        matchingInProgressRef.current = false;
        setTray((prevTray) => prevTray.filter((item) => !idSet.has(item.id)));
        setMoveHistory((prevHist) => prevHist.filter((id) => !idSet.has(id)));
        setMatchingIds(new Set());
      }, 155);

      return;
    }

    // Victory / Endless Wave Clear check: board, tray, pocket, and flying animations all clear
    if (
      boardTiles.length === 0 &&
      tray.length === 0 &&
      pocketTile === null &&
      flyingTiles.length === 0
    ) {
      if (levelData.config.isEndless) {
        const clearedWave = levelData.config.endlessWave ?? levelData.config.level;
        const nextWave = clearedWave + 1;
        const waveGold = getEndlessWaveClearBonus(clearedWave);

        endlessWavesClearedRef.current += 1;
        endlessWaveBonusGoldRef.current += waveGold;
        setEndlessWavesCleared(endlessWavesClearedRef.current);
        setEndlessWaveBonusGold(endlessWaveBonusGoldRef.current);

        const maxMs = ENDLESS_COUNTDOWN_SEC * 1000;
        const bonusMs = ENDLESS_WAVE_BONUS_SEC * 1000;
        setTimeRemainingMs((prev) => {
          const updated = Math.min(maxMs, prev + bonusMs);
          lastWholeSecRef.current = Math.ceil(updated / 1000);
          if (lastWholeSecRef.current > 15) warningPlayedRef.current = false;
          return updated;
        });

        const popupId = `tg_ew_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
        setTimeGainPopups((prev) => [
          ...prev,
          { id: popupId, text: `+${ENDLESS_WAVE_BONUS_SEC}s` },
        ]);
        window.setTimeout(() => {
          setTimeGainPopups((prev) => prev.filter((p) => p.id !== popupId));
        }, 1050);

        const nextGenerated = generateEndlessWave(nextWave);
        initialTileCountRef.current = nextGenerated.tiles.length;
        setLevelData(nextGenerated);
        setBoardTiles(nextGenerated.tiles);
        setMoveHistory([]);

        setIsEnteringBoard(true);
        if (boardEnterTimerRef.current !== null) {
          clearTimeout(boardEnterTimerRef.current);
        }
        boardEnterTimerRef.current = window.setTimeout(() => {
          boardEnterTimerRef.current = null;
          setIsEnteringBoard(false);
        }, 450);

        if (boardStageRef.current) {
          const rect = boardStageRef.current.getBoundingClientRect();
          spawnMatchBurst(
            rect.left + rect.width / 2,
            rect.top + rect.height / 2,
            'lotus',
            4
          );
        }

        audioEngine.playHolyBlessing();
        audioEngine.playTimeGain();
        triggerHaptic('unlock');
        showEventToast(
          i18n[lang].endlessWaveClearToast
            .replace('{wave}', String(clearedWave))
            .replace('{sec}', String(ENDLESS_WAVE_BONUS_SEC))
            .replace('{gold}', String(waveGold)),
          2400
        );
        return;
      }

      triggerVictory(
        levelData.config.level,
        levelData.config.isBoss,
        levelData.config.isDaily,
        levelData.config.dailyDateKey
      );
      return;
    }

    // Loss check: all 7 tray slots filled, nothing flying, and no match
    if (tray.length >= MAX_TRAY_SLOTS && flyingTiles.length === 0) {
      if (levelData.config.isEndless) {
        finishEndlessRun('tray');
        return;
      }
      deductHeartOnFail();
      setGameOverReason('tray');
      resetToScreen('GAME_OVER');
      if (levelData.config.isBoss && !levelData.config.isDaily) {
        audioEngine.playBossPenalty();
      } else {
        audioEngine.playGameOver();
      }
      triggerHaptic('danger');
    }
  }, [
    boardTiles.length,
    commitProgress,
    deductHeartOnFail,
    finishEndlessRun,
    flyingTiles,
    lang,
    levelData.config.dailyDateKey,
    levelData.config.endlessWave,
    levelData.config.isBoss,
    levelData.config.isDaily,
    levelData.config.isEndless,
    levelData.config.level,
    levelData.config.matchTimeBonusSec,
    levelData.config.timeLimitSec,
    matchingIds.size,
    pocketTile,
    screen,
    showEventToast,
    spawnMatchBurst,
    tray,
    triggerVictory,
  ]);

  // === Tap a Board Tile ===
  const handleTileTap = useCallback(
    (tile: BoardTile) => {
      if (screen !== 'PLAYING') return;
      audioEngine.unlock();

      if (!isTilePlayable(tile, boardTiles)) {
        audioEngine.playBlockedTap();
        return;
      }

      // First tap on a Mirage decoy shatters the mirror illusion without entering tray!
      if (tile.mirageType && !(tile.shadow && !tile.revealed)) {
        audioEngine.playMirageShatter();
        triggerHaptic('unlock');
        setBoardTiles((prev) =>
          prev.map((b) => (b.id === tile.id ? { ...b, mirageType: undefined } : b))
        );
        setRevealedFlashIds(new Set([tile.id]));
        window.setTimeout(() => setRevealedFlashIds(new Set()), 320);
        showEventToast(t.mirageShatterToast, 1800);
        return;
      }

      if (tray.length >= MAX_TRAY_SLOTS) {
        audioEngine.playBlockedTap();
        return;
      }

      const insertIdx = getSortedTrayInsertIndex(tray, tile.type);
      const fromEl = tileDomRefs.current.get(tile.id);
      const toEl = traySlotRefs.current[insertIdx];

      audioEngine.playTileTap();
      triggerHaptic('tap');

      if (fromEl && toEl) {
        const fromRect = fromEl.getBoundingClientRect();
        const toRect = toEl.getBoundingClientRect();
        const anim: FlyingTileAnim = {
          id: tile.id,
          type: tile.type,
          startX: fromRect.left,
          startY: fromRect.top,
          width: fromRect.width,
          height: fromRect.height,
          dx: toRect.left + (toRect.width - fromRect.width) / 2 - fromRect.left,
          dy: toRect.top + (toRect.height - fromRect.height) / 2 - fromRect.top,
          scaleEnd: toRect.width / fromRect.width,
        };
        setFlyingTiles((prev) => [...prev, anim]);
        window.setTimeout(() => {
          setFlyingTiles((prev) => prev.filter((f) => f.id !== tile.id));
          audioEngine.playTrayLand();
        }, 160);
      }

      const remaining = boardTiles.filter((b) => b.id !== tile.id);
      const { tiles: updatedBoard, unboundIds, revealedIds } = updateBoardAfterRemoval(
        remaining,
        new Set([tile.id])
      );

      if (unboundIds.length > 0) {
        audioEngine.playSaiSinBreak();
        triggerHaptic('unlock');
        setUnboundFlashIds(new Set(unboundIds));
        window.setTimeout(() => setUnboundFlashIds(new Set()), 340);
      }

      if (revealedIds.length > 0) {
        audioEngine.playShadowReveal();
        setRevealedFlashIds(new Set(revealedIds));
        window.setTimeout(() => setRevealedFlashIds(new Set()), 320);
      }

      setBoardTiles(updatedBoard);

      // Disarm curse cleanly upon picking up the tile
      const safeOrigin: BoardTile = {
        ...tile,
        cursed: false,
        cursedMs: 13000,
        mirageType: undefined,
      };
      const newTrayTile: TrayTile = {
        id: tile.id,
        type: tile.type,
        originTile: safeOrigin,
      };
      const nextTray = [...tray];
      nextTray.splice(insertIdx, 0, newTrayTile);
      setTray(nextTray);
      setMoveHistory((prev) => [...prev, tile.id]);

      if (nextTray.length === 6 && !findTrayMatchIndices(nextTray)) {
        triggerHaptic('danger');
      }
    },
    [boardTiles, screen, showEventToast, t.mirageShatterToast, tray]
  );

  // === Power-Up 1: Rewind (Undo) — Usable Only While Playing ===
  const handleRewind = useCallback(() => {
    if (
      screen !== 'PLAYING' ||
      progress.rewindCount <= 0 ||
      tray.length === 0 ||
      matchingIds.size > 0 ||
      flyingTiles.length > 0
    ) {
      return;
    }
    audioEngine.unlock();

    let targetId: string | undefined;
    for (let i = moveHistory.length - 1; i >= 0; i--) {
      if (tray.some((item) => item.id === moveHistory[i])) {
        targetId = moveHistory[i];
        break;
      }
    }
    const tileToReturn = targetId
      ? tray.find((item) => item.id === targetId)
      : tray[tray.length - 1];
    if (!tileToReturn) return;

    powerUpsUsedRef.current += 1;
    audioEngine.playPowerUp('rewind');
    triggerHaptic('tap');

    setTray((prev) => prev.filter((item) => item.id !== tileToReturn.id));
    setMoveHistory((prev) => prev.filter((id) => id !== tileToReturn.id));
    setBoardTiles((prev) => [
      ...prev,
      { ...tileToReturn.originTile, revealed: true, cursed: false, mirageType: undefined },
    ]);

    commitProgress((p) => ({
      ...p,
      rewindCount: Math.max(0, p.rewindCount - 1),
    }));
  }, [
    commitProgress,
    flyingTiles.length,
    matchingIds.size,
    moveHistory,
    progress.rewindCount,
    screen,
    tray,
  ]);

  // === Power-Up 2: Spirit Wind (Shuffle) ===
  const handleShuffle = useCallback(() => {
    if (
      screen !== 'PLAYING' ||
      progress.shuffleCount <= 0 ||
      boardTiles.length < 2 ||
      matchingIds.size > 0
    ) {
      return;
    }
    powerUpsUsedRef.current += 1;
    audioEngine.unlock();
    audioEngine.playPowerUp('shuffle');
    triggerHaptic('unlock');

    setIsSwirling(true);
    if (shuffleTimerRef.current !== null) clearTimeout(shuffleTimerRef.current);
    if (swirlEndTimerRef.current !== null) clearTimeout(swirlEndTimerRef.current);
    shuffleTimerRef.current = window.setTimeout(() => {
      shuffleTimerRef.current = null;
      setBoardTiles((prev) => shuffleBoardTiles(prev));
    }, 150);
    swirlEndTimerRef.current = window.setTimeout(() => {
      swirlEndTimerRef.current = null;
      setIsSwirling(false);
    }, 380);

    commitProgress((p) => ({ ...p, shuffleCount: Math.max(0, p.shuffleCount - 1) }));
  }, [boardTiles.length, commitProgress, matchingIds.size, progress.shuffleCount, screen]);

  // === Power-Up 3: Third Eye (Auto-Match) — Usable Only While Playing ===
  const canUseThirdEye = useMemo(
    () => Boolean(findThirdEyeTriplet(boardTiles, tray)),
    [boardTiles, tray]
  );

  const handleThirdEye = useCallback(() => {
    if (
      screen !== 'PLAYING' ||
      progress.thirdEyeCount <= 0 ||
      matchingIds.size > 0 ||
      flyingTiles.length > 0
    ) {
      return;
    }
    const plan = findThirdEyeTriplet(boardTiles, tray);
    if (!plan) return;

    powerUpsUsedRef.current += 1;
    audioEngine.unlock();
    audioEngine.playPowerUp('thirdEye');
    triggerHaptic('match');

    if (boardStageRef.current) {
      const rect = boardStageRef.current.getBoundingClientRect();
      spawnMatchBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, plan.type, 2);
    }

    const removedBoardSet = new Set(plan.boardIdsToClear);
    const removedTraySet = new Set(plan.trayIdsToClear);

    const remainingBoard = boardTiles.filter((b) => !removedBoardSet.has(b.id));
    const { tiles: updatedBoard } = updateBoardAfterRemoval(remainingBoard, removedBoardSet);

    setBoardTiles(updatedBoard);
    setTray((prev) => prev.filter((item) => !removedTraySet.has(item.id)));
    setMoveHistory((prev) => prev.filter((id) => !removedTraySet.has(id)));

    commitProgress((p) => ({
      ...p,
      thirdEyeCount: Math.max(0, p.thirdEyeCount - 1),
      banishedCounts: {
        ...p.banishedCounts,
        [plan.type]: Math.min(1000000, (p.banishedCounts[plan.type] ?? 0) + 1),
      },
    }));
  }, [
    boardTiles,
    commitProgress,
    flyingTiles.length,
    matchingIds.size,
    progress.thirdEyeCount,
    screen,
    spawnMatchBurst,
    tray,
  ]);

  // === Power-Up 4: 8th Spirit Pocket (Stow / Recall) ===
  const handlePocketToggle = useCallback(() => {
    if (screen !== 'PLAYING' || matchingIds.size > 0 || flyingTiles.length > 0) return;
    audioEngine.unlock();

    if (pocketTile === null) {
      if (progress.pocketCount <= 0 || tray.length === 0) return;
      const targetTile = tray[tray.length - 1];
      powerUpsUsedRef.current += 1;
      audioEngine.playPocketStore();
      triggerHaptic('tap');

      setPocketTile(targetTile);
      setTray((prev) => prev.filter((item) => item.id !== targetTile.id));
      setMoveHistory((prev) => prev.filter((id) => id !== targetTile.id));
      commitProgress((p) => ({ ...p, pocketCount: Math.max(0, p.pocketCount - 1) }));
    } else {
      if (tray.length >= MAX_TRAY_SLOTS) {
        audioEngine.playBlockedTap();
        return;
      }
      audioEngine.playPocketRecall();
      triggerHaptic('unlock');

      const recalled = pocketTile;
      const insertIdx = getSortedTrayInsertIndex(tray, recalled.type);
      const nextTray = [...tray];
      nextTray.splice(insertIdx, 0, recalled);

      setPocketTile(null);
      setTray(nextTray);
      setMoveHistory((prev) => [...prev, recalled.id]);
    }
  }, [
    commitProgress,
    flyingTiles.length,
    matchingIds.size,
    pocketTile,
    progress.pocketCount,
    screen,
    tray,
  ]);

  // === Chapter Chest Claim Handler ===
  const handleClaimChapterChest = useCallback(
    (chapter: number) => {
      audioEngine.unlock();
      audioEngine.playChestClaim();
      triggerHaptic('unlock');
      commitProgress((prev) => {
        if (prev.claimedChapters.includes(chapter)) return prev;
        return {
          ...prev,
          claimedChapters: [...prev.claimedChapters, chapter].sort((a, b) => a - b),
          spiritCoins: Math.min(1000000, prev.spiritCoins + 40),
          rewindCount: Math.min(999, prev.rewindCount + 1),
          shuffleCount: Math.min(999, prev.shuffleCount + 1),
          thirdEyeCount: Math.min(999, prev.thirdEyeCount + 1),
          pocketCount: Math.min(999, prev.pocketCount + 1),
        };
      });
    },
    [commitProgress]
  );

  // === Leaderboard Loader (All-Time + Daily Shrine) ===
  const loadLeaderboard = useCallback(
    async (tab: 'allTime' | 'daily' = leaderboardTab) => {
      if (!isOnline || !firebaseReady) {
        setLeaderboardRows([]);
        setDailyRows([]);
        return;
      }
      setLeaderboardLoading(true);
      setLeaderboardError(null);
      try {
        if (tab === 'daily') {
          const dRows = await fetchDailyLeaderboard(getTodayDateKey());
          setDailyRows(dRows);
        } else {
          const rows = await fetchTop50Leaderboard();
          setLeaderboardRows(rows);
        }
      } catch (err) {
        setLeaderboardError(err instanceof Error ? err.message : 'Failed to load rankings.');
      } finally {
        setLeaderboardLoading(false);
      }
    },
    [firebaseReady, isOnline, leaderboardTab]
  );

  const handleOpenLeaderboard = useCallback(
    (initialTab: 'allTime' | 'daily' = 'allTime') => {
      audioEngine.unlock();
      setLeaderboardTab(initialTab);
      pushScreen('LEADERBOARD');
      void loadLeaderboard(initialTab);
    },
    [loadLeaderboard, pushScreen]
  );

  const handleChangeLeaderboardTab = useCallback(
    (tab: 'allTime' | 'daily') => {
      setLeaderboardTab(tab);
      void loadLeaderboard(tab);
    },
    [loadLeaderboard]
  );

  const handleGoogleSignIn = useCallback(async () => {
    audioEngine.unlock();
    if (!firebaseReady) {
      setAuthError(i18n[langRef.current].firebaseNotReady);
      return;
    }
    if (!navigator.onLine) {
      setAuthError(i18n[langRef.current].signInOffline);
      return;
    }
    setAuthActionPending(true);
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      console.warn('Google sign-in cancelled or failed:', err);
      setAuthError(i18n[langRef.current].signInFailed);
    } finally {
      setAuthActionPending(false);
    }
  }, [firebaseReady]);

  const handleSignOut = useCallback(async () => {
    try {
      resetSessionState(langRef.current);
      await signOutUser();
    } catch (err) {
      console.warn('Sign out failed:', err);
    }
  }, [resetSessionState]);

  const handleSaveProfile = useCallback(
    async (displayName: string, avatarBadge: GhostBadge) => {
      const u = userRef.current;
      if (!u || cloudSyncedUidRef.current !== u.uid) return;

      const cleaned = displayName.trim().slice(0, 40) || progressRef.current.displayName;
      const nextProgress: PlayerProgress = {
        ...progressRef.current,
        displayName: cleaned,
        avatarBadge,
      };
      progressRef.current = nextProgress;
      setProgress(nextProgress);

      setLeaderboardRows((prev) =>
        prev.map((row) =>
          row.uid === u.uid ? { ...row, displayName: cleaned, avatarBadge } : row
        )
      );
      setDailyRows((prev) =>
        prev.map((row) =>
          row.uid === u.uid ? { ...row, displayName: cleaned, avatarBadge } : row
        )
      );
      if (isFirebaseAvailable() && navigator.onLine) {
        try {
          await syncProfileToCloud(u, nextProgress, getTodayDateKey());
        } catch (err) {
          console.warn('Leaderboard profile sync failed:', err);
        }
      }
    },
    []
  );

  // === Healing Potions (Inventory Usage) ===
  const handleUsePotion = useCallback(
    (itemId: 'potion' | 'highPotion') => {
      const now = Date.now();
      const currentHearts = computeHeartState(
        progressRef.current.hearts,
        progressRef.current.heartsUpdatedAtMs,
        now
      );
      if (currentHearts.hearts >= MAX_HEARTS) return;

      const owned =
        itemId === 'potion' ? progressRef.current.potionCount : progressRef.current.highPotionCount;
      if (owned <= 0) return;

      audioEngine.unlock();
      audioEngine.playHealPotion(itemId === 'highPotion');
      triggerHaptic('unlock');

      const healAmount = itemId === 'highPotion' ? 3 : 1;
      const healedHearts = Math.min(MAX_HEARTS, currentHearts.hearts + healAmount);
      const nextUpdatedAtMs = healedHearts >= MAX_HEARTS ? 0 : currentHearts.heartsUpdatedAtMs;

      setHeartNowMs(now);
      commitProgress((prev) => ({
        ...prev,
        hearts: healedHearts,
        heartsUpdatedAtMs: nextUpdatedAtMs,
        potionCount: itemId === 'potion' ? Math.max(0, prev.potionCount - 1) : prev.potionCount,
        highPotionCount:
          itemId === 'highPotion' ? Math.max(0, prev.highPotionCount - 1) : prev.highPotionCount,
      }));

      if (screen === 'OUT_OF_HEARTS') {
        popScreen();
      }
      showStatusToast(
        itemId === 'highPotion' ? i18n[lang].healHighPotionToast : i18n[lang].healPotionToast
      );
    },
    [commitProgress, lang, popScreen, screen, showStatusToast]
  );

  // === Spirit Market Handlers ===
  const loadMarketListings = useCallback(
    async (sortDir: 'asc' | 'desc' = marketSortDir) => {
      if (!isOnline || !firebaseReady) {
        setMarketListings([]);
        return;
      }
      setMarketLoading(true);
      setMarketError(null);
      try {
        const rows = await fetchActiveMarketListings(sortDir);
        setMarketListings(rows);
      } catch (err) {
        setMarketError(err instanceof Error ? err.message : 'Failed to load market.');
      } finally {
        setMarketLoading(false);
      }
    },
    [firebaseReady, isOnline, marketSortDir]
  );

  const handleOpenMarket = useCallback(() => {
    audioEngine.unlock();
    setMarketError(null);
    pushScreen('MARKET');
    void loadMarketListings(marketSortDir);

    const u = userRef.current;
    if (u && isOnline && firebaseReady) {
      claimSoldMarketListings(u, progressRef.current)
        .then((res) => {
          if (res.claimedCount > 0) {
            progressRef.current = res.updatedProgress;
            setProgress(res.updatedProgress);
            audioEngine.playMarketTrade();
            const msg = i18n[lang].marketSalesClaimedToast
              .replace('{coins}', String(res.claimedCoins))
              .replace('{count}', String(res.claimedCount));
            showStatusToast(msg, 3200);
          }
        })
        .catch((err) => {
          console.warn('Market claim check failed:', err);
        });
    }
  }, [firebaseReady, isOnline, lang, loadMarketListings, marketSortDir, pushScreen, showStatusToast]);

  const handleChangeMarketSort = useCallback(
    (dir: 'asc' | 'desc') => {
      setMarketSortDir(dir);
      setMarketListings((prev) =>
        [...prev].sort((a, b) => (dir === 'asc' ? a.price - b.price : b.price - a.price))
      );
      void loadMarketListings(dir);
    },
    [loadMarketListings]
  );

  const handleCreateMarketListing = useCallback(
    async (itemId: InventoryItemId, price: number): Promise<boolean> => {
      const u = userRef.current;
      if (!u) return false;
      setMarketActionPendingId('create');
      setMarketError(null);
      try {
        const res = await createMarketListing(u, progressRef.current, itemId, price);
        progressRef.current = res.updatedProgress;
        setProgress(res.updatedProgress);
        audioEngine.playMarketTrade();
        triggerHaptic('unlock');
        const msg = i18n[lang].marketListedToast
          .replace('{item}', i18n[lang].items[itemId].name)
          .replace('{price}', String(price));
        showStatusToast(msg);
        await loadMarketListings(marketSortDir);
        return true;
      } catch (err) {
        setMarketError(err instanceof Error ? err.message : 'Failed to list item.');
        return false;
      } finally {
        setMarketActionPendingId(null);
      }
    },
    [lang, loadMarketListings, marketSortDir, showStatusToast]
  );

  const handleBuyMarketListing = useCallback(
    async (listing: MarketListing) => {
      const u = userRef.current;
      if (!u) return;
      if (progressRef.current.spiritCoins < listing.price) {
        setMarketError(i18n[lang].marketNotEnoughCoins);
        return;
      }
      setMarketActionPendingId(listing.id);
      setMarketError(null);
      try {
        const res = await buyMarketListing(u, progressRef.current, listing.id);
        progressRef.current = res.updatedProgress;
        setProgress(res.updatedProgress);
        audioEngine.playMarketTrade();
        triggerHaptic('match');
        const msg = i18n[lang].marketBoughtToast
          .replace('{item}', i18n[lang].items[res.itemId].name)
          .replace('{price}', String(res.price));
        showStatusToast(msg);
        await loadMarketListings(marketSortDir);
      } catch (err) {
        setMarketError(err instanceof Error ? err.message : 'Failed to buy listing.');
        await loadMarketListings(marketSortDir);
      } finally {
        setMarketActionPendingId(null);
      }
    },
    [lang, loadMarketListings, marketSortDir, showStatusToast]
  );

  const handleCancelMarketListing = useCallback(
    async (listing: MarketListing) => {
      const u = userRef.current;
      if (!u) return;
      setMarketActionPendingId(listing.id);
      setMarketError(null);
      try {
        const updated = await cancelMarketListing(u, progressRef.current, listing.id);
        progressRef.current = updated;
        setProgress(updated);
        audioEngine.playMarketTrade();
        showStatusToast(i18n[lang].marketCancelledToast);
        await loadMarketListings(marketSortDir);
      } catch (err) {
        setMarketError(err instanceof Error ? err.message : 'Failed to cancel listing.');
        await loadMarketListings(marketSortDir);
      } finally {
        setMarketActionPendingId(null);
      }
    },
    [lang, loadMarketListings, marketSortDir, showStatusToast]
  );

  // === Compute Board Geometry & Tile Cover States ===
  const unitSize = useMemo(() => {
    const uW = (stageSize.width - 14) / levelData.gridCols;
    const uH = (stageSize.height - 20) / levelData.gridRows;
    return Math.max(18, Math.min(31, Math.floor(Math.min(uW, uH))));
  }, [levelData.gridCols, levelData.gridRows, stageSize.height, stageSize.width]);

  const tilePx = unitSize * 2;
  const boardWidthPx = levelData.gridCols * unitSize;
  const boardHeightPx = levelData.gridRows * unitSize;

  const renderedBoardTiles = useMemo(() => {
    const sorted = [...boardTiles].sort((a, b) => {
      if (a.layer !== b.layer) return a.layer - b.layer;
      if (a.row !== b.row) return a.row - b.row;
      return a.col - b.col;
    });
    return sorted.map((tile) => {
      const covered = isTileCovered(tile, boardTiles);
      const playable = !covered && !tile.bound;
      return { tile, covered, playable };
    });
  }, [boardTiles]);

  const flyingIdSet = useMemo(() => new Set(flyingTiles.map((f) => f.id)), [flyingTiles]);
  const effectiveTrayCount = Math.max(0, tray.length - matchingIds.size);
  const isDangerTray = effectiveTrayCount >= 5 && screen === 'PLAYING';
  const isFeverActive = feverRemainingMs > 0 && screen === 'PLAYING';
  const levelName = levelData.config.isEndless
    ? t.endlessNoHeartsTag
    : getLevelDisplayName(levelData.config.level, lang);
  const liveEndlessGold = levelData.config.isEndless
    ? calculateEndlessSurvivalGold(endlessSurvivedMs, endlessWaveBonusGold)
    : 0;

  // Timer formatting & urgency thresholds
  const totalTimeMs = levelData.config.timeLimitSec * 1000;
  const timerRatio = totalTimeMs > 0 ? Math.max(0, Math.min(1, timeRemainingMs / totalTimeMs)) : 0;
  const secondsLeftCeil = Math.ceil(timeRemainingMs / 1000);
  const isTimerWarn = screen === 'PLAYING' && secondsLeftCeil <= 20 && secondsLeftCeil > 10;
  const isTimerCritical = screen === 'PLAYING' && secondsLeftCeil <= 10;
  const formattedTimer = useMemo(() => {
    if (timeRemainingMs <= 10000 && timeRemainingMs > 0) {
      return `${(timeRemainingMs / 1000).toFixed(1)}s`;
    }
    const s = Math.max(0, Math.ceil(timeRemainingMs / 1000));
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }, [timeRemainingMs]);

  // Boss HUD details
  const bossKind = levelData.config.bossKind ?? 'krasue';
  const bossPortraitType: TileType =
    bossKind === 'mirror' ? 'mirror' : bossKind === 'phitakhon' ? 'phitakhon' : 'krasue';
  const bossSkillText =
    bossKind === 'mirror'
      ? t.bossMirrorSkill
      : bossKind === 'phitakhon'
        ? t.bossPhiTaKhonSkill
        : t.bossKrasueSkill;
  const bossHpRatio =
    initialTileCountRef.current > 0
      ? Math.max(0, Math.min(1, boardTiles.length / initialTileCountRef.current))
      : 0;

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#0a0514] flex items-center justify-center">
      {/* Desktop moonlit twilight-plum surround */}
      <div
        className="pointer-events-none fixed inset-0 opacity-65 hidden sm:block"
        style={{
          background:
            'radial-gradient(circle at 50% 28%, rgba(168, 85, 247, 0.22), rgba(225, 29, 72, 0.12) 34%, rgba(16, 9, 28, 0.92) 60%, rgba(10, 5, 20, 1) 85%)',
        }}
      />

      {/* Centered Mobile-First Portrait Frame */}
      <div
        className={`relative w-full max-w-[480px] h-full sm:h-[min(100%,920px)] sm:rounded-[32px] sm:border-2 sm:border-purple-300/20 sm:shadow-[0_0_90px_rgba(109,40,217,0.22),0_24px_80px_rgba(0,0,0,0.9)] bg-[#10091c] overflow-hidden flex flex-col ${
          jumpscareFlash ? 'animate-jumpscare-shake' : ''
        }`}
      >
        {/* Enchanted dark-fantasy Thai shrine backdrop, moonlit mist & twinkling fireflies */}
        <HorrorMistAtmosphere
          variant={
            !isAuthenticatedAndSynced || screen === 'MENU'
              ? 'menu'
              : screen === 'GAME_OVER'
                ? 'gameover'
                : 'game'
          }
          isTimerCritical={isTimerCritical}
          isBossFrozen={screen === 'PLAYING' && levelData.config.isBoss && bossFreezeRemainingMs > 0}
          isFeverActive={isFeverActive}
        />

        {/* === MANDATORY GOOGLE AUTH & CLOUD SYNC GATE === */}
        {!isAuthenticatedAndSynced && !updateAvailable && (
          <AuthGateView
            lang={lang}
            authReady={authReady}
            currentUser={currentUser}
            firebaseReady={firebaseReady}
            isOnline={isOnline}
            cloudSyncing={cloudSyncing}
            cloudSyncError={cloudSyncError}
            authActionPending={authActionPending}
            authError={authError}
            onSetLang={handleSetLang}
            onSignIn={() => void handleGoogleSignIn()}
            onRetrySync={() => {
              if (currentUser) void syncUserFromCloud(currentUser);
            }}
            onSignOut={() => void handleSignOut()}
          />
        )}

        {/* === MAIN MENU SCREEN (CUTE DARK-FANTASY THAI HORROR) === */}
        {isAuthenticatedAndSynced && screen === 'MENU' && (
          <div className="relative z-10 flex-1 min-h-0 overflow-y-auto px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.5rem,calc(env(safe-area-inset-bottom)+0.5rem))]">
            <div className="min-h-full flex flex-col justify-between gap-3">
            <header className="flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleSetLang(lang === 'th' ? 'en' : 'th')}
                  className="min-h-[40px] px-3.5 rounded-2xl bg-[#1a102b]/82 backdrop-blur-md border border-purple-300/25 border-b-[3px] border-b-[#0a0514] text-xs font-bold text-amber-200 hover:border-amber-300/50 active:translate-y-0.5 transition cursor-pointer whitespace-nowrap"
                >
                  {lang === 'th' ? 'ไทย · EN' : 'EN · ไทย'}
                </button>
                <button
                  type="button"
                  onClick={handleToggleMusic}
                  className="min-w-[40px] min-h-[40px] rounded-2xl bg-[#1a102b]/82 backdrop-blur-md border border-purple-300/25 border-b-[3px] border-b-[#0a0514] flex items-center justify-center text-purple-200 hover:border-rose-300/50 active:translate-y-0.5 transition cursor-pointer"
                  aria-label={t.music}
                >
                  <Music
                    className={`w-4 h-4 ${
                      progress.musicEnabled ? 'text-rose-300' : 'text-purple-400/40'
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={handleToggleSfx}
                  className="min-w-[40px] min-h-[40px] rounded-2xl bg-[#1a102b]/82 backdrop-blur-md border border-purple-300/25 border-b-[3px] border-b-[#0a0514] flex items-center justify-center text-purple-200 hover:border-amber-300/50 active:translate-y-0.5 transition cursor-pointer"
                  aria-label={t.sfx}
                >
                  {progress.sfxEnabled ? (
                    <Volume2 className="w-4 h-4 text-amber-300" />
                  ) : (
                    <VolumeX className="w-4 h-4 text-purple-400/40" />
                  )}
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                {!isInstalled && isInstallable && (
                  <button
                    type="button"
                    onClick={() => void install()}
                    className="min-h-[40px] px-3 rounded-2xl bg-[#1a102b]/82 backdrop-blur-md border border-purple-300/25 border-b-[3px] border-b-[#0a0514] text-xs font-semibold text-purple-100 flex items-center gap-1.5 hover:border-amber-300/50 transition cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5 text-amber-300" />
                    <span>{t.installApp}</span>
                  </button>
                )}
                {!isInstalled && !isInstallable && isIOS && (
                  <button
                    type="button"
                    onClick={() => pushScreen('IOS_INSTALL')}
                    className="min-h-[40px] px-3 rounded-2xl bg-[#1a102b]/82 backdrop-blur-md border border-purple-300/25 border-b-[3px] border-b-[#0a0514] text-xs font-semibold text-purple-100 flex items-center gap-1.5 hover:border-amber-300/50 transition cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5 text-amber-300" />
                    <span>{t.installIOS}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => pushScreen('HOW_TO_PLAY')}
                  className="min-w-[40px] min-h-[40px] rounded-2xl bg-[#1a102b]/82 backdrop-blur-md border border-purple-300/25 border-b-[3px] border-b-[#0a0514] flex items-center justify-center text-purple-100 hover:border-amber-300/50 active:translate-y-0.5 transition cursor-pointer"
                  aria-label={t.howToPlay}
                >
                  <BookOpen className="w-4 h-4 text-amber-200" />
                </button>
              </div>
            </header>

            {/* Hero Chibi Spirit Charm Trio & Storybook Title */}
            <div className="my-auto py-2 flex flex-col items-center text-center">
              <div className="relative flex items-end justify-center gap-2.5 mb-3.5">
                {/* Soft moonbeam lavender & rose halo behind chibi mascots */}
                <div
                  className="pointer-events-none absolute -inset-x-12 -inset-y-6 rounded-full opacity-85"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 55%, rgba(244, 114, 182, 0.32), rgba(168, 85, 247, 0.2) 45%, rgba(16, 9, 28, 0) 72%)',
                    filter: 'blur(18px)',
                  }}
                />
                {/* Left Charm: Cute Chibi Phi Ta Khon */}
                <div className="relative w-[62px] h-[68px] rounded-[20px] bg-[#1e1233] border-2 border-purple-300/65 border-b-[5px] border-b-[#0b0516] p-[2px] overflow-hidden shadow-[0_14px_28px_rgba(0,0,0,0.75)] -rotate-8">
                  <img
                    src={CUTE_PHITAKHON_HERO_IMG}
                    alt="Chibi Phi Ta Khon spirit"
                    referrerPolicy="no-referrer"
                    draggable={false}
                    className="w-full h-full object-cover rounded-[16px]"
                  />
                </div>
                {/* Center Hero Charm: Cute Chibi Krasue */}
                <div className="relative w-[86px] h-[94px] rounded-[24px] bg-[#17282b] border-2 border-emerald-300/80 border-b-[6px] border-b-[#081214] p-[2.5px] overflow-hidden shadow-[0_0_38px_rgba(110,231,183,0.42),0_18px_36px_rgba(0,0,0,0.85)] animate-ghost-hover">
                  <img
                    src={CUTE_KRASUE_HERO_IMG}
                    alt="Chibi Krasue ghost girl"
                    referrerPolicy="no-referrer"
                    draggable={false}
                    className="w-full h-full object-cover rounded-[20px]"
                  />
                </div>
                {/* Right Charm: Cute Chibi Spirit Lantern */}
                <div className="relative w-[62px] h-[68px] rounded-[20px] bg-[#1e1233] border-2 border-amber-300/65 border-b-[5px] border-b-[#0b0516] p-[2px] overflow-hidden shadow-[0_14px_28px_rgba(0,0,0,0.75)] rotate-8">
                  <TileIcon type="sanphraphum" className="w-full h-full rounded-[16px]" />
                </div>
              </div>

              <h1
                className="font-display text-[34px] sm:text-4xl font-bold tracking-tight text-amber-50 text-balance leading-tight"
                style={{
                  textShadow:
                    '0 4px 18px rgba(10,5,20,0.96), 0 0 26px rgba(244,114,182,0.42)',
                }}
              >
                {t.appTitle}
              </h1>
              <p className="mt-1 text-sm font-medium text-rose-200/90 tracking-wide drop-shadow-[0_2px_10px_rgba(10,5,20,0.95)]">
                {t.appSubtitle}
              </p>

              {/* Marigold & Moonbeam Ornamental Divider */}
              <div className="mt-3 flex items-center justify-center gap-2">
                <div className="h-px w-12 bg-gradient-to-r from-transparent to-amber-300/75" />
                <span aria-hidden="true" className="w-1.5 h-1.5 rotate-45 bg-amber-300 shadow-[0_0_8px_#fde047]" />
                <div className="h-px w-12 bg-gradient-to-l from-transparent to-amber-300/75" />
              </div>

              {/* Clean unboxed player metadata + 3 Hearts Bar */}
              <div className="mt-3 flex flex-col items-center gap-1.5">
                <div className="flex items-center justify-center gap-2 text-xs text-purple-100/90 tabular-nums flex-wrap drop-shadow-[0_2px_6px_rgba(10,5,20,0.95)]">
                  <span>
                    {t.bestLevel} {progress.highestLevel}
                  </span>
                  <span aria-hidden="true" className="text-purple-300/45">
                    ·
                  </span>
                  <span className="text-amber-300 font-semibold">{progress.totalStars} ★</span>
                  <span aria-hidden="true" className="text-purple-300/45">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
                    <Coins className="w-3.5 h-3.5 text-amber-300" />
                    <span>{progress.spiritCoins}</span>
                  </span>
                  <span aria-hidden="true" className="text-purple-300/45">
                    ·
                  </span>
                  <span className="truncate max-w-[130px]">
                    {progress.displayName || currentUser?.displayName}
                  </span>
                </div>

                {/* 3 Plump Berry Hearts Indicator & Recovery Countdown */}
                <div className="flex items-center justify-center gap-1.5 text-xs tabular-nums">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: MAX_HEARTS }).map((_, idx) => {
                      const filled = idx < heartStatus.hearts;
                      return (
                        <Heart
                          key={idx}
                          className={`w-4 h-4 transition-transform ${
                            filled
                              ? 'text-rose-400 fill-rose-500 drop-shadow-[0_0_8px_rgba(244,63,94,0.75)]'
                              : 'text-purple-900/90 fill-purple-950/60'
                          }`}
                        />
                      );
                    })}
                  </div>
                  <span className="text-purple-100 font-semibold">
                    {heartStatus.hearts}/{MAX_HEARTS}
                  </span>
                  {heartStatus.hearts < MAX_HEARTS && heartStatus.nextHeartInMs > 0 && (
                    <span className="font-mono text-[11px] text-rose-200/90">
                      · {formatRecoveryCountdown(heartStatus.nextHeartInMs)}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Thumb-Zone Actions (Plush Storybook Berry-Crimson & Twilight-Plum Charms) */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => void attemptStartLevel(progress.currentLevel)}
                disabled={isCheckingUpdate}
                className="w-full min-h-[56px] rounded-2xl bg-gradient-to-b from-[#f43f5e] via-[#be123c] to-[#881337] disabled:opacity-80 border border-rose-300/50 border-b-[5px] border-b-[#4c0519] text-amber-50 font-display font-bold text-lg tracking-wide shadow-[0_12px_32px_rgba(190,18,60,0.45),inset_0_1px_0_rgba(255,228,230,0.38)] hover:brightness-110 active:translate-y-0.5 transition cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Flame className="w-5 h-5 text-amber-200 shrink-0 drop-shadow-[0_0_8px_rgba(253,224,71,0.85)]" />
                <span>
                  {isCheckingUpdate
                    ? t.checkingUpdateLabel
                    : progress.currentLevel > 1
                      ? `${t.playContinue} · ${t.level} ${progress.currentLevel}`
                      : t.playStart}
                </span>
                {!isCheckingUpdate && getBossEntryCost(progress.currentLevel) > 0 && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-xl bg-black/30 text-xs font-mono font-extrabold text-amber-200 tabular-nums">
                    <Coins className="w-3.5 h-3.5" />
                    {getBossEntryCost(progress.currentLevel)}
                  </span>
                )}
              </button>

              {/* Daily Cursed Shrine Trigger */}
              <button
                type="button"
                onClick={() => void attemptStartDailyShrine()}
                disabled={isCheckingUpdate}
                className="w-full min-h-[48px] rounded-2xl bg-[#1b112e]/88 backdrop-blur-md hover:bg-[#25173d]/92 border border-purple-300/25 border-b-[4px] border-b-[#0b0516] hover:border-purple-300/45 px-4 text-purple-50 flex items-center justify-between gap-2 transition active:translate-y-0.5 cursor-pointer shadow-[0_8px_22px_rgba(10,5,20,0.55)]"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Calendar className="w-4 h-4 text-fuchsia-300 shrink-0" />
                  <span className="font-semibold text-sm truncate">{t.dailyShrine}</span>
                </div>
                <span className="text-xs font-mono text-purple-200/75 tabular-nums whitespace-nowrap">
                  {progress.dailyBestDate === todayDateKey && progress.dailyBestTimeMs > 0
                    ? `${t.dailyBestLabel}: ${formatDurationMs(progress.dailyBestTimeMs)}`
                    : t.dailyShrineSub}
                </span>
              </button>

              {/* Endless Mode (0 Hearts, 60s Countdown, Gold-Only Farming) */}
              <button
                type="button"
                onClick={() => void attemptStartEndlessMode()}
                disabled={isCheckingUpdate}
                className={`w-full min-h-[48px] rounded-2xl bg-[#211329]/88 backdrop-blur-md hover:bg-[#2c1936]/92 px-4 text-amber-50 flex items-center justify-between gap-2 transition active:translate-y-0.5 cursor-pointer shadow-[0_8px_22px_rgba(10,5,20,0.55)] border-b-[4px] border-b-[#0b0516] ${
                  heartStatus.hearts <= 0
                    ? 'border-2 border-amber-300/90 shadow-[0_0_24px_rgba(251,191,36,0.35)]'
                    : 'border border-amber-300/35 hover:border-amber-300/60'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <InfinityIcon className="w-4 h-4 text-amber-300 shrink-0" />
                  <span className="font-semibold text-sm truncate">{t.endlessMode}</span>
                </div>
                <span className="text-xs font-mono text-amber-200/85 tabular-nums whitespace-nowrap">
                  {t.endlessModeSub}
                </span>
              </button>

              {/* 6 Utility Buttons: Chapters, Bestiary, Inventory, Market, Rankings, Settings */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => pushScreen('CHAPTER_MAP')}
                  className="min-h-[44px] rounded-2xl bg-[#1a102b]/84 backdrop-blur-md hover:bg-[#26183f]/90 border border-purple-300/20 border-b-[3px] border-b-[#0a0514] text-purple-50 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition active:translate-y-0.5 cursor-pointer whitespace-nowrap"
                >
                  <MapIcon className="w-4 h-4 text-emerald-300 shrink-0" />
                  <span className="truncate">{t.chapterMap}</span>
                </button>
                <button
                  type="button"
                  onClick={() => pushScreen('COMPENDIUM')}
                  className="min-h-[44px] rounded-2xl bg-[#1a102b]/84 backdrop-blur-md hover:bg-[#26183f]/90 border border-purple-300/20 border-b-[3px] border-b-[#0a0514] text-purple-50 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition active:translate-y-0.5 cursor-pointer whitespace-nowrap"
                >
                  <Ghost className="w-4 h-4 text-rose-300 shrink-0" />
                  <span className="truncate">{t.compendium}</span>
                </button>
                <button
                  type="button"
                  onClick={() => pushScreen('INVENTORY')}
                  className="min-h-[44px] rounded-2xl bg-[#1a102b]/84 backdrop-blur-md hover:bg-[#26183f]/90 border border-purple-300/20 border-b-[3px] border-b-[#0a0514] text-purple-50 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition active:translate-y-0.5 cursor-pointer whitespace-nowrap"
                >
                  <Package className="w-4 h-4 text-teal-300 shrink-0" />
                  <span className="truncate">{t.inventory}</span>
                </button>
                <button
                  type="button"
                  onClick={handleOpenMarket}
                  className="min-h-[44px] rounded-2xl bg-[#1a102b]/84 backdrop-blur-md hover:bg-[#26183f]/90 border border-purple-300/20 border-b-[3px] border-b-[#0a0514] text-purple-50 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition active:translate-y-0.5 cursor-pointer whitespace-nowrap"
                >
                  <Store className="w-4 h-4 text-amber-300 shrink-0" />
                  <span className="truncate">{t.market}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenLeaderboard('allTime')}
                  className="min-h-[44px] rounded-2xl bg-[#1a102b]/84 backdrop-blur-md hover:bg-[#26183f]/90 border border-purple-300/20 border-b-[3px] border-b-[#0a0514] text-purple-50 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition active:translate-y-0.5 cursor-pointer whitespace-nowrap"
                >
                  <Trophy className="w-4 h-4 text-amber-300 shrink-0" />
                  <span className="truncate">{t.leaderboard}</span>
                </button>
                <button
                  type="button"
                  onClick={() => pushScreen('SETTINGS')}
                  className="min-h-[44px] rounded-2xl bg-[#1a102b]/84 backdrop-blur-md hover:bg-[#26183f]/90 border border-purple-300/20 border-b-[3px] border-b-[#0a0514] text-purple-50 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition active:translate-y-0.5 cursor-pointer whitespace-nowrap"
                >
                  <Settings className="w-4 h-4 text-purple-300 shrink-0" />
                  <span className="truncate">{t.settings}</span>
                </button>
              </div>
            </div>
            </div>
          </div>
        )}

        {/* === PORTRAIT FORCE UPDATE GATE === */}
        {updateAvailable && (!isAuthenticatedAndSynced || screen !== 'PLAYING') && (
          <ForceUpdateView
            lang={lang}
            isUpdating={isApplyingUpdate}
            onUpdateNow={() => void applyUpdate()}
          />
        )}

        {/* === PORTRAIT SPIRIT MARKET SCREEN === */}
        {isAuthenticatedAndSynced && !(updateAvailable && screen !== 'PLAYING') && screen === 'MARKET' && (
          <SpiritMarket
            lang={lang}
            progress={progress}
            listings={marketListings}
            sortDir={marketSortDir}
            loading={marketLoading}
            actionPendingId={marketActionPendingId}
            error={marketError}
            isOnline={isOnline}
            currentUser={currentUser}
            onChangeSort={handleChangeMarketSort}
            onRefresh={() => void loadMarketListings(marketSortDir)}
            onBuyListing={handleBuyMarketListing}
            onCreateListing={handleCreateMarketListing}
            onCancelListing={handleCancelMarketListing}
            onBack={popScreen}
          />
        )}

        {/* === IN-GAME HUD & BOARD === */}
        {isAuthenticatedAndSynced && screen === 'PLAYING' && (
          <div className="relative z-10 flex-1 min-h-0 overflow-hidden flex flex-col justify-between pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(1rem,calc(env(safe-area-inset-bottom)+0.25rem))]">
            {/* Compact Top HUD Bar */}
            <header className="px-3 h-12 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 flex-1 min-w-0 overflow-hidden">
                <button
                  type="button"
                  onClick={() => resetToScreen('MENU')}
                  className="min-w-[40px] min-h-[40px] rounded-2xl bg-[#1a102b]/85 border border-purple-300/25 border-b-[3px] border-b-[#0a0514] flex items-center justify-center text-purple-100 hover:border-amber-300/50 transition cursor-pointer shrink-0"
                  aria-label={t.menu}
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <div className="flex-1 min-w-0 overflow-hidden">
                  <div className="flex items-center gap-1.5 text-sm font-bold text-amber-50 leading-tight tabular-nums min-w-0">
                    {levelData.config.isEndless ? (
                      <InfinityIcon className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    ) : levelData.config.isDaily ? (
                      <Calendar className="w-3.5 h-3.5 text-fuchsia-300 shrink-0" />
                    ) : levelData.config.isBoss ? (
                      <Crown className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    ) : null}
                    <span className="truncate font-display">
                      {levelData.config.isEndless
                        ? `${t.endlessWaveLabel} ${levelData.config.endlessWave ?? levelData.config.level}`
                        : levelData.config.isDaily
                          ? t.dailyShrine
                          : `${t.level} ${levelData.config.level}`}
                    </span>
                    <span aria-hidden="true" className="text-purple-300/45 shrink-0">
                      ·
                    </span>
                    <span className="text-xs font-medium text-purple-200/80 whitespace-nowrap shrink-0">
                      {boardTiles.length} {t.tilesLeft}
                    </span>
                  </div>
                  <div
                    className={`text-[11px] truncate leading-tight ${
                      levelData.config.isEndless
                        ? 'text-amber-300 font-semibold'
                        : levelData.config.isDaily
                          ? 'text-fuchsia-300 font-semibold'
                          : levelData.config.isBoss
                            ? 'text-rose-300 font-semibold'
                            : 'text-amber-200/80'
                    }`}
                  >
                    {levelName}
                  </div>
                </div>
              </div>

              {/* Hearts (or Live Farmed Gold in Endless) & Settings */}
              <div className="flex items-center gap-1.5 shrink-0">
                {levelData.config.isEndless ? (
                  <div
                    className="min-h-[38px] px-2.5 rounded-2xl bg-[#261731]/88 border border-amber-300/45 flex items-center gap-1 text-xs font-mono font-bold text-amber-300 tabular-nums"
                    aria-label={t.endlessGoldLabel}
                  >
                    <Coins className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    <span>+{liveEndlessGold}</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => pushScreen('INVENTORY')}
                    className="min-h-[38px] px-2.5 rounded-2xl bg-[#1a102b]/85 border border-purple-300/25 border-b-[3px] border-b-[#0a0514] flex items-center gap-1 text-xs font-mono font-bold text-rose-200 hover:border-rose-300/55 transition cursor-pointer tabular-nums"
                    aria-label={t.heartsLabel}
                  >
                    <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-500" />
                    <span>{heartStatus.hearts}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => pushScreen('SETTINGS')}
                  className="min-w-[38px] min-h-[38px] rounded-2xl bg-[#1a102b]/85 border border-purple-300/25 border-b-[3px] border-b-[#0a0514] flex items-center justify-center text-purple-100 hover:border-amber-300/50 transition cursor-pointer"
                  aria-label={t.settings}
                >
                  <Settings className="w-4 h-4" />
                </button>
              </div>
            </header>

            {/* === RITUAL CANDLE TIMER & LIVE COMBO / FEVER HUD (Fixed Height to Prevent Board Reflow) === */}
            <div
              className={`relative px-3 pt-0.5 pb-1 flex items-center gap-2 shrink-0 ${
                levelData.config.isBoss ? 'h-[66px]' : 'h-[52px]'
              }`}
            >
              <div
                key={freezeSnapKey}
                className={`relative flex-1 flex flex-col justify-center gap-1 px-3 h-full rounded-2xl border transition-colors ${
                  levelData.config.isBoss && bossFreezeRemainingMs > 0
                    ? 'bg-[#10293a]/90 border-cyan-300/75 shadow-[0_0_20px_rgba(103,232,249,0.34)] animate-freeze-snap'
                    : isTimerCritical
                      ? 'bg-[#361124]/90 border-rose-400/75 shadow-[0_0_18px_rgba(244,63,94,0.32)]'
                      : levelData.config.isBoss
                        ? 'bg-[#2a1129]/92 border-rose-400/55 shadow-[0_0_16px_rgba(244,63,94,0.24)]'
                        : isTimerWarn
                          ? 'bg-[#2b1a23]/88 border-amber-300/55'
                          : 'bg-[#1a102b]/88 border-purple-300/25'
                }`}
              >
                <div className="flex items-center gap-2">
                  <RitualCandle
                    ratio={timerRatio}
                    urgent={isTimerCritical}
                    frozen={levelData.config.isBoss && bossFreezeRemainingMs > 0}
                  />
                  <div
                    className={`flex items-center gap-1 shrink-0 font-mono text-xs font-bold tabular-nums ${
                      levelData.config.isBoss && bossFreezeRemainingMs > 0
                        ? 'text-cyan-200'
                        : isTimerCritical
                          ? 'text-rose-200 animate-timer-critical'
                          : isTimerWarn
                            ? 'text-amber-200'
                            : 'text-purple-50'
                    }`}
                  >
                    {levelData.config.isBoss && bossFreezeRemainingMs > 0 && (
                      <Snowflake className="w-3.5 h-3.5 text-cyan-300" />
                    )}
                    <span>{formattedTimer}</span>
                    {isTimerCritical && !(levelData.config.isBoss && bossFreezeRemainingMs > 0) && (
                      <span className="text-[10px] font-sans font-bold text-rose-300 ml-0.5 whitespace-nowrap">
                        {t.timeUrgent}
                      </span>
                    )}
                  </div>

                  <div className="flex-1 h-2.5 rounded-full bg-[#0d0718]/90 overflow-hidden border border-purple-300/15 relative">
                    <div
                      className={`h-full w-full rounded-full ${
                        levelData.config.isBoss && bossFreezeRemainingMs > 0
                          ? 'bg-gradient-to-r from-cyan-300 via-sky-200 to-teal-300 shadow-[0_0_12px_rgba(103,232,249,0.85)]'
                          : isTimerCritical
                            ? 'bg-gradient-to-r from-rose-500 to-pink-300 shadow-[0_0_10px_rgba(244,63,94,0.8)]'
                            : levelData.config.isBoss
                              ? 'bg-gradient-to-r from-rose-500 via-fuchsia-400 to-amber-300 animate-boss-drain'
                              : isTimerWarn
                                ? 'bg-gradient-to-r from-amber-500 to-yellow-300'
                                : 'bg-gradient-to-r from-emerald-300 via-teal-300 to-amber-200'
                      }`}
                      style={{
                        transformOrigin: 'left center',
                        transform: `scaleX(${timerRatio})`,
                      }}
                    />
                  </div>
                </div>

                {levelData.config.isBoss && (
                  <div className="flex items-center justify-between gap-2 text-[10px] leading-none tabular-nums">
                    {bossFreezeRemainingMs > 0 ? (
                      <>
                        <span className="flex items-center gap-1 font-bold text-cyan-200 whitespace-nowrap">
                          <Shield className="w-3 h-3 text-cyan-300" />
                          <span>
                            {t.bossFrozenLabel} · {t.bossProtectedTag}
                          </span>
                        </span>
                        <span className="font-mono font-bold text-cyan-300">
                          {(bossFreezeRemainingMs / 1000).toFixed(1)}s
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="font-semibold text-rose-300 whitespace-nowrap">
                          {t.bossDrainLabel} x{levelData.config.bossDrainMultiplier}
                        </span>
                        <span className="text-purple-200/75 whitespace-nowrap">
                          +{levelData.config.matchTimeBonusSec.toFixed(1)}s / Match
                        </span>
                      </>
                    )}
                  </div>
                )}

                {timeGainPopups.map((tg) => (
                  <span
                    key={tg.id}
                    className="pointer-events-none absolute -top-3 right-2 font-mono text-xs font-extrabold text-emerald-300 drop-shadow-[0_2px_8px_rgba(16,185,129,0.9)] animate-time-gain"
                  >
                    {tg.text}
                  </span>
                ))}
              </div>

              {/* Fixed-Width Combo & Fever Slot */}
              <div
                className={`shrink-0 h-full w-[76px] px-2 py-1 rounded-2xl border flex flex-col items-center justify-center transition-colors ${
                  activeCombo >= 5
                    ? 'bg-[#362211]/90 border-amber-300/85 shadow-[0_0_18px_rgba(253,224,71,0.45)]'
                    : activeCombo >= 4
                      ? 'bg-[#381327]/88 border-rose-300/80 shadow-[0_0_18px_rgba(244,63,94,0.4)]'
                      : activeCombo === 3
                        ? 'bg-[#331a18]/88 border-orange-300/75 shadow-[0_0_16px_rgba(251,146,60,0.35)]'
                        : activeCombo === 2
                          ? 'bg-[#2e1e15]/88 border-amber-300/70 shadow-[0_0_14px_rgba(251,191,36,0.3)]'
                          : activeCombo >= 1
                            ? 'bg-[#122a36]/85 border-teal-300/60 shadow-[0_0_12px_rgba(94,234,212,0.24)]'
                            : 'bg-[#1a102b]/80 border-purple-300/20'
                }`}
              >
                <div
                  key={comboAnimKey}
                  className={`flex items-center justify-center gap-1 leading-none ${
                    activeCombo >= 1 ? 'animate-combo-pop' : ''
                  }`}
                >
                  {isFeverActive ? (
                    <Zap className="w-3.5 h-3.5 text-amber-300 fill-amber-300 shrink-0" />
                  ) : (
                    <Flame
                      className={`w-3.5 h-3.5 shrink-0 ${
                        activeCombo >= 5
                          ? 'text-amber-300'
                          : activeCombo >= 4
                            ? 'text-rose-300'
                            : activeCombo === 3
                              ? 'text-orange-300'
                              : activeCombo === 2
                                ? 'text-amber-300'
                                : activeCombo >= 1
                                  ? 'text-teal-300'
                                  : 'text-purple-400/45'
                      }`}
                    />
                  )}
                  <span
                    className={`font-display text-sm font-bold tracking-wide tabular-nums ${
                      activeCombo >= 1 ? 'text-amber-50' : 'text-purple-300/55'
                    }`}
                  >
                    x{activeCombo}
                  </span>
                </div>

                {isFeverActive ? (
                  <span className="mt-0.5 text-[9px] font-bold tracking-wider uppercase text-amber-300 leading-none">
                    {t.feverLabel}
                  </span>
                ) : (
                  <div className="mt-1 w-full h-1.5 rounded-full bg-[#0d0718]/75 overflow-hidden">
                    {activeCombo >= 1 && (
                      <div
                        key={comboAnimKey}
                        className={`h-full w-full rounded-full animate-combo-fuse ${
                          activeCombo >= 5
                            ? 'bg-amber-300'
                            : activeCombo >= 4
                              ? 'bg-rose-400'
                              : activeCombo === 3
                                ? 'bg-orange-300'
                                : activeCombo === 2
                                  ? 'bg-amber-300'
                                  : 'bg-teal-300'
                        }`}
                      />
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Boss Portrait & Phase Strip (on Boss stages - Fixed Height) */}
            {levelData.config.isBoss && (
              <div className="mx-3 mb-1 px-2.5 h-[56px] rounded-2xl bg-[#271026]/92 border border-rose-400/45 flex items-center gap-2.5 shrink-0 shadow-[0_8px_20px_rgba(0,0,0,0.45)]">
                <div className="w-10 h-10 rounded-xl bg-[#12081e] border-2 border-rose-300/65 p-[1.5px] overflow-hidden shrink-0">
                  {bossPortraitType === 'krasue' ? (
                    <img
                      src={CUTE_KRASUE_HERO_IMG}
                      alt={levelName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover rounded-[8px]"
                    />
                  ) : bossPortraitType === 'phitakhon' ? (
                    <img
                      src={CUTE_PHITAKHON_HERO_IMG}
                      alt={levelName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover rounded-[8px]"
                    />
                  ) : (
                    <TileIcon type={bossPortraitType} className="w-full h-full rounded-[8px]" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 text-[11px] leading-tight">
                    <span className="font-bold text-rose-200 truncate">{levelName}</span>
                    {bossEnragedPhase >= 1 && (
                      <span className="font-bold text-amber-300 whitespace-nowrap">
                        {bossEnragedPhase >= 2 ? t.bossPhaseEnraged : t.bossPhaseWeakening}
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 flex items-center gap-2">
                    <div className="flex-1 h-2 rounded-full bg-[#12081e] overflow-hidden border border-rose-300/15">
                      <div
                        className="h-full w-full rounded-full bg-gradient-to-r from-rose-500 via-pink-400 to-amber-300 transition-transform duration-200"
                        style={{
                          transformOrigin: 'left center',
                          transform: `scaleX(${bossHpRatio})`,
                        }}
                      />
                    </div>
                    <span className="text-[10px] font-mono text-purple-200/80 tabular-nums whitespace-nowrap">
                      {boardTiles.length}
                    </span>
                  </div>
                  <div className="text-[10px] text-purple-200/75 truncate mt-0.5 leading-tight">
                    {bossSkillText}
                  </div>
                </div>
              </div>
            )}

            {/* === LAYERED PUZZLE BOARD STAGE === */}
            <main
              ref={boardStageRef}
              className="relative flex-1 min-h-0 w-full flex items-center justify-center overflow-hidden px-2 py-1"
            >
              {/* Floating Non-Shifting Banners & Event Toasts */}
              {(mechanicBanner || eventToast) && (
                <div className="pointer-events-none absolute top-1.5 left-3 right-3 z-30 flex flex-col items-center gap-1.5">
                  {mechanicBanner && (
                    <div
                      className={`w-full px-3.5 py-2.5 rounded-2xl border text-xs text-purple-50 backdrop-blur-md shadow-[0_10px_28px_rgba(10,5,20,0.7)] ${
                        mechanicBanner === 'boss'
                          ? 'bg-[#361026]/94 border-rose-300/60 shadow-[0_0_24px_rgba(244,63,94,0.34)] animate-boss-slam'
                          : 'bg-[#201336]/94 border-amber-300/45 animate-fade-in'
                      }`}
                    >
                      <span
                        className={`font-bold mr-1.5 ${
                          mechanicBanner === 'boss' ? 'text-rose-200' : 'text-amber-300'
                        }`}
                      >
                        {mechanicBanner === 'boss'
                          ? `${t.bossLevel} (${t.level} ${levelData.config.level})`
                          : mechanicBanner === 'cursed'
                            ? t.cursedTitle
                            : mechanicBanner === 'saiSin'
                              ? t.saiSinTitle
                              : t.shadowTitle}
                        :
                      </span>
                      <span className="text-purple-100">
                        {mechanicBanner === 'boss'
                          ? t.bossIntroTip
                          : mechanicBanner === 'cursed'
                            ? t.cursedDesc
                            : mechanicBanner === 'saiSin'
                              ? t.saiSinDesc
                              : t.shadowDesc}
                      </span>
                    </div>
                  )}

                  {eventToast && (
                    <div className="px-3.5 py-1.5 rounded-2xl bg-[#25163e]/95 border border-amber-300/50 text-[11px] font-semibold text-amber-200 shadow-lg backdrop-blur-sm animate-fade-in">
                      {eventToast}
                    </div>
                  )}
                </div>
              )}

              {/* Drifting Moonlit Shrine Mist */}
              <div
                className="pointer-events-none absolute inset-0 animate-mist-drift"
                style={{
                  background:
                    'radial-gradient(ellipse at 26% 74%, rgba(216, 180, 254, 0.14), transparent 60%), radial-gradient(ellipse at 74% 32%, rgba(244, 114, 182, 0.1), transparent 58%)',
                }}
              />

              <div
                className={`relative ${isSwirling ? 'animate-spirit-swirl' : ''} ${
                  isShaking ? 'animate-micro-shake' : ''
                }`}
                style={{
                  width: `${boardWidthPx}px`,
                  height: `${boardHeightPx}px`,
                }}
              >
                {renderedBoardTiles.map(({ tile, covered, playable }) => {
                  const isHiddenShadow = tile.shadow && !tile.revealed;
                  const displayType = !isHiddenShadow && tile.mirageType ? tile.mirageType : tile.type;
                  const accent = TILE_ACCENT_COLORS[displayType];
                  const isUnbinding = unboundFlashIds.has(tile.id);
                  const isRevealing = revealedFlashIds.has(tile.id);
                  const isShroudedFlash = shroudedFlashIds.has(tile.id);
                  const isSwappedFlash = swappedFlashIds.has(tile.id);
                  const isCursedActive = tile.cursed && !isHiddenShadow;
                  const isMirageActive = Boolean(tile.mirageType) && !isHiddenShadow;

                  return (
                    <button
                      key={tile.id}
                      ref={(el) => {
                        if (el) tileDomRefs.current.set(tile.id, el);
                        else tileDomRefs.current.delete(tile.id);
                      }}
                      type="button"
                      onClick={() => handleTileTap(tile)}
                      disabled={!playable}
                      aria-label={isHiddenShadow ? t.shadowTitle : t.tiles[displayType]}
                      className={`absolute rounded-[15px] flex items-center justify-center transition-[transform,filter,opacity] duration-150 select-none ${
                        playable
                          ? 'cursor-pointer hover:-translate-y-0.5 active:scale-95 hover:brightness-110'
                          : 'cursor-default'
                      } ${isRevealing ? 'animate-shadow-unveil' : ''} ${
                        isEnteringBoard ? 'animate-tile-enter' : ''
                      } ${isCursedActive && playable ? 'animate-cursed-pulse' : ''}`}
                      style={{
                        width: `${tilePx - 2}px`,
                        height: `${tilePx + 3}px`,
                        left: `${tile.col * unitSize + 1}px`,
                        top: `${tile.row * unitSize - tile.layer * 3.5}px`,
                        zIndex: tile.layer * 100 + tile.row,
                        background: isHiddenShadow
                          ? 'linear-gradient(180deg, #25153b 0%, #12091f 100%)'
                          : isCursedActive
                            ? 'linear-gradient(180deg, #4c1129 0%, #240818 65%, #14050f 100%)'
                            : `linear-gradient(180deg, ${accent.bgTop} 0%, ${accent.bgBottom} 100%)`,
                        borderTop: isHiddenShadow
                          ? '2px solid rgba(192,132,252,0.55)'
                          : isCursedActive
                            ? '2px solid rgba(251,113,133,0.98)'
                            : isMirageActive && playable
                              ? '2px solid rgba(192,132,252,0.98)'
                              : playable
                                ? `2px solid ${accent.rim}`
                                : '1.5px solid rgba(192,132,252,0.22)',
                        borderLeft: isHiddenShadow
                          ? '2px solid rgba(168,85,247,0.4)'
                          : isCursedActive
                            ? '2px solid rgba(244,63,94,0.88)'
                            : playable
                              ? `2px solid ${accent.rim}`
                              : '1px solid rgba(168,85,247,0.16)',
                        borderRight: isHiddenShadow
                          ? '2px solid rgba(168,85,247,0.4)'
                          : isCursedActive
                            ? '2px solid rgba(244,63,94,0.88)'
                            : playable
                              ? `2px solid ${accent.rim}`
                              : '1px solid rgba(168,85,247,0.16)',
                        borderBottom: isHiddenShadow
                          ? '5px solid #090412'
                          : isCursedActive
                            ? '5px solid #881337'
                            : playable
                              ? `5px solid ${accent.edgeBottom}`
                              : '4px solid #090412',
                        boxShadow: playable
                          ? `0 7px 14px rgba(8,4,16,0.84), 0 0 10px ${accent.glow}`
                          : '0 4px 10px rgba(8,4,16,0.75)',
                        filter: covered
                          ? 'brightness(0.42) saturate(0.5)'
                          : tile.bound
                            ? 'brightness(0.76)'
                            : 'none',
                      }}
                    >
                      <div className="w-full h-full p-[2px] flex items-center justify-center relative overflow-hidden rounded-[12px]">
                        {isHiddenShadow ? (
                          <ShadowSpiritFace className="w-full h-full rounded-[10px]" />
                        ) : (
                          <TileIcon
                            type={displayType}
                            className="w-full h-full rounded-[10px]"
                          />
                        )}

                        {/* Cursed Tile Countdown Badge */}
                        {isCursedActive && (
                          <span className="pointer-events-none absolute top-0.5 right-0.5 px-1.5 rounded-md bg-rose-500 text-[9px] font-mono font-extrabold text-white leading-tight shadow">
                            {Math.max(1, Math.ceil(tile.cursedMs / 1000))}
                          </span>
                        )}

                        {/* Mirage Cracked-Mirror Overlay */}
                        {isMirageActive && (
                          <svg
                            viewBox="0 0 60 64"
                            className="pointer-events-none absolute inset-0 w-full h-full"
                            fill="none"
                            aria-hidden="true"
                          >
                            <path
                              d="M10 4 L28 24 L18 42 L34 60 M48 8 L30 28 L44 48"
                              stroke="#3b0764"
                              strokeWidth="3.2"
                              strokeLinecap="round"
                              opacity="0.78"
                            />
                            <path
                              d="M10 4 L28 24 L18 42 L34 60 M48 8 L30 28 L44 48"
                              stroke="#f5d0fe"
                              strokeWidth="1.7"
                              strokeLinecap="round"
                              opacity="0.95"
                            />
                            <circle cx="14" cy="14" r="3" fill="#a855f7" stroke="#f5d0fe" strokeWidth="1" />
                          </svg>
                        )}

                        {/* Sai Sin Sacred White Ribbon & Charm Knot Overlay */}
                        {tile.bound && (
                          <svg
                            viewBox="0 0 60 64"
                            className="pointer-events-none absolute inset-0 w-full h-full"
                            fill="none"
                            aria-hidden="true"
                          >
                            <path
                              d="M3 10 L57 54 M57 10 L3 54"
                              stroke="#2e1065"
                              strokeWidth="6.2"
                              strokeLinecap="round"
                              opacity="0.72"
                            />
                            <path
                              d="M3 10 L57 54 M57 10 L3 54"
                              stroke="#fffbeb"
                              strokeWidth="3.6"
                              strokeLinecap="round"
                              opacity="0.98"
                            />
                            <path
                              d="M3 10 L57 54 M57 10 L3 54"
                              stroke="#dc2626"
                              strokeWidth="1.4"
                              strokeDasharray="4 4"
                              opacity="0.92"
                            />
                            <circle cx="30" cy="32" r="6.2" fill="#fef3c7" stroke="#b91c1c" strokeWidth="2" />
                            <circle cx="30" cy="32" r="2.2" fill="#dc2626" />
                          </svg>
                        )}

                        {isUnbinding && (
                          <div className="pointer-events-none absolute inset-0 rounded-[10px] border-2 border-amber-200 bg-amber-100/30 animate-unbind-flash" />
                        )}
                        {isShroudedFlash && (
                          <div className="pointer-events-none absolute inset-0 rounded-[10px] border-2 border-purple-300 bg-purple-600/35 animate-unbind-flash" />
                        )}
                        {isSwappedFlash && (
                          <div className="pointer-events-none absolute inset-0 rounded-[10px] border-2 border-teal-200 bg-teal-300/25 animate-unbind-flash" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </main>

            {/* === BOTTOM THUMB ZONE: 7-SLOT OFFERING SHELF + 4 CHIBI CHARM ACTIONS === */}
            <footer className="px-3 pt-1 space-y-2 shrink-0">
              <div className="h-4 flex items-center justify-between px-1.5 text-[11px] tabular-nums">
                <span className={isDangerTray ? 'text-rose-300 font-bold' : 'text-purple-200/60'}>
                  {isDangerTray ? `⚠ ${t.dangerWarning}` : ''}
                </span>
                <span className={isDangerTray ? 'text-rose-300 font-bold' : 'text-purple-200/65'}>
                  {effectiveTrayCount}/{MAX_TRAY_SLOTS}
                </span>
              </div>

              {/* 7-Slot Enchanted Thai Offering Shelf */}
              <div
                className={`relative rounded-[22px] bg-[#1a102b]/95 p-2 border-2 border-b-[5px] border-b-[#0b0516] transition-colors ${
                  isDangerTray
                    ? 'animate-danger-pulse border-rose-400'
                    : isFeverActive
                      ? 'animate-fever-glow border-amber-300'
                      : 'border-amber-300/35 shadow-[inset_0_2px_12px_rgba(8,4,16,0.75),0_10px_24px_rgba(8,4,16,0.65)]'
                }`}
              >
                <div className="relative grid grid-cols-7 gap-1">
                  {Array.from({ length: MAX_TRAY_SLOTS }).map((_, idx) => (
                    <div
                      key={idx}
                      ref={(el) => {
                        traySlotRefs.current[idx] = el;
                      }}
                      className="aspect-[1/1.08] rounded-xl bg-[#0e071a] border border-purple-300/15 shadow-[inset_0_2px_6px_rgba(0,0,0,0.85)]"
                    />
                  ))}

                  <div className="pointer-events-none absolute inset-0">
                    {tray.map((item, idx) => {
                      const isFlying = flyingIdSet.has(item.id);
                      const isMatching = matchingIds.has(item.id);
                      const accent = TILE_ACCENT_COLORS[item.type];
                      return (
                        <div
                          key={item.id}
                          className="absolute top-0 bottom-0 p-[1.5px] transition-transform duration-[160ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
                          style={{
                            width: `calc((100% + 4px) / 7)`,
                            left: '-2px',
                            transform: `translate3d(${idx * 100}%, 0, 0)`,
                            opacity: isFlying ? 0 : 1,
                          }}
                        >
                          <div
                            className={`w-full h-full rounded-xl p-[1.5px] overflow-hidden flex items-center justify-center ${
                              isMatching ? 'animate-match-flash' : ''
                            }`}
                            style={{
                              background: `linear-gradient(180deg, ${accent.bgTop} 0%, ${accent.bgBottom} 100%)`,
                              borderTop: `2px solid ${accent.rim}`,
                              borderLeft: `1.5px solid ${accent.rim}`,
                              borderRight: `1.5px solid ${accent.rim}`,
                              borderBottom: `3.5px solid ${accent.edgeBottom}`,
                              boxShadow: isMatching
                                ? `0 0 22px ${accent.rim}, 0 0 14px #f9a8d4`
                                : `0 4px 10px rgba(8,4,16,0.82), 0 0 6px ${accent.glow}`,
                            }}
                          >
                            <TileIcon type={item.type} className="w-full h-full rounded-[8px]" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 4-Column Cute Dark-Fantasy Power-Ups & 8th Spirit Pocket */}
              <div className="grid grid-cols-4 gap-1.5">
                <button
                  type="button"
                  onClick={handleRewind}
                  disabled={progress.rewindCount <= 0 || tray.length === 0 || screen !== 'PLAYING'}
                  className="min-h-[58px] rounded-2xl bg-[#1d1230] hover:bg-[#281942] disabled:opacity-40 disabled:cursor-not-allowed border border-amber-300/35 border-b-[4px] border-b-[#0b0516] px-1.5 py-1 flex flex-col items-center justify-center gap-0.5 active:translate-y-0.5 transition cursor-pointer"
                >
                  <div className="flex items-center gap-1.5 text-amber-300">
                    <ItemIcon itemId="rewind" className="w-7 h-7 rounded-xl border border-amber-300/45 shrink-0" />
                    <span className="font-mono text-xs font-extrabold tabular-nums">
                      {progress.rewindCount}
                    </span>
                  </div>
                  <span className="text-[10px] font-semibold text-purple-100 whitespace-nowrap truncate max-w-full">
                    {t.rewind}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleShuffle}
                  disabled={
                    progress.shuffleCount <= 0 || boardTiles.length < 2 || screen !== 'PLAYING'
                  }
                  className="min-h-[58px] rounded-2xl bg-[#1d1230] hover:bg-[#281942] disabled:opacity-40 disabled:cursor-not-allowed border border-cyan-300/35 border-b-[4px] border-b-[#0b0516] px-1.5 py-1 flex flex-col items-center justify-center gap-0.5 active:translate-y-0.5 transition cursor-pointer"
                >
                  <div className="flex items-center gap-1.5 text-cyan-200">
                    <ItemIcon itemId="shuffle" className="w-7 h-7 rounded-xl border border-cyan-300/45 shrink-0" />
                    <span className="font-mono text-xs font-extrabold tabular-nums">
                      {progress.shuffleCount}
                    </span>
                  </div>
                  <span className="text-[10px] font-semibold text-purple-100 whitespace-nowrap truncate max-w-full">
                    {t.spiritWind}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleThirdEye}
                  disabled={progress.thirdEyeCount <= 0 || !canUseThirdEye || screen !== 'PLAYING'}
                  className="min-h-[58px] rounded-2xl bg-[#1d1230] hover:bg-[#281942] disabled:opacity-40 disabled:cursor-not-allowed border border-purple-300/40 border-b-[4px] border-b-[#0b0516] px-1.5 py-1 flex flex-col items-center justify-center gap-0.5 active:translate-y-0.5 transition cursor-pointer"
                >
                  <div className="flex items-center gap-1.5 text-purple-200">
                    <ItemIcon itemId="thirdEye" className="w-7 h-7 rounded-xl border border-purple-300/50 shrink-0" />
                    <span className="font-mono text-xs font-extrabold tabular-nums">
                      {progress.thirdEyeCount}
                    </span>
                  </div>
                  <span className="text-[10px] font-semibold text-purple-100 whitespace-nowrap truncate max-w-full">
                    {t.thirdEye}
                  </span>
                </button>

                {/* 8th Spirit Pocket */}
                <button
                  type="button"
                  onClick={handlePocketToggle}
                  disabled={
                    screen !== 'PLAYING' ||
                    (pocketTile === null && (progress.pocketCount <= 0 || tray.length === 0)) ||
                    (pocketTile !== null && tray.length >= MAX_TRAY_SLOTS)
                  }
                  className={`min-h-[58px] rounded-2xl px-1.5 py-1 flex flex-col items-center justify-center gap-0.5 active:translate-y-0.5 transition cursor-pointer border border-b-[4px] border-b-[#0b0516] disabled:opacity-40 disabled:cursor-not-allowed ${
                    pocketTile !== null
                      ? 'bg-[#10322b] hover:bg-[#154239] border-emerald-300/75 shadow-[0_0_16px_rgba(110,231,183,0.34)]'
                      : 'bg-[#1d1230] hover:bg-[#281942] border-emerald-300/35'
                  }`}
                >
                  {pocketTile !== null ? (
                    <>
                      <div
                        className="w-8 h-8 rounded-xl overflow-hidden flex items-center justify-center p-[1px]"
                        style={{
                          background: `linear-gradient(180deg, ${TILE_ACCENT_COLORS[pocketTile.type].bgTop} 0%, ${TILE_ACCENT_COLORS[pocketTile.type].bgBottom} 100%)`,
                          borderTop: `1.5px solid ${TILE_ACCENT_COLORS[pocketTile.type].rim}`,
                          borderLeft: `1.5px solid ${TILE_ACCENT_COLORS[pocketTile.type].rim}`,
                          borderRight: `1.5px solid ${TILE_ACCENT_COLORS[pocketTile.type].rim}`,
                          borderBottom: `2.5px solid ${TILE_ACCENT_COLORS[pocketTile.type].edgeBottom}`,
                        }}
                      >
                        <TileIcon type={pocketTile.type} className="w-full h-full rounded-[7px]" />
                      </div>
                      <span className="text-[10px] font-bold text-emerald-200 whitespace-nowrap truncate max-w-full">
                        {t.pocketReleaseHint}
                      </span>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center gap-1.5 text-emerald-300">
                        <ItemIcon itemId="pocket" className="w-7 h-7 rounded-xl border border-emerald-300/45 shrink-0" />
                        <span className="font-mono text-xs font-extrabold tabular-nums">
                          {progress.pocketCount}
                        </span>
                      </div>
                      <span className="text-[10px] font-semibold text-purple-100 whitespace-nowrap truncate max-w-full">
                        {t.spiritPocket}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </footer>
          </div>
        )}

        {/* === CUTE-SPOOKY JUMPSCARE HORROR FLASH OVERLAY === */}
        {jumpscareFlash && (
          <div
            key={jumpscareFlash.key}
            className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center animate-jumpscare-overlay"
            style={{
              background:
                'radial-gradient(circle at center, rgba(225,29,72,0.48) 0%, rgba(16,8,28,0.9) 68%)',
            }}
          >
            <div className="w-56 h-56 rounded-full overflow-hidden flex items-center justify-center shadow-[0_0_80px_rgba(244,63,94,0.8)] border-4 border-rose-300/65 bg-[#1a0f2c]">
              {jumpscareFlash.kind === 'krasue' ? (
                <img
                  src={CUTE_KRASUE_HERO_IMG}
                  alt="Krasue"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover scale-105"
                />
              ) : jumpscareFlash.kind === 'phitakhon' ? (
                <img
                  src={CUTE_PHITAKHON_HERO_IMG}
                  alt="Phi Ta Khon"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover scale-105"
                />
              ) : (
                <TileIcon
                  type={jumpscareFlash.kind}
                  className="w-full h-full scale-105"
                />
              )}
            </div>
          </div>
        )}

        {/* === FIXED ANIMATION OVERLAYS === */}
        <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
          {flyingTiles.map((f) => {
            const accent = TILE_ACCENT_COLORS[f.type];
            return (
              <div
                key={f.id}
                className="fixed rounded-[15px] p-[2px] overflow-hidden flex items-center justify-center animate-tile-fly"
                style={
                  {
                    left: `${f.startX}px`,
                    top: `${f.startY}px`,
                    width: `${f.width}px`,
                    height: `${f.height}px`,
                    background: `linear-gradient(180deg, ${accent.bgTop} 0%, ${accent.bgBottom} 100%)`,
                    borderTop: `2px solid ${accent.rim}`,
                    borderLeft: `2px solid ${accent.rim}`,
                    borderRight: `2px solid ${accent.rim}`,
                    borderBottom: `4px solid ${accent.edgeBottom}`,
                    boxShadow: `0 12px 24px rgba(8,4,16,0.88), 0 0 14px ${accent.glow}`,
                    '--dx': `${f.dx}px`,
                    '--dy': `${f.dy}px`,
                    '--scale-end': f.scaleEnd,
                  } as React.CSSProperties
                }
              >
                <TileIcon type={f.type} className="w-full h-full rounded-[11px]" />
              </div>
            );
          })}

          {particles.map((p) => (
            <div
              key={p.id}
              className="fixed rounded-full animate-particle-burst"
              style={
                {
                  left: `${p.x}px`,
                  top: `${p.y}px`,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  backgroundColor: p.color,
                  boxShadow: `0 0 10px ${p.color}`,
                  '--px': `${p.px}px`,
                  '--py': `${p.py}px`,
                } as React.CSSProperties
              }
            />
          ))}

          {shockwaves.map((sw) => (
            <div
              key={sw.id}
              className="fixed w-16 h-16 rounded-full border-2 animate-shockwave-ring"
              style={{
                left: `${sw.x}px`,
                top: `${sw.y}px`,
                borderColor: sw.color,
                boxShadow: `0 0 18px ${sw.color}`,
              }}
            />
          ))}

          {combos.map((c) => (
            <div
              key={c.id}
              className="fixed flex flex-col items-center pointer-events-none animate-combo-float"
              style={{
                left: `${c.x}px`,
                top: `${c.y}px`,
              }}
            >
              <span
                className={`font-display font-bold tracking-wider leading-none drop-shadow-[0_3px_12px_rgba(0,0,0,0.98)] ${
                  c.comboNum >= 4
                    ? 'text-4xl'
                    : c.comboNum === 3
                      ? 'text-3xl'
                      : c.comboNum === 2
                        ? 'text-2xl'
                        : 'text-xl'
                }`}
                style={{
                  color: c.color,
                  textShadow: `0 0 18px ${c.color}, 0 2px 8px rgba(0,0,0,0.95)`,
                }}
              >
                {c.text}
              </span>
              {c.subtext && (
                <span
                  className="mt-0.5 text-[10px] font-bold tracking-widest uppercase whitespace-nowrap drop-shadow-[0_2px_6px_rgba(0,0,0,0.98)]"
                  style={{ color: c.color }}
                >
                  {c.subtext}
                </span>
              )}
            </div>
          ))}
        </div>

        {/* === NON-INTRUSIVE STATUS TOASTS & BANNERS === */}
        {authToast && (
          <div className="pointer-events-none absolute top-14 left-1/2 -translate-x-1/2 z-[70] px-4 py-2 rounded-2xl bg-[#192c3b]/95 border border-teal-300/55 text-xs font-semibold text-teal-100 shadow-lg whitespace-nowrap animate-fade-in">
            {authToast}
          </div>
        )}

        {updateAvailable && screen === 'PLAYING' && (
          <button
            type="button"
            onClick={() => void applyUpdate()}
            className="absolute bottom-3 left-3 right-3 z-40 min-h-[46px] px-4 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 border-b-[4px] border-b-amber-800 hover:brightness-110 text-[#221006] font-bold text-xs flex items-center justify-center gap-2 shadow-[0_8px_28px_rgba(245,158,11,0.45)] transition cursor-pointer animate-fade-in"
          >
            <RefreshCw className="w-4 h-4 shrink-0" />
            <span>{t.updateBanner}</span>
          </button>
        )}

        {!isOnline && !updateAvailable && (
          <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 z-30 px-3.5 py-1.5 rounded-2xl bg-[#1a102b]/95 border border-amber-300/40 text-[11px] font-semibold text-amber-200 flex items-center gap-1.5 whitespace-nowrap">
            <WifiOff className="w-3.5 h-3.5" />
            <span>{t.offlineBanner}</span>
          </div>
        )}

        {/* === FULL-SCREEN PORTRAIT SCREENS (ZERO MODALS) === */}
        {isAuthenticatedAndSynced && !(updateAvailable && screen !== 'PLAYING') && screen === 'VICTORY' && (
          <VictoryView
            lang={lang}
            level={levelData.config.level}
            isBoss={levelData.config.isBoss}
            isDaily={levelData.config.isDaily}
            stars={earnedStars}
            coinsEarned={coinsEarned}
            droppedItems={droppedLoot}
            timeRemainingSec={Math.ceil(timeRemainingMs / 1000)}
            clearTimeMs={clearTimeMs}
            maxCombo={maxCombo}
            onNextLevel={() => void attemptStartLevel(levelData.config.level + 1)}
            onOpenDailyRankings={() => {
              resetToScreen('MENU');
              handleOpenLeaderboard('daily');
            }}
            onMenu={() => resetToScreen('MENU')}
          />
        )}

        {isAuthenticatedAndSynced && !(updateAvailable && screen !== 'PLAYING') && screen === 'GAME_OVER' && (
          <GameOverView
            lang={lang}
            reason={gameOverReason}
            level={levelData.config.level}
            isBoss={levelData.config.isBoss}
            isDaily={levelData.config.isDaily}
            bossCost={
              levelData.config.isBoss && !levelData.config.isDaily
                ? getBossEntryCost(levelData.config.level)
                : 0
            }
            spiritCoins={progress.spiritCoins}
            hearts={heartStatus.hearts}
            nextHeartInMs={heartStatus.nextHeartInMs}
            potionCount={progress.potionCount}
            highPotionCount={progress.highPotionCount}
            onUsePotion={handleUsePotion}
            onOpenInventory={() => pushScreen('INVENTORY')}
            onOpenMarket={handleOpenMarket}
            onStartEndless={() => void attemptStartEndlessMode()}
            onRetry={() =>
              levelData.config.isDaily
                ? void attemptStartDailyShrine()
                : void attemptStartLevel(levelData.config.level)
            }
            onOpenChapters={() => {
              resetToScreen('MENU');
              pushScreen('CHAPTER_MAP');
            }}
            onMenu={() => resetToScreen('MENU')}
          />
        )}

        {isAuthenticatedAndSynced && !(updateAvailable && screen !== 'PLAYING') && screen === 'ENDLESS_OVER' && (
          <EndlessSummaryView
            lang={lang}
            reason={endlessEndReason}
            goldEarned={endlessFinalGold}
            totalSpiritCoins={progress.spiritCoins}
            survivedMs={endlessSurvivedMs}
            wavesCleared={endlessWavesCleared}
            maxCombo={maxCombo}
            onPlayAgain={() => void attemptStartEndlessMode()}
            onOpenMarket={handleOpenMarket}
            onMenu={() => resetToScreen('MENU')}
          />
        )}

        {isAuthenticatedAndSynced && !(updateAvailable && screen !== 'PLAYING') && screen === 'INVENTORY' && (
          <InventoryView
            lang={lang}
            progress={{
              ...progress,
              hearts: heartStatus.hearts,
              heartsUpdatedAtMs: heartStatus.heartsUpdatedAtMs,
            }}
            nextHeartInMs={heartStatus.nextHeartInMs}
            onUsePotion={handleUsePotion}
            onOpenMarket={handleOpenMarket}
            onBack={popScreen}
          />
        )}

        {isAuthenticatedAndSynced && !(updateAvailable && screen !== 'PLAYING') && screen === 'OUT_OF_HEARTS' && (
          <OutOfHeartsView
            lang={lang}
            nextHeartInMs={heartStatus.nextHeartInMs}
            potionCount={progress.potionCount}
            highPotionCount={progress.highPotionCount}
            onUsePotion={handleUsePotion}
            onStartEndless={() => void attemptStartEndlessMode()}
            onOpenInventory={() => pushScreen('INVENTORY')}
            onOpenMarket={handleOpenMarket}
            onBack={popScreen}
          />
        )}

        {isAuthenticatedAndSynced && !(updateAvailable && screen !== 'PLAYING') && screen === 'LEADERBOARD' && (
          <LeaderboardView
            lang={lang}
            activeTab={leaderboardTab}
            dailyDateKey={todayDateKey}
            rows={leaderboardRows}
            dailyRows={dailyRows}
            loading={leaderboardLoading}
            error={leaderboardError}
            isOnline={isOnline}
            currentUser={currentUser}
            onChangeTab={handleChangeLeaderboardTab}
            onRefresh={() => void loadLeaderboard()}
            onBack={popScreen}
          />
        )}

        {isAuthenticatedAndSynced && !(updateAvailable && screen !== 'PLAYING') && screen === 'COMPENDIUM' && (
          <CompendiumView lang={lang} progress={progress} onBack={popScreen} />
        )}

        {isAuthenticatedAndSynced && !(updateAvailable && screen !== 'PLAYING') && screen === 'CHAPTER_MAP' && (
          <ChapterMapView
            lang={lang}
            progress={progress}
            onSelectLevel={(lvl) => void attemptStartLevel(lvl)}
            onClaimChapterChest={handleClaimChapterChest}
            onBack={popScreen}
          />
        )}

        {isAuthenticatedAndSynced && !(updateAvailable && screen !== 'PLAYING') && screen === 'INSUFFICIENT_COINS' && (
          <InsufficientCoinsView
            lang={lang}
            neededCost={insufficientCoinsCost}
            currentCoins={progress.spiritCoins}
            onOpenChapters={() => {
              resetToScreen('MENU');
              pushScreen('CHAPTER_MAP');
            }}
            onStartDaily={() => {
              void attemptStartDailyShrine();
            }}
            onBack={popScreen}
          />
        )}

        {isAuthenticatedAndSynced && !(updateAvailable && screen !== 'PLAYING') && screen === 'SETTINGS' && (
          <SettingsView
            lang={lang}
            progress={progress}
            currentUser={currentUser}
            firebaseReady={firebaseReady}
            isInstallable={isInstallable}
            isIOS={isIOS}
            isInstalled={isInstalled}
            onToggleMusic={handleToggleMusic}
            onToggleSfx={handleToggleSfx}
            onSetLang={handleSetLang}
            onSaveProfile={handleSaveProfile}
            onSignOut={() => void handleSignOut()}
            onInstallApp={() => void install()}
            onOpenIOSGuide={() => pushScreen('IOS_INSTALL')}
            onBack={popScreen}
          />
        )}

        {isAuthenticatedAndSynced && !(updateAvailable && screen !== 'PLAYING') && screen === 'HOW_TO_PLAY' && (
          <HowToPlayView lang={lang} onBack={popScreen} />
        )}

        {isAuthenticatedAndSynced && !(updateAvailable && screen !== 'PLAYING') && screen === 'IOS_INSTALL' && (
          <IOSInstallView lang={lang} onBack={popScreen} />
        )}
      </div>
    </div>
  );
}
