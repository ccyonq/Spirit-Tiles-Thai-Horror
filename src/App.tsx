import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Music,
  Settings,
  Trophy,
  RotateCcw,
  Wind,
  Eye,
  ChevronLeft,
  Download,
  LogIn,
  BookOpen,
  RefreshCw,
  Crown,
  WifiOff,
  Sparkles,
  Clock,
  Flame,
  Snowflake,
  Shield,
  Skull,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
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
  MAX_TRAY_SLOTS,
  findThirdEyeTriplet,
  findTrayMatchIndices,
  generateSolvableLevel,
  getSortedTrayInsertIndex,
  isTileCovered,
  isTilePlayable,
  shuffleBoardTiles,
  updateBoardAfterRemoval,
  type BoardTile,
  type GeneratedLevel,
  type TrayTile,
} from './game';
import {
  fetchTop50Leaderboard,
  getDefaultProgress,
  isFirebaseAvailable,
  loadLocalProgress,
  mergeAndSyncCloudProgress,
  saveLocalProgress,
  signInWithGoogle,
  signOutUser,
  subscribeToAuth,
  writeCloudProgress,
  type LeaderboardRow,
  type PlayerProgress,
} from './firebase';
import { useAutoUpdater, useOnlineStatus, usePWAInstall } from './pwa';
import {
  ForceUpdateModal,
  GameOverModal,
  HowToPlayModal,
  IOSInstallModal,
  LeaderboardModal,
  SettingsModal,
  VictoryModal,
} from './components/Modals';

type ScreenState = 'MENU' | 'PLAYING' | 'VICTORY' | 'GAME_OVER';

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

const COMBO_WINDOW_MS = 4000;
const BOSS_FREEZE_DURATION_MS = 4000;
const SHRINE_BACKDROP_URL = './src/assets/images/shrine_midnight_backdrop_1796308456814.jpg';

export default function App() {
  // === Language & User Progress ===
  const [lang, setLang] = useState<Lang>(() => detectInitialLang());
  const [progress, setProgress] = useState<PlayerProgress>(() => {
    const initial = loadLocalProgress(detectInitialLang());
    audioEngine.setMusicEnabled(initial.musicEnabled);
    audioEngine.setSfxEnabled(initial.sfxEnabled);
    return initial;
  });
  const t = i18n[lang];

  // === Auth & Leaderboard ===
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authToast, setAuthToast] = useState<string | null>(null);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [leaderboardRows, setLeaderboardRows] = useState<LeaderboardRow[]>([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);
  const [leaderboardError, setLeaderboardError] = useState<string | null>(null);

  // === Modals ===
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [howToPlayOpen, setHowToPlayOpen] = useState(false);
  const [iosGuideOpen, setIosGuideOpen] = useState(false);

  // === Core Game State ===
  const [screen, setScreen] = useState<ScreenState>('MENU');
  const [gameOverReason, setGameOverReason] = useState<'tray' | 'timeout'>('tray');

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
    canAutoReload:
      screen === 'MENU' && !settingsOpen && !leaderboardOpen && !howToPlayOpen && !iosGuideOpen,
  });
  const firebaseReady = isFirebaseAvailable();
  const [levelData, setLevelData] = useState<GeneratedLevel>(() =>
    generateSolvableLevel(progress.currentLevel)
  );
  const [boardTiles, setBoardTiles] = useState<BoardTile[]>(() => levelData.tiles);
  const [tray, setTray] = useState<TrayTile[]>([]);
  const [moveHistory, setMoveHistory] = useState<string[]>([]);
  const [rewardSummary, setRewardSummary] = useState<string>('');
  const [timeRemainingMs, setTimeRemainingMs] = useState<number>(
    () => levelData.config.timeLimitSec * 1000
  );

  // === Juice & Visual Feedback State ===
  const [flyingTiles, setFlyingTiles] = useState<FlyingTileAnim[]>([]);
  const [matchingIds, setMatchingIds] = useState<Set<string>>(new Set());
  const [unboundFlashIds, setUnboundFlashIds] = useState<Set<string>>(new Set());
  const [revealedFlashIds, setRevealedFlashIds] = useState<Set<string>>(new Set());
  const [particles, setParticles] = useState<Particle[]>([]);
  const [shockwaves, setShockwaves] = useState<ShockwaveRing[]>([]);
  const [combos, setCombos] = useState<FloatingCombo[]>([]);
  const [activeCombo, setActiveCombo] = useState<number>(0);
  const [comboAnimKey, setComboAnimKey] = useState<number>(0);
  const [maxCombo, setMaxCombo] = useState<number>(1);
  const [isShaking, setIsShaking] = useState(false);
  const [isSwirling, setIsSwirling] = useState(false);
  const [isEnteringBoard, setIsEnteringBoard] = useState(false);
  const [mechanicBanner, setMechanicBanner] = useState<'saiSin' | 'shadow' | 'boss' | null>(null);
  const [bossFreezeRemainingMs, setBossFreezeRemainingMs] = useState<number>(0);
  const [freezeSnapKey, setFreezeSnapKey] = useState<number>(0);
  const [timeGainPopups, setTimeGainPopups] = useState<TimeGainPopup[]>([]);

  // Refs for accurate flight geometry, combo timer & board responsive sizing
  const boardStageRef = useRef<HTMLDivElement | null>(null);
  const tileDomRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const traySlotRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [stageSize, setStageSize] = useState({ width: 360, height: 420 });

  const comboCountRef = useRef(0);
  const lastMatchTimeRef = useRef(0);
  const comboExpireTimerRef = useRef<number | null>(null);
  const matchTimerRef = useRef<number | null>(null);
  const bannerTimerRef = useRef<number | null>(null);
  const boardEnterTimerRef = useRef<number | null>(null);
  const bossFreezeRef = useRef<number>(0);
  const bossDrainAudioAccumRef = useRef<number>(0);
  const matchingInProgressRef = useRef(false);
  const lastWholeSecRef = useRef<number>(levelData.config.timeLimitSec);
  const warningPlayedRef = useRef<boolean>(false);
  const progressRef = useRef(progress);
  progressRef.current = progress;
  const userRef = useRef(currentUser);
  userRef.current = currentUser;

  // Clean up any pending timers on unmount
  useEffect(() => {
    return () => {
      if (matchTimerRef.current !== null) {
        clearTimeout(matchTimerRef.current);
        matchTimerRef.current = null;
      }
      if (comboExpireTimerRef.current !== null) {
        clearTimeout(comboExpireTimerRef.current);
        comboExpireTimerRef.current = null;
      }
      if (bannerTimerRef.current !== null) {
        clearTimeout(bannerTimerRef.current);
        bannerTimerRef.current = null;
      }
      if (boardEnterTimerRef.current !== null) {
        clearTimeout(boardEnterTimerRef.current);
        boardEnterTimerRef.current = null;
      }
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

  // Measure board stage dynamically so 12x14 grid fits cleanly on any 9:16 phone or desktop portrait container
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
  }, [screen]);

  // Subscribe to Firebase Auth & merge Guest progress with Cloud profile on sign-in
  useEffect(() => {
    const unsubscribe = subscribeToAuth((user) => {
      setCurrentUser(user);
      if (user) {
        mergeAndSyncCloudProgress(user, progressRef.current)
          .then((merged) => {
            setProgress(merged);
            setLang(merged.lang);
            saveLang(merged.lang);
            audioEngine.setMusicEnabled(merged.musicEnabled);
            audioEngine.setSfxEnabled(merged.sfxEnabled);
            setAuthToast(i18n[merged.lang].progressMerged);
            setTimeout(() => setAuthToast(null), 2600);
          })
          .catch((err) => {
            console.warn('Cloud progress merge skipped:', err);
          });
      }
    });
    return unsubscribe;
  }, []);

  // Sync helper: persists locally immediately and syncs to Firestore if signed in
  const commitProgress = useCallback((updater: (prev: PlayerProgress) => PlayerProgress) => {
    setProgress((prev) => {
      const next = updater(prev);
      saveLocalProgress(next);
      const u = userRef.current;
      if (u && isFirebaseAvailable() && navigator.onLine) {
        writeCloudProgress(u, next).catch((err) => {
          console.warn('Background Firestore sync failed:', err);
        });
      }
      return next;
    });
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

  // === Start / Load Level ===
  const startLevel = useCallback((lvl: number) => {
    audioEngine.unlock();
    if (matchTimerRef.current !== null) {
      clearTimeout(matchTimerRef.current);
      matchTimerRef.current = null;
    }
    if (comboExpireTimerRef.current !== null) {
      clearTimeout(comboExpireTimerRef.current);
      comboExpireTimerRef.current = null;
    }
    if (bannerTimerRef.current !== null) {
      clearTimeout(bannerTimerRef.current);
      bannerTimerRef.current = null;
    }
    if (boardEnterTimerRef.current !== null) {
      clearTimeout(boardEnterTimerRef.current);
      boardEnterTimerRef.current = null;
    }
    matchingInProgressRef.current = false;
    const generated = generateSolvableLevel(lvl);
    setLevelData(generated);
    setBoardTiles(generated.tiles);
    setTray([]);
    setMoveHistory([]);
    setFlyingTiles([]);
    setMatchingIds(new Set());
    setUnboundFlashIds(new Set());
    setRevealedFlashIds(new Set());
    setParticles([]);
    setShockwaves([]);
    setCombos([]);
    setTimeGainPopups([]);
    setActiveCombo(0);
    setComboAnimKey(0);
    setMaxCombo(1);
    setGameOverReason('tray');
    setTimeRemainingMs(generated.config.timeLimitSec * 1000);
    bossFreezeRef.current = 0;
    bossDrainAudioAccumRef.current = generated.config.isBoss ? -1100 : 0;
    setBossFreezeRemainingMs(0);
    setFreezeSnapKey(0);
    lastWholeSecRef.current = generated.config.timeLimitSec;
    warningPlayedRef.current = false;
    comboCountRef.current = 0;
    lastMatchTimeRef.current = 0;
    setScreen('PLAYING');

    setIsEnteringBoard(true);
    boardEnterTimerRef.current = window.setTimeout(() => {
      boardEnterTimerRef.current = null;
      setIsEnteringBoard(false);
    }, 450);

    // Contextual mechanic / Boss intro banner
    if (generated.config.isBoss) {
      audioEngine.playBossIntro();
      triggerHaptic('danger');
      setMechanicBanner('boss');
      bannerTimerRef.current = window.setTimeout(() => {
        bannerTimerRef.current = null;
        setMechanicBanner(null);
      }, 5400);
    } else if (lvl === 6) {
      setMechanicBanner('saiSin');
      bannerTimerRef.current = window.setTimeout(() => {
        bannerTimerRef.current = null;
        setMechanicBanner(null);
      }, 4600);
    } else if (lvl === 11) {
      setMechanicBanner('shadow');
      bannerTimerRef.current = window.setTimeout(() => {
        bannerTimerRef.current = null;
        setMechanicBanner(null);
      }, 4600);
    } else {
      setMechanicBanner(null);
    }
  }, []);

  // Check for a newer build immediately after finishing any level (Victory or Game Over)
  useEffect(() => {
    if (screen === 'VICTORY' || screen === 'GAME_OVER') {
      void checkForUpdate();
    }
  }, [checkForUpdate, screen]);

  // Verify no update is pending before letting the player start or continue a level
  const attemptStartLevel = useCallback(
    async (lvl: number) => {
      audioEngine.unlock();
      if (updateAvailable) return;
      const hasUpdate = await checkForUpdate();
      if (hasUpdate) return;
      startLevel(lvl);
    },
    [checkForUpdate, startLevel, updateAvailable]
  );

  // === Boss Defeat Penalty: Throw player back 5 levels ===
  const applyBossDefeatSetback = useCallback(
    (failedLevel: number) => {
      const targetLevel = Math.max(1, failedLevel - 5);
      commitProgress((prev) => ({
        ...prev,
        currentLevel: targetLevel,
      }));
    },
    [commitProgress]
  );

  // === Ritual Countdown Timer Loop (with Boss Drain & Combo Freeze Shield) ===
  const isTimerPaused =
    screen !== 'PLAYING' || settingsOpen || howToPlayOpen || leaderboardOpen || iosGuideOpen;

  useEffect(() => {
    if (isTimerPaused) return;

    let lastTick = performance.now();
    const intervalId = window.setInterval(() => {
      const now = performance.now();
      const dt = Math.min(250, Math.max(0, now - lastTick));
      lastTick = now;

      let drainFactor = 1.0;
      if (levelData.config.isBoss) {
        if (bossFreezeRef.current > 0) {
          // First 1.0s of combo freeze halts the clock completely; remaining 3.0s blocks Boss drain
          drainFactor = bossFreezeRef.current > BOSS_FREEZE_DURATION_MS - 1000 ? 0 : 1.0;
          const nextFreeze = Math.max(0, bossFreezeRef.current - dt);
          bossFreezeRef.current = nextFreeze;
          setBossFreezeRemainingMs(nextFreeze);
          bossDrainAudioAccumRef.current = 0;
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
        }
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
    levelData.config.bossDrainMultiplier,
    levelData.config.isBoss,
    levelData.config.timeLimitSec,
  ]);

  // Trigger Timeout Game Over immediately when countdown reaches 0
  useEffect(() => {
    if (screen !== 'PLAYING') return;
    if (timeRemainingMs <= 0) {
      setGameOverReason('timeout');
      setScreen('GAME_OVER');
      if (levelData.config.isBoss) {
        applyBossDefeatSetback(levelData.config.level);
        audioEngine.playBossPenalty();
      } else {
        audioEngine.playTimeout();
      }
      triggerHaptic('danger');
    }
  }, [
    applyBossDefeatSetback,
    levelData.config.isBoss,
    levelData.config.level,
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

      // Shockwave ring expanding from the match point
      const ringColor =
        comboNum >= 4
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

      // Floating combo x1, x2, x3... callout with tier label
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
          comboNum >= 4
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

      // Micro screen-shake on match
      setIsShaking(true);
      window.setTimeout(() => setIsShaking(false), 160);
    },
    [lang]
  );

  // === Handle Level Clear ===
  const triggerVictory = useCallback(
    (clearedLevel: number, isBoss: boolean) => {
      setScreen('VICTORY');
      audioEngine.playVictory(isBoss);
      triggerHaptic('match');

      if (boardStageRef.current) {
        const rect = boardStageRef.current.getBoundingClientRect();
        spawnMatchBurst(
          rect.left + rect.width / 2,
          rect.top + rect.height / 2,
          isBoss ? 'lantern' : 'lotus',
          isBoss ? 5 : 3
        );
      }

      const dict = i18n[lang];
      const nextLevelNum = clearedLevel + 1;

      // Grant rewards: Boss clears give +1 of ALL power-ups; normal clears rotate +1 power-up
      let addRewind = 0;
      let addShuffle = 0;
      let addThirdEye = 0;
      let rewardLabel = '';

      if (isBoss) {
        addRewind = 1;
        addShuffle = 1;
        addThirdEye = 1;
        rewardLabel = `+1 ${dict.rewind}, +1 ${dict.spiritWind}, +1 ${dict.thirdEye}`;
      } else if (clearedLevel % 3 === 1) {
        addRewind = 1;
        rewardLabel = `+1 ${dict.rewind}`;
      } else if (clearedLevel % 3 === 2) {
        addShuffle = 1;
        rewardLabel = `+1 ${dict.spiritWind}`;
      } else {
        addThirdEye = 1;
        rewardLabel = `+1 ${dict.thirdEye}`;
      }

      setRewardSummary(rewardLabel);
      commitProgress((prev) => ({
        ...prev,
        currentLevel: nextLevelNum,
        highestLevel: Math.max(prev.highestLevel, nextLevelNum),
        totalClears: prev.totalClears + 1,
        rewindCount: Math.min(999, prev.rewindCount + addRewind),
        shuffleCount: Math.min(999, prev.shuffleCount + addShuffle),
        thirdEyeCount: Math.min(999, prev.thirdEyeCount + addThirdEye),
      }));
    },
    [commitProgress, lang, spawnMatchBurst]
  );

  // === Reactive Match-3 & Loss Evaluator (Race-condition free even on rapid multi-taps!) ===
  useEffect(() => {
    if (screen !== 'PLAYING') return;
    if (matchingInProgressRef.current) return;

    const flyingIdSet = new Set(flyingTiles.map((f) => f.id));
    const match = findTrayMatchIndices(tray);

    if (match) {
      const matchedTiles = match.indices.map((i) => tray[i]);
      // Wait until all 3 matched tiles have landed in the tray
      if (matchedTiles.some((mt) => flyingIdSet.has(mt.id))) {
        return;
      }

      const idSet = new Set(matchedTiles.map((mt) => mt.id));
      matchingInProgressRef.current = true;
      setMatchingIds(idSet);

      // Update fast-match combo chain (within COMBO_WINDOW_MS)
      const now = Date.now();
      if (now - lastMatchTimeRef.current <= COMBO_WINDOW_MS) {
        comboCountRef.current += 1;
      } else {
        comboCountRef.current = 1;
      }
      lastMatchTimeRef.current = now;
      const comboNum = comboCountRef.current;

      setActiveCombo(comboNum);
      setComboAnimKey((k) => k + 1);
      setMaxCombo((prev) => Math.max(prev, comboNum));

      if (comboExpireTimerRef.current !== null) {
        clearTimeout(comboExpireTimerRef.current);
      }
      comboExpireTimerRef.current = window.setTimeout(() => {
        comboExpireTimerRef.current = null;
        comboCountRef.current = 0;
        setActiveCombo(0);
      }, COMBO_WINDOW_MS);

      audioEngine.playMatchCombo(comboNum);
      triggerHaptic('match');

      // Boss Stage Counter-Mechanics: restore time on Match-3, freeze Boss drain when combo > 7 (x8+)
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
          bossFreezeRef.current = BOSS_FREEZE_DURATION_MS;
          setBossFreezeRemainingMs(BOSS_FREEZE_DURATION_MS);
          setFreezeSnapKey((k) => k + 1);
          audioEngine.playBossFreeze();
          triggerHaptic('unlock');
        }
      }

      // Locate center of middle matched tray slot for burst particles
      const midSlotIdx = match.indices[1];
      const slotEl = traySlotRefs.current[midSlotIdx];
      if (slotEl) {
        const rect = slotEl.getBoundingClientRect();
        spawnMatchBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, match.type, comboNum);
      }

      // Managed via ref (not effect cleanup) so re-renders never cancel tile removal!
      matchTimerRef.current = window.setTimeout(() => {
        matchTimerRef.current = null;
        matchingInProgressRef.current = false;
        setTray((prevTray) => prevTray.filter((item) => !idSet.has(item.id)));
        setMoveHistory((prevHist) => prevHist.filter((id) => !idSet.has(id)));
        setMatchingIds(new Set());
      }, 155);

      return;
    }

    // Victory check: board empty AND tray empty AND nothing flying
    if (boardTiles.length === 0 && tray.length === 0 && flyingTiles.length === 0) {
      triggerVictory(levelData.config.level, levelData.config.isBoss);
      return;
    }

    // Loss check: all 7 slots filled, nothing flying, and no match
    if (tray.length >= MAX_TRAY_SLOTS && flyingTiles.length === 0) {
      setGameOverReason('tray');
      setScreen('GAME_OVER');
      if (levelData.config.isBoss) {
        applyBossDefeatSetback(levelData.config.level);
        audioEngine.playBossPenalty();
      } else {
        audioEngine.playGameOver();
      }
      triggerHaptic('danger');
    }
  }, [
    applyBossDefeatSetback,
    boardTiles.length,
    flyingTiles,
    levelData.config.isBoss,
    levelData.config.level,
    levelData.config.matchTimeBonusSec,
    levelData.config.timeLimitSec,
    matchingIds.size,
    screen,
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

      if (tray.length >= MAX_TRAY_SLOTS) {
        audioEngine.playBlockedTap();
        return;
      }

      const insertIdx = getSortedTrayInsertIndex(tray, tile.type);
      const fromEl = tileDomRefs.current.get(tile.id);
      const toEl = traySlotRefs.current[insertIdx];

      audioEngine.playTileTap();
      triggerHaptic('tap');

      // Launch 160ms parabolic arc flight animation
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

      // Remove from board, release adjacent Sai Sin threads, unveil newly exposed Shadow tiles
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

      // Insert into sorted tray slot so existing tray tiles smoothly slide aside
      const newTrayTile: TrayTile = {
        id: tile.id,
        type: tile.type,
        originTile: tile,
      };
      const nextTray = [...tray];
      nextTray.splice(insertIdx, 0, newTrayTile);
      setTray(nextTray);
      setMoveHistory((prev) => [...prev, tile.id]);

      // Danger haptic warning on hitting 6 slots without an immediate match
      if (nextTray.length === 6 && !findTrayMatchIndices(nextTray)) {
        triggerHaptic('danger');
      }
    },
    [boardTiles, screen, tray]
  );

  // === Power-Up 1: Rewind (Undo) ===
  const handleRewind = useCallback(() => {
    if (progress.rewindCount <= 0 || tray.length === 0 || matchingIds.size > 0 || flyingTiles.length > 0) {
      return;
    }
    audioEngine.unlock();

    // Return the most recently placed tile still present in the tray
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

    audioEngine.playPowerUp('rewind');
    triggerHaptic('tap');

    setTray((prev) => prev.filter((item) => item.id !== tileToReturn.id));
    setMoveHistory((prev) => prev.filter((id) => id !== tileToReturn.id));
    setBoardTiles((prev) => [...prev, { ...tileToReturn.originTile, revealed: true }]);
    const rescuedBoss = screen === 'GAME_OVER' && levelData.config.isBoss;
    if (screen === 'GAME_OVER') {
      setScreen('PLAYING');
    }

    commitProgress((p) => ({
      ...p,
      currentLevel: rescuedBoss ? levelData.config.level : p.currentLevel,
      rewindCount: Math.max(0, p.rewindCount - 1),
    }));
  }, [
    commitProgress,
    flyingTiles.length,
    levelData.config.isBoss,
    levelData.config.level,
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
    audioEngine.unlock();
    audioEngine.playPowerUp('shuffle');
    triggerHaptic('unlock');

    setIsSwirling(true);
    window.setTimeout(() => {
      setBoardTiles((prev) => shuffleBoardTiles(prev));
    }, 150);
    window.setTimeout(() => setIsSwirling(false), 380);

    commitProgress((p) => ({ ...p, shuffleCount: Math.max(0, p.shuffleCount - 1) }));
  }, [boardTiles.length, commitProgress, matchingIds.size, progress.shuffleCount, screen]);

  // === Power-Up 3: Third Eye (Auto-Match) ===
  const canUseThirdEye = useMemo(
    () => Boolean(findThirdEyeTriplet(boardTiles, tray)),
    [boardTiles, tray]
  );

  const handleThirdEye = useCallback(() => {
    if (progress.thirdEyeCount <= 0 || matchingIds.size > 0 || flyingTiles.length > 0) return;
    const plan = findThirdEyeTriplet(boardTiles, tray);
    if (!plan) return;

    audioEngine.unlock();
    audioEngine.playPowerUp('thirdEye');
    triggerHaptic('match');

    // Burst center of board stage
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
    const rescuedBoss = screen === 'GAME_OVER' && levelData.config.isBoss;
    if (screen === 'GAME_OVER') {
      setScreen('PLAYING');
    }

    commitProgress((p) => ({
      ...p,
      currentLevel: rescuedBoss ? levelData.config.level : p.currentLevel,
      thirdEyeCount: Math.max(0, p.thirdEyeCount - 1),
    }));
  }, [
    boardTiles,
    commitProgress,
    flyingTiles.length,
    levelData.config.isBoss,
    levelData.config.level,
    matchingIds.size,
    progress.thirdEyeCount,
    screen,
    spawnMatchBurst,
    tray,
  ]);

  // === Leaderboard Loader ===
  const loadLeaderboard = useCallback(async () => {
    if (!isOnline || !firebaseReady) {
      setLeaderboardRows([]);
      return;
    }
    setLeaderboardLoading(true);
    setLeaderboardError(null);
    try {
      const rows = await fetchTop50Leaderboard();
      setLeaderboardRows(rows);
    } catch (err) {
      setLeaderboardError(err instanceof Error ? err.message : 'Failed to load rankings.');
    } finally {
      setLeaderboardLoading(false);
    }
  }, [firebaseReady, isOnline]);

  const handleOpenLeaderboard = useCallback(() => {
    audioEngine.unlock();
    setLeaderboardOpen(true);
    void loadLeaderboard();
  }, [loadLeaderboard]);

  const handleGoogleSignIn = useCallback(async () => {
    audioEngine.unlock();
    try {
      await signInWithGoogle();
    } catch (err) {
      console.warn('Google sign-in cancelled or failed:', err);
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    try {
      await signOutUser();
    } catch (err) {
      console.warn('Sign out failed:', err);
    }
  }, []);

  const handleSaveProfile = useCallback(
    async (displayName: string, avatarBadge: GhostBadge) => {
      const cleaned = displayName.trim().slice(0, 40) || progressRef.current.displayName;
      commitProgress((p) => ({
        ...p,
        displayName: cleaned,
        avatarBadge,
      }));
    },
    [commitProgress]
  );

  const handleResetDemo = useCallback(() => {
    const fresh = getDefaultProgress(lang);
    saveLocalProgress(fresh);
    setProgress(fresh);
    audioEngine.setMusicEnabled(fresh.musicEnabled);
    audioEngine.setSfxEnabled(fresh.sfxEnabled);
    if (screen !== 'MENU') {
      void attemptStartLevel(1);
    }
  }, [attemptStartLevel, lang, screen]);

  // === Compute Board Geometry & Tile Cover States ===
  const unitSize = useMemo(() => {
    const uW = (stageSize.width - 14) / levelData.gridCols;
    const uH = (stageSize.height - 20) / levelData.gridRows;
    return Math.max(18, Math.min(31, Math.floor(Math.min(uW, uH))));
  }, [levelData.gridCols, levelData.gridRows, stageSize.height, stageSize.width]);

  const tilePx = unitSize * 2;
  const boardWidthPx = levelData.gridCols * unitSize;
  const boardHeightPx = levelData.gridRows * unitSize;

  // Precompute covered map & sort tiles by layer ascending so upper layers paint on top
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
  const levelName = getLevelDisplayName(levelData.config.level, lang);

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

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[#05050a] flex items-center justify-center">
      {/* Subtle atmospheric desktop surround framing */}
      <div
        className="pointer-events-none fixed inset-0 opacity-30 hidden sm:block"
        style={{
          background:
            'radial-gradient(circle at 50% 35%, rgba(68, 28, 92, 0.35), rgba(10, 8, 18, 0.95) 68%)',
        }}
      />

      {/* Centered Mobile-First Portrait Frame (max 480px on desktop, full edge-to-edge on mobile) */}
      <div
        className={`relative w-full max-w-[480px] h-dvh sm:h-[min(100dvh,920px)] sm:rounded-[28px] sm:border sm:border-stone-800/80 sm:shadow-[0_0_90px_rgba(0,0,0,0.95)] bg-[#09080f] overflow-hidden flex flex-col ${
          isShaking ? 'animate-micro-shake' : ''
        }`}
      >
        {/* Subtle dark shrine ambient backdrop */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <img
            src={SHRINE_BACKDROP_URL}
            alt=""
            referrerPolicy="no-referrer"
            className={`w-full h-full object-cover transition-opacity duration-500 ${
              screen === 'MENU' ? 'opacity-55 scale-105' : 'opacity-18'
            }`}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = 'none';
            }}
          />
          <div
            className={`absolute inset-0 ${
              screen === 'MENU'
                ? 'bg-gradient-to-b from-[#07060d]/70 via-[#090713]/55 to-[#07060d]/95'
                : 'bg-gradient-to-b from-[#08070f]/92 via-[#0e0b19]/88 to-[#07060c]/98'
            }`}
          />
          {/* Critical Low-Time Crimson Vignette Pulse */}
          {isTimerCritical && (
            <div
              className="absolute inset-0 animate-timer-vignette"
              style={{
                boxShadow: 'inset 0 0 72px rgba(220, 38, 38, 0.55)',
              }}
            />
          )}
          {/* Boss Freeze Protective Frost Edge Glow */}
          {screen === 'PLAYING' && levelData.config.isBoss && bossFreezeRemainingMs > 0 && (
            <div
              className="absolute inset-0 pointer-events-none transition-opacity duration-200"
              style={{
                boxShadow: 'inset 0 0 58px rgba(34, 211, 238, 0.34)',
              }}
            />
          )}
        </div>

        {/* === MAIN MENU SCREEN === */}
        {screen === 'MENU' && (
          <div className="relative z-10 flex-1 flex flex-col justify-between p-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            {/* Top utility row: Language toggle, Audio toggles, Install App */}
            <header className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleSetLang(lang === 'th' ? 'en' : 'th')}
                  className="min-h-[40px] px-3 rounded-xl bg-stone-950/75 border border-stone-700/70 text-xs font-bold text-amber-300 hover:border-amber-400/60 transition cursor-pointer whitespace-nowrap"
                >
                  {lang === 'th' ? 'ไทย · EN' : 'EN · ไทย'}
                </button>
                <button
                  type="button"
                  onClick={handleToggleMusic}
                  className="min-w-[40px] min-h-[40px] rounded-xl bg-stone-950/75 border border-stone-700/70 flex items-center justify-center text-stone-200 hover:border-amber-400/50 transition cursor-pointer"
                  aria-label={t.music}
                >
                  <Music
                    className={`w-4 h-4 ${
                      progress.musicEnabled ? 'text-cyan-300' : 'text-stone-500'
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={handleToggleSfx}
                  className="min-w-[40px] min-h-[40px] rounded-xl bg-stone-950/75 border border-stone-700/70 flex items-center justify-center text-stone-200 hover:border-amber-400/50 transition cursor-pointer"
                  aria-label={t.sfx}
                >
                  {progress.sfxEnabled ? (
                    <Volume2 className="w-4 h-4 text-amber-300" />
                  ) : (
                    <VolumeX className="w-4 h-4 text-stone-500" />
                  )}
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                {!isInstalled && isInstallable && (
                  <button
                    type="button"
                    onClick={() => void install()}
                    className="min-h-[40px] px-3 rounded-xl bg-cyan-950/85 border border-cyan-400/45 text-xs font-semibold text-cyan-200 flex items-center gap-1.5 hover:bg-cyan-900/80 transition cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{t.installApp}</span>
                  </button>
                )}
                {!isInstalled && !isInstallable && isIOS && (
                  <button
                    type="button"
                    onClick={() => setIosGuideOpen(true)}
                    className="min-h-[40px] px-3 rounded-xl bg-cyan-950/85 border border-cyan-400/45 text-xs font-semibold text-cyan-200 flex items-center gap-1.5 hover:bg-cyan-900/80 transition cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{t.installIOS}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setHowToPlayOpen(true)}
                  className="min-w-[40px] min-h-[40px] rounded-xl bg-stone-950/75 border border-stone-700/70 flex items-center justify-center text-stone-200 hover:border-amber-400/50 transition cursor-pointer"
                  aria-label={t.howToPlay}
                >
                  <BookOpen className="w-4 h-4" />
                </button>
              </div>
            </header>

            {/* Hero Emblem & Title */}
            <div className="my-auto py-4 flex flex-col items-center text-center">
              {/* Showcase 3 floating beveled spirit tiles */}
              <div className="flex items-end justify-center gap-2.5 mb-5">
                <div className="w-13 h-14 rounded-xl bg-gradient-to-b from-[#231d32] to-[#110e1b] border border-purple-400/40 border-b-4 border-b-[#07050c] p-1.5 shadow-[0_12px_28px_rgba(0,0,0,0.8)] -rotate-6">
                  <TileIcon type="phitakhon" />
                </div>
                <div className="w-16 h-[70px] rounded-2xl bg-gradient-to-b from-[#2a213b] to-[#120e1e] border border-cyan-300/60 border-b-4 border-b-[#07050c] p-2 shadow-[0_0_32px_rgba(34,211,238,0.28),0_14px_32px_rgba(0,0,0,0.9)] -translate-y-2">
                  <TileIcon type="lantern" />
                </div>
                <div className="w-13 h-14 rounded-xl bg-gradient-to-b from-[#231d32] to-[#110e1b] border border-rose-400/40 border-b-4 border-b-[#07050c] p-1.5 shadow-[0_12px_28px_rgba(0,0,0,0.8)] rotate-6">
                  <TileIcon type="krasue" />
                </div>
              </div>

              <h1 className="font-display text-4xl font-bold tracking-wide text-stone-50 drop-shadow-[0_4px_20px_rgba(0,0,0,0.95)] text-balance">
                {t.appTitle}
              </h1>
              <p className="mt-1.5 text-sm font-medium text-amber-200/85 tracking-wide">
                {t.appSubtitle}
              </p>

              {/* Clean unboxed player status metadata */}
              <div className="mt-5 flex items-center justify-center gap-2 text-xs text-stone-300 tabular-nums">
                <span>
                  {t.bestLevel} {progress.highestLevel}
                </span>
                <span aria-hidden="true" className="text-stone-600">
                  ·
                </span>
                <span className="truncate max-w-[180px]">
                  {currentUser ? currentUser.displayName || progress.displayName : t.guestMode}
                </span>
              </div>
            </div>

            {/* Bottom Thumb-Zone Actions */}
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => void attemptStartLevel(progress.currentLevel)}
                disabled={isCheckingUpdate}
                className="w-full min-h-[54px] rounded-2xl bg-gradient-to-r from-red-900 via-red-800 to-amber-700 disabled:opacity-80 border border-amber-400/40 text-stone-50 font-display font-bold text-lg tracking-wide shadow-[0_10px_32px_rgba(185,28,28,0.45)] hover:brightness-110 active:scale-[0.98] transition cursor-pointer flex items-center justify-center gap-2"
              >
                <Sparkles className="w-5 h-5 text-amber-300" />
                <span>
                  {isCheckingUpdate
                    ? t.checkingUpdateLabel
                    : progress.currentLevel > 1
                      ? `${t.playContinue} · ${t.level} ${progress.currentLevel}`
                      : t.playStart}
                </span>
              </button>

              {!currentUser && firebaseReady && (
                <button
                  type="button"
                  onClick={() => void handleGoogleSignIn()}
                  className="w-full min-h-[46px] rounded-xl bg-[#161321]/90 hover:bg-[#1e1a2c] border border-amber-400/35 text-amber-200 font-semibold text-sm flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{t.signInGoogle}</span>
                </button>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleOpenLeaderboard}
                  className="min-h-[46px] rounded-xl bg-stone-950/85 hover:bg-stone-900 border border-stone-800 text-stone-200 font-semibold text-sm flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer"
                >
                  <Trophy className="w-4 h-4 text-amber-400" />
                  <span className="truncate">{t.leaderboard}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSettingsOpen(true)}
                  className="min-h-[46px] rounded-xl bg-stone-950/85 hover:bg-stone-900 border border-stone-800 text-stone-200 font-semibold text-sm flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer"
                >
                  <Settings className="w-4 h-4 text-cyan-300" />
                  <span className="truncate">{t.settings}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* === IN-GAME HUD & BOARD === */}
        {screen !== 'MENU' && (
          <div className="relative z-10 flex-1 flex flex-col justify-between pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            {/* Compact Top HUD Bar (fits comfortably inside 15% sticky cap) */}
            <header className="px-3 h-12 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setScreen('MENU')}
                  className="min-w-[40px] min-h-[40px] rounded-xl bg-stone-950/80 border border-stone-800 flex items-center justify-center text-stone-300 hover:text-white transition cursor-pointer shrink-0"
                  aria-label={t.menu}
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-sm font-bold text-stone-50 leading-tight tabular-nums">
                    {levelData.config.isBoss && (
                      <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    )}
                    <span className="whitespace-nowrap">
                      {t.level} {levelData.config.level}
                    </span>
                    <span aria-hidden="true" className="text-stone-600">
                      ·
                    </span>
                    <span className="text-xs font-medium text-stone-400 whitespace-nowrap">
                      {boardTiles.length} {t.tilesLeft}
                    </span>
                  </div>
                  <div
                    className={`text-[11px] truncate leading-tight ${
                      levelData.config.isBoss ? 'text-red-400 font-semibold' : 'text-amber-200/75'
                    }`}
                  >
                    {levelName}
                  </div>
                </div>
              </div>

              {/* Audio, Language & Quick Actions */}
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={handleToggleMusic}
                  className="min-w-[38px] min-h-[38px] rounded-lg bg-stone-950/75 border border-stone-800 flex items-center justify-center transition cursor-pointer"
                  aria-label={t.music}
                >
                  <Music
                    className={`w-4 h-4 ${
                      progress.musicEnabled ? 'text-cyan-300' : 'text-stone-600'
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={handleToggleSfx}
                  className="min-w-[38px] min-h-[38px] rounded-lg bg-stone-950/75 border border-stone-800 flex items-center justify-center transition cursor-pointer"
                  aria-label={t.sfx}
                >
                  {progress.sfxEnabled ? (
                    <Volume2 className="w-4 h-4 text-amber-300" />
                  ) : (
                    <VolumeX className="w-4 h-4 text-stone-600" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleSetLang(lang === 'th' ? 'en' : 'th')}
                  className="min-w-[38px] min-h-[38px] px-2 rounded-lg bg-stone-950/75 border border-stone-800 text-[11px] font-bold text-amber-300 transition cursor-pointer"
                  aria-label={t.language}
                >
                  {lang === 'th' ? 'EN' : 'ไทย'}
                </button>
                <button
                  type="button"
                  onClick={() => setSettingsOpen(true)}
                  className="min-w-[38px] min-h-[38px] rounded-lg bg-stone-950/75 border border-stone-800 flex items-center justify-center text-stone-300 hover:text-white transition cursor-pointer"
                  aria-label={t.settings}
                >
                  <Settings className="w-4 h-4" />
                </button>
              </div>
            </header>

            {/* === RITUAL TIMER BAR & LIVE COMBO STREAK HUD === */}
            <div className="relative px-3 pt-0.5 pb-1 flex items-center gap-2.5 shrink-0">
              {/* Countdown Timer + Boss Drain / Freeze Ward Progress */}
              <div
                key={freezeSnapKey}
                className={`relative flex-1 flex flex-col gap-1 px-3 py-1.5 rounded-xl border transition-colors ${
                  levelData.config.isBoss && bossFreezeRemainingMs > 0
                    ? 'bg-cyan-950/75 border-cyan-300/75 shadow-[0_0_20px_rgba(34,211,238,0.34)] animate-freeze-snap'
                    : isTimerCritical
                      ? 'bg-red-950/65 border-red-500/70 shadow-[0_0_18px_rgba(220,38,38,0.28)]'
                      : levelData.config.isBoss
                        ? 'bg-[#210d1b]/90 border-rose-500/55 shadow-[0_0_16px_rgba(225,29,72,0.22)]'
                        : isTimerWarn
                          ? 'bg-amber-950/45 border-amber-500/50'
                          : 'bg-stone-950/80 border-stone-800/90'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`flex items-center gap-1.5 shrink-0 font-mono text-xs font-bold tabular-nums ${
                      levelData.config.isBoss && bossFreezeRemainingMs > 0
                        ? 'text-cyan-200'
                        : isTimerCritical
                          ? 'text-red-300 animate-timer-critical'
                          : isTimerWarn
                            ? 'text-amber-300'
                            : 'text-stone-100'
                    }`}
                  >
                    {levelData.config.isBoss && bossFreezeRemainingMs > 0 ? (
                      <Snowflake className="w-3.5 h-3.5 text-cyan-300" />
                    ) : levelData.config.isBoss ? (
                      <Skull className="w-3.5 h-3.5 text-rose-400 animate-boss-drain" />
                    ) : (
                      <Clock
                        className={`w-3.5 h-3.5 ${
                          isTimerCritical
                            ? 'text-red-400'
                            : isTimerWarn
                              ? 'text-amber-400'
                              : 'text-cyan-300'
                        }`}
                      />
                    )}
                    <span>{formattedTimer}</span>
                    {isTimerCritical && !(levelData.config.isBoss && bossFreezeRemainingMs > 0) && (
                      <span className="text-[10px] font-sans font-bold text-red-300 ml-0.5 whitespace-nowrap">
                        {t.timeUrgent}
                      </span>
                    )}
                  </div>

                  <div className="flex-1 h-2 rounded-full bg-stone-900/95 overflow-hidden border border-white/5 relative">
                    <div
                      className={`h-full w-full rounded-full transition-colors duration-200 ${
                        levelData.config.isBoss && bossFreezeRemainingMs > 0
                          ? 'bg-gradient-to-r from-cyan-300 via-sky-200 to-teal-300 shadow-[0_0_12px_rgba(34,211,238,0.85)]'
                          : isTimerCritical
                            ? 'bg-gradient-to-r from-red-600 to-rose-400 shadow-[0_0_10px_rgba(239,68,68,0.8)]'
                            : levelData.config.isBoss
                              ? 'bg-gradient-to-r from-rose-600 via-fuchsia-500 to-amber-400 animate-boss-drain'
                              : isTimerWarn
                                ? 'bg-gradient-to-r from-amber-600 to-yellow-400'
                                : 'bg-gradient-to-r from-cyan-500 via-teal-400 to-amber-300'
                      }`}
                      style={{
                        transformOrigin: 'left center',
                        transform: `scaleX(${timerRatio})`,
                      }}
                    />
                  </div>
                </div>

                {/* Boss Curse Drain vs. Combo Freeze Ward Sub-Row */}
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
                        <span className="flex items-center gap-1 font-semibold text-rose-300 whitespace-nowrap">
                          <span>
                            {t.bossDrainLabel} x{levelData.config.bossDrainMultiplier}
                          </span>
                        </span>
                        <span className="text-stone-400 whitespace-nowrap">
                          +{levelData.config.matchTimeBonusSec.toFixed(1)}s / Match
                        </span>
                      </>
                    )}
                  </div>
                )}

                {/* Floating +Time Restored Popups */}
                {timeGainPopups.map((tg) => (
                  <span
                    key={tg.id}
                    className="pointer-events-none absolute -top-3 right-2 font-mono text-xs font-extrabold text-emerald-300 drop-shadow-[0_2px_8px_rgba(16,185,129,0.9)] animate-time-gain"
                  >
                    {tg.text}
                  </span>
                ))}
              </div>

              {/* Live Fast-Match Combo Streak Meter (x1, x2, x3...) */}
              {activeCombo >= 1 && (
                <div
                  key={comboAnimKey}
                  className={`shrink-0 px-2.5 py-1 rounded-xl border flex flex-col items-center justify-center min-w-[76px] animate-combo-pop ${
                    activeCombo >= 4
                      ? 'bg-rose-950/80 border-rose-400/75 shadow-[0_0_18px_rgba(244,63,94,0.4)]'
                      : activeCombo === 3
                        ? 'bg-orange-950/80 border-orange-400/70 shadow-[0_0_16px_rgba(251,146,60,0.35)]'
                        : activeCombo === 2
                          ? 'bg-amber-950/75 border-amber-400/65 shadow-[0_0_14px_rgba(251,191,36,0.3)]'
                          : 'bg-cyan-950/70 border-cyan-400/50 shadow-[0_0_12px_rgba(34,211,238,0.22)]'
                  }`}
                >
                  <div className="flex items-center gap-1 leading-none">
                    <Flame
                      className={`w-3.5 h-3.5 ${
                        activeCombo >= 4
                          ? 'text-rose-400'
                          : activeCombo === 3
                            ? 'text-orange-400'
                            : activeCombo === 2
                              ? 'text-amber-300'
                              : 'text-cyan-300'
                      }`}
                    />
                    <span
                      className={`font-display text-sm font-bold tracking-wide tabular-nums ${
                        activeCombo >= 4
                          ? 'text-rose-200'
                          : activeCombo === 3
                            ? 'text-orange-200'
                            : activeCombo === 2
                              ? 'text-amber-200'
                              : 'text-cyan-200'
                      }`}
                    >
                      x{activeCombo}
                    </span>
                  </div>
                  <div className="mt-1 w-full h-1 rounded-full bg-black/50 overflow-hidden">
                    <div
                      className={`h-full w-full rounded-full animate-combo-fuse ${
                        activeCombo >= 4
                          ? 'bg-rose-400'
                          : activeCombo === 3
                            ? 'bg-orange-400'
                            : activeCombo === 2
                              ? 'bg-amber-300'
                              : 'bg-cyan-300'
                      }`}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Optional Boss or New Mechanic Notice Banner */}
            {mechanicBanner && (
              <div
                className={`mx-3 mt-0.5 px-3 py-2 rounded-xl border text-xs text-stone-200 flex items-center justify-between gap-2 ${
                  mechanicBanner === 'boss'
                    ? 'bg-red-950/85 border-rose-400/55 shadow-[0_0_24px_rgba(225,29,72,0.28)] animate-boss-slam'
                    : 'bg-[#181426]/95 border-amber-400/35 animate-fade-in'
                }`}
              >
                <div>
                  <span
                    className={`font-bold mr-1.5 ${
                      mechanicBanner === 'boss' ? 'text-rose-300' : 'text-amber-300'
                    }`}
                  >
                    {mechanicBanner === 'boss'
                      ? `${t.bossLevel} (${t.level} ${levelData.config.level})`
                      : mechanicBanner === 'saiSin'
                        ? t.saiSinTitle
                        : t.shadowTitle}
                    :
                  </span>
                  <span className="text-stone-200">
                    {mechanicBanner === 'boss'
                      ? t.bossIntroTip
                      : mechanicBanner === 'saiSin'
                        ? t.saiSinDesc
                        : t.shadowDesc}
                  </span>
                </div>
              </div>
            )}

            {/* === LAYERED PUZZLE BOARD STAGE === */}
            <main
              ref={boardStageRef}
              className="relative flex-1 w-full flex items-center justify-center overflow-hidden px-2 py-1"
            >
              <div
                className={`relative ${isSwirling ? 'animate-spirit-swirl' : ''}`}
                style={{
                  width: `${boardWidthPx}px`,
                  height: `${boardHeightPx}px`,
                }}
              >
                {renderedBoardTiles.map(({ tile, covered, playable }) => {
                  const accent = TILE_ACCENT_COLORS[tile.type];
                  const isHiddenShadow = tile.shadow && !tile.revealed;
                  const isUnbinding = unboundFlashIds.has(tile.id);
                  const isRevealing = revealedFlashIds.has(tile.id);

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
                      aria-label={isHiddenShadow ? t.shadowTitle : t.tiles[tile.type]}
                      className={`absolute rounded-xl flex items-center justify-center transition-[transform,filter,opacity] duration-150 select-none ${
                        playable
                          ? 'cursor-pointer active:scale-95 hover:brightness-110'
                          : 'cursor-default'
                      } ${isRevealing ? 'animate-shadow-unveil' : ''} ${
                        isEnteringBoard ? 'animate-tile-enter' : ''
                      }`}
                      style={{
                        width: `${tilePx - 3}px`,
                        height: `${tilePx + 2}px`,
                        left: `${tile.col * unitSize + 1.5}px`,
                        top: `${tile.row * unitSize - tile.layer * 3}px`,
                        zIndex: tile.layer * 100 + tile.row,
                        background: isHiddenShadow
                          ? 'linear-gradient(180deg, #1b132b 0%, #0f0a1a 100%)'
                          : 'linear-gradient(180deg, #272038 0%, #171324 58%, #100c18 100%)',
                        borderTop: playable
                          ? `1.5px solid ${accent.rim}aa`
                          : '1px solid rgba(120,113,108,0.22)',
                        borderLeft: playable
                          ? '1px solid rgba(255,255,255,0.16)'
                          : '1px solid rgba(87,83,78,0.18)',
                        borderRight: playable
                          ? '1px solid rgba(255,255,255,0.14)'
                          : '1px solid rgba(87,83,78,0.18)',
                        borderBottom: playable
                          ? '4px solid #06040b'
                          : '4px solid #040308',
                        boxShadow: playable
                          ? `0 7px 14px rgba(0,0,0,0.82), 0 0 12px ${accent.glow}`
                          : '0 4px 10px rgba(0,0,0,0.75)',
                        filter: covered
                          ? 'brightness(0.42) saturate(0.45)'
                          : tile.bound
                            ? 'brightness(0.76)'
                            : 'none',
                      }}
                    >
                      {/* Inner dark temple wood inset bevel */}
                      <div className="w-full h-full p-1.5 flex items-center justify-center relative overflow-hidden rounded-[10px]">
                        {isHiddenShadow ? (
                          /* Shrouded Shadow Tile face-down mist sigil */
                          <div className="w-full h-full flex items-center justify-center relative">
                            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(139,92,246,0.25),transparent_70%)]" />
                            <svg
                              viewBox="0 0 40 40"
                              className="w-6 h-6 text-purple-400/65"
                              fill="none"
                              aria-hidden="true"
                            >
                              <path
                                d="M5 20 C11 11, 29 11, 35 20 C29 29, 11 29, 5 20 Z"
                                stroke="currentColor"
                                strokeWidth="2"
                              />
                              <circle cx="20" cy="20" r="4" fill="currentColor" />
                            </svg>
                          </div>
                        ) : (
                          <TileIcon type={tile.type} className="w-full h-full drop-shadow-[0_2px_4px_rgba(0,0,0,0.75)]" />
                        )}

                        {/* Sai Sin Sacred White Thread Overlay (Levels 6+) */}
                        {tile.bound && (
                          <svg
                            viewBox="0 0 60 64"
                            className="pointer-events-none absolute inset-0 w-full h-full"
                            fill="none"
                            aria-hidden="true"
                          >
                            <path
                              d="M2 10 L58 54 M58 10 L2 54"
                              stroke="#f8fafc"
                              strokeWidth="3.2"
                              strokeLinecap="round"
                              opacity="0.92"
                            />
                            <path
                              d="M2 10 L58 54 M58 10 L2 54"
                              stroke="#fde047"
                              strokeWidth="1"
                              strokeDasharray="4 4"
                              opacity="0.8"
                            />
                            <circle cx="30" cy="32" r="4.5" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.2" />
                          </svg>
                        )}

                        {/* Unbind crystalline flash */}
                        {isUnbinding && (
                          <div className="pointer-events-none absolute inset-0 rounded-lg border-2 border-amber-200 bg-white/30 animate-unbind-flash" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </main>

            {/* === BOTTOM THUMB ZONE: 7-SLOT ALTAR TRAY + 3 POWER-UPS === */}
            <footer className="px-3 pt-1 space-y-2.5 shrink-0">
              {/* Non-hue-only Danger State label when 5+ slots full */}
              <div className="h-4 flex items-center justify-between px-1 text-[11px] tabular-nums">
                <span className={isDangerTray ? 'text-red-400 font-semibold' : 'text-stone-500'}>
                  {isDangerTray ? `⚠ ${t.dangerWarning}` : ''}
                </span>
                <span className={isDangerTray ? 'text-red-300 font-bold' : 'text-stone-500'}>
                  {effectiveTrayCount}/{MAX_TRAY_SLOTS}
                </span>
              </div>

              {/* 7-Slot Altar Tray */}
              <div
                className={`relative rounded-2xl bg-[#120e1c]/95 p-2 border transition-colors ${
                  isDangerTray
                    ? 'animate-danger-pulse border-red-500'
                    : 'border-amber-500/25 shadow-[inset_0_2px_12px_rgba(0,0,0,0.85),0_8px_24px_rgba(0,0,0,0.7)]'
                }`}
              >
                {/* 7 Carved Slot Wells */}
                <div className="relative grid grid-cols-7 gap-1">
                  {Array.from({ length: MAX_TRAY_SLOTS }).map((_, idx) => (
                    <div
                      key={idx}
                      ref={(el) => {
                        traySlotRefs.current[idx] = el;
                      }}
                      className="aspect-[1/1.08] rounded-lg bg-[#08060e] border border-stone-800/80 shadow-[inset_0_2px_6px_rgba(0,0,0,0.9)]"
                    />
                  ))}

                  {/* Sliding Tray Tiles Layer (GPU transform translate3d for smooth slot sliding!) */}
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
                            className={`w-full h-full rounded-lg p-1 flex items-center justify-center ${
                              isMatching ? 'animate-match-flash' : ''
                            }`}
                            style={{
                              background:
                                'linear-gradient(180deg, #272038 0%, #171324 62%, #100c18 100%)',
                              borderTop: `1.5px solid ${accent.rim}bb`,
                              borderLeft: '1px solid rgba(255,255,255,0.14)',
                              borderRight: '1px solid rgba(255,255,255,0.14)',
                              borderBottom: '3px solid #06040b',
                              boxShadow: isMatching
                                ? `0 0 20px ${accent.rim}, 0 0 12px #22d3ee`
                                : `0 4px 10px rgba(0,0,0,0.7), 0 0 8px ${accent.glow}`,
                            }}
                          >
                            <TileIcon type={item.type} className="w-full h-full" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 3 Reskinned Thai Horror Power-Up Buttons */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={handleRewind}
                  disabled={progress.rewindCount <= 0 || tray.length === 0 || screen !== 'PLAYING'}
                  className="min-h-[52px] rounded-xl bg-[#161224] hover:bg-[#1e1830] disabled:opacity-40 disabled:cursor-not-allowed border border-amber-500/30 px-2 py-1.5 flex flex-col items-center justify-center gap-0.5 active:scale-[0.97] transition cursor-pointer"
                >
                  <div className="flex items-center gap-1.5 text-amber-300">
                    <RotateCcw className="w-4 h-4" />
                    <span className="font-mono text-xs font-bold tabular-nums">
                      {progress.rewindCount}
                    </span>
                  </div>
                  <span className="text-[11px] font-medium text-stone-200 whitespace-nowrap truncate max-w-full">
                    {t.rewind}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleShuffle}
                  disabled={
                    progress.shuffleCount <= 0 || boardTiles.length < 2 || screen !== 'PLAYING'
                  }
                  className="min-h-[52px] rounded-xl bg-[#161224] hover:bg-[#1e1830] disabled:opacity-40 disabled:cursor-not-allowed border border-cyan-500/30 px-2 py-1.5 flex flex-col items-center justify-center gap-0.5 active:scale-[0.97] transition cursor-pointer"
                >
                  <div className="flex items-center gap-1.5 text-cyan-300">
                    <Wind className="w-4 h-4" />
                    <span className="font-mono text-xs font-bold tabular-nums">
                      {progress.shuffleCount}
                    </span>
                  </div>
                  <span className="text-[11px] font-medium text-stone-200 whitespace-nowrap truncate max-w-full">
                    {t.spiritWind}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleThirdEye}
                  disabled={progress.thirdEyeCount <= 0 || !canUseThirdEye || screen !== 'PLAYING'}
                  className="min-h-[52px] rounded-xl bg-[#161224] hover:bg-[#1e1830] disabled:opacity-40 disabled:cursor-not-allowed border border-purple-500/35 px-2 py-1.5 flex flex-col items-center justify-center gap-0.5 active:scale-[0.97] transition cursor-pointer"
                >
                  <div className="flex items-center gap-1.5 text-purple-300">
                    <Eye className="w-4 h-4" />
                    <span className="font-mono text-xs font-bold tabular-nums">
                      {progress.thirdEyeCount}
                    </span>
                  </div>
                  <span className="text-[11px] font-medium text-stone-200 whitespace-nowrap truncate max-w-full">
                    {t.thirdEye}
                  </span>
                </button>
              </div>
            </footer>
          </div>
        )}

        {/* === FIXED ANIMATION OVERLAYS (Flying Arc Tiles, Spirit Particles, Floating Combos) === */}
        <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
          {flyingTiles.map((f) => {
            const accent = TILE_ACCENT_COLORS[f.type];
            return (
              <div
                key={f.id}
                className="fixed rounded-xl p-1.5 flex items-center justify-center animate-tile-fly"
                style={
                  {
                    left: `${f.startX}px`,
                    top: `${f.startY}px`,
                    width: `${f.width}px`,
                    height: `${f.height}px`,
                    background: 'linear-gradient(180deg, #2d2542 0%, #171324 100%)',
                    borderTop: `1.5px solid ${accent.rim}`,
                    borderBottom: '3px solid #06040b',
                    boxShadow: `0 12px 24px rgba(0,0,0,0.85), 0 0 18px ${accent.glow}`,
                    '--dx': `${f.dx}px`,
                    '--dy': `${f.dy}px`,
                    '--scale-end': f.scaleEnd,
                  } as React.CSSProperties
                }
              >
                <TileIcon type={f.type} className="w-full h-full" />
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

        {/* === NON-INTRUSIVE BOTTOM BANNERS (Auto-Update, Offline, Auth Sync Toast) === */}
        {authToast && (
          <div className="pointer-events-none absolute top-14 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-xl bg-cyan-950/95 border border-cyan-400/50 text-xs font-semibold text-cyan-200 shadow-lg whitespace-nowrap animate-fade-in">
            {authToast}
          </div>
        )}

        {updateAvailable && screen === 'PLAYING' && (
          <button
            type="button"
            onClick={() => void applyUpdate()}
            className="absolute bottom-3 left-3 right-3 z-40 min-h-[44px] px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs flex items-center justify-center gap-2 shadow-[0_8px_28px_rgba(245,158,11,0.45)] transition cursor-pointer animate-fade-in"
          >
            <RefreshCw className="w-4 h-4 shrink-0" />
            <span>{t.updateBanner}</span>
          </button>
        )}

        {!isOnline && !updateAvailable && (
          <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 z-30 px-3 py-1 rounded-lg bg-stone-950/90 border border-amber-500/35 text-[11px] font-medium text-amber-300 flex items-center gap-1.5 whitespace-nowrap">
            <WifiOff className="w-3.5 h-3.5" />
            <span>{t.offlineBanner}</span>
          </div>
        )}

        {/* === MODALS === */}
        {screen === 'VICTORY' && (
          <VictoryModal
            lang={lang}
            level={levelData.config.level}
            isBoss={levelData.config.isBoss}
            rewardText={rewardSummary}
            timeRemainingSec={Math.ceil(timeRemainingMs / 1000)}
            maxCombo={maxCombo}
            onNextLevel={() => void attemptStartLevel(levelData.config.level + 1)}
            onMenu={() => setScreen('MENU')}
          />
        )}

        {screen === 'GAME_OVER' && (
          <GameOverModal
            lang={lang}
            reason={gameOverReason}
            level={levelData.config.level}
            isBoss={levelData.config.isBoss}
            fallbackLevel={Math.max(1, levelData.config.level - 5)}
            rewindCount={progress.rewindCount}
            thirdEyeCount={progress.thirdEyeCount}
            canThirdEye={canUseThirdEye}
            onRescueRewind={handleRewind}
            onRescueThirdEye={handleThirdEye}
            onRetry={() =>
              void attemptStartLevel(
                levelData.config.isBoss
                  ? Math.max(1, levelData.config.level - 5)
                  : levelData.config.level
              )
            }
            onMenu={() => setScreen('MENU')}
          />
        )}

        {leaderboardOpen && (
          <LeaderboardModal
            lang={lang}
            rows={leaderboardRows}
            loading={leaderboardLoading}
            error={leaderboardError}
            isOnline={isOnline}
            currentUser={currentUser}
            onSignIn={() => void handleGoogleSignIn()}
            onRefresh={() => void loadLeaderboard()}
            onClose={() => setLeaderboardOpen(false)}
          />
        )}

        {settingsOpen && (
          <SettingsModal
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
            onSignIn={() => void handleGoogleSignIn()}
            onSignOut={() => void handleSignOut()}
            onInstallApp={() => void install()}
            onOpenIOSGuide={() => {
              setSettingsOpen(false);
              setIosGuideOpen(true);
            }}
            onResetDemo={handleResetDemo}
            onClose={() => setSettingsOpen(false)}
          />
        )}

        {howToPlayOpen && (
          <HowToPlayModal lang={lang} onClose={() => setHowToPlayOpen(false)} />
        )}

        {iosGuideOpen && (
          <IOSInstallModal lang={lang} onClose={() => setIosGuideOpen(false)} />
        )}

        {updateAvailable && screen !== 'PLAYING' && (
          <ForceUpdateModal
            lang={lang}
            isUpdating={isApplyingUpdate}
            onUpdateNow={() => void applyUpdate()}
          />
        )}
      </div>
    </div>
  );
}
