// Firebase Modular SDK v10+ Integration with Seamless Guest/Demo Mode Fallback
// For standalone GitHub Pages forks, replace firebaseConfig values below or in firebase-applet-config.json.

import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type Auth,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
  type Firestore,
  type Timestamp,
} from 'firebase/firestore';
import firebaseAppletConfig from '../firebase-applet-config.json';
import {
  ALL_INVENTORY_ITEMS,
  MAX_HEARTS,
  computeHeartState,
  type InventoryItemId,
} from './game';
import { ALL_TILE_TYPES, GHOST_BADGES, type GhostBadge, type TileType } from './tileArt';
import type { Lang } from './i18n';

// Clearly documented Firebase configuration loaded from provisioned config
const firebaseConfig = {
  apiKey: firebaseAppletConfig.apiKey,
  authDomain: firebaseAppletConfig.authDomain,
  projectId: firebaseAppletConfig.projectId,
  storageBucket: firebaseAppletConfig.storageBucket,
  messagingSenderId: firebaseAppletConfig.messagingSenderId,
  appId: firebaseAppletConfig.appId,
  firestoreDatabaseId: firebaseAppletConfig.firestoreDatabaseId,
};

const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    firebaseConfig.projectId !== 'remixed-project-id' &&
    !firebaseConfig.apiKey.includes('YOUR_API_KEY')
);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

let app: FirebaseApp | null = null;
let db: Firestore | null = null;
let auth: Auth | null = null;
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

if (isFirebaseConfigured) {
  try {
    app = initializeApp(firebaseConfig);
    db = firebaseConfig.firestoreDatabaseId
      ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
      : getFirestore(app);
    auth = getAuth(app);
  } catch (err) {
    console.error('Firebase initialization failed, falling back to Guest/Demo Mode:', err);
  }
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid ?? null,
      email: auth?.currentUser?.email ?? null,
      emailVerified: auth?.currentUser?.emailVerified ?? null,
      isAnonymous: auth?.currentUser?.isAnonymous ?? null,
      tenantId: auth?.currentUser?.tenantId ?? null,
      providerInfo:
        auth?.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Mandatory startup connectivity check
async function testConnection(): Promise<void> {
  if (!db) return;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration (client is offline).');
    }
  }
}
void testConnection();

export type BanishedCounts = Record<TileType, number>;

export interface PlayerProgress {
  displayName: string;
  avatarBadge: GhostBadge;
  highestLevel: number;
  currentLevel: number;
  totalClears: number;
  totalStars: number;
  spiritCoins: number;
  rewindCount: number;
  shuffleCount: number;
  thirdEyeCount: number;
  pocketCount: number;
  potionCount: number;
  highPotionCount: number;
  hearts: number;
  heartsUpdatedAtMs: number;
  banishedCounts: BanishedCounts;
  levelStars: Record<string, number>;
  claimedChapters: number[];
  dailyBestDate: string;
  dailyBestTimeMs: number;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  lang: Lang;
}

export interface LeaderboardRow {
  uid: string;
  displayName: string;
  avatarBadge: GhostBadge;
  photoURL: string;
  highestLevel: number;
  totalStars: number;
  totalClears: number;
  updatedAtMs: number;
}

export interface DailyLeaderboardRow {
  uid: string;
  dateKey: string;
  displayName: string;
  avatarBadge: GhostBadge;
  photoURL: string;
  clearTimeMs: number;
  maxCombo: number;
  stars: number;
  updatedAtMs: number;
}

export interface MarketListing {
  id: string;
  sellerUid: string;
  sellerName: string;
  sellerBadge: GhostBadge;
  itemId: InventoryItemId;
  price: number;
  status: 'active' | 'sold' | 'claimed';
  buyerUid: string;
  createdAtMs: number;
}

const LOCAL_PROGRESS_KEY = 'spirit_tiles_progress_v1';

export function createEmptyBanishedCounts(): BanishedCounts {
  return {
    krasue: 0,
    phitakhon: 0,
    kuman: 0,
    sanphraphum: 0,
    yant: 0,
    lotus: 0,
    incense: 0,
    lantern: 0,
    mirror: 0,
    kris: 0,
    betel: 0,
    crow: 0,
  };
}

export function getDefaultProgress(lang: Lang): PlayerProgress {
  return {
    displayName: lang === 'th' ? 'นักปราบผีนิรนาม' : 'Spirit Hunter',
    avatarBadge: 'lantern',
    highestLevel: 1,
    currentLevel: 1,
    totalClears: 0,
    totalStars: 0,
    spiritCoins: 30,
    rewindCount: 3,
    shuffleCount: 2,
    thirdEyeCount: 2,
    pocketCount: 2,
    potionCount: 0,
    highPotionCount: 0,
    hearts: MAX_HEARTS,
    heartsUpdatedAtMs: 0,
    banishedCounts: createEmptyBanishedCounts(),
    levelStars: {},
    claimedChapters: [],
    dailyBestDate: '',
    dailyBestTimeMs: 0,
    musicEnabled: true,
    sfxEnabled: true,
    lang,
  };
}

function clampInt(val: unknown, min: number, max: number, fallback: number): number {
  const n = typeof val === 'number' && Number.isFinite(val) ? Math.floor(val) : fallback;
  return Math.max(min, Math.min(max, n));
}

function sanitizeBadge(val: unknown): GhostBadge {
  if (typeof val === 'string' && (GHOST_BADGES as string[]).includes(val)) {
    return val as GhostBadge;
  }
  return 'lantern';
}

function sanitizeDisplayName(name: unknown, fallback = 'Spirit Hunter'): string {
  const cleaned = typeof name === 'string' ? name.trim().replace(/\s+/g, ' ') : '';
  if (!cleaned) return fallback.slice(0, 40);
  return cleaned.slice(0, 40);
}

function sanitizePhotoURL(url: unknown): string {
  if (typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed.startsWith('https://') || trimmed.length > 300) return '';
  return trimmed;
}

function sanitizeDateKey(val: unknown): string {
  if (typeof val !== 'string') return '';
  const trimmed = val.trim().slice(0, 16);
  return /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(trimmed) ? trimmed : '';
}

function sanitizeBanishedCounts(raw: unknown): BanishedCounts {
  const base = createEmptyBanishedCounts();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Record<string, unknown>;
  for (const t of ALL_TILE_TYPES) {
    base[t] = clampInt(obj[t], 0, 1000000, 0);
  }
  return base;
}

function sanitizeLevelStars(raw: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (!raw || typeof raw !== 'object') return out;
  const entries = Object.entries(raw as Record<string, unknown>)
    .filter(([k]) => /^[1-9][0-9]{0,3}$/.test(k))
    .slice(0, 500);
  for (const [k, v] of entries) {
    out[k] = clampInt(v, 1, 3, 1);
  }
  return out;
}

function sanitizeClaimedChapters(raw: unknown): number[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<number>();
  for (const item of raw) {
    const ch = clampInt(item, 1, 999, 0);
    if (ch >= 1) seen.add(ch);
    if (seen.size >= 50) break;
  }
  return Array.from(seen).sort((a, b) => a - b);
}

export function computeTotalStars(levelStars: Record<string, number>): number {
  let sum = 0;
  for (const val of Object.values(levelStars)) {
    sum += clampInt(val, 0, 3, 0);
  }
  return Math.min(50000, sum);
}

export function mergeBanishedCounts(a: BanishedCounts, b: BanishedCounts): BanishedCounts {
  const merged = createEmptyBanishedCounts();
  for (const t of ALL_TILE_TYPES) {
    merged[t] = Math.max(a[t] ?? 0, b[t] ?? 0);
  }
  return merged;
}

export function mergeLevelStars(
  a: Record<string, number>,
  b: Record<string, number>
): Record<string, number> {
  const merged: Record<string, number> = { ...a };
  for (const [k, v] of Object.entries(b)) {
    merged[k] = Math.max(merged[k] ?? 0, v);
  }
  return sanitizeLevelStars(merged);
}

export function loadLocalProgress(defaultLang: Lang): PlayerProgress {
  const defaults = getDefaultProgress(defaultLang);
  try {
    const raw = localStorage.getItem(LOCAL_PROGRESS_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    const levelStars = sanitizeLevelStars(parsed.levelStars);
    const rawHearts = clampInt(parsed.hearts, 0, MAX_HEARTS, defaults.hearts);
    const rawHeartsUpdated = clampInt(parsed.heartsUpdatedAtMs, 0, 9999999999999, 0);
    const recovered = computeHeartState(rawHearts, rawHeartsUpdated, Date.now());
    return {
      displayName: sanitizeDisplayName(parsed.displayName, defaults.displayName),
      avatarBadge: sanitizeBadge(parsed.avatarBadge),
      highestLevel: clampInt(parsed.highestLevel, 1, 9999, defaults.highestLevel),
      currentLevel: clampInt(parsed.currentLevel, 1, 9999, defaults.currentLevel),
      totalClears: clampInt(parsed.totalClears, 0, 1000000, defaults.totalClears),
      totalStars: Math.max(
        computeTotalStars(levelStars),
        clampInt(parsed.totalStars, 0, 50000, 0)
      ),
      spiritCoins: clampInt(parsed.spiritCoins, 0, 1000000, defaults.spiritCoins),
      rewindCount: clampInt(parsed.rewindCount, 0, 999, defaults.rewindCount),
      shuffleCount: clampInt(parsed.shuffleCount, 0, 999, defaults.shuffleCount),
      thirdEyeCount: clampInt(parsed.thirdEyeCount, 0, 999, defaults.thirdEyeCount),
      pocketCount: clampInt(parsed.pocketCount, 0, 999, defaults.pocketCount),
      potionCount: clampInt(parsed.potionCount, 0, 999, defaults.potionCount),
      highPotionCount: clampInt(parsed.highPotionCount, 0, 999, defaults.highPotionCount),
      hearts: recovered.hearts,
      heartsUpdatedAtMs: recovered.heartsUpdatedAtMs,
      banishedCounts: sanitizeBanishedCounts(parsed.banishedCounts),
      levelStars,
      claimedChapters: sanitizeClaimedChapters(parsed.claimedChapters),
      dailyBestDate: sanitizeDateKey(parsed.dailyBestDate),
      dailyBestTimeMs: clampInt(parsed.dailyBestTimeMs, 0, 3600000, 0),
      musicEnabled: typeof parsed.musicEnabled === 'boolean' ? parsed.musicEnabled : defaults.musicEnabled,
      sfxEnabled: typeof parsed.sfxEnabled === 'boolean' ? parsed.sfxEnabled : defaults.sfxEnabled,
      lang: parsed.lang === 'th' || parsed.lang === 'en' ? parsed.lang : defaultLang,
    };
  } catch {
    return defaults;
  }
}

export function saveLocalProgress(progress: PlayerProgress): void {
  try {
    localStorage.setItem(LOCAL_PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function isFirebaseAvailable(): boolean {
  return Boolean(isFirebaseConfigured && auth && db);
}

export function subscribeToAuth(callback: (user: User | null) => void): () => void {
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}

export async function signInWithGoogle(): Promise<User | null> {
  if (!auth) return null;
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutUser(): Promise<void> {
  if (!auth) return;
  await firebaseSignOut(auth);
}

/**
 * Merge local Guest/Demo progress with Firestore profile on sign-in,
 * ALWAYS keeping whichever highestLevel, stars, and compendium stats are greater.
 */
export async function mergeAndSyncCloudProgress(
  user: User,
  localProgress: PlayerProgress
): Promise<PlayerProgress> {
  if (!db) return localProgress;

  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  const lbRef = doc(db, 'leaderboard', user.uid);

  let existingUserDoc: Record<string, unknown> | null = null;
  let existingLbDoc: Record<string, unknown> | null = null;

  try {
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      existingUserDoc = snap.data() as Record<string, unknown>;
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, userPath);
  }

  try {
    const lbSnap = await getDoc(lbRef);
    if (lbSnap.exists()) {
      existingLbDoc = lbSnap.data() as Record<string, unknown>;
    }
  } catch (err) {
    console.warn('Leaderboard doc lookup warning:', err);
  }

  const remoteHighest = existingUserDoc ? clampInt(existingUserDoc.highestLevel, 1, 9999, 1) : 1;
  const remoteLbHighest = existingLbDoc ? clampInt(existingLbDoc.highestLevel, 1, 9999, 1) : 1;
  const remoteCurrent = existingUserDoc ? clampInt(existingUserDoc.currentLevel, 1, 9999, 1) : 1;
  const remoteClears = Math.max(
    existingUserDoc ? clampInt(existingUserDoc.totalClears, 0, 1000000, 0) : 0,
    existingLbDoc ? clampInt(existingLbDoc.totalClears, 0, 1000000, 0) : 0
  );

  const mergedHighest = Math.max(localProgress.highestLevel, remoteHighest, remoteLbHighest);
  const mergedCurrent = Math.max(localProgress.currentLevel, remoteCurrent, mergedHighest);
  const mergedClears = Math.max(localProgress.totalClears, remoteClears);

  const remoteBanished = sanitizeBanishedCounts(existingUserDoc?.banishedCounts);
  const mergedBanished = mergeBanishedCounts(localProgress.banishedCounts, remoteBanished);

  const remoteStarsMap = sanitizeLevelStars(existingUserDoc?.levelStars);
  const mergedStarsMap = mergeLevelStars(localProgress.levelStars, remoteStarsMap);

  const remoteChapters = sanitizeClaimedChapters(existingUserDoc?.claimedChapters);
  const mergedChapters = Array.from(
    new Set([...localProgress.claimedChapters, ...remoteChapters])
  )
    .sort((a, b) => a - b)
    .slice(0, 50);

  const localDate = sanitizeDateKey(localProgress.dailyBestDate);
  const remoteDate = sanitizeDateKey(existingUserDoc?.dailyBestDate);
  let mergedDailyDate = localDate;
  let mergedDailyTime = localProgress.dailyBestTimeMs;
  const remoteDailyTime = clampInt(existingUserDoc?.dailyBestTimeMs, 0, 3600000, 0);

  if (remoteDate > localDate) {
    mergedDailyDate = remoteDate;
    mergedDailyTime = remoteDailyTime;
  } else if (remoteDate && remoteDate === localDate) {
    if (mergedDailyTime === 0 || (remoteDailyTime > 0 && remoteDailyTime < mergedDailyTime)) {
      mergedDailyTime = remoteDailyTime;
    }
  }

  const preferredName =
    existingUserDoc && typeof existingUserDoc.displayName === 'string' && existingUserDoc.displayName.trim()
      ? sanitizeDisplayName(existingUserDoc.displayName)
      : sanitizeDisplayName(user.displayName || localProgress.displayName);

  const remoteHearts = existingUserDoc
    ? clampInt(existingUserDoc.hearts, 0, MAX_HEARTS, MAX_HEARTS)
    : localProgress.hearts;
  const remoteHeartsAt = existingUserDoc
    ? clampInt(existingUserDoc.heartsUpdatedAtMs, 0, 9999999999999, 0)
    : localProgress.heartsUpdatedAtMs;
  const useRemoteHearts = existingUserDoc && localProgress.totalClears === 0;
  const heartAnchor = computeHeartState(
    useRemoteHearts ? remoteHearts : Math.min(localProgress.hearts, remoteHearts),
    useRemoteHearts ? remoteHeartsAt : Math.max(localProgress.heartsUpdatedAtMs, remoteHeartsAt),
    Date.now()
  );

  const merged: PlayerProgress = {
    displayName: preferredName,
    avatarBadge: existingUserDoc
      ? sanitizeBadge(existingUserDoc.avatarBadge)
      : sanitizeBadge(localProgress.avatarBadge),
    highestLevel: mergedHighest,
    currentLevel: clampInt(mergedCurrent, 1, 9999, mergedHighest),
    totalClears: mergedClears,
    totalStars: Math.max(
      computeTotalStars(mergedStarsMap),
      localProgress.totalStars,
      existingUserDoc ? clampInt(existingUserDoc.totalStars, 0, 50000, 0) : 0,
      existingLbDoc ? clampInt(existingLbDoc.totalStars, 0, 50000, 0) : 0
    ),
    spiritCoins: Math.max(
      localProgress.spiritCoins,
      existingUserDoc ? clampInt(existingUserDoc.spiritCoins, 0, 1000000, 30) : 30
    ),
    rewindCount: Math.max(
      localProgress.rewindCount,
      existingUserDoc ? clampInt(existingUserDoc.rewindCount, 0, 999, 3) : 3
    ),
    shuffleCount: Math.max(
      localProgress.shuffleCount,
      existingUserDoc ? clampInt(existingUserDoc.shuffleCount, 0, 999, 2) : 2
    ),
    thirdEyeCount: Math.max(
      localProgress.thirdEyeCount,
      existingUserDoc ? clampInt(existingUserDoc.thirdEyeCount, 0, 999, 2) : 2
    ),
    pocketCount: Math.max(
      localProgress.pocketCount,
      existingUserDoc ? clampInt(existingUserDoc.pocketCount, 0, 999, 2) : 2
    ),
    potionCount: Math.max(
      localProgress.potionCount,
      existingUserDoc ? clampInt(existingUserDoc.potionCount, 0, 999, 0) : 0
    ),
    highPotionCount: Math.max(
      localProgress.highPotionCount,
      existingUserDoc ? clampInt(existingUserDoc.highPotionCount, 0, 999, 0) : 0
    ),
    hearts: heartAnchor.hearts,
    heartsUpdatedAtMs: heartAnchor.heartsUpdatedAtMs,
    banishedCounts: mergedBanished,
    levelStars: mergedStarsMap,
    claimedChapters: mergedChapters,
    dailyBestDate: mergedDailyDate,
    dailyBestTimeMs: mergedDailyTime,
    musicEnabled: localProgress.musicEnabled,
    sfxEnabled: localProgress.sfxEnabled,
    lang: localProgress.lang,
  };

  saveLocalProgress(merged);

  // Sync atomically to both /users/{uid} and /leaderboard/{uid}
  await writeCloudProgress(user, merged, existingUserDoc?.createdAt, existingLbDoc?.createdAt);
  return merged;
}

function buildUserPayload(
  uid: string,
  progress: PlayerProgress,
  fallbackDisplayName: string,
  createdAt: unknown
) {
  const displayName = sanitizeDisplayName(progress.displayName, fallbackDisplayName);
  const avatarBadge = sanitizeBadge(progress.avatarBadge);
  const highestLevel = clampInt(progress.highestLevel, 1, 9999, 1);
  const currentLevel = clampInt(progress.currentLevel, 1, 9999, 1);
  const totalClears = clampInt(progress.totalClears, 0, 1000000, 0);
  const levelStars = sanitizeLevelStars(progress.levelStars);
  const totalStars = Math.max(
    computeTotalStars(levelStars),
    clampInt(progress.totalStars, 0, 50000, 0)
  );
  const recovered = computeHeartState(
    clampInt(progress.hearts, 0, MAX_HEARTS, MAX_HEARTS),
    clampInt(progress.heartsUpdatedAtMs, 0, 9999999999999, 0),
    Date.now()
  );

  return {
    uid,
    displayName,
    avatarBadge,
    highestLevel,
    currentLevel,
    totalClears,
    totalStars,
    spiritCoins: clampInt(progress.spiritCoins, 0, 1000000, 30),
    rewindCount: clampInt(progress.rewindCount, 0, 999, 0),
    shuffleCount: clampInt(progress.shuffleCount, 0, 999, 0),
    thirdEyeCount: clampInt(progress.thirdEyeCount, 0, 999, 0),
    pocketCount: clampInt(progress.pocketCount, 0, 999, 0),
    potionCount: clampInt(progress.potionCount, 0, 999, 0),
    highPotionCount: clampInt(progress.highPotionCount, 0, 999, 0),
    hearts: recovered.hearts,
    heartsUpdatedAtMs: recovered.heartsUpdatedAtMs,
    banishedCounts: sanitizeBanishedCounts(progress.banishedCounts),
    levelStars,
    claimedChapters: sanitizeClaimedChapters(progress.claimedChapters),
    dailyBestDate: sanitizeDateKey(progress.dailyBestDate),
    dailyBestTimeMs: clampInt(progress.dailyBestTimeMs, 0, 3600000, 0),
    musicEnabled: Boolean(progress.musicEnabled),
    sfxEnabled: Boolean(progress.sfxEnabled),
    lang: progress.lang === 'th' ? 'th' : 'en',
    createdAt: createdAt || serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
}

/** Persist sanitized player progress & leaderboard entry to Firestore */
export async function writeCloudProgress(
  user: User,
  progress: PlayerProgress,
  existingUserCreatedAt?: unknown,
  existingLbCreatedAt?: unknown
): Promise<void> {
  if (!db) return;

  const userRef = doc(db, 'users', user.uid);
  const lbRef = doc(db, 'leaderboard', user.uid);

  let userCreatedAt = existingUserCreatedAt;
  let lbCreatedAt = existingLbCreatedAt;

  if (userCreatedAt === undefined || lbCreatedAt === undefined) {
    try {
      const [uSnap, lSnap] = await Promise.all([getDoc(userRef), getDoc(lbRef)]);
      if (uSnap.exists()) {
        userCreatedAt = uSnap.data().createdAt;
        const remoteHighest = clampInt(uSnap.data().highestLevel, 1, 9999, 1);
        const remoteStars = clampInt(uSnap.data().totalStars, 0, 50000, 0);
        progress = {
          ...progress,
          highestLevel: Math.max(progress.highestLevel, remoteHighest),
          totalStars: Math.max(progress.totalStars, remoteStars),
        };
      }
      if (lSnap.exists()) {
        lbCreatedAt = lSnap.data().createdAt;
        const remoteLbHighest = clampInt(lSnap.data().highestLevel, 1, 9999, 1);
        const remoteLbStars = clampInt(lSnap.data().totalStars, 0, 50000, 0);
        const remoteLbClears = clampInt(lSnap.data().totalClears, 0, 1000000, 0);
        progress = {
          ...progress,
          highestLevel: Math.max(progress.highestLevel, remoteLbHighest),
          totalStars: Math.max(progress.totalStars, remoteLbStars),
          totalClears: Math.max(progress.totalClears, remoteLbClears),
        };
      }
    } catch {
      // Proceed cleanly
    }
  }

  const userPayload = buildUserPayload(
    user.uid,
    progress,
    user.displayName || 'Spirit Hunter',
    userCreatedAt
  );
  const photoURL = sanitizePhotoURL(user.photoURL || '');

  const lbPayload = {
    uid: user.uid,
    displayName: userPayload.displayName,
    avatarBadge: userPayload.avatarBadge,
    photoURL,
    highestLevel: userPayload.highestLevel,
    totalStars: userPayload.totalStars,
    totalClears: userPayload.totalClears,
    createdAt: lbCreatedAt || serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    batch.set(userRef, userPayload);
    batch.set(lbRef, lbPayload);
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${user.uid} & leaderboard/${user.uid}`);
  }
}

/**
 * Sync updated displayName and avatarBadge from Settings to today's Daily Leaderboard entry (if it exists).
 */
export async function updateDailyLeaderboardProfile(
  user: User,
  progress: PlayerProgress,
  dateKey: string
): Promise<void> {
  if (!db) return;
  const cleanDate = sanitizeDateKey(dateKey);
  if (!cleanDate) return;

  const entryId = `${cleanDate}_${user.uid}`;
  const path = `dailyLeaderboard/${entryId}`;
  const ref = doc(db, 'dailyLeaderboard', entryId);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) return;
    const prev = snap.data();

    await setDoc(ref, {
      uid: user.uid,
      dateKey: cleanDate,
      displayName: sanitizeDisplayName(progress.displayName, user.displayName || 'Spirit Hunter'),
      avatarBadge: sanitizeBadge(progress.avatarBadge),
      photoURL: sanitizePhotoURL(user.photoURL || ''),
      clearTimeMs: clampInt(prev.clearTimeMs, 1000, 3600000, 60000),
      maxCombo: clampInt(prev.maxCombo, 1, 999, 1),
      stars: clampInt(prev.stars, 1, 3, 1),
      createdAt: prev.createdAt || serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

/**
 * Persist Settings profile changes (name & Spirit Badge icon) immediately to /users, /leaderboard, and /dailyLeaderboard.
 */
export async function syncProfileToCloud(
  user: User,
  progress: PlayerProgress,
  dateKey: string
): Promise<void> {
  await writeCloudProgress(user, progress);
  await updateDailyLeaderboardProfile(user, progress, dateKey);
}

/**
 * Submit or improve a Daily Cursed Shrine speedrun score on /dailyLeaderboard/{dateKey_uid}.
 */
export async function submitDailyLeaderboardRun(
  user: User,
  progress: PlayerProgress,
  dateKey: string,
  clearTimeMs: number,
  maxCombo: number,
  stars: number
): Promise<void> {
  if (!db) return;
  const cleanDate = sanitizeDateKey(dateKey);
  if (!cleanDate) return;

  const entryId = `${cleanDate}_${user.uid}`;
  const path = `dailyLeaderboard/${entryId}`;
  const ref = doc(db, 'dailyLeaderboard', entryId);
  const clampedTime = clampInt(clearTimeMs, 1000, 3600000, 60000);
  const clampedCombo = clampInt(maxCombo, 1, 999, 1);
  const clampedStars = clampInt(stars, 1, 3, 1);

  try {
    const existingSnap = await getDoc(ref);
    let createdAt: unknown = serverTimestamp();
    if (existingSnap.exists()) {
      const prev = existingSnap.data();
      createdAt = prev.createdAt || serverTimestamp();
      const prevTime = clampInt(prev.clearTimeMs, 1000, 3600000, 3600000);
      if (clampedTime > prevTime) {
        // Never overwrite a faster existing daily speedrun
        return;
      }
    }

    await setDoc(ref, {
      uid: user.uid,
      dateKey: cleanDate,
      displayName: sanitizeDisplayName(progress.displayName, user.displayName || 'Spirit Hunter'),
      avatarBadge: sanitizeBadge(progress.avatarBadge),
      photoURL: sanitizePhotoURL(user.photoURL || ''),
      clearTimeMs: clampedTime,
      maxCombo: clampedCombo,
      stars: clampedStars,
      createdAt,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

/**
 * Fetch Top 50 Leaderboard sorted strictly by totalStars descending,
 * with tie-breaker on earliest updatedAt ascending.
 */
export async function fetchTop50Leaderboard(): Promise<LeaderboardRow[]> {
  if (!db) return [];
  const lbPath = 'leaderboard';
  try {
    const q = query(
      collection(db, lbPath),
      where('totalStars', '>=', 0),
      orderBy('totalStars', 'desc'),
      limit(60)
    );
    const snap = await getDocs(q);
    const rows: LeaderboardRow[] = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      const ts = d.updatedAt as Timestamp | undefined;
      const updatedAtMs = ts && typeof ts.toMillis === 'function' ? ts.toMillis() : Number.MAX_SAFE_INTEGER;
      rows.push({
        uid: String(d.uid || docSnap.id),
        displayName: sanitizeDisplayName(d.displayName),
        avatarBadge: sanitizeBadge(d.avatarBadge),
        photoURL: sanitizePhotoURL(d.photoURL),
        highestLevel: clampInt(d.highestLevel, 1, 9999, 1),
        totalStars: clampInt(d.totalStars, 0, 50000, 0),
        totalClears: clampInt(d.totalClears, 0, 1000000, 0),
        updatedAtMs,
      });
    });

    rows.sort((a, b) => {
      if (b.totalStars !== a.totalStars) return b.totalStars - a.totalStars;
      return a.updatedAtMs - b.updatedAtMs;
    });

    return rows.slice(0, 50);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, lbPath);
  }
}

/**
 * Fetch Top 50 Daily Cursed Shrine speedrun rankings for a given UTC YYYY-MM-DD date.
 */
export async function fetchDailyLeaderboard(dateKey: string): Promise<DailyLeaderboardRow[]> {
  if (!db) return [];
  const cleanDate = sanitizeDateKey(dateKey);
  if (!cleanDate) return [];
  const path = 'dailyLeaderboard';
  try {
    const q = query(
      collection(db, path),
      where('dateKey', '==', cleanDate),
      limit(60)
    );
    const snap = await getDocs(q);
    const rows: DailyLeaderboardRow[] = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      const ts = d.updatedAt as Timestamp | undefined;
      const updatedAtMs = ts && typeof ts.toMillis === 'function' ? ts.toMillis() : Number.MAX_SAFE_INTEGER;
      rows.push({
        uid: String(d.uid || docSnap.id),
        dateKey: cleanDate,
        displayName: sanitizeDisplayName(d.displayName),
        avatarBadge: sanitizeBadge(d.avatarBadge),
        photoURL: sanitizePhotoURL(d.photoURL),
        clearTimeMs: clampInt(d.clearTimeMs, 1000, 3600000, 60000),
        maxCombo: clampInt(d.maxCombo, 1, 999, 1),
        stars: clampInt(d.stars, 1, 3, 1),
        updatedAtMs,
      });
    });

    rows.sort((a, b) => {
      if (a.clearTimeMs !== b.clearTimeMs) return a.clearTimeMs - b.clearTimeMs;
      if (b.maxCombo !== a.maxCombo) return b.maxCombo - a.maxCombo;
      return a.updatedAtMs - b.updatedAtMs;
    });

    return rows.slice(0, 50);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

// === Spirit Market (Player-to-Player Item Trading) ===

function sanitizeItemId(val: unknown): InventoryItemId {
  if (typeof val === 'string' && (ALL_INVENTORY_ITEMS as string[]).includes(val)) {
    return val as InventoryItemId;
  }
  return 'rewind';
}

export function getItemCountFromProgress(progress: PlayerProgress, itemId: InventoryItemId): number {
  switch (itemId) {
    case 'rewind':
      return progress.rewindCount;
    case 'shuffle':
      return progress.shuffleCount;
    case 'thirdEye':
      return progress.thirdEyeCount;
    case 'pocket':
      return progress.pocketCount;
    case 'potion':
      return progress.potionCount;
    case 'highPotion':
      return progress.highPotionCount;
  }
}

export function applyItemDeltaToProgress(
  progress: PlayerProgress,
  itemId: InventoryItemId,
  delta: number
): PlayerProgress {
  const nextVal = Math.max(0, Math.min(999, getItemCountFromProgress(progress, itemId) + delta));
  switch (itemId) {
    case 'rewind':
      return { ...progress, rewindCount: nextVal };
    case 'shuffle':
      return { ...progress, shuffleCount: nextVal };
    case 'thirdEye':
      return { ...progress, thirdEyeCount: nextVal };
    case 'pocket':
      return { ...progress, pocketCount: nextVal };
    case 'potion':
      return { ...progress, potionCount: nextVal };
    case 'highPotion':
      return { ...progress, highPotionCount: nextVal };
  }
}

function hydrateProgressFromRemoteDoc(
  remote: Record<string, unknown>,
  fallback: PlayerProgress
): PlayerProgress {
  const levelStars = sanitizeLevelStars(remote.levelStars ?? fallback.levelStars);
  const hearts = clampInt(remote.hearts, 0, MAX_HEARTS, fallback.hearts);
  const heartsUpdatedAtMs = clampInt(
    remote.heartsUpdatedAtMs,
    0,
    9999999999999,
    fallback.heartsUpdatedAtMs
  );
  const recovered = computeHeartState(hearts, heartsUpdatedAtMs, Date.now());
  return {
    displayName: sanitizeDisplayName(remote.displayName, fallback.displayName),
    avatarBadge: sanitizeBadge(remote.avatarBadge ?? fallback.avatarBadge),
    highestLevel: Math.max(
      fallback.highestLevel,
      clampInt(remote.highestLevel, 1, 9999, fallback.highestLevel)
    ),
    currentLevel: clampInt(remote.currentLevel, 1, 9999, fallback.currentLevel),
    totalClears: Math.max(
      fallback.totalClears,
      clampInt(remote.totalClears, 0, 1000000, fallback.totalClears)
    ),
    totalStars: Math.max(
      computeTotalStars(levelStars),
      clampInt(remote.totalStars, 0, 50000, fallback.totalStars)
    ),
    spiritCoins: clampInt(remote.spiritCoins, 0, 1000000, fallback.spiritCoins),
    rewindCount: clampInt(remote.rewindCount, 0, 999, fallback.rewindCount),
    shuffleCount: clampInt(remote.shuffleCount, 0, 999, fallback.shuffleCount),
    thirdEyeCount: clampInt(remote.thirdEyeCount, 0, 999, fallback.thirdEyeCount),
    pocketCount: clampInt(remote.pocketCount, 0, 999, fallback.pocketCount),
    potionCount: clampInt(remote.potionCount, 0, 999, fallback.potionCount),
    highPotionCount: clampInt(remote.highPotionCount, 0, 999, fallback.highPotionCount),
    hearts: recovered.hearts,
    heartsUpdatedAtMs: recovered.heartsUpdatedAtMs,
    banishedCounts: sanitizeBanishedCounts(remote.banishedCounts ?? fallback.banishedCounts),
    levelStars,
    claimedChapters: sanitizeClaimedChapters(remote.claimedChapters ?? fallback.claimedChapters),
    dailyBestDate: sanitizeDateKey(remote.dailyBestDate ?? fallback.dailyBestDate),
    dailyBestTimeMs: clampInt(remote.dailyBestTimeMs, 0, 3600000, fallback.dailyBestTimeMs),
    musicEnabled:
      typeof remote.musicEnabled === 'boolean' ? remote.musicEnabled : fallback.musicEnabled,
    sfxEnabled: typeof remote.sfxEnabled === 'boolean' ? remote.sfxEnabled : fallback.sfxEnabled,
    lang: remote.lang === 'th' || remote.lang === 'en' ? remote.lang : fallback.lang,
  };
}

/** Fetch up to 60 active Spirit Market listings, sorted by price client-side & via query */
export async function fetchActiveMarketListings(
  sortDir: 'asc' | 'desc' = 'asc'
): Promise<MarketListing[]> {
  if (!db) return [];
  const path = 'marketListings';
  try {
    const q = query(
      collection(db, path),
      where('status', '==', 'active'),
      limit(60)
    );
    const snap = await getDocs(q);
    const list: MarketListing[] = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      const ts = d.createdAt as Timestamp | undefined;
      const createdAtMs = ts && typeof ts.toMillis === 'function' ? ts.toMillis() : 0;
      list.push({
        id: docSnap.id,
        sellerUid: String(d.sellerUid || ''),
        sellerName: sanitizeDisplayName(d.sellerName),
        sellerBadge: sanitizeBadge(d.sellerBadge),
        itemId: sanitizeItemId(d.itemId),
        price: clampInt(d.price, 1, 99999, 10),
        status: 'active',
        buyerUid: String(d.buyerUid || ''),
        createdAtMs,
      });
    });
    list.sort((a, b) => (sortDir === 'asc' ? a.price - b.price : b.price - a.price));
    return list;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

/**
 * Post 1 item from player inventory onto the Spirit Market at a custom price.
 * Atomically deducts 1 item from /users/{uid} and creates /marketListings/{listingId}.
 */
export async function createMarketListing(
  user: User,
  localProgress: PlayerProgress,
  itemId: InventoryItemId,
  rawPrice: number
): Promise<{ listingId: string; updatedProgress: PlayerProgress }> {
  if (!db) {
    throw new Error('Firebase is unavailable.');
  }
  const price = clampInt(rawPrice, 1, 99999, 0);
  if (price < 1) {
    throw new Error('Invalid price.');
  }

  const userRef = doc(db, 'users', user.uid);
  const listingId = `mkt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const listingRef = doc(db, 'marketListings', listingId);

  // Ensure user document exists before transactional decrement
  try {
    const preSnap = await getDoc(userRef);
    if (!preSnap.exists()) {
      await writeCloudProgress(user, localProgress);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `users/${user.uid}`);
  }

  let nextProgress = localProgress;

  try {
    await runTransaction(db, async (tx) => {
      const uSnap = await tx.get(userRef);
      if (!uSnap.exists()) {
        throw new Error('Player profile not initialized.');
      }
      const remoteData = uSnap.data() as Record<string, unknown>;
      const baseProgress = hydrateProgressFromRemoteDoc(remoteData, localProgress);
      const owned = getItemCountFromProgress(baseProgress, itemId);
      if (owned < 1) {
        throw new Error('You do not own any of this item.');
      }

      nextProgress = applyItemDeltaToProgress(baseProgress, itemId, -1);
      const userPayload = buildUserPayload(
        user.uid,
        nextProgress,
        user.displayName || 'Spirit Hunter',
        remoteData.createdAt
      );

      tx.set(userRef, userPayload);
      tx.set(listingRef, {
        sellerUid: user.uid,
        sellerName: userPayload.displayName,
        sellerBadge: userPayload.avatarBadge,
        itemId,
        price,
        status: 'active',
        buyerUid: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
  } catch (err) {
    if (err instanceof Error && (err.message.includes('not own') || err.message.includes('Invalid'))) {
      throw err;
    }
    handleFirestoreError(err, OperationType.WRITE, `marketListings/${listingId}`);
  }

  saveLocalProgress(nextProgress);
  return { listingId, updatedProgress: nextProgress };
}

/**
 * Atomically purchase an active Spirit Market listing from another player.
 */
export async function buyMarketListing(
  user: User,
  localProgress: PlayerProgress,
  listingId: string
): Promise<{ itemId: InventoryItemId; price: number; updatedProgress: PlayerProgress }> {
  if (!db) {
    throw new Error('Firebase is unavailable.');
  }
  const userRef = doc(db, 'users', user.uid);
  const listingRef = doc(db, 'marketListings', listingId);

  try {
    const preSnap = await getDoc(userRef);
    if (!preSnap.exists()) {
      await writeCloudProgress(user, localProgress);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `users/${user.uid}`);
  }

  let boughtItem: InventoryItemId = 'rewind';
  let boughtPrice = 0;
  let nextProgress = localProgress;

  try {
    await runTransaction(db, async (tx) => {
      const [uSnap, lSnap] = await Promise.all([tx.get(userRef), tx.get(listingRef)]);
      if (!uSnap.exists()) {
        throw new Error('Player profile not found.');
      }
      if (!lSnap.exists()) {
        throw new Error('Listing no longer exists.');
      }
      const lData = lSnap.data();
      if (lData.status !== 'active') {
        throw new Error('This listing has already been sold.');
      }
      if (lData.sellerUid === user.uid) {
        throw new Error('You cannot buy your own listing.');
      }

      const itemId = sanitizeItemId(lData.itemId);
      const price = clampInt(lData.price, 1, 99999, 1);
      const remoteData = uSnap.data() as Record<string, unknown>;
      const baseProgress = hydrateProgressFromRemoteDoc(remoteData, localProgress);

      if (baseProgress.spiritCoins < price) {
        throw new Error('Not enough Spirit Coins.');
      }

      const withItem = applyItemDeltaToProgress(baseProgress, itemId, 1);
      nextProgress = {
        ...withItem,
        spiritCoins: baseProgress.spiritCoins - price,
      };
      const userPayload = buildUserPayload(
        user.uid,
        nextProgress,
        user.displayName || 'Spirit Hunter',
        remoteData.createdAt
      );

      tx.set(userRef, userPayload);
      tx.update(listingRef, {
        status: 'sold',
        buyerUid: user.uid,
        updatedAt: serverTimestamp(),
      });

      boughtItem = itemId;
      boughtPrice = price;
    });
  } catch (err) {
    if (
      err instanceof Error &&
      (err.message.includes('Not enough') ||
        err.message.includes('already been sold') ||
        err.message.includes('no longer exists') ||
        err.message.includes('own listing'))
    ) {
      throw err;
    }
    handleFirestoreError(err, OperationType.WRITE, `marketListings/${listingId}`);
  }

  saveLocalProgress(nextProgress);
  return { itemId: boughtItem, price: boughtPrice, updatedProgress: nextProgress };
}

/**
 * Cancel your own active Spirit Market listing and return 1 item back to inventory.
 */
export async function cancelMarketListing(
  user: User,
  localProgress: PlayerProgress,
  listingId: string
): Promise<PlayerProgress> {
  if (!db) {
    throw new Error('Firebase is unavailable.');
  }
  const userRef = doc(db, 'users', user.uid);
  const listingRef = doc(db, 'marketListings', listingId);
  let nextProgress = localProgress;

  try {
    await runTransaction(db, async (tx) => {
      const [uSnap, lSnap] = await Promise.all([tx.get(userRef), tx.get(listingRef)]);
      if (!uSnap.exists() || !lSnap.exists()) {
        throw new Error('Listing not found.');
      }
      const lData = lSnap.data();
      if (lData.sellerUid !== user.uid || lData.status !== 'active') {
        throw new Error('Cannot cancel this listing.');
      }

      const itemId = sanitizeItemId(lData.itemId);
      const remoteData = uSnap.data() as Record<string, unknown>;
      const baseProgress = hydrateProgressFromRemoteDoc(remoteData, localProgress);
      nextProgress = applyItemDeltaToProgress(baseProgress, itemId, 1);

      const userPayload = buildUserPayload(
        user.uid,
        nextProgress,
        user.displayName || 'Spirit Hunter',
        remoteData.createdAt
      );

      tx.set(userRef, userPayload);
      tx.delete(listingRef);
    });
  } catch (err) {
    if (err instanceof Error && (err.message.includes('not found') || err.message.includes('Cannot cancel'))) {
      throw err;
    }
    handleFirestoreError(err, OperationType.DELETE, `marketListings/${listingId}`);
  }

  saveLocalProgress(nextProgress);
  return nextProgress;
}

/**
 * Auto-claim Spirit Coins from any sold listings belonging to the signed-in seller.
 */
export async function claimSoldMarketListings(
  user: User,
  localProgress: PlayerProgress
): Promise<{ claimedCoins: number; claimedCount: number; updatedProgress: PlayerProgress }> {
  if (!db) {
    return { claimedCoins: 0, claimedCount: 0, updatedProgress: localProgress };
  }
  const path = 'marketListings';
  let soldIds: string[] = [];
  try {
    const q = query(
      collection(db, path),
      where('sellerUid', '==', user.uid),
      limit(60)
    );
    const snap = await getDocs(q);
    soldIds = snap.docs.filter((d) => d.data().status === 'sold').map((d) => d.id);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }

  if (soldIds.length === 0) {
    return { claimedCoins: 0, claimedCount: 0, updatedProgress: localProgress };
  }

  let totalClaimedCoins = 0;
  let claimedCount = 0;
  let runningProgress = localProgress;
  const userRef = doc(db, 'users', user.uid);

  for (const listingId of soldIds) {
    const listingRef = doc(db, 'marketListings', listingId);
    try {
      await runTransaction(db, async (tx) => {
        const [uSnap, lSnap] = await Promise.all([tx.get(userRef), tx.get(listingRef)]);
        if (!uSnap.exists() || !lSnap.exists()) return;
        const lData = lSnap.data();
        if (lData.sellerUid !== user.uid || lData.status !== 'sold') return;

        const price = clampInt(lData.price, 1, 99999, 0);
        const remoteData = uSnap.data() as Record<string, unknown>;
        const baseProgress = hydrateProgressFromRemoteDoc(remoteData, runningProgress);
        runningProgress = {
          ...baseProgress,
          spiritCoins: Math.min(1000000, baseProgress.spiritCoins + price),
        };
        const userPayload = buildUserPayload(
          user.uid,
          runningProgress,
          user.displayName || 'Spirit Hunter',
          remoteData.createdAt
        );

        tx.set(userRef, userPayload);
        tx.update(listingRef, {
          status: 'claimed',
          updatedAt: serverTimestamp(),
        });

        totalClaimedCoins += price;
        claimedCount += 1;
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `marketListings/${listingId}`);
    }
  }

  if (claimedCount > 0) {
    saveLocalProgress(runningProgress);
  }
  return {
    claimedCoins: totalClaimedCoins,
    claimedCount,
    updatedProgress: runningProgress,
  };
}

