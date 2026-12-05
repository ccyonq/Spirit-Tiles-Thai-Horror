import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Bot,
  ChevronLeft,
  Clock,
  Coins,
  Copy,
  Check,
  Flag,
  KeyRound,
  Loader2,
  Sparkles,
  Swords,
  WifiOff,
  Zap,
} from 'lucide-react';
import { audioEngine, triggerHaptic } from '../audio';
import {
  MAX_TRAY_SLOTS,
  PVP_BOT_LOSE_COINS,
  PVP_BOT_WIN_COINS,
  PVP_COMBO3_TIME_BONUS_MS,
  PVP_INITIAL_TILES,
  PVP_INITIAL_TIME_SEC,
  PVP_LOSE_COINS,
  PVP_MATCH_TIME_BONUS_MS,
  PVP_MAX_TIME_SEC,
  PVP_TILES_PER_ATTACK,
  PVP_WIN_COINS,
  computeRenderedBoardTiles,
  findTrayMatchIndices,
  generatePvpBoard,
  getSortedTrayInsertIndex,
  shuffleBoardTiles,
  shroudUncoveredTiles,
  spawnIncomingPvpTiles,
  updateBoardAfterRemoval,
  type BoardTile,
  type GeneratedLevel,
  type TrayTile,
} from '../game';
import { i18n, type Lang } from '../i18n';
import {
  cancelWaitingPvpMatch,
  createPrivatePvpRoom,
  findOrCreateQuickPvpMatch,
  finishPvpMatch,
  joinPrivatePvpRoom,
  sanitizeRoomCodeInput,
  sendPvpTileAttack,
  sendWaitingHeartbeat,
  subscribeToIncomingPvpAttacks,
  subscribeToPvpMatch,
  syncPvpLiveState,
  tryReconcileSimultaneousQuickMatch,
  type PvpAttackEvent,
  type PvpMatchDoc,
  type PvpRole,
} from '../pvpFirebase';
import {
  ALL_TILE_TYPES,
  ItemIcon,
  ShadowSpiritFace,
  StatusEmblem,
  TILE_ACCENT_COLORS,
  TileIcon,
  type GhostBadge,
  type TileType,
} from '../tileArt';
import { GameBoard } from './GameBoard';
import { MatchFxOverlay, type MatchFxHandle } from './MatchFxOverlay';

interface PvpArenaProps {
  lang: Lang;
  currentUser: User;
  displayName: string;
  avatarBadge: GhostBadge;
  isOnline: boolean;
  onExit: () => void;
  onRewardCoins: (coins: number, won: boolean) => void;
}

type PvpPhase = 'LOBBY' | 'WAITING' | 'COUNTDOWN' | 'PLAYING' | 'RESULT';

interface IncomingAttackPayload {
  id: string;
  tileType: TileType;
  combo: number;
}

const COMBO_WINDOW_MS = 4000;
const COUNTDOWN_TOTAL_MS = 3000;
const MATCH_CLEAR_ANIM_MS = 155;
const OPPONENT_DISCONNECT_TIMEOUT_MS = 22_000;
const BOT_UID = '__spirit_rival_bot__';
const EMPTY_ID_SET = new Set<string>();

function didMatchDocChangeForUi(
  prev: PvpMatchDoc | null,
  next: PvpMatchDoc,
  myUid: string
): boolean {
  if (!prev) return true;
  if (
    prev.id !== next.id ||
    prev.status !== next.status ||
    prev.winnerUid !== next.winnerUid ||
    prev.winReason !== next.winReason ||
    prev.guestUid !== next.guestUid ||
    prev.guestName !== next.guestName ||
    prev.roomCode !== next.roomCode
  ) {
    return true;
  }
  const amHost = next.hostUid === myUid;
  if (amHost) {
    return (
      prev.guestTilesLeft !== next.guestTilesLeft ||
      Math.ceil(prev.guestTimeMs / 1000) !== Math.ceil(next.guestTimeMs / 1000) ||
      prev.guestSentCount !== next.guestSentCount ||
      prev.guestCombo !== next.guestCombo
    );
  }
  return (
    prev.hostTilesLeft !== next.hostTilesLeft ||
    Math.ceil(prev.hostTimeMs / 1000) !== Math.ceil(next.hostTimeMs / 1000) ||
    prev.hostSentCount !== next.hostSentCount ||
    prev.hostCombo !== next.hostCombo
  );
}

function formatPvpClock(ms: number): string {
  const clamped = Math.max(0, ms);
  if (clamped < 10_000) {
    return `${(clamped / 1000).toFixed(1)}s`;
  }
  const sec = Math.ceil(clamped / 1000);
  return `${sec}s`;
}

function formatQueueElapsed(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const PvpArena: React.FC<PvpArenaProps> = React.memo(({
  lang,
  currentUser,
  displayName,
  avatarBadge,
  isOnline,
  onExit,
  onRewardCoins,
}) => {
  const t = i18n[lang];

  // === Matchmaking & Remote State ===
  const [phase, setPhase] = useState<PvpPhase>('LOBBY');
  const [matchId, setMatchId] = useState<string | null>(null);
  const [role, setRole] = useState<PvpRole>('host');
  const [matchDoc, setMatchDoc] = useState<PvpMatchDoc | null>(null);
  const [roomCodeInput, setRoomCodeInput] = useState('');
  const [lobbyBusy, setLobbyBusy] = useState(false);
  const [lobbyError, setLobbyError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [queueElapsedSec, setQueueElapsedSec] = useState(0);
  const [countdownNum, setCountdownNum] = useState(3);
  const [confirmSurrender, setConfirmSurrender] = useState(false);

  // === Active Duel Local Gameplay State ===
  const [levelData, setLevelData] = useState<GeneratedLevel>(() => generatePvpBoard('init_preview'));
  const [boardTiles, setBoardTiles] = useState<BoardTile[]>([]);
  const [tray, setTray] = useState<TrayTile[]>([]);
  const [pocketTile, setPocketTile] = useState<TrayTile | null>(null);
  const [matchingIds, setMatchingIds] = useState<Set<string>>(EMPTY_ID_SET);
  const [shuffleLeft, setShuffleLeft] = useState(1);
  const [isSwirling, setIsSwirling] = useState(false);
  const [isShaking, setIsShaking] = useState(false);
  const [isEnteringBoard, setIsEnteringBoard] = useState(false);
  const [incomingFlashIds, setIncomingFlashIds] = useState<Set<string>>(EMPTY_ID_SET);
  const [combo, setCombo] = useState(0);
  const [mySentCount, setMySentCount] = useState(0);
  const [myReceivedCount, setMyReceivedCount] = useState(0);
  const [attackChargeTiles, setAttackChargeTiles] = useState(0);
  const [displayTimeMs, setDisplayTimeMs] = useState(PVP_INITIAL_TIME_SEC * 1000);
  const [bannerText, setBannerText] = useState<{ text: string; tone: 'attack' | 'incoming' | 'info' } | null>(
    null
  );
  const [rewardClaimedForMatch, setRewardClaimedForMatch] = useState<string | null>(null);
  const [serverConfirmedResult, setServerConfirmedResult] = useState(false);
  const [isBotMatch, setIsBotMatch] = useState(false);

  // === Refs for zero-lag loop & async callbacks ===
  const phaseRef = useRef<PvpPhase>('LOBBY');
  phaseRef.current = phase;
  const matchIdRef = useRef<string | null>(null);
  matchIdRef.current = matchId;
  const roleRef = useRef<PvpRole>('host');
  roleRef.current = role;
  const matchDocRef = useRef<PvpMatchDoc | null>(null);
  const isBotMatchRef = useRef(false);
  isBotMatchRef.current = isBotMatch;

  const boardTilesRef = useRef<BoardTile[]>([]);
  boardTilesRef.current = boardTiles;
  const trayRef = useRef<TrayTile[]>([]);
  trayRef.current = tray;
  const pocketRef = useRef<TrayTile | null>(null);
  pocketRef.current = pocketTile;
  const matchingIdsRef = useRef<Set<string>>(EMPTY_ID_SET);
  matchingIdsRef.current = matchingIds;
  const matchingInProgressRef = useRef(false);
  const timeMsRef = useRef(PVP_INITIAL_TIME_SEC * 1000);
  const comboRef = useRef(0);
  const lastMatchAtRef = useRef(0);
  const sentCountRef = useRef(0);
  const attackChargeTilesRef = useRef(0);
  const lastSyncAtRef = useRef(0);
  const duelStartedAtRef = useRef(0);
  const finishedSentRef = useRef(false);
  const resultSfxPlayedRef = useRef(false);
  const initializedSeedRef = useRef<string | null>(null);
  const processedAttackIdsRef = useRef<Set<string>>(new Set());
  const deferredAttacksRef = useRef<IncomingAttackPayload[]>([]);
  const cursedMsMapRef = useRef<Map<string, number>>(new Map());
  const botStateRef = useRef({
    tilesLeft: PVP_INITIAL_TILES,
    timeMs: PVP_INITIAL_TIME_SEC * 1000,
    sentCount: 0,
    combo: 0,
    chargeTiles: 0,
    nextActionAtMs: 0,
    attackSeq: 0,
  });
  const pendingTimersRef = useRef<number[]>([]);
  const bannerTimerRef = useRef<number | null>(null);

  // DOM measurement & imperative FX refs
  const boardStageRef = useRef<HTMLDivElement | null>(null);
  const tileDomRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const traySlotRefs = useRef<Array<HTMLDivElement | null>>([]);
  const timerBarFillRef = useRef<HTMLDivElement | null>(null);
  const timerTextRef = useRef<HTMLSpanElement | null>(null);
  const fxRef = useRef<MatchFxHandle | null>(null);
  const [boardBounds, setBoardBounds] = useState({ width: 340, height: 340 });

  const clearPendingTimers = useCallback(() => {
    for (const id of pendingTimersRef.current) {
      window.clearTimeout(id);
    }
    pendingTimersRef.current = [];
  }, []);

  const scheduleTimeout = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      pendingTimersRef.current = pendingTimersRef.current.filter((tId) => tId !== id);
      fn();
    }, ms);
    pendingTimersRef.current.push(id);
    return id;
  }, []);

  const showBanner = useCallback((text: string, tone: 'attack' | 'incoming' | 'info') => {
    setBannerText({ text, tone });
    if (bannerTimerRef.current) window.clearTimeout(bannerTimerRef.current);
    bannerTimerRef.current = window.setTimeout(() => {
      setBannerText(null);
      bannerTimerRef.current = null;
    }, 2000);
  }, []);

  // Measure board container responsively
  useEffect(() => {
    const el = boardStageRef.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 40 && rect.height > 40) {
        setBoardBounds({ width: rect.width, height: rect.height });
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [phase]);

  // Cleanup waiting room if component unmounts while waiting
  useEffect(() => {
    return () => {
      clearPendingTimers();
      if (bannerTimerRef.current) window.clearTimeout(bannerTimerRef.current);
      if (phaseRef.current === 'WAITING' && matchIdRef.current && roleRef.current === 'host') {
        void cancelWaitingPvpMatch(matchIdRef.current);
      }
    };
  }, [clearPendingTimers]);

  // Derive authoritative role & opponent UID directly from matchDoc to prevent any role desync
  const resolveMyRole = useCallback((): PvpRole => {
    const docData = matchDocRef.current;
    if (docData) {
      if (docData.hostUid === currentUser.uid) return 'host';
      if (docData.guestUid === currentUser.uid) return 'guest';
    }
    return roleRef.current;
  }, [currentUser.uid]);

  const resolveOpponentUid = useCallback((): string => {
    if (isBotMatchRef.current) return BOT_UID;
    const docData = matchDocRef.current;
    if (!docData) return '';
    return docData.hostUid === currentUser.uid ? docData.guestUid : docData.hostUid;
  }, [currentUser.uid]);

  // Initialize deterministic board from shared match seed when duel begins
  const initializeDuelFromMatch = useCallback(
    (docData: PvpMatchDoc) => {
      clearPendingTimers();
      fxRef.current?.clearAll();
      const generated = generatePvpBoard(docData.seed);
      setLevelData(generated);
      setBoardTiles(generated.tiles);
      boardTilesRef.current = generated.tiles;
      setTray([]);
      trayRef.current = [];
      setPocketTile(null);
      pocketRef.current = null;
      setMatchingIds(EMPTY_ID_SET);
      matchingIdsRef.current = EMPTY_ID_SET;
      matchingInProgressRef.current = false;
      setShuffleLeft(1);
      setCombo(0);
      comboRef.current = 0;
      lastMatchAtRef.current = 0;
      setMySentCount(0);
      sentCountRef.current = 0;
      setMyReceivedCount(0);
      setAttackChargeTiles(0);
      attackChargeTilesRef.current = 0;
      setIncomingFlashIds(EMPTY_ID_SET);
      setConfirmSurrender(false);
      setBannerText(null);
      setServerConfirmedResult(false);
      finishedSentRef.current = false;
      resultSfxPlayedRef.current = false;
      processedAttackIdsRef.current.clear();
      deferredAttacksRef.current = [];
      cursedMsMapRef.current.clear();

      const startMs = docData.durationSec * 1000;
      timeMsRef.current = startMs;
      setDisplayTimeMs(startMs);
      if (timerBarFillRef.current) {
        timerBarFillRef.current.style.transform = `scaleX(${Math.min(1, startMs / (PVP_MAX_TIME_SEC * 1000))})`;
      }

      setIsEnteringBoard(true);
      scheduleTimeout(() => setIsEnteringBoard(false), 380);
    },
    [clearPendingTimers, scheduleTimeout]
  );

  // Helper to get opponent info from matchDoc
  const opponentInfo = useMemo(() => {
    if (!matchDoc) {
      return {
        uid: '',
        name: '...',
        badge: 'lantern' as GhostBadge,
        tilesLeft: 36,
        timeMs: PVP_INITIAL_TIME_SEC * 1000,
        sentCount: 0,
        combo: 0,
        heartbeatMs: 0,
      };
    }
    const amHost = matchDoc.hostUid === currentUser.uid;
    if (amHost) {
      return {
        uid: matchDoc.guestUid,
        name: matchDoc.guestName || 'Rival',
        badge: matchDoc.guestBadge,
        tilesLeft: matchDoc.guestTilesLeft,
        timeMs: matchDoc.guestTimeMs,
        sentCount: matchDoc.guestSentCount,
        combo: matchDoc.guestCombo,
        heartbeatMs: matchDoc.guestHeartbeatMs,
      };
    }
    return {
      uid: matchDoc.hostUid,
      name: matchDoc.hostName || 'Rival',
      badge: matchDoc.hostBadge,
      tilesLeft: matchDoc.hostTilesLeft,
      timeMs: matchDoc.hostTimeMs,
      sentCount: matchDoc.hostSentCount,
      combo: matchDoc.hostCombo,
      heartbeatMs: matchDoc.hostHeartbeatMs,
    };
  }, [matchDoc, currentUser.uid]);

  const myTilesLeft = boardTiles.length + tray.length + (pocketTile ? 1 : 0);

  // Throttled live telemetry sync to Firestore (no-op for local Bot duel or finished duel)
  const pushLiveState = useCallback(
    (force = false) => {
      if (isBotMatchRef.current || finishedSentRef.current) return;
      const id = matchIdRef.current;
      if (!id || phaseRef.current !== 'PLAYING') return;
      const now = Date.now();
      if (!force && now - lastSyncAtRef.current < 1100) return;
      lastSyncAtRef.current = now;

      const totalLeft =
        boardTilesRef.current.length + trayRef.current.length + (pocketRef.current ? 1 : 0);
      void syncPvpLiveState(
        id,
        resolveMyRole(),
        totalLeft,
        Math.round(timeMsRef.current),
        sentCountRef.current,
        comboRef.current
      );
    },
    [resolveMyRole]
  );

  // Subscribe to match document whenever matchId is active (Firestore matches only)
  useEffect(() => {
    if (!matchId || isBotMatch) return;

    const unsub = subscribeToPvpMatch(
      matchId,
      (docData) => {
        if (!docData) {
          if (phaseRef.current === 'WAITING') {
            setPhase('LOBBY');
            setMatchId(null);
            matchDocRef.current = null;
            setMatchDoc(null);
          }
          return;
        }

        const prevDoc = matchDocRef.current;
        matchDocRef.current = docData;

        const derivedRole: PvpRole = docData.hostUid === currentUser.uid ? 'host' : 'guest';
        if (roleRef.current !== derivedRole) {
          roleRef.current = derivedRole;
          setRole(derivedRole);
        }

        // Only push React state when opponent telemetry, status, or winner changed (skips own write echoes!)
        if (docData.status === 'finished' || didMatchDocChangeForUi(prevDoc, docData, currentUser.uid)) {
          setMatchDoc(docData);
        }

        if (docData.status === 'cancelled' && phaseRef.current === 'WAITING') {
          setPhase('LOBBY');
          setMatchId(null);
          return;
        }

        // Transition WAITING -> COUNTDOWN when opponent joins
        if (docData.status === 'active' && initializedSeedRef.current !== docData.id) {
          initializedSeedRef.current = docData.id;
          initializeDuelFromMatch(docData);
          setPhase('COUNTDOWN');
          setCountdownNum(3);
          audioEngine.playBossIntro();
          triggerHaptic('unlock');
        }

        // Transition to RESULT (or reconcile photo-finish winner) when server locks 'finished'
        if (docData.status === 'finished') {
          finishedSentRef.current = true;
          setServerConfirmedResult(true);
          if (phaseRef.current !== 'RESULT') {
            setPhase('RESULT');
          }
          if (!resultSfxPlayedRef.current) {
            resultSfxPlayedRef.current = true;
            const didWin = docData.winnerUid === currentUser.uid;
            if (didWin) {
              audioEngine.playVictory(true);
              triggerHaptic('match');
            } else {
              audioEngine.playGameOver();
              triggerHaptic('danger');
            }
          }
        }
      },
      () => {
        setLobbyError(t.pvpSyncError);
      }
    );

    return () => unsub();
  }, [matchId, isBotMatch, currentUser.uid, initializeDuelFromMatch, t.pvpSyncError]);

  // Grant Spirit Coin reward once per server-confirmed finished match (or local Bot duel)
  useEffect(() => {
    if (phase !== 'RESULT' || !matchDoc || matchDoc.status !== 'finished') return;
    if (!isBotMatch && !serverConfirmedResult) return;
    if (rewardClaimedForMatch === matchDoc.id) return;
    setRewardClaimedForMatch(matchDoc.id);
    const won = matchDoc.winnerUid === currentUser.uid;
    const reward = isBotMatch
      ? won
        ? PVP_BOT_WIN_COINS
        : PVP_BOT_LOSE_COINS
      : won
        ? PVP_WIN_COINS
        : PVP_LOSE_COINS;
    onRewardCoins(reward, won);
  }, [
    phase,
    matchDoc,
    isBotMatch,
    serverConfirmedResult,
    rewardClaimedForMatch,
    currentUser.uid,
    onRewardCoins,
  ]);

  // Waiting queue timer, heartbeat, and simultaneous quick-match reconciler
  useEffect(() => {
    if (phase !== 'WAITING' || !matchId) return;

    setQueueElapsedSec(0);
    const secTimer = window.setInterval(() => {
      setQueueElapsedSec((s) => s + 1);
    }, 1000);

    const hbTimer = window.setInterval(() => {
      if (roleRef.current === 'host') {
        void sendWaitingHeartbeat(matchId);
      }
    }, 10_000);

    const reconcileTimer = window.setInterval(() => {
      const m = matchDocRef.current;
      if (roleRef.current === 'host' && (!m || m.mode === 'quick')) {
        void tryReconcileSimultaneousQuickMatch(
          currentUser,
          displayName,
          avatarBadge,
          matchId
        ).then((joined) => {
          if (joined && phaseRef.current === 'WAITING') {
            setRole(joined.role);
            setMatchId(joined.matchId);
          }
        });
      }
    }, 3500);

    return () => {
      window.clearInterval(secTimer);
      window.clearInterval(hbTimer);
      window.clearInterval(reconcileTimer);
    };
  }, [phase, matchId, currentUser, displayName, avatarBadge]);

  // Land incoming 3-tile attacks directly onto the player's PvP board (with Combo Curses!)
  const landIncomingAttacks = useCallback(
    (incoming: IncomingAttackPayload[]) => {
      if (incoming.length === 0 || finishedSentRef.current) return;
      let nextBoard = boardTilesRef.current;
      const allSpawnedIds: string[] = [];
      let lastTileType: TileType = incoming[incoming.length - 1].tileType;
      let hadMirage = false;
      let hadCursed = false;

      for (const atk of incoming) {
        lastTileType = atk.tileType;
        const result = spawnIncomingPvpTiles(
          nextBoard,
          atk.tileType,
          atk.id,
          levelData.gridCols,
          levelData.gridRows,
          atk.combo
        );
        nextBoard = result.tiles;
        allSpawnedIds.push(...result.spawnedIds);
        if (result.appliedMirage) hadMirage = true;
        if (result.appliedCursed) {
          hadCursed = true;
          for (const sid of result.spawnedIds) {
            const spawnedTile = nextBoard.find((b) => b.id === sid);
            if (spawnedTile?.cursed) {
              cursedMsMapRef.current.set(sid, spawnedTile.cursedMs);
            }
          }
        }
      }

      boardTilesRef.current = nextBoard;
      setBoardTiles(nextBoard);
      setMyReceivedCount((c) => c + incoming.length * 3);

      audioEngine.playTimerWarning();
      audioEngine.playSpiritWhisper();
      triggerHaptic('danger');
      setIsShaking(true);
      scheduleTimeout(() => setIsShaking(false), 280);
      setIncomingFlashIds(new Set(allSpawnedIds));
      scheduleTimeout(() => setIncomingFlashIds(EMPTY_ID_SET), 950);

      const totalDropped = incoming.length * 3;
      const tileName = t.tiles[lastTileType];
      const curseSuffix = hadCursed
        ? ` · ${t.pvpCurseCountdownTag}`
        : hadMirage
          ? ` · ${t.pvpCurseMirageTag}`
          : '';
      showBanner(
        `${t.pvpIncomingBanner
          .replace('{count}', String(totalDropped))
          .replace('{tile}', tileName)}${curseSuffix}`,
        'incoming'
      );

      pushLiveState(true);
    },
    [
      levelData.gridCols,
      levelData.gridRows,
      scheduleTimeout,
      showBanner,
      pushLiveState,
      t.pvpIncomingBanner,
      t.pvpCurseCountdownTag,
      t.pvpCurseMirageTag,
      t.tiles,
    ]
  );

  // 3-2-1 Duel Countdown (flushes any early attacks received during countdown immediately on GO!)
  useEffect(() => {
    if (phase !== 'COUNTDOWN') return;
    const startAt = performance.now();
    setCountdownNum(3);

    const tick = window.setInterval(() => {
      const elapsed = performance.now() - startAt;
      const remaining = COUNTDOWN_TOTAL_MS - elapsed;
      if (remaining <= 0) {
        window.clearInterval(tick);
        duelStartedAtRef.current = Date.now();
        phaseRef.current = 'PLAYING';
        setPhase('PLAYING');
        audioEngine.playFeverStart();
        triggerHaptic('match');
        if (deferredAttacksRef.current.length > 0 && !finishedSentRef.current) {
          const queued = deferredAttacksRef.current;
          deferredAttacksRef.current = [];
          landIncomingAttacks(queued);
        }
        return;
      }
      const nextNum = Math.ceil(remaining / 1000);
      setCountdownNum((prev) => {
        if (prev !== nextNum) {
          audioEngine.playTimerTick(nextNum);
        }
        return nextNum;
      });
    }, 100);

    return () => window.clearInterval(tick);
  }, [phase, landIncomingAttacks]);

  // Continuous real-time listener for incoming 3-tile attacks across COUNTDOWN + PLAYING
  // (Never tears down on COUNTDOWN -> PLAYING transition, and buffers any attack arriving during countdown!)
  const isDuelListening = Boolean(
    matchId && !isBotMatch && (phase === 'COUNTDOWN' || phase === 'PLAYING')
  );

  useEffect(() => {
    if (!isDuelListening || !matchId) return;

    const unsub = subscribeToIncomingPvpAttacks(
      matchId,
      currentUser.uid,
      (attacks: PvpAttackEvent[]) => {
        if (finishedSentRef.current) return;
        const fresh: IncomingAttackPayload[] = [];
        for (const atk of attacks) {
          if (!processedAttackIdsRef.current.has(atk.id)) {
            processedAttackIdsRef.current.add(atk.id);
            fresh.push({
              id: atk.id,
              tileType: atk.tileType,
              combo: Math.max(1, atk.combo),
            });
          }
        }
        if (fresh.length === 0) return;

        if (phaseRef.current === 'COUNTDOWN') {
          deferredAttacksRef.current.push(...fresh);
          return;
        }
        if (phaseRef.current === 'PLAYING') {
          landIncomingAttacks(fresh);
        }
      }
    );

    return () => unsub();
  }, [isDuelListening, matchId, currentUser.uid, landIncomingAttacks]);

  // Instant duel finish helper (1-RTT Firestore updateDoc + optimistic immediate RESULT transition!)
  const triggerDuelEnd = useCallback(
    (
      winnerUid: string,
      winReason: 'cleared' | 'timer' | 'tray_full' | 'forfeit',
      options?: { overrideMyTilesLeft?: number; delayResultUiMs?: number }
    ) => {
      if (finishedSentRef.current) return;
      finishedSentRef.current = true;
      deferredAttacksRef.current = [];

      const computedLeft =
        boardTilesRef.current.length + trayRef.current.length + (pocketRef.current ? 1 : 0);
      const finalTilesLeft =
        options?.overrideMyTilesLeft !== undefined ? options.overrideMyTilesLeft : computedLeft;
      const finalTimeMs = Math.round(timeMsRef.current);
      const finalSent = sentCountRef.current;
      const myResolvedRole = resolveMyRole();

      const applyLocalResultTransition = () => {
        setMatchDoc((prev) => {
          if (!prev) return prev;
          if (prev.status === 'finished') return prev;
          const optimistic: PvpMatchDoc =
            myResolvedRole === 'host'
              ? {
                  ...prev,
                  status: 'finished',
                  winnerUid,
                  winReason,
                  hostTilesLeft: finalTilesLeft,
                  hostTimeMs: finalTimeMs,
                  hostSentCount: finalSent,
                  ...(isBotMatchRef.current
                    ? {
                        guestTilesLeft: botStateRef.current.tilesLeft,
                        guestTimeMs: Math.round(botStateRef.current.timeMs),
                        guestSentCount: botStateRef.current.sentCount,
                      }
                    : {}),
                }
              : {
                  ...prev,
                  status: 'finished',
                  winnerUid,
                  winReason,
                  guestTilesLeft: finalTilesLeft,
                  guestTimeMs: finalTimeMs,
                  guestSentCount: finalSent,
                };
          matchDocRef.current = optimistic;
          return optimistic;
        });

        phaseRef.current = 'RESULT';
        setPhase('RESULT');
        if (!resultSfxPlayedRef.current) {
          resultSfxPlayedRef.current = true;
          const didWin = winnerUid === currentUser.uid;
          if (didWin) {
            audioEngine.playVictory(true);
            triggerHaptic('match');
          } else {
            audioEngine.playGameOver();
            triggerHaptic('danger');
          }
        }
      };

      if (isBotMatchRef.current) {
        setServerConfirmedResult(true);
        if (options?.delayResultUiMs && options.delayResultUiMs > 0) {
          scheduleTimeout(applyLocalResultTransition, options.delayResultUiMs);
        } else {
          applyLocalResultTransition();
        }
        return;
      }

      const activeMatchId = matchIdRef.current;
      if (!activeMatchId) return;

      // Fire 1-RTT atomic Firestore finish immediately (in parallel with any short pop animation!)
      void finishPvpMatch(
        activeMatchId,
        myResolvedRole,
        winnerUid,
        winReason,
        finalTilesLeft,
        finalTimeMs,
        finalSent
      ).then((res) => {
        if (res.match && res.match.status === 'finished') {
          matchDocRef.current = res.match;
          setMatchDoc(res.match);
          setServerConfirmedResult(true);
        } else if (res.ok) {
          setServerConfirmedResult(true);
        }
      });

      if (options?.delayResultUiMs && options.delayResultUiMs > 0) {
        scheduleTimeout(applyLocalResultTransition, options.delayResultUiMs);
      } else {
        applyLocalResultTransition();
      }
    },
    [currentUser.uid, resolveMyRole, scheduleTimeout]
  );

  // High-FPS personal survival countdown timer, 1Hz Cursed tile ticking & AI Bot simulation
  useEffect(() => {
    if (phase !== 'PLAYING') return;

    let lastTick = performance.now();
    let lastDisplayedSec = Math.ceil(timeMsRef.current / 1000);
    let lastDisplayedTenth = Math.ceil(timeMsRef.current / 100);
    let lastWarningBeepSec = 11;

    if (isBotMatchRef.current && botStateRef.current.nextActionAtMs === 0) {
      botStateRef.current.nextActionAtMs = Date.now() + 2600 + Math.random() * 1100;
    }

    const timer = window.setInterval(() => {
      if (phaseRef.current !== 'PLAYING' || finishedSentRef.current) return;
      const nowPerf = performance.now();
      const nowWall = Date.now();
      const dt = Math.min(250, nowPerf - lastTick);
      lastTick = nowPerf;

      // 1. Tick any Cursed Combo-Curse tiles at 1Hz React state updates (zero 12.5Hz board cloning!)
      const curBoard = boardTilesRef.current;
      let needsCursedUiSync = false;
      let eruptedTileId: string | null = null;
      for (let i = 0; i < curBoard.length; i++) {
        const b = curBoard[i];
        if (b.cursed && !(b.shadow && !b.revealed)) {
          const prevMs = cursedMsMapRef.current.get(b.id) ?? b.cursedMs;
          const nextMs = Math.max(0, prevMs - dt);
          cursedMsMapRef.current.set(b.id, nextMs);
          if (nextMs <= 0) {
            eruptedTileId = b.id;
            needsCursedUiSync = true;
          } else if (Math.ceil(nextMs / 1000) !== Math.ceil(b.cursedMs / 1000)) {
            needsCursedUiSync = true;
          }
        }
      }
      if (needsCursedUiSync) {
        let updatedBoard = curBoard.map((tile) => {
          if (!tile.cursed) return tile;
          const tracked = cursedMsMapRef.current.get(tile.id);
          if (tracked === undefined) return tile;
          if (tracked <= 0) {
            cursedMsMapRef.current.delete(tile.id);
            return { ...tile, cursed: false, cursedMs: 0 };
          }
          if (tracked !== tile.cursedMs) {
            return { ...tile, cursedMs: tracked };
          }
          return tile;
        });
        if (eruptedTileId) {
          const shrouded = shroudUncoveredTiles(updatedBoard, 1, eruptedTileId);
          updatedBoard = shrouded.tiles;
          audioEngine.playSpiritWhisper();
          showBanner(t.cursedEruptToast, 'incoming');
        }
        boardTilesRef.current = updatedBoard;
        setBoardTiles(updatedBoard);
      }

      // 2. Reset combo if window expired
      if (comboRef.current > 0 && nowWall - lastMatchAtRef.current > COMBO_WINDOW_MS) {
        comboRef.current = 0;
        setCombo(0);
      }

      // 3. Personal timer tick (direct DOM transform + direct DOM text — zero 10Hz/1Hz React re-renders!)
      const nextMs = Math.max(0, timeMsRef.current - dt);
      timeMsRef.current = nextMs;

      if (timerBarFillRef.current) {
        const pct = Math.max(0, Math.min(1, nextMs / (PVP_MAX_TIME_SEC * 1000)));
        timerBarFillRef.current.style.transform = `scaleX(${pct})`;
      }

      if (nextMs <= 10_000) {
        const tenth = Math.ceil(nextMs / 100);
        if (tenth !== lastDisplayedTenth) {
          lastDisplayedTenth = tenth;
          if (timerTextRef.current) {
            timerTextRef.current.textContent = formatPvpClock(nextMs);
          }
          // Trigger one state sync when entering the <=10s low-timer zone
          if (lastDisplayedSec > 10) {
            lastDisplayedSec = 10;
            setDisplayTimeMs(nextMs);
          }
        }
        const wholeSec = Math.ceil(nextMs / 1000);
        if (wholeSec > 0 && wholeSec < lastWarningBeepSec) {
          lastWarningBeepSec = wholeSec;
          audioEngine.playTimerTick(wholeSec);
        }
      } else {
        const wholeSec = Math.ceil(nextMs / 1000);
        if (wholeSec !== lastDisplayedSec) {
          const wasLow = lastDisplayedSec <= 10;
          lastDisplayedSec = wholeSec;
          if (timerTextRef.current) {
            timerTextRef.current.textContent = formatPvpClock(nextMs);
          }
          if (wasLow) {
            setDisplayTimeMs(nextMs);
          }
        }
      }

      // Personal survival timer ran out -> opponent wins immediately
      if (nextMs <= 0) {
        if (timerTextRef.current) {
          timerTextRef.current.textContent = formatPvpClock(0);
        }
        setDisplayTimeMs(0);
        const oppUid = resolveOpponentUid();
        if (oppUid) {
          triggerDuelEnd(oppUid, 'timer');
          return;
        }
      }

      // 4. AI Spirit Rival Bot simulation loop
      if (isBotMatchRef.current) {
        const bot = botStateRef.current;
        bot.timeMs = Math.max(0, bot.timeMs - dt);
        if (bot.timeMs <= 0) {
          triggerDuelEnd(currentUser.uid, 'timer');
          return;
        }

        if (nowWall >= bot.nextActionAtMs) {
          bot.tilesLeft = Math.max(0, bot.tilesLeft - 3);
          bot.combo = Math.random() < 0.72 ? Math.min(6, bot.combo + 1) : 1;
          const botBonus =
            PVP_MATCH_TIME_BONUS_MS + (bot.combo % 3 === 0 ? PVP_COMBO3_TIME_BONUS_MS : 0);
          bot.timeMs = Math.min(PVP_MAX_TIME_SEC * 1000, bot.timeMs + botBonus);
          bot.chargeTiles += 3;

          if (bot.tilesLeft <= 0) {
            triggerDuelEnd(BOT_UID, 'cleared');
            return;
          }

          if (bot.chargeTiles >= PVP_TILES_PER_ATTACK) {
            bot.chargeTiles = 0;
            bot.sentCount += 3;
            bot.attackSeq += 1;
            const atkTile =
              ALL_TILE_TYPES[Math.floor(Math.random() * ALL_TILE_TYPES.length)];
            landIncomingAttacks([
              { id: `bot_atk_${bot.attackSeq}_${nowWall}`, tileType: atkTile, combo: bot.combo },
            ]);
          }

          const pacingBase = bot.tilesLeft < 12 ? 3050 : 2700;
          bot.nextActionAtMs = nowWall + pacingBase + Math.random() * 1350;

          setMatchDoc((prev) =>
            prev
              ? {
                  ...prev,
                  guestTilesLeft: bot.tilesLeft,
                  guestTimeMs: Math.round(bot.timeMs),
                  guestSentCount: bot.sentCount,
                  guestCombo: bot.combo,
                }
              : prev
          );
        }
      }
    }, 80);

    // Sync live state & check opponent disconnect every 2.5s (Firestore matches only)
    const syncTimer = window.setInterval(() => {
      if (phaseRef.current !== 'PLAYING' || finishedSentRef.current) return;
      if (isBotMatchRef.current) {
        setMatchDoc((prev) =>
          prev
            ? {
                ...prev,
                guestTimeMs: Math.round(botStateRef.current.timeMs),
              }
            : prev
        );
        return;
      }

      pushLiveState(true);

      const docData = matchDocRef.current;
      if (docData && Date.now() - duelStartedAtRef.current > 10_000) {
        const myRoleNow = resolveMyRole();
        const oppHb = myRoleNow === 'host' ? docData.guestHeartbeatMs : docData.hostHeartbeatMs;
        if (oppHb > 0 && Date.now() - oppHb > OPPONENT_DISCONNECT_TIMEOUT_MS) {
          triggerDuelEnd(currentUser.uid, 'forfeit');
        }
      }
    }, 2500);

    return () => {
      window.clearInterval(timer);
      window.clearInterval(syncTimer);
    };
  }, [
    phase,
    currentUser.uid,
    pushLiveState,
    triggerDuelEnd,
    landIncomingAttacks,
    resolveMyRole,
    resolveOpponentUid,
    showBanner,
    t.cursedEruptToast,
  ]);

  // === Match-3 Resolution + Direct +3 Tile Attack + Instant Win/Loss Check ===
  useEffect(() => {
    if (phase !== 'PLAYING' || matchingInProgressRef.current || finishedSentRef.current) return;

    const match = findTrayMatchIndices(tray);
    if (match) {
      const matchedTileIds = match.indices.map((i) => tray[i].id);
      const idSet = new Set(matchedTileIds);
      matchingInProgressRef.current = true;
      matchingIdsRef.current = idSet;
      setMatchingIds(idSet);

      const now = Date.now();
      const nextCombo =
        lastMatchAtRef.current > 0 && now - lastMatchAtRef.current <= COMBO_WINDOW_MS
          ? comboRef.current + 1
          : 1;
      comboRef.current = nextCombo;
      lastMatchAtRef.current = now;
      setCombo(nextCombo);

      audioEngine.playMatchCombo(nextCombo);
      triggerHaptic('match');

      // Burst FX at middle matched tray slot
      const midIdx = match.indices[1];
      const slotEl = traySlotRefs.current[midIdx];
      if (slotEl) {
        const rect = slotEl.getBoundingClientRect();
        fxRef.current?.spawnMatchBurst(
          rect.left + rect.width / 2,
          rect.top + rect.height / 2,
          match.type,
          nextCombo,
          nextCombo >= 2 ? `x${nextCombo}` : ''
        );
      }

      // Grant personal survival time bonus (+2.5s per match, +2s bonus on x3 combos)
      const bonusMs =
        PVP_MATCH_TIME_BONUS_MS + (nextCombo % 3 === 0 ? PVP_COMBO3_TIME_BONUS_MS : 0);
      const nextTimeMs = Math.min(PVP_MAX_TIME_SEC * 1000, timeMsRef.current + bonusMs);
      timeMsRef.current = nextTimeMs;
      if (timerTextRef.current) {
        timerTextRef.current.textContent = formatPvpClock(nextTimeMs);
      }
      if ((displayTimeMs <= 10_000) !== (nextTimeMs <= 10_000)) {
        setDisplayTimeMs(nextTimeMs);
      }
      if (timerBarFillRef.current) {
        timerBarFillRef.current.style.transform = `scaleX(${Math.min(
          1,
          nextTimeMs / (PVP_MAX_TIME_SEC * 1000)
        )})`;
      }

      // Check immediate Board Clear Victory BEFORE anything else!
      const willClearBoard =
        boardTilesRef.current.length === 0 &&
        trayRef.current.length <= 3 &&
        !pocketRef.current;

      if (willClearBoard) {
        // Lock victory immediately so no late attack can cancel it, and fire 1-RTT finish NOW!
        triggerDuelEnd(currentUser.uid, 'cleared', {
          overrideMyTilesLeft: 0,
          delayResultUiMs: MATCH_CLEAR_ANIM_MS,
        });
        scheduleTimeout(() => {
          const remainingTray = trayRef.current.filter((item) => !idSet.has(item.id));
          trayRef.current = remainingTray;
          setTray(remainingTray);
          matchingIdsRef.current = EMPTY_ID_SET;
          setMatchingIds(EMPTY_ID_SET);
          matchingInProgressRef.current = false;
        }, MATCH_CLEAR_ANIM_MS);
        return;
      }

      // Every Match-3 sends 3 matching tiles directly onto the opponent's board!
      const bonusSecText = (bonusMs / 1000).toFixed(1).replace(/\.0$/, '');
      const nextCharge = attackChargeTilesRef.current + 3;
      if (nextCharge >= PVP_TILES_PER_ATTACK) {
        attackChargeTilesRef.current = 0;
        setAttackChargeTiles(0);
        sentCountRef.current += 3;
        setMySentCount(sentCountRef.current);

        if (isBotMatchRef.current) {
          botStateRef.current.tilesLeft += 3;
          setMatchDoc((prev) =>
            prev
              ? {
                  ...prev,
                  guestTilesLeft: botStateRef.current.tilesLeft,
                  hostSentCount: sentCountRef.current,
                }
              : prev
          );
        } else {
          const mId = matchIdRef.current;
          const oppUid = resolveOpponentUid();
          if (mId && oppUid) {
            void sendPvpTileAttack(mId, currentUser.uid, oppUid, match.type, nextCombo);
          }
        }

        showBanner(
          t.pvpSentBanner
            .replace('{tile}', t.tiles[match.type])
            .replace('{sec}', bonusSecText),
          'attack'
        );
      } else {
        attackChargeTilesRef.current = nextCharge;
        setAttackChargeTiles(nextCharge);
        showBanner(
          t.pvpChargeBanner
            .replace('{cur}', String(nextCharge))
            .replace('{max}', String(PVP_TILES_PER_ATTACK))
            .replace('{sec}', bonusSecText),
          'info'
        );
      }

      scheduleTimeout(() => {
        const remainingTray = trayRef.current.filter((item) => !idSet.has(item.id));
        trayRef.current = remainingTray;
        setTray(remainingTray);
        matchingIdsRef.current = EMPTY_ID_SET;
        setMatchingIds(EMPTY_ID_SET);
        matchingInProgressRef.current = false;

        // Re-check board clear in case player cleared remaining tiles during the 155ms pop
        if (
          !finishedSentRef.current &&
          boardTilesRef.current.length === 0 &&
          remainingTray.length === 0 &&
          !pocketRef.current
        ) {
          triggerDuelEnd(currentUser.uid, 'cleared', { overrideMyTilesLeft: 0 });
        } else {
          pushLiveState(true);
        }
      }, MATCH_CLEAR_ANIM_MS);
      return;
    }

    // Check Tray Full Loss (opponent wins immediately!)
    if (tray.length >= MAX_TRAY_SLOTS) {
      const oppUid = resolveOpponentUid();
      if (oppUid) {
        triggerDuelEnd(oppUid, 'tray_full');
      }
    }
  }, [
    tray,
    phase,
    currentUser.uid,
    resolveOpponentUid,
    scheduleTimeout,
    showBanner,
    pushLiveState,
    triggerDuelEnd,
    t.pvpChargeBanner,
    t.pvpSentBanner,
    t.tiles,
  ]);

  // Compute sorted board tiles + cover detection via optimized shared helper
  const renderedBoardTiles = useMemo(
    () => (phase === 'COUNTDOWN' || phase === 'PLAYING' ? computeRenderedBoardTiles(boardTiles) : []),
    [boardTiles, phase]
  );

  // Board geometry (responsive to all phone widths/heights, accounting for 3D layer lift)
  const { unitSize, tilePx, boardWidthPx, boardHeightPx, layerLiftPx } = useMemo(() => {
    const liftPx = 14;
    const availW = Math.max(200, boardBounds.width - 6);
    const availH = Math.max(170, boardBounds.height - liftPx - 8);
    const u = Math.max(
      15,
      Math.min(39, Math.floor(Math.min(availW / levelData.gridCols, availH / levelData.gridRows)))
    );
    return {
      unitSize: u,
      tilePx: u * 2,
      boardWidthPx: levelData.gridCols * u,
      boardHeightPx: levelData.gridRows * u,
      layerLiftPx: liftPx,
    };
  }, [boardBounds.width, boardBounds.height, levelData.gridCols, levelData.gridRows]);

  // Referentially stable tap handler for memoized GameBoard (snappy rapid taps even during 155ms pop!)
  const handleTapTileId = useCallback(
    (tileId: string) => {
      if (phaseRef.current !== 'PLAYING' || finishedSentRef.current) return;
      const curBoard = boardTilesRef.current;
      const curTray = trayRef.current;
      const effectiveTrayLen = curTray.length - matchingIdsRef.current.size;
      if (effectiveTrayLen >= MAX_TRAY_SLOTS || curTray.length >= MAX_TRAY_SLOTS + 2) return;

      const tile = curBoard.find((b) => b.id === tileId);
      if (!tile) return;

      // Verify tile is uncovered
      for (let i = 0; i < curBoard.length; i++) {
        const other = curBoard[i];
        if (
          other.layer > tile.layer &&
          Math.abs(tile.col - other.col) < 2 &&
          Math.abs(tile.row - other.row) < 2
        ) {
          audioEngine.playBlockedTap();
          return;
        }
      }

      // Combo Curse: Mirage Decoy shatters on first tap!
      if (tile.mirageType && !(tile.shadow && !tile.revealed)) {
        audioEngine.playMirageShatter();
        triggerHaptic('unlock');
        const shatteredBoard = curBoard.map((b) =>
          b.id === tile.id ? { ...b, mirageType: undefined } : b
        );
        boardTilesRef.current = shatteredBoard;
        setBoardTiles(shatteredBoard);
        showBanner(t.mirageShatterToast, 'info');
        return;
      }

      audioEngine.playTileTap();
      triggerHaptic('tap');

      const insertIdx = getSortedTrayInsertIndex(curTray, tile.type);
      const fromEl = tileDomRefs.current.get(tile.id);
      const toEl = traySlotRefs.current[Math.min(insertIdx, MAX_TRAY_SLOTS - 1)];

      if (fromEl && toEl) {
        const fromRect = fromEl.getBoundingClientRect();
        const toRect = toEl.getBoundingClientRect();
        const targetX = toRect.left + (toRect.width - fromRect.width) / 2;
        const targetY = toRect.top + (toRect.height - fromRect.height) / 2;
        fxRef.current?.spawnFlyingTile(
          {
            id: `pvp_fly_${tile.id}_${Date.now()}`,
            type: tile.type,
            startX: fromRect.left,
            startY: fromRect.top,
            width: fromRect.width,
            height: fromRect.height,
            dx: targetX - fromRect.left,
            dy: targetY - fromRect.top,
            scaleEnd: Math.max(0.55, Math.min(1, toRect.width / Math.max(1, fromRect.width))),
          },
          155
        );
      }

      cursedMsMapRef.current.delete(tile.id);
      const rawRemaining = curBoard.filter((b) => b.id !== tile.id);
      const { tiles: nextBoard } = updateBoardAfterRemoval(rawRemaining, new Set([tile.id]));
      const nextTray = [...curTray];
      nextTray.splice(insertIdx, 0, {
        id: tile.id,
        type: tile.type,
        originTile: tile,
      });

      boardTilesRef.current = nextBoard;
      trayRef.current = nextTray;
      setBoardTiles(nextBoard);
      setTray(nextTray);

      // Avoid firing a redundant live-state write if this tap completes the final board-clearing Match-3
      const willFinishNow =
        nextBoard.length === 0 &&
        !pocketRef.current &&
        nextTray.length === 3 &&
        Boolean(findTrayMatchIndices(nextTray));
      if (!willFinishNow) {
        pushLiveState(false);
      }
    },
    [pushLiveState, showBanner, t.mirageShatterToast]
  );

  // Fair PvP built-in Spirit Pocket (hold 1 tile from tray, tap to recall)
  const handlePocketTap = useCallback(() => {
    if (phaseRef.current !== 'PLAYING' || matchingInProgressRef.current || finishedSentRef.current) return;
    if (pocketRef.current) {
      if (trayRef.current.length >= MAX_TRAY_SLOTS) {
        audioEngine.playBlockedTap();
        return;
      }
      const recalled = pocketRef.current;
      const insertIdx = getSortedTrayInsertIndex(trayRef.current, recalled.type);
      const nextTray = [...trayRef.current];
      nextTray.splice(insertIdx, 0, recalled);
      pocketRef.current = null;
      trayRef.current = nextTray;
      setPocketTile(null);
      setTray(nextTray);
      audioEngine.playPocketRecall();
      triggerHaptic('tap');
    } else if (trayRef.current.length > 0) {
      const nextTray = [...trayRef.current];
      const stored = nextTray.pop()!;
      pocketRef.current = stored;
      trayRef.current = nextTray;
      setPocketTile(stored);
      setTray(nextTray);
      audioEngine.playPocketStore();
      triggerHaptic('tap');
    }
  }, []);

  // Fair PvP built-in 1x Spirit Wind (Shuffle)
  const handlePvpShuffle = useCallback(() => {
    if (
      phaseRef.current !== 'PLAYING' ||
      matchingInProgressRef.current ||
      finishedSentRef.current ||
      shuffleLeft <= 0 ||
      boardTilesRef.current.length < 2
    ) {
      return;
    }
    setShuffleLeft((n) => Math.max(0, n - 1));
    audioEngine.playPowerUp('shuffle');
    triggerHaptic('unlock');
    setIsSwirling(true);
    const shuffled = shuffleBoardTiles(boardTilesRef.current);
    boardTilesRef.current = shuffled;
    setBoardTiles(shuffled);
    scheduleTimeout(() => setIsSwirling(false), 380);
  }, [shuffleLeft, scheduleTimeout]);

  // === Lobby Actions ===
  const handleStartBotDuel = useCallback(async () => {
    audioEngine.unlock();
    setLobbyError(null);

    // If transitioning from WAITING quick match queue, cancel the waiting Firestore doc cleanly
    const prevWaitingId = matchIdRef.current;
    if (phaseRef.current === 'WAITING' && prevWaitingId && roleRef.current === 'host') {
      void cancelWaitingPvpMatch(prevWaitingId);
    }

    const botBadges: GhostBadge[] = ['krasue', 'phitakhon', 'kuman', 'crow', 'lantern'];
    const botBadge = botBadges[Math.floor(Math.random() * botBadges.length)];
    const seed = `bot_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const syntheticId = `bot_match_${Date.now()}`;
    const syntheticDoc: PvpMatchDoc = {
      id: syntheticId,
      mode: 'quick',
      roomCode: '',
      status: 'active',
      seed,
      initialTiles: PVP_INITIAL_TILES,
      durationSec: PVP_INITIAL_TIME_SEC,
      hostUid: currentUser.uid,
      hostName: displayName,
      hostBadge: avatarBadge,
      hostTilesLeft: PVP_INITIAL_TILES,
      hostTimeMs: PVP_INITIAL_TIME_SEC * 1000,
      hostSentCount: 0,
      hostCombo: 0,
      hostHeartbeatMs: Date.now(),
      guestUid: BOT_UID,
      guestName: `${t.pvpBotName} (${t.pvpBotTag})`,
      guestBadge: botBadge,
      guestTilesLeft: PVP_INITIAL_TILES,
      guestTimeMs: PVP_INITIAL_TIME_SEC * 1000,
      guestSentCount: 0,
      guestCombo: 0,
      guestHeartbeatMs: Date.now(),
      createdAtMs: Date.now(),
      startedAtMs: Date.now(),
      winnerUid: '',
      winReason: '',
    };

    botStateRef.current = {
      tilesLeft: PVP_INITIAL_TILES,
      timeMs: PVP_INITIAL_TIME_SEC * 1000,
      sentCount: 0,
      combo: 0,
      chargeTiles: 0,
      nextActionAtMs: 0,
      attackSeq: 0,
    };

    setIsBotMatch(true);
    isBotMatchRef.current = true;
    setRole('host');
    roleRef.current = 'host';
    setMatchId(syntheticId);
    matchDocRef.current = syntheticDoc;
    setMatchDoc(syntheticDoc);
    setRewardClaimedForMatch(null);
    initializedSeedRef.current = syntheticId;
    initializeDuelFromMatch(syntheticDoc);
    setPhase('COUNTDOWN');
    setCountdownNum(3);
    audioEngine.playBossIntro();
    triggerHaptic('unlock');
  }, [
    currentUser.uid,
    displayName,
    avatarBadge,
    initializeDuelFromMatch,
    t.pvpBotName,
    t.pvpBotTag,
  ]);

  const handleQuickMatch = useCallback(async () => {
    if (!isOnline) {
      setLobbyError(t.pvpOffline);
      return;
    }
    audioEngine.unlock();
    setLobbyError(null);
    setLobbyBusy(true);
    setIsBotMatch(false);
    isBotMatchRef.current = false;
    setServerConfirmedResult(false);
    matchDocRef.current = null;
    setMatchDoc(null);
    initializedSeedRef.current = null;
    setRewardClaimedForMatch(null);
    try {
      const res = await findOrCreateQuickPvpMatch(currentUser, displayName, avatarBadge);
      roleRef.current = res.role;
      setRole(res.role);
      setMatchId(res.matchId);
      setPhase('WAITING');
    } catch {
      setLobbyError(t.pvpMatchmakeError);
    } finally {
      setLobbyBusy(false);
    }
  }, [isOnline, currentUser, displayName, avatarBadge, t.pvpOffline, t.pvpMatchmakeError]);

  const handleCreatePrivateRoom = useCallback(async () => {
    if (!isOnline) {
      setLobbyError(t.pvpOffline);
      return;
    }
    audioEngine.unlock();
    setLobbyError(null);
    setLobbyBusy(true);
    setIsBotMatch(false);
    isBotMatchRef.current = false;
    setServerConfirmedResult(false);
    matchDocRef.current = null;
    setMatchDoc(null);
    initializedSeedRef.current = null;
    setRewardClaimedForMatch(null);
    try {
      const res = await createPrivatePvpRoom(currentUser, displayName, avatarBadge);
      roleRef.current = res.role;
      setRole(res.role);
      setMatchId(res.matchId);
      setPhase('WAITING');
    } catch {
      setLobbyError(t.pvpMatchmakeError);
    } finally {
      setLobbyBusy(false);
    }
  }, [isOnline, currentUser, displayName, avatarBadge, t.pvpOffline, t.pvpMatchmakeError]);

  const handleJoinPrivateRoom = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!isOnline) {
        setLobbyError(t.pvpOffline);
        return;
      }
      const clean = sanitizeRoomCodeInput(roomCodeInput);
      if (clean.length < 4) {
        setLobbyError(t.pvpInvalidCode);
        return;
      }
      audioEngine.unlock();
      setLobbyError(null);
      setLobbyBusy(true);
      setIsBotMatch(false);
      isBotMatchRef.current = false;
      setServerConfirmedResult(false);
      matchDocRef.current = null;
      setMatchDoc(null);
      initializedSeedRef.current = null;
      setRewardClaimedForMatch(null);
      try {
        const res = await joinPrivatePvpRoom(currentUser, displayName, avatarBadge, clean);
        roleRef.current = res.role;
        setRole(res.role);
        setMatchId(res.matchId);
        setPhase('WAITING');
      } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        if (msg === 'ROOM_NOT_FOUND') setLobbyError(t.pvpRoomNotFound);
        else if (msg === 'ROOM_FULL') setLobbyError(t.pvpRoomFull);
        else if (msg === 'CANNOT_JOIN_SELF') setLobbyError(t.pvpCannotJoinSelf);
        else setLobbyError(t.pvpMatchmakeError);
      } finally {
        setLobbyBusy(false);
      }
    },
    [
      isOnline,
      roomCodeInput,
      currentUser,
      displayName,
      avatarBadge,
      t.pvpOffline,
      t.pvpInvalidCode,
      t.pvpRoomNotFound,
      t.pvpRoomFull,
      t.pvpCannotJoinSelf,
      t.pvpMatchmakeError,
    ]
  );

  const handleCancelSearch = useCallback(async () => {
    const curId = matchIdRef.current;
    setPhase('LOBBY');
    setMatchId(null);
    matchDocRef.current = null;
    setMatchDoc(null);
    setIsBotMatch(false);
    isBotMatchRef.current = false;
    initializedSeedRef.current = null;
    if (curId && roleRef.current === 'host') {
      await cancelWaitingPvpMatch(curId);
    }
  }, []);

  const handleCopyRoomCode = useCallback(() => {
    if (!matchDoc?.roomCode) return;
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(matchDoc.roomCode);
    }
    setCopiedCode(true);
    scheduleTimeout(() => setCopiedCode(false), 1800);
  }, [matchDoc?.roomCode, scheduleTimeout]);

  const handleSurrender = useCallback(() => {
    setConfirmSurrender(false);
    const oppUid = resolveOpponentUid();
    if (oppUid) {
      triggerDuelEnd(oppUid, 'forfeit');
    } else {
      setPhase('LOBBY');
      setMatchId(null);
    }
  }, [resolveOpponentUid, triggerDuelEnd]);

  // === RENDER: LOBBY ===
  if (phase === 'LOBBY') {
    return (
      <div className="relative z-10 flex-1 flex flex-col min-h-0 animate-fade-in">
        <header className="shrink-0 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 border-b border-purple-300/20 bg-[#170e27]/96 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onExit}
            className="min-w-[44px] min-h-[44px] -ml-1 rounded-2xl flex items-center justify-center text-purple-100 hover:text-amber-200 hover:bg-[#25173d] transition cursor-pointer shrink-0"
            aria-label={t.menu}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 min-w-0">
            <Swords className="w-4 h-4 text-rose-400 shrink-0" />
            <h1 className="font-display text-lg font-bold text-amber-50 truncate">{t.pvpTitle}</h1>
          </div>

          <div className="min-w-[44px] flex justify-end">
            <span className="px-2 py-0.5 rounded-lg bg-emerald-500/20 border border-emerald-400/35 text-[10px] font-bold text-emerald-200 whitespace-nowrap">
              0 ♥
            </span>
          </div>
        </header>

        <main className="flex-1 min-h-0 overflow-y-auto px-4 py-4 space-y-3.5">
          {!isOnline && (
            <div className="p-3 rounded-2xl bg-rose-950/85 border border-rose-400/40 flex items-center gap-2.5 text-xs text-rose-200">
              <WifiOff className="w-4 h-4 shrink-0" />
              <span>{t.pvpOffline}</span>
            </div>
          )}

          {/* Hero VS Showcase Card */}
          <section className="p-4 rounded-2xl bg-[#1c122e]/95 border border-rose-300/30 border-b-[4px] border-b-[#0a0514] text-center space-y-3">
            <div className="flex items-center justify-center gap-4">
              <div className="flex flex-col items-center gap-1">
                <div className="w-14 h-14 rounded-2xl bg-[#271842] border-2 border-amber-300/60 p-1 overflow-hidden">
                  <TileIcon type={avatarBadge} className="w-full h-full rounded-xl" />
                </div>
                <span className="text-[11px] font-semibold text-amber-100 truncate max-w-[96px]">
                  {displayName}
                </span>
              </div>

              <div className="w-11 h-11 rounded-2xl bg-gradient-to-b from-rose-500 to-rose-800 border border-rose-300/60 flex items-center justify-center shadow-[0_0_24px_rgba(244,63,94,0.45)]">
                <span className="font-display text-sm font-extrabold text-amber-50">VS</span>
              </div>

              <div className="flex flex-col items-center gap-1">
                <div className="w-14 h-14 rounded-2xl bg-[#271842] border-2 border-purple-300/45 p-1 overflow-hidden">
                  <ShadowSpiritFace className="w-full h-full rounded-xl" />
                </div>
                <span className="text-[11px] font-semibold text-purple-200/75">
                  {t.pvpRivalLabel}
                </span>
              </div>
            </div>

            <p className="text-xs text-purple-100/85 leading-relaxed">{t.pvpSubtitle}</p>

            {/* Primary Auto-Matchmaking CTA */}
            <button
              type="button"
              onClick={() => void handleQuickMatch()}
              disabled={lobbyBusy || !isOnline}
              className="w-full min-h-[54px] rounded-2xl bg-gradient-to-b from-[#f43f5e] via-[#be123c] to-[#881337] disabled:opacity-60 border border-rose-300/55 border-b-[5px] border-b-[#4c0519] text-amber-50 font-display font-bold text-base tracking-wide shadow-[0_10px_28px_rgba(190,18,60,0.42)] active:translate-y-0.5 transition cursor-pointer flex items-center justify-center gap-2"
            >
              {lobbyBusy ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Swords className="w-5 h-5 text-amber-200" />
              )}
              <span>{lobbyBusy ? t.pvpConnecting : t.pvpFindMatchBtn}</span>
            </button>

            <div className="flex items-center justify-center gap-3 text-[11px] text-amber-200/90 font-semibold">
              <span className="inline-flex items-center gap-1">
                <Coins className="w-3.5 h-3.5 text-amber-300" />
                {t.pvpWinRewardLabel.replace('{coins}', String(PVP_WIN_COINS))}
              </span>
              <span className="text-purple-300/40">·</span>
              <span>{t.pvpTimerTag.replace('{sec}', String(PVP_INITIAL_TIME_SEC))}</span>
            </div>

            {/* Instant AI Spirit Rival Bot Duel CTA */}
            <button
              type="button"
              onClick={() => void handleStartBotDuel()}
              disabled={lobbyBusy}
              className="w-full min-h-[46px] rounded-2xl bg-[#16292e]/95 hover:bg-[#1e373e] border border-cyan-300/50 border-b-[4px] border-b-[#071418] text-cyan-100 font-bold text-xs flex items-center justify-center gap-2 transition active:translate-y-0.5 cursor-pointer"
            >
              <Bot className="w-4 h-4 text-cyan-300 shrink-0" />
              <span>{t.pvpBotBtn}</span>
            </button>
          </section>

          {lobbyError && (
            <div className="p-3 rounded-2xl bg-rose-950/90 border border-rose-400/50 text-xs font-medium text-rose-200 text-center">
              {lobbyError}
            </div>
          )}

          {/* Private Friend Room Card */}
          <section className="p-4 rounded-2xl bg-[#1c122e]/95 border border-purple-300/20 border-b-[4px] border-b-[#0a0514] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-200">
                <KeyRound className="w-4 h-4 text-fuchsia-300 shrink-0" />
                <span>{t.pvpPrivateRoomTitle}</span>
              </div>
              <button
                type="button"
                onClick={() => void handleCreatePrivateRoom()}
                disabled={lobbyBusy || !isOnline}
                className="px-3 py-1.5 rounded-xl bg-purple-600/35 hover:bg-purple-600/55 border border-purple-300/40 text-xs font-bold text-purple-100 transition cursor-pointer disabled:opacity-50"
              >
                {t.pvpCreateRoomBtn}
              </button>
            </div>

            <form onSubmit={(e) => void handleJoinPrivateRoom(e)} className="flex items-center gap-2">
              <input
                type="text"
                value={roomCodeInput}
                onChange={(e) => setRoomCodeInput(sanitizeRoomCodeInput(e.target.value))}
                placeholder={t.pvpRoomCodePlaceholder}
                maxLength={8}
                className="flex-1 min-w-0 min-h-[44px] px-3.5 rounded-xl bg-[#120a20] border border-purple-300/25 text-base sm:text-sm font-mono font-bold tracking-widest text-amber-100 placeholder:text-purple-300/35 placeholder:tracking-normal placeholder:font-sans focus:outline-none focus:border-amber-300/65"
              />
              <button
                type="submit"
                disabled={lobbyBusy || !isOnline || roomCodeInput.length < 4}
                className="min-h-[44px] px-4 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 disabled:opacity-45 border border-amber-300/45 text-xs font-bold text-amber-200 transition cursor-pointer whitespace-nowrap"
              >
                {t.pvpJoinRoomBtn}
              </button>
            </form>
          </section>

          {/* How PvP Works Rules Card */}
          <section className="p-4 rounded-2xl bg-[#1c122e]/95 border border-purple-300/20 border-b-[4px] border-b-[#0a0514] space-y-2.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-purple-200/80">
              {t.pvpRulesTitle}
            </h2>
            <div className="space-y-2 text-xs text-purple-100/85 leading-relaxed">
              <div className="flex items-start gap-2.5">
                <Swords className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{t.pvpRule1}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                <span>{t.pvpRule2}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                <span>{t.pvpRule3}</span>
              </div>
            </div>
          </section>
        </main>
      </div>
    );
  }

  // === RENDER: WAITING (MATCHMAKING QUEUE / PRIVATE ROOM) ===
  if (phase === 'WAITING') {
    const isPrivate = matchDoc?.mode === 'private' || Boolean(matchDoc?.roomCode);
    return (
      <div className="relative z-10 flex-1 flex flex-col min-h-0 animate-fade-in">
        <header className="shrink-0 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 border-b border-purple-300/20 bg-[#170e27]/96 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => void handleCancelSearch()}
            className="min-w-[44px] min-h-[44px] -ml-1 rounded-2xl flex items-center justify-center text-purple-100 hover:text-amber-200 hover:bg-[#25173d] transition cursor-pointer shrink-0"
            aria-label={t.pvpCancelSearch}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 min-w-0">
            <Swords className="w-4 h-4 text-rose-400 shrink-0" />
            <h1 className="font-display text-lg font-bold text-amber-50 truncate">
              {isPrivate ? t.pvpPrivateRoomTitle : t.pvpSearchingTitle}
            </h1>
          </div>
          <div className="min-w-[44px]" />
        </header>

        <main className="flex-1 min-h-0 px-5 py-6 flex flex-col items-center justify-center text-center space-y-6">
          <div className="flex items-center justify-center gap-5">
            <div className="flex flex-col items-center gap-2">
              <div className="w-20 h-20 rounded-3xl bg-[#271842] border-2 border-amber-300/75 p-1.5 shadow-[0_10px_28px_rgba(0,0,0,0.65)]">
                <TileIcon type={avatarBadge} className="w-full h-full rounded-2xl" />
              </div>
              <span className="text-xs font-bold text-amber-100 truncate max-w-[110px]">
                {displayName}
              </span>
            </div>

            <div className="flex flex-col items-center gap-1.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-b from-rose-500 to-rose-800 border border-rose-300/60 flex items-center justify-center animate-pulse">
                <Swords className="w-6 h-6 text-amber-100" />
              </div>
              <span className="font-mono text-xs font-bold text-purple-200 tabular-nums">
                {formatQueueElapsed(queueElapsedSec)}
              </span>
            </div>

            <div className="flex flex-col items-center gap-2">
              <div className="w-20 h-20 rounded-3xl bg-[#1b102d] border-2 border-dashed border-purple-300/45 flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-rose-300 animate-spin" />
              </div>
              <span className="text-xs font-semibold text-purple-200/70">
                {t.pvpWaitingOpponent}
              </span>
            </div>
          </div>

          {isPrivate && matchDoc?.roomCode ? (
            <div className="w-full max-w-[320px] p-4 rounded-2xl bg-[#1c122e]/95 border border-amber-300/45 border-b-[4px] border-b-[#0a0514] space-y-2.5">
              <div className="text-xs font-semibold text-purple-200/80">
                {t.pvpShareCodeHint}
              </div>
              <div className="flex items-center justify-center gap-2">
                <span className="font-mono text-2xl font-extrabold tracking-[0.22em] text-amber-200">
                  {matchDoc.roomCode}
                </span>
                <button
                  type="button"
                  onClick={handleCopyRoomCode}
                  className="min-w-[40px] min-h-[40px] rounded-xl bg-amber-400/20 hover:bg-amber-400/30 border border-amber-300/45 flex items-center justify-center text-amber-200 transition cursor-pointer"
                  aria-label="Copy room code"
                >
                  {copiedCode ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>
          ) : (
            <p className="text-xs text-purple-200/80 max-w-[290px] leading-relaxed">
              {t.pvpSearchingDesc}
            </p>
          )}
        </main>

        <footer className="shrink-0 px-5 pt-3 pb-[max(1.5rem,calc(env(safe-area-inset-bottom)+0.5rem))] border-t border-purple-300/15 bg-[#120a20]/95 space-y-2">
          {!isPrivate && queueElapsedSec >= 15 && (
            <button
              type="button"
              onClick={() => void handleStartBotDuel()}
              className="w-full min-h-[48px] rounded-2xl bg-gradient-to-b from-cyan-400 to-teal-600 border border-cyan-200/75 border-b-[4px] border-b-teal-950 text-[#042024] font-extrabold text-sm flex items-center justify-center gap-2 shadow-[0_8px_22px_rgba(34,211,238,0.3)] transition active:translate-y-0.5 cursor-pointer"
            >
              <Bot className="w-4 h-4 shrink-0" />
              <span>{t.pvpSummonBotBtn}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => void handleCancelSearch()}
            className="w-full min-h-[48px] rounded-2xl bg-[#1c122e] hover:bg-[#291a42] border border-purple-300/25 border-b-[4px] border-b-[#0a0514] text-sm font-bold text-purple-100 transition cursor-pointer"
          >
            {t.pvpCancelSearch}
          </button>
        </footer>
      </div>
    );
  }

  // === RENDER: RESULT (VICTORY / DEFEAT) ===
  if (phase === 'RESULT' && matchDoc) {
    const didWin = matchDoc.winnerUid === currentUser.uid;
    const coinsEarned = isBotMatch
      ? didWin
        ? PVP_BOT_WIN_COINS
        : PVP_BOT_LOSE_COINS
      : didWin
        ? PVP_WIN_COINS
        : PVP_LOSE_COINS;
    const amHost = matchDoc.hostUid === currentUser.uid;
    const myFinalTiles = amHost ? matchDoc.hostTilesLeft : matchDoc.guestTilesLeft;
    const oppFinalTiles = amHost ? matchDoc.guestTilesLeft : matchDoc.hostTilesLeft;
    const myFinalSent = Math.max(
      mySentCount,
      amHost ? matchDoc.hostSentCount : matchDoc.guestSentCount
    );
    const oppFinalSent = amHost ? matchDoc.guestSentCount : matchDoc.hostSentCount;

    let reasonText = '';
    if (matchDoc.winReason === 'cleared') {
      reasonText = didWin ? t.pvpReasonClearedWin : t.pvpReasonClearedLose;
    } else if (matchDoc.winReason === 'timer') {
      reasonText = didWin ? t.pvpReasonTimerWin : t.pvpReasonTimerLose;
    } else if (matchDoc.winReason === 'tray_full') {
      reasonText = didWin ? t.pvpReasonTrayWin : t.pvpReasonTrayLose;
    } else {
      reasonText = didWin ? t.pvpReasonForfeitWin : t.pvpReasonForfeitLose;
    }

    return (
      <div className="relative z-10 flex-1 flex flex-col min-h-0 animate-fade-in">
        <header className="shrink-0 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 border-b border-purple-300/20 bg-[#170e27]/96 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onExit}
            className="min-w-[44px] min-h-[44px] -ml-1 rounded-2xl flex items-center justify-center text-purple-100 hover:text-amber-200 hover:bg-[#25173d] transition cursor-pointer shrink-0"
            aria-label={t.menu}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 min-w-0">
            <Swords className="w-4 h-4 text-rose-400 shrink-0" />
            <h1 className="font-display text-lg font-bold text-amber-50 truncate">{t.pvpTitle}</h1>
          </div>
          <div className="min-w-[44px]" />
        </header>

        <main className="flex-1 min-h-0 overflow-y-auto px-5 py-5 flex flex-col items-center text-center">
          <div className="my-auto w-full space-y-4">
            <div
              className={`mx-auto w-22 h-22 rounded-3xl overflow-hidden border-2 border-b-[5px] border-b-[#0a0514] ${
                didWin
                  ? 'border-amber-300/80 shadow-[0_0_32px_rgba(251,191,36,0.38)]'
                  : 'border-rose-300/75 shadow-[0_0_28px_rgba(244,63,94,0.38)]'
              }`}
            >
              <StatusEmblem kind={didWin ? 'pvpVictory' : 'died'} className="w-full h-full" />
            </div>

            <div>
              <h2
                className={`font-display text-3xl font-extrabold tracking-tight ${
                  didWin ? 'text-amber-200' : 'text-rose-300'
                }`}
              >
                {didWin ? t.pvpVictoryHeadline : t.pvpDefeatHeadline}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-purple-100/85">{reasonText}</p>
            </div>

            {/* Spirit Coins Reward */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-amber-500/15 border border-amber-300/45 text-sm font-bold text-amber-200">
              <Coins className="w-4 h-4 text-amber-300" />
              <span>+{coinsEarned} {t.spiritCoinsLabel}</span>
            </div>

            {/* Duel Comparison Card */}
            <div className="grid grid-cols-2 gap-2.5 text-left">
              <div
                className={`p-3.5 rounded-2xl bg-[#1c122e]/95 border border-b-[4px] border-b-[#0a0514] space-y-2 ${
                  didWin ? 'border-amber-300/60' : 'border-purple-300/20'
                }`}
              >
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-[#271842] p-0.5 shrink-0">
                    <TileIcon type={avatarBadge} className="w-full h-full rounded-lg" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase text-amber-300">{t.lbYou}</div>
                    <div className="text-xs font-bold text-amber-50 truncate">{displayName}</div>
                  </div>
                </div>
                <div className="text-xs text-purple-200/80 space-y-1 tabular-nums">
                  <div className="flex justify-between">
                    <span>{t.tilesLeft}</span>
                    <span className="font-mono font-bold text-amber-100">{myFinalTiles}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>{t.pvpTilesSentStat}</span>
                    <span className="font-mono font-bold text-rose-300">+{myFinalSent}</span>
                  </div>
                </div>
              </div>

              <div
                className={`p-3.5 rounded-2xl bg-[#1c122e]/95 border border-b-[4px] border-b-[#0a0514] space-y-2 ${
                  !didWin ? 'border-amber-300/60' : 'border-purple-300/20'
                }`}
              >
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-[#271842] p-0.5 shrink-0">
                    <TileIcon type={opponentInfo.badge} className="w-full h-full rounded-lg" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase text-rose-300">
                      {t.pvpRivalLabel}
                    </div>
                    <div className="text-xs font-bold text-amber-50 truncate">
                      {opponentInfo.name}
                    </div>
                  </div>
                </div>
                <div className="text-xs text-purple-200/80 space-y-1 tabular-nums">
                  <div className="flex justify-between">
                    <span>{t.tilesLeft}</span>
                    <span className="font-mono font-bold text-amber-100">{oppFinalTiles}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>{t.pvpTilesSentStat}</span>
                    <span className="font-mono font-bold text-rose-300">+{oppFinalSent}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>

        <footer className="shrink-0 px-5 pt-3 pb-[max(1.5rem,calc(env(safe-area-inset-bottom)+0.5rem))] border-t border-purple-300/15 bg-[#120a20]/95 space-y-2">
          <button
            type="button"
            onClick={() => void (isBotMatch ? handleStartBotDuel() : handleQuickMatch())}
            disabled={lobbyBusy || (!isBotMatch && !isOnline)}
            className="w-full min-h-[50px] rounded-2xl bg-gradient-to-b from-[#f43f5e] via-[#be123c] to-[#881337] border border-rose-300/50 border-b-[4px] border-b-[#4c0519] text-amber-50 font-display font-bold text-base transition active:translate-y-0.5 cursor-pointer flex items-center justify-center gap-2"
          >
            {isBotMatch ? (
              <Bot className="w-4 h-4 text-amber-200" />
            ) : (
              <Swords className="w-4 h-4 text-amber-200" />
            )}
            <span>{isBotMatch ? t.pvpBotBtn : t.pvpPlayAgainBtn}</span>
          </button>
          <button
            type="button"
            onClick={onExit}
            className="w-full min-h-[44px] rounded-2xl bg-[#1c122e] hover:bg-[#291a42] border border-purple-300/25 border-b-[3px] border-b-[#0a0514] text-sm font-bold text-purple-100 transition cursor-pointer"
          >
            {t.menu}
          </button>
        </footer>
      </div>
    );
  }

  // === RENDER: LIVE ARENA (COUNTDOWN + PLAYING) ===
  const isTimerLow = displayTimeMs <= 10_000;
  const isTrayDanger = tray.length >= MAX_TRAY_SLOTS - 1;
  const totalTug = Math.max(1, myTilesLeft + opponentInfo.tilesLeft);
  const myLeadPct = Math.round((opponentInfo.tilesLeft / totalTug) * 100);

  return (
    <div className="relative z-10 flex-1 flex flex-col min-h-0 select-none">
      {/* Compact Top PvP VS HUD */}
      <header className="shrink-0 px-3 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2 bg-[#160d26]/95 border-b border-purple-300/20 space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          {/* Surrender / Exit trigger */}
          <button
            type="button"
            onClick={() => setConfirmSurrender((v) => !v)}
            className="min-w-[42px] min-h-[42px] rounded-xl bg-[#24153c] border border-purple-300/25 flex items-center justify-center text-purple-200 hover:text-rose-300 transition cursor-pointer shrink-0"
            aria-label={t.pvpSurrenderBtn}
          >
            <Flag className="w-4 h-4" />
          </button>

          {/* YOU vs RIVAL Live Scoreboard */}
          <div className="flex-1 min-w-0 grid grid-cols-[1fr_auto_1fr] items-center gap-1.5">
            {/* YOU */}
            <div className="flex items-center gap-1.5 min-w-0 bg-[#23143b] rounded-xl px-2 py-1 border border-amber-300/35">
              <div className="w-6 h-6 rounded-lg overflow-hidden shrink-0">
                <TileIcon type={avatarBadge} className="w-full h-full" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[10px] font-bold text-amber-200 truncate leading-tight">
                  {t.lbYou}
                </div>
                <div className="flex items-center gap-1 text-[11px] font-mono font-extrabold text-amber-50 tabular-nums leading-tight">
                  <span>{myTilesLeft}</span>
                  {mySentCount > 0 && (
                    <span className="text-[9px] text-rose-300">⚔{mySentCount}</span>
                  )}
                </div>
              </div>
            </div>

            {/* VS Center Pill */}
            <div className="flex flex-col items-center">
              <span className="px-1.5 py-0.5 rounded-lg bg-rose-600/85 text-[10px] font-display font-extrabold text-amber-50">
                VS
              </span>
              {combo >= 2 && (
                <span className="text-[9px] font-mono font-extrabold text-amber-300">
                  x{combo}
                </span>
              )}
            </div>

            {/* RIVAL */}
            <div className="flex items-center justify-end gap-1.5 min-w-0 bg-[#27122b] rounded-xl px-2 py-1 border border-rose-400/40">
              <div className="min-w-0 flex-1 text-right">
                <div className="text-[10px] font-bold text-rose-200 truncate leading-tight">
                  {opponentInfo.name}
                </div>
                <div className="flex items-center justify-end gap-1.5 text-[11px] font-mono font-extrabold text-amber-50 tabular-nums leading-tight">
                  <span className="text-[10px] text-purple-200/80">
                    {formatPvpClock(opponentInfo.timeMs)}
                  </span>
                  <span className="text-rose-200">{opponentInfo.tilesLeft}</span>
                </div>
              </div>
              <div className="w-6 h-6 rounded-lg overflow-hidden shrink-0">
                <TileIcon type={opponentInfo.badge} className="w-full h-full" />
              </div>
            </div>
          </div>
        </div>

        {/* Tug-of-war Tile Lead Bar + Personal Survival Timer */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 shrink-0 min-w-[56px]">
            <Clock
              className={`w-3.5 h-3.5 ${isTimerLow ? 'text-rose-400 animate-pulse' : 'text-amber-300'}`}
            />
            <span
              ref={timerTextRef}
              className={`font-mono text-xs font-extrabold tabular-nums ${
                isTimerLow ? 'text-rose-300' : 'text-amber-100'
              }`}
            >
              {formatPvpClock(timeMsRef.current)}
            </span>
          </div>

          <div className="flex-1 h-2 rounded-full bg-[#0e071a] overflow-hidden border border-purple-300/20">
            <div
              ref={timerBarFillRef}
              className={`h-full w-full origin-left ${
                isTimerLow
                  ? 'bg-gradient-to-r from-rose-600 to-rose-400'
                  : 'bg-gradient-to-r from-amber-500 via-rose-400 to-emerald-400'
              }`}
              style={{
                transform: `scaleX(${Math.min(1, timeMsRef.current / (PVP_MAX_TIME_SEC * 1000))})`,
              }}
            />
          </div>

          {/* Mini Rival Pressure Indicator */}
          <div
            className="w-14 h-2 rounded-full bg-rose-500/40 overflow-hidden border border-purple-300/20 shrink-0"
            title={`${t.lbYou} vs ${opponentInfo.name}`}
          >
            <div
              className="h-full bg-emerald-400 transition-all duration-300"
              style={{ width: `${Math.max(8, Math.min(92, myLeadPct))}%` }}
            />
          </div>
        </div>

        {/* Inline Surrender Confirmation Strip */}
        {confirmSurrender && (
          <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-rose-950/95 border border-rose-400/50 text-xs">
            <span className="font-semibold text-rose-100">{t.pvpSurrenderConfirm}</span>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmSurrender(false)}
                className="min-h-[36px] px-3 py-1 rounded-lg bg-[#25173d] text-purple-100 font-bold cursor-pointer"
              >
                {t.marketCancelBtn}
              </button>
              <button
                type="button"
                onClick={handleSurrender}
                className="min-h-[36px] px-3 py-1 rounded-lg bg-rose-600 text-white font-bold cursor-pointer"
              >
                {t.pvpSurrenderBtn}
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Playable PvP Board Stage */}
      <div
        ref={boardStageRef}
        className="relative flex-1 min-h-0 flex items-center justify-center overflow-hidden px-1 py-1"
      >
        {/* Live Attack / Incoming Toast */}
        {bannerText && (
          <div
            className={`pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 z-40 px-3 py-1 rounded-xl border text-[11px] font-bold whitespace-nowrap shadow-lg animate-fade-in ${
              bannerText.tone === 'incoming'
                ? 'bg-rose-950/95 border-rose-400/80 text-rose-100'
                : 'bg-emerald-950/95 border-emerald-400/75 text-emerald-100'
            }`}
          >
            {bannerText.text}
          </div>
        )}

        <div
          className={`${isSwirling ? 'animate-spirit-swirl' : ''} ${
            isShaking ? 'animate-micro-shake' : ''
          } ${isEnteringBoard ? 'animate-tile-enter' : ''}`}
          style={{ paddingTop: `${layerLiftPx}px` }}
        >
          <GameBoard
            renderedBoardTiles={renderedBoardTiles}
            unitSize={unitSize}
            tilePx={tilePx}
            boardWidthPx={boardWidthPx}
            boardHeightPx={boardHeightPx}
            unboundFlashIds={EMPTY_ID_SET}
            revealedFlashIds={EMPTY_ID_SET}
            shroudedFlashIds={EMPTY_ID_SET}
            swappedFlashIds={EMPTY_ID_SET}
            incomingFlashIds={incomingFlashIds}
            shadowTitle={t.shadowTitle}
            tileLabels={t.tiles}
            onTapTileId={handleTapTileId}
            tileDomRefs={tileDomRefs}
          />
        </div>

        {/* 3-2-1 Duel Countdown Overlay */}
        {phase === 'COUNTDOWN' && (
          <div className="absolute inset-0 z-50 bg-[#0d0618]/82 flex flex-col items-center justify-center text-center px-6 space-y-4">
            <div className="flex items-center justify-center gap-4">
              <div className="flex flex-col items-center gap-1">
                <div className="w-16 h-16 rounded-2xl bg-[#271842] border-2 border-amber-300/75 p-1">
                  <TileIcon type={avatarBadge} className="w-full h-full rounded-xl" />
                </div>
                <span className="text-xs font-bold text-amber-100 truncate max-w-[100px]">
                  {displayName}
                </span>
              </div>
              <span className="font-display text-xl font-extrabold text-rose-400">VS</span>
              <div className="flex flex-col items-center gap-1">
                <div className="w-16 h-16 rounded-2xl bg-[#271842] border-2 border-rose-400/75 p-1">
                  <TileIcon type={opponentInfo.badge} className="w-full h-full rounded-xl" />
                </div>
                <span className="text-xs font-bold text-rose-100 truncate max-w-[100px]">
                  {opponentInfo.name}
                </span>
              </div>
            </div>

            <div
              className="font-display text-6xl font-extrabold text-amber-200 tabular-nums"
              style={{ textShadow: '0 0 24px rgba(251,191,36,0.65), 0 3px 0 #78350f' }}
            >
              {countdownNum}
            </div>
            <p className="text-xs font-semibold text-purple-100/90">{t.pvpCountdownTip}</p>
          </div>
        )}
      </div>

      {/* Bottom Altar Tray + Fair PvP Tools (1 Pocket + 1 Free Shuffle) */}
      <footer className="shrink-0 px-3 pt-1.5 pb-[max(0.75rem,calc(env(safe-area-inset-bottom)+0.25rem))] bg-[#140b24]/96 border-t border-purple-300/20 space-y-2">
        <div className="flex items-center gap-2">
          {/* 7-Slot Spirit Altar Tray */}
          <div
            className={`flex-1 grid grid-cols-7 gap-1 p-1.5 rounded-2xl bg-[#0d0618] border ${
              isTrayDanger ? 'border-rose-400/80 animate-danger-pulse' : 'border-purple-300/25'
            }`}
          >
            {Array.from({ length: MAX_TRAY_SLOTS }).map((_, idx) => {
              const item = tray[idx];
              const isMatching = Boolean(item && matchingIds.has(item.id));
              const accent = item ? TILE_ACCENT_COLORS[item.type] : null;
              return (
                <div
                  key={idx}
                  ref={(el) => {
                    traySlotRefs.current[idx] = el;
                  }}
                  className="aspect-square rounded-xl bg-[#1a0f2e] border border-purple-300/15 flex items-center justify-center p-0.5 overflow-hidden"
                >
                  {item && accent && (
                    <div
                      className={`w-full h-full rounded-[9px] p-[1.5px] flex items-center justify-center ${
                        isMatching ? 'animate-match-flash scale-105' : 'animate-tray-pop'
                      }`}
                      style={{
                        background: accent.bgBottom,
                        border: `1.5px solid ${accent.rim}`,
                      }}
                    >
                      <TileIcon type={item.type} className="w-full h-full rounded-[7px]" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Fair Built-in Spirit Pocket Slot */}
          <button
            type="button"
            onClick={handlePocketTap}
            disabled={phase !== 'PLAYING' || (!pocketTile && tray.length === 0)}
            className={`w-12 h-12 rounded-2xl border-2 border-b-[4px] border-b-[#0a0514] flex flex-col items-center justify-center shrink-0 transition cursor-pointer disabled:opacity-45 ${
              pocketTile
                ? 'bg-[#2a1746] border-amber-300/80'
                : 'bg-[#1a102c] border-purple-300/30 hover:border-amber-300/50'
            }`}
            aria-label={t.spiritPocket}
          >
            {pocketTile ? (
              <div className="w-9 h-9 rounded-lg overflow-hidden p-0.5">
                <TileIcon type={pocketTile.type} className="w-full h-full rounded-md" />
              </div>
            ) : (
              <ItemIcon itemId="pocket" className="w-7 h-7 rounded-lg" />
            )}
          </button>
        </div>

        {/* Bottom Status + Free PvP Spirit Wind Button */}
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-2 text-purple-200/80 font-semibold tabular-nums min-w-0">
            {PVP_TILES_PER_ATTACK > 3 && (
              <>
                <span
                  className={`inline-flex items-center gap-1 whitespace-nowrap ${
                    attackChargeTiles > 0 ? 'text-amber-300 font-bold' : 'text-purple-200/75'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5 shrink-0" />
                  {attackChargeTiles}/{PVP_TILES_PER_ATTACK}
                </span>
                <span className="text-purple-400/40">·</span>
              </>
            )}
            <span className="inline-flex items-center gap-1 text-emerald-300 whitespace-nowrap">
              {t.pvpSentShort}: {mySentCount}
            </span>
            <span className="text-purple-400/40">·</span>
            <span className="inline-flex items-center gap-1 text-rose-300 whitespace-nowrap">
              <Swords className="w-3.5 h-3.5 shrink-0" />
              {myReceivedCount}
            </span>
          </div>

          <button
            type="button"
            onClick={handlePvpShuffle}
            disabled={phase !== 'PLAYING' || shuffleLeft <= 0}
            className="min-h-[40px] px-3 rounded-xl bg-[#24153d] hover:bg-[#311d52] disabled:opacity-40 border border-cyan-300/35 border-b-[3px] border-b-[#0a0514] text-amber-100 font-bold flex items-center gap-1.5 transition cursor-pointer"
          >
            <ItemIcon itemId="shuffle" className="w-5 h-5 rounded-md shrink-0" />
            <span>{t.spiritWind}</span>
            <span className="font-mono text-amber-300">({shuffleLeft})</span>
          </button>
        </div>
      </footer>

      {/* Imperative FX Overlay (flying tiles, particles, combo popups) */}
      <MatchFxOverlay ref={fxRef} />
    </div>
  );
});
