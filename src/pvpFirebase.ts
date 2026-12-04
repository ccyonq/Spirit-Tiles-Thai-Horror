import type { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { getFirestoreDb, handleFirestoreError, OperationType } from './firebase';
import { PVP_INITIAL_TILES, PVP_INITIAL_TIME_SEC, PVP_MAX_TIME_SEC } from './game';
import { ALL_TILE_TYPES, GHOST_BADGES, type GhostBadge, type TileType } from './tileArt';

const PVP_MATCHES_COLLECTION = 'pvpMatches_v2';
const WAITING_ROOM_FRESH_MS = 65_000;
const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export type PvpRole = 'host' | 'guest';
export type PvpMode = 'quick' | 'private';
export type PvpStatus = 'waiting' | 'active' | 'finished' | 'cancelled';
export type PvpWinReason = '' | 'cleared' | 'timer' | 'tray_full' | 'forfeit';

export interface PvpMatchDoc {
  id: string;
  mode: PvpMode;
  roomCode: string;
  status: PvpStatus;
  seed: string;
  initialTiles: number;
  durationSec: number;
  hostUid: string;
  hostName: string;
  hostBadge: GhostBadge;
  hostTilesLeft: number;
  hostTimeMs: number;
  hostSentCount: number;
  hostCombo: number;
  hostHeartbeatMs: number;
  guestUid: string;
  guestName: string;
  guestBadge: GhostBadge;
  guestTilesLeft: number;
  guestTimeMs: number;
  guestSentCount: number;
  guestCombo: number;
  guestHeartbeatMs: number;
  startedAtMs: number;
  winnerUid: string;
  winReason: PvpWinReason;
  createdAtMs: number;
}

export interface PvpAttackEvent {
  id: string;
  matchId: string;
  senderUid: string;
  targetUid: string;
  tileType: TileType;
  count: number;
  combo: number;
  createdAtMs: number;
}

function clampInt(val: unknown, min: number, max: number, fallback: number): number {
  const n = typeof val === 'number' && Number.isFinite(val) ? Math.floor(val) : fallback;
  return Math.max(min, Math.min(max, n));
}

function sanitizeDisplayName(name: unknown, fallback = 'Spirit Hunter'): string {
  const cleaned = typeof name === 'string' ? name.trim().replace(/\s+/g, ' ') : '';
  if (!cleaned) return fallback.slice(0, 40);
  return cleaned.slice(0, 40);
}

function sanitizeBadge(val: unknown): GhostBadge {
  if (typeof val === 'string' && (GHOST_BADGES as string[]).includes(val)) {
    return val as GhostBadge;
  }
  return 'lantern';
}

function sanitizeTileType(val: unknown): TileType {
  if (typeof val === 'string' && (ALL_TILE_TYPES as string[]).includes(val)) {
    return val as TileType;
  }
  return 'krasue';
}

function randomIdChunk(len = 6): string {
  let out = '';
  for (let i = 0; i < len; i++) {
    out += Math.floor(Math.random() * 36).toString(36);
  }
  return out;
}

function generateRoomCode(): string {
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += ROOM_CODE_ALPHABET[Math.floor(Math.random() * ROOM_CODE_ALPHABET.length)];
  }
  return code;
}

export function sanitizeRoomCodeInput(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
}

function hydrateMatchDoc(id: string, d: Record<string, unknown>): PvpMatchDoc {
  const createdTs = d.createdAt as Timestamp | undefined;
  const createdAtMs =
    createdTs && typeof createdTs.toMillis === 'function' ? createdTs.toMillis() : Date.now();
  const rawReason = String(d.winReason || '');
  const winReason: PvpWinReason =
    rawReason === 'cleared' ||
    rawReason === 'timer' ||
    rawReason === 'tray_full' ||
    rawReason === 'forfeit'
      ? rawReason
      : '';
  const rawStatus = String(d.status || 'waiting');
  const status: PvpStatus =
    rawStatus === 'active' || rawStatus === 'finished' || rawStatus === 'cancelled'
      ? rawStatus
      : 'waiting';

  return {
    id,
    mode: d.mode === 'private' ? 'private' : 'quick',
    roomCode: String(d.roomCode || ''),
    status,
    seed: String(d.seed || 'default_seed'),
    initialTiles: clampInt(d.initialTiles, 18, 60, PVP_INITIAL_TILES),
    durationSec: clampInt(d.durationSec, 30, 180, PVP_INITIAL_TIME_SEC),
    hostUid: String(d.hostUid || ''),
    hostName: sanitizeDisplayName(d.hostName),
    hostBadge: sanitizeBadge(d.hostBadge),
    hostTilesLeft: clampInt(d.hostTilesLeft, 0, 300, PVP_INITIAL_TILES),
    hostTimeMs: clampInt(d.hostTimeMs, 0, 180000, PVP_INITIAL_TIME_SEC * 1000),
    hostSentCount: clampInt(d.hostSentCount, 0, 999, 0),
    hostCombo: clampInt(d.hostCombo, 0, 99, 0),
    hostHeartbeatMs: clampInt(d.hostHeartbeatMs, 0, 9999999999999, 0),
    guestUid: String(d.guestUid || ''),
    guestName: typeof d.guestName === 'string' ? d.guestName.slice(0, 40) : '',
    guestBadge: sanitizeBadge(d.guestBadge),
    guestTilesLeft: clampInt(d.guestTilesLeft, 0, 300, PVP_INITIAL_TILES),
    guestTimeMs: clampInt(d.guestTimeMs, 0, 180000, PVP_INITIAL_TIME_SEC * 1000),
    guestSentCount: clampInt(d.guestSentCount, 0, 999, 0),
    guestCombo: clampInt(d.guestCombo, 0, 99, 0),
    guestHeartbeatMs: clampInt(d.guestHeartbeatMs, 0, 9999999999999, 0),
    startedAtMs: clampInt(d.startedAtMs, 0, 9999999999999, 0),
    winnerUid: String(d.winnerUid || ''),
    winReason,
    createdAtMs,
  };
}

async function tryJoinWaitingMatch(
  matchId: string,
  user: User,
  displayName: string,
  avatarBadge: GhostBadge
): Promise<boolean> {
  const db = getFirestoreDb();
  if (!db) return false;
  const matchRef = doc(db, PVP_MATCHES_COLLECTION, matchId);
  const cleanName = sanitizeDisplayName(displayName, user.displayName || 'Spirit Hunter');
  const cleanBadge = sanitizeBadge(avatarBadge);

  try {
    let joined = false;
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(matchRef);
      if (!snap.exists()) return;
      const d = snap.data() as Record<string, unknown>;
      if (d.status !== 'waiting') return;
      if (d.guestUid && String(d.guestUid).length > 0) return;
      if (d.hostUid === user.uid) return;

      const nowMs = Date.now();
      tx.update(matchRef, {
        guestUid: user.uid,
        guestName: cleanName,
        guestBadge: cleanBadge,
        guestHeartbeatMs: nowMs,
        status: 'active',
        startedAtMs: nowMs,
        updatedAt: serverTimestamp(),
      });
      joined = true;
    });
    return joined;
  } catch {
    return false;
  }
}

async function createWaitingMatch(
  user: User,
  displayName: string,
  avatarBadge: GhostBadge,
  mode: PvpMode,
  roomCode: string,
  matchId: string
): Promise<void> {
  const db = getFirestoreDb();
  if (!db) throw new Error('Firestore is unavailable.');

  const cleanName = sanitizeDisplayName(displayName, user.displayName || 'Spirit Hunter');
  const cleanBadge = sanitizeBadge(avatarBadge);
  const nowMs = Date.now();
  const seed = `s_${nowMs}_${randomIdChunk(6)}`;
  const matchRef = doc(db, PVP_MATCHES_COLLECTION, matchId);

  try {
    await setDoc(matchRef, {
      mode,
      roomCode,
      status: 'waiting',
      seed,
      initialTiles: PVP_INITIAL_TILES,
      durationSec: PVP_INITIAL_TIME_SEC,
      hostUid: user.uid,
      hostName: cleanName,
      hostBadge: cleanBadge,
      hostTilesLeft: PVP_INITIAL_TILES,
      hostTimeMs: PVP_INITIAL_TIME_SEC * 1000,
      hostSentCount: 0,
      hostCombo: 0,
      hostHeartbeatMs: nowMs,
      guestUid: '',
      guestName: '',
      guestBadge: 'lantern',
      guestTilesLeft: PVP_INITIAL_TILES,
      guestTimeMs: PVP_INITIAL_TIME_SEC * 1000,
      guestSentCount: 0,
      guestCombo: 0,
      guestHeartbeatMs: 0,
      startedAtMs: 0,
      winnerUid: '',
      winReason: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `${PVP_MATCHES_COLLECTION}/${matchId}`);
  }
}

/**
 * Auto-matchmaking: find an active fresh waiting room from another player and join atomically,
 * or create a new waiting room and wait for an opponent to connect.
 */
export async function findOrCreateQuickPvpMatch(
  user: User,
  displayName: string,
  avatarBadge: GhostBadge
): Promise<{ matchId: string; role: PvpRole }> {
  const db = getFirestoreDb();
  if (!db) throw new Error('Firestore is unavailable.');

  const nowMs = Date.now();
  let candidates: PvpMatchDoc[] = [];
  try {
    const q = query(
      collection(db, PVP_MATCHES_COLLECTION),
      where('status', '==', 'waiting'),
      limit(20)
    );
    const snap = await getDocs(q);
    snap.forEach((docSnap) => {
      const m = hydrateMatchDoc(docSnap.id, docSnap.data() as Record<string, unknown>);
      if (
        m.mode === 'quick' &&
        m.hostUid !== user.uid &&
        m.guestUid === '' &&
        nowMs - m.hostHeartbeatMs <= WAITING_ROOM_FRESH_MS
      ) {
        candidates.push(m);
      }
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, PVP_MATCHES_COLLECTION);
  }

  // Prefer oldest waiting player first for fair FIFO matchmaking
  candidates.sort((a, b) => a.createdAtMs - b.createdAtMs);

  for (const cand of candidates) {
    const joined = await tryJoinWaitingMatch(cand.id, user, displayName, avatarBadge);
    if (joined) {
      return { matchId: cand.id, role: 'guest' };
    }
  }

  // No open waiting room found: open our own matchmaking slot
  const matchId = `pvp_q_${Date.now()}_${randomIdChunk(6)}`;
  await createWaitingMatch(user, displayName, avatarBadge, 'quick', '', matchId);
  return { matchId, role: 'host' };
}

/**
 * Resolves the rare case where two players enter Quick Match at the exact same millisecond
 * and both create waiting rooms. Deterministic ID tie-breaker merges them cleanly.
 */
export async function tryReconcileSimultaneousQuickMatch(
  user: User,
  displayName: string,
  avatarBadge: GhostBadge,
  ownMatchId: string
): Promise<{ matchId: string; role: PvpRole } | null> {
  const db = getFirestoreDb();
  if (!db) return null;

  try {
    const nowMs = Date.now();
    const q = query(
      collection(db, PVP_MATCHES_COLLECTION),
      where('status', '==', 'waiting'),
      limit(20)
    );
    const snap = await getDocs(q);
    const others: PvpMatchDoc[] = [];
    snap.forEach((docSnap) => {
      if (docSnap.id === ownMatchId) return;
      const m = hydrateMatchDoc(docSnap.id, docSnap.data() as Record<string, unknown>);
      if (
        m.mode === 'quick' &&
        m.hostUid !== user.uid &&
        m.guestUid === '' &&
        nowMs - m.hostHeartbeatMs <= WAITING_ROOM_FRESH_MS &&
        docSnap.id < ownMatchId
      ) {
        others.push(m);
      }
    });
    if (others.length === 0) return null;
    others.sort((a, b) => a.createdAtMs - b.createdAtMs);

    for (const target of others) {
      const joined = await tryJoinWaitingMatch(target.id, user, displayName, avatarBadge);
      if (joined) {
        await cancelWaitingPvpMatch(ownMatchId);
        return { matchId: target.id, role: 'guest' };
      }
    }
  } catch {
    // Non-fatal reconciliation check
  }
  return null;
}

/** Create a private room with a shareable 6-character code */
export async function createPrivatePvpRoom(
  user: User,
  displayName: string,
  avatarBadge: GhostBadge
): Promise<{ matchId: string; roomCode: string; role: PvpRole }> {
  const roomCode = generateRoomCode();
  const matchId = `pvp_room_${roomCode}`;
  await createWaitingMatch(user, displayName, avatarBadge, 'private', roomCode, matchId);
  return { matchId, roomCode, role: 'host' };
}

/** Join a private PvP room directly by its 6-character code */
export async function joinPrivatePvpRoom(
  user: User,
  displayName: string,
  avatarBadge: GhostBadge,
  rawCode: string
): Promise<{ matchId: string; role: PvpRole }> {
  const db = getFirestoreDb();
  if (!db) throw new Error('Firestore is unavailable.');

  const cleanCode = sanitizeRoomCodeInput(rawCode);
  if (cleanCode.length < 4) {
    throw new Error('INVALID_CODE');
  }
  const matchId = `pvp_room_${cleanCode}`;
  const matchRef = doc(db, PVP_MATCHES_COLLECTION, matchId);
  const cleanName = sanitizeDisplayName(displayName, user.displayName || 'Spirit Hunter');
  const cleanBadge = sanitizeBadge(avatarBadge);

  let statusResult: 'joined' | 'not_found' | 'full' | 'self' = 'not_found';

  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(matchRef);
      if (!snap.exists()) {
        statusResult = 'not_found';
        return;
      }
      const d = snap.data() as Record<string, unknown>;
      if (d.hostUid === user.uid) {
        statusResult = 'self';
        return;
      }
      if (d.status !== 'waiting' || (d.guestUid && String(d.guestUid).length > 0)) {
        statusResult = 'full';
        return;
      }
      const nowMs = Date.now();
      tx.update(matchRef, {
        guestUid: user.uid,
        guestName: cleanName,
        guestBadge: cleanBadge,
        guestHeartbeatMs: nowMs,
        status: 'active',
        startedAtMs: nowMs,
        updatedAt: serverTimestamp(),
      });
      statusResult = 'joined';
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${PVP_MATCHES_COLLECTION}/${matchId}`);
  }

  if (statusResult === 'not_found') throw new Error('ROOM_NOT_FOUND');
  if (statusResult === 'full') throw new Error('ROOM_FULL');
  if (statusResult === 'self') throw new Error('CANNOT_JOIN_SELF');

  return { matchId, role: 'guest' };
}

/** Keep a waiting host room marked fresh in matchmaking */
export async function sendWaitingHeartbeat(matchId: string): Promise<void> {
  const db = getFirestoreDb();
  if (!db) return;
  try {
    await updateDoc(doc(db, PVP_MATCHES_COLLECTION, matchId), {
      hostHeartbeatMs: Date.now(),
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Match may have already transitioned to active or cancelled
  }
}

/** Atomically cancel a waiting room if no opponent has joined yet */
export async function cancelWaitingPvpMatch(matchId: string): Promise<void> {
  const db = getFirestoreDb();
  if (!db) return;
  const matchRef = doc(db, PVP_MATCHES_COLLECTION, matchId);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(matchRef);
      if (!snap.exists()) return;
      if (snap.data().status !== 'waiting') return;
      tx.update(matchRef, {
        status: 'cancelled',
        updatedAt: serverTimestamp(),
      });
    });
  } catch {
    // Non-fatal cleanup
  }
}

/** Sync only the local player's side (tiles left, survival time, combo, attacks sent) */
export async function syncPvpLiveState(
  matchId: string,
  role: PvpRole,
  tilesLeft: number,
  timeMs: number,
  sentCount: number,
  combo: number
): Promise<void> {
  const db = getFirestoreDb();
  if (!db) return;
  const clampedTiles = clampInt(tilesLeft, 0, 300, 0);
  const clampedTime = clampInt(timeMs, 0, PVP_MAX_TIME_SEC * 1000, 0);
  const clampedSent = clampInt(sentCount, 0, 999, 0);
  const clampedCombo = clampInt(combo, 0, 99, 0);
  const nowMs = Date.now();

  try {
    const payload =
      role === 'host'
        ? {
            hostTilesLeft: clampedTiles,
            hostTimeMs: clampedTime,
            hostSentCount: clampedSent,
            hostCombo: clampedCombo,
            hostHeartbeatMs: nowMs,
            updatedAt: serverTimestamp(),
          }
        : {
            guestTilesLeft: clampedTiles,
            guestTimeMs: clampedTime,
            guestSentCount: clampedSent,
            guestCombo: clampedCombo,
            guestHeartbeatMs: nowMs,
            updatedAt: serverTimestamp(),
          };
    await updateDoc(doc(db, PVP_MATCHES_COLLECTION, matchId), payload);
  } catch {
    // Ignore benign write rejection if the match just reached 'finished' concurrently
  }
}

/** Launch a 3-tile attack to the opponent's board whenever a triplet is matched */
export async function sendPvpTileAttack(
  matchId: string,
  senderUid: string,
  targetUid: string,
  tileType: TileType,
  combo: number
): Promise<void> {
  const db = getFirestoreDb();
  if (!db || !targetUid || targetUid === senderUid) return;

  const attackId = `atk_${Date.now()}_${randomIdChunk(6)}`;
  const attackRef = doc(db, PVP_MATCHES_COLLECTION, matchId, 'attacks', attackId);
  try {
    await setDoc(attackRef, {
      matchId,
      senderUid,
      targetUid,
      tileType: sanitizeTileType(tileType),
      count: 3,
      combo: clampInt(combo, 1, 99, 1),
      createdAt: serverTimestamp(),
    });
  } catch {
    // Ignore if match just ended milliseconds ago
  }
}

/** Atomically lock the match into terminal 'finished' status (first valid finisher wins) */
export async function finishPvpMatch(
  matchId: string,
  role: PvpRole,
  winnerUid: string,
  winReason: Exclude<PvpWinReason, ''>,
  myTilesLeft: number,
  myTimeMs: number,
  mySentCount: number
): Promise<void> {
  const db = getFirestoreDb();
  if (!db) return;

  const matchRef = doc(db, PVP_MATCHES_COLLECTION, matchId);
  const clampedTiles = clampInt(myTilesLeft, 0, 300, 0);
  const clampedTime = clampInt(myTimeMs, 0, PVP_MAX_TIME_SEC * 1000, 0);
  const clampedSent = clampInt(mySentCount, 0, 999, 0);

  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(matchRef);
      if (!snap.exists()) return;
      const d = snap.data() as Record<string, unknown>;
      if (d.status !== 'active') return;

      const updateData =
        role === 'host'
          ? {
              status: 'finished',
              winnerUid,
              winReason,
              hostTilesLeft: clampedTiles,
              hostTimeMs: clampedTime,
              hostSentCount: clampedSent,
              updatedAt: serverTimestamp(),
            }
          : {
              status: 'finished',
              winnerUid,
              winReason,
              guestTilesLeft: clampedTiles,
              guestTimeMs: clampedTime,
              guestSentCount: clampedSent,
              updatedAt: serverTimestamp(),
            };
      tx.update(matchRef, updateData);
    });
  } catch {
    // Match likely already finished concurrently by opponent
  }
}

/** Real-time listener on the PvP match document */
export function subscribeToPvpMatch(
  matchId: string,
  onUpdate: (match: PvpMatchDoc | null) => void,
  onError?: (err: unknown) => void
): () => void {
  const db = getFirestoreDb();
  if (!db) return () => {};

  const matchRef = doc(db, PVP_MATCHES_COLLECTION, matchId);
  return onSnapshot(
    matchRef,
    (snap) => {
      if (!snap.exists()) {
        onUpdate(null);
        return;
      }
      onUpdate(hydrateMatchDoc(snap.id, snap.data() as Record<string, unknown>));
    },
    (error) => {
      if (onError) onError(error);
      else console.warn('PvP match snapshot error:', error);
    }
  );
}

/** Real-time listener for incoming 3-tile attacks targeted at the signed-in player */
export function subscribeToIncomingPvpAttacks(
  matchId: string,
  myUid: string,
  onAttacks: (attacks: PvpAttackEvent[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const db = getFirestoreDb();
  if (!db) return () => {};

  const q = query(
    collection(db, PVP_MATCHES_COLLECTION, matchId, 'attacks'),
    where('targetUid', '==', myUid),
    limit(50)
  );

  return onSnapshot(
    q,
    (snap) => {
      const events: PvpAttackEvent[] = [];
      snap.forEach((docSnap) => {
        const d = docSnap.data() as Record<string, unknown>;
        const ts = d.createdAt as Timestamp | undefined;
        const createdAtMs = ts && typeof ts.toMillis === 'function' ? ts.toMillis() : Date.now();
        events.push({
          id: docSnap.id,
          matchId: String(d.matchId || matchId),
          senderUid: String(d.senderUid || ''),
          targetUid: String(d.targetUid || myUid),
          tileType: sanitizeTileType(d.tileType),
          count: clampInt(d.count, 3, 3, 3),
          combo: clampInt(d.combo, 1, 99, 1),
          createdAtMs,
        });
      });
      events.sort((a, b) => a.createdAtMs - b.createdAtMs);
      onAttacks(events);
    },
    (error) => {
      if (onError) onError(error);
      else console.warn('PvP attacks snapshot error:', error);
    }
  );
}
