import { ALL_TILE_TYPES, TileType } from './tileArt';

export const MAX_TRAY_SLOTS = 7;
export const CURSED_FUSE_MS = 15000;

export interface BoardTile {
  id: string;
  type: TileType;
  col: number; // Half-unit grid column (each tile spans 2 cols)
  row: number; // Half-unit grid row (each tile spans 2 rows)
  layer: number; // 0 = bottom layer, higher = upper layer
  bound: boolean; // Sai Sin sacred thread bound (Lv 6+)
  boundNeighborIds: string[]; // Same-layer neighbors whose clearance frees this tile
  shadow: boolean; // Shadow shroud mechanic (Lv 11+)
  revealed: boolean; // False while covered if shadow === true
  cursed: boolean; // Cursed Haunting tile (Lv 4+): counts down while uncovered
  cursedMs: number; // Remaining ms before cursed eruption
  mirageType?: TileType; // Cursed Mirror decoy disguise (shatters on first tap)
}

export interface TrayTile {
  id: string;
  type: TileType;
  originTile: BoardTile; // Preserved for Rewind (Undo)
}

export interface LevelConfig {
  level: number;
  isDaily: boolean;
  dailyDateKey?: string;
  isEndless: boolean;
  endlessWave?: number;
  isBreather: boolean;
  triplets: number;
  numTypes: number;
  maxLayers: number;
  saiSinCount: number;
  shadowRatio: number;
  cursedCount: number;
  mirageCount: number;
  krasueRoam: boolean;
  timeLimitSec: number;
  patternName: string;
}

export interface GeneratedLevel {
  config: LevelConfig;
  tiles: BoardTile[];
  gridCols: number; // Total half-unit width
  gridRows: number; // Total half-unit height
}

/** Seeded PRNG (mulberry32) for Daily Cursed Shrine */
function hashStringSeed(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createRng(seedStr?: string): () => number {
  if (!seedStr) return () => Math.random();
  let a = hashStringSeed(seedStr) || 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleArray<T>(arr: T[], rand: () => number = Math.random): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Organic, addicting difficulty curve across all regular stages:
 * - Smooth early onboarding (Lv 1–9) introducing one mechanic at a time
 * - Logarithmic progression (Lv 10+) with a gentle every-5th-stage flow breather
 * - Fair, complexity-proportional timer so every board feels exciting and winnable
 */
export function getLevelConfig(level: number): LevelConfig {
  const safeLevel = Math.max(1, Math.floor(level));
  const isBreather = safeLevel >= 10 && safeLevel % 5 === 0;

  let triplets: number;
  let numTypes: number;
  let maxLayers: number;

  if (safeLevel === 1) {
    triplets = 6;
    numTypes = 4;
    maxLayers = 2;
  } else if (safeLevel === 2) {
    triplets = 8;
    numTypes = 5;
    maxLayers = 2;
  } else if (safeLevel === 3) {
    triplets = 10;
    numTypes = 6;
    maxLayers = 3;
  } else if (safeLevel === 4) {
    triplets = 11;
    numTypes = 6;
    maxLayers = 3;
  } else if (safeLevel === 5) {
    triplets = 12;
    numTypes = 7;
    maxLayers = 3;
  } else if (safeLevel === 6) {
    triplets = 13;
    numTypes = 7;
    maxLayers = 3;
  } else if (safeLevel === 7) {
    triplets = 14;
    numTypes = 7;
    maxLayers = 3;
  } else if (safeLevel === 8) {
    triplets = 15;
    numTypes = 8;
    maxLayers = 4;
  } else if (safeLevel === 9) {
    triplets = 16;
    numTypes = 8;
    maxLayers = 4;
  } else {
    const progress = safeLevel - 10;
    const waveStep = safeLevel % 5; // 1..4 ramps slightly, 0 is a flow breather
    const rawTriplets = Math.round(15 + Math.log2(progress + 2) * 2.45 + waveStep * 0.45);
    triplets = Math.min(25, Math.max(14, isBreather ? rawTriplets - 2 : rawTriplets));
    numTypes = Math.min(
      ALL_TILE_TYPES.length,
      8 + Math.floor((safeLevel - 8) / 4)
    );
    maxLayers = safeLevel >= 18 ? 5 : 4;
  }

  const saiSinCount =
    safeLevel < 6
      ? 0
      : isBreather
        ? Math.min(5, 2 + Math.floor(safeLevel / 10))
        : Math.min(8, 2 + Math.floor((safeLevel - 6) * 0.42));

  const shadowRatio =
    safeLevel < 11
      ? 0
      : isBreather
        ? 0.18
        : Number(Math.min(0.42, 0.16 + (safeLevel - 11) * 0.015).toFixed(2));

  const cursedCount =
    safeLevel < 4
      ? 0
      : isBreather
        ? 1
        : safeLevel >= 15
          ? 2
          : 1;

  const mirageCount =
    safeLevel < 16
      ? 0
      : isBreather
        ? 1
        : safeLevel >= 32
          ? 3
          : safeLevel >= 22
            ? 2
            : 1;

  const krasueRoam = safeLevel >= 9 && !isBreather;

  // Organically scaled timer proportional to board size & active hazards (50s – 115s)
  const timeLimitSec = Math.min(
    115,
    Math.max(
      50,
      Math.round(
        34 +
          triplets * 2.45 +
          saiSinCount * 1.1 +
          cursedCount * 2.0 +
          shadowRatio * 14 +
          mirageCount * 1.5
      )
    )
  );

  const patterns = ['pagoda', 'cross', 'pillars', 'diamond', 'altar', 'crypt'];
  const patternName = patterns[(safeLevel - 1) % patterns.length];

  return {
    level: safeLevel,
    isDaily: false,
    isEndless: false,
    isBreather,
    triplets,
    numTypes,
    maxLayers,
    saiSinCount,
    shadowRatio,
    cursedCount,
    mirageCount,
    krasueRoam,
    timeLimitSec,
    patternName,
  };
}

interface SlotCoord {
  id: string;
  col: number;
  row: number;
  layer: number;
}

function slotsOverlap(a: { col: number; row: number }, b: { col: number; row: number }): boolean {
  return Math.abs(a.col - b.col) < 2 && Math.abs(a.row - b.row) < 2;
}

export function isTileCovered(
  tile: { id: string; col: number; row: number; layer: number },
  allTiles: Array<{ id: string; col: number; row: number; layer: number }>
): boolean {
  for (let i = 0; i < allTiles.length; i++) {
    const other = allTiles[i];
    if (other.layer > tile.layer && other.id !== tile.id && slotsOverlap(tile, other)) {
      return true;
    }
  }
  return false;
}

function isSameLayerAdjacent(
  a: { id: string; col: number; row: number; layer: number },
  b: { id: string; col: number; row: number; layer: number }
): boolean {
  if (a.id === b.id || a.layer !== b.layer) return false;
  const dc = Math.abs(a.col - b.col);
  const dr = Math.abs(a.row - b.row);
  return (dc === 2 && dr <= 1) || (dr === 2 && dc <= 1);
}

export function isTilePlayable(tile: BoardTile, boardTiles: BoardTile[]): boolean {
  if (tile.bound) return false;
  return !isTileCovered(tile, boardTiles);
}

function buildLayoutSlots(
  config: LevelConfig,
  rand: () => number
): { slots: SlotCoord[]; gridCols: number; gridRows: number } {
  const targetCount = config.triplets * 3;
  const gridCols = 12;
  const gridRows = 14;

  const layerCandidates: Array<{ col: number; row: number; layer: number; priority: number }> = [];

  for (let layer = 0; layer < config.maxLayers; layer++) {
    const offset = layer % 2 === 1 ? 1 : 0;
    const insetCol = Math.min(Math.floor(layer / 2), 2);
    const insetRow = Math.min(Math.floor(layer / 2), 2);

    const minC = insetCol * 2 + offset;
    const maxC = gridCols - 2 - insetCol * 2 - offset;
    const minR = insetRow * 2 + offset;
    const maxR = gridRows - 2 - insetRow * 2 - offset;

    for (let r = minR; r <= maxR; r += 2) {
      for (let c = minC; c <= maxC; c += 2) {
        const cx = c + 1;
        const cy = r + 1;
        const dx = Math.abs(cx - gridCols / 2);
        const dy = Math.abs(cy - gridRows / 2);

        let include = true;
        let weight = 0;

        switch (config.patternName) {
          case 'pagoda':
            include = dx + dy * 0.85 <= 6.8 - layer * 0.45;
            weight = 10 - (dx + dy);
            break;
          case 'cross':
            include = dx <= 2.2 || dy <= 2.2 || layer === 0;
            weight = 10 - Math.min(dx, dy) - layer * 0.4;
            break;
          case 'pillars':
            include = dx >= 1.5 || dy <= 2.5 || layer >= 2;
            weight = 10 - dy * 0.7;
            break;
          case 'diamond':
            include = dx + dy <= 7.2 - layer * 0.35;
            weight = 10 - (dx + dy);
            break;
          case 'altar':
            include = layer === 0 ? true : dx <= 4.2 && dy <= 4.5;
            weight = 10 - (dx * 0.6 + dy * 0.8);
            break;
          default:
            include = true;
            weight = 10 - (dx + dy) * 0.5;
            break;
        }

        if (include) {
          layerCandidates.push({
            col: c,
            row: r,
            layer,
            priority: weight + layer * 0.15 + rand() * 0.6,
          });
        }
      }
    }
  }

  if (layerCandidates.length < targetCount) {
    const existingKeys = new Set(layerCandidates.map((s) => `${s.layer}:${s.col}:${s.row}`));
    for (let layer = 0; layer < Math.max(config.maxLayers, 5); layer++) {
      const offset = layer % 2 === 1 ? 1 : 0;
      for (let r = offset; r <= gridRows - 2 - offset; r += 2) {
        for (let c = offset; c <= gridCols - 2 - offset; c += 2) {
          const key = `${layer}:${c}:${r}`;
          if (!existingKeys.has(key)) {
            layerCandidates.push({ col: c, row: r, layer, priority: -layer + rand() });
            existingKeys.add(key);
          }
        }
      }
    }
  }

  const chosen: SlotCoord[] = [];
  const usedKeys = new Set<string>();

  layerCandidates.sort((a, b) => {
    if (a.layer !== b.layer) return a.layer - b.layer;
    return b.priority - a.priority;
  });

  const byLayer: Map<number, typeof layerCandidates> = new Map();
  for (const cand of layerCandidates) {
    if (!byLayer.has(cand.layer)) byLayer.set(cand.layer, []);
    byLayer.get(cand.layer)!.push(cand);
  }

  let idxCounter = 0;
  const addSlot = (c: number, r: number, layer: number): boolean => {
    const key = `${layer}:${c}:${r}`;
    if (usedKeys.has(key)) return false;
    for (const s of chosen) {
      if (s.layer === layer && slotsOverlap(s, { col: c, row: r })) return false;
    }
    usedKeys.add(key);
    chosen.push({ id: `t_${config.level}_${idxCounter++}`, col: c, row: r, layer });
    return true;
  };

  const layerWeights = [3, 3, 2, 2, 1, 1];
  let safety = 0;
  while (chosen.length < targetCount && safety < 500) {
    safety++;
    let addedAny = false;
    for (let layer = 0; layer < config.maxLayers && chosen.length < targetCount; layer++) {
      const pool = byLayer.get(layer);
      if (!pool || pool.length === 0) continue;
      const quota = layerWeights[layer] || 1;
      let pickedThisLayer = 0;
      while (pool.length > 0 && pickedThisLayer < quota && chosen.length < targetCount) {
        const cand = pool.shift()!;
        const mirrorCol = gridCols - 2 - cand.col;
        const canAddPair = mirrorCol !== cand.col && chosen.length + 2 <= targetCount;
        if (addSlot(cand.col, cand.row, cand.layer)) {
          pickedThisLayer++;
          addedAny = true;
          if (canAddPair) {
            const mirrorIdx = pool.findIndex((p) => p.col === mirrorCol && p.row === cand.row);
            if (mirrorIdx !== -1) {
              const mirror = pool.splice(mirrorIdx, 1)[0];
              if (addSlot(mirror.col, mirror.row, mirror.layer)) {
                pickedThisLayer++;
              }
            }
          }
        }
      }
    }
    if (!addedAny) break;
  }

  while (chosen.length % 3 !== 0) {
    chosen.pop();
  }

  return { slots: chosen, gridCols, gridRows };
}

function buildSolvableBoardFromConfig(config: LevelConfig, rand: () => number): GeneratedLevel {
  const { slots, gridCols, gridRows } = buildLayoutSlots(config, rand);
  const actualTriplets = Math.floor(slots.length / 3);

  // Ensure Krasue appears when krasueRoam is active; include Lotus/Yant for Holy Seal excitement
  const basePalette = shuffleArray(ALL_TILE_TYPES, rand).slice(0, config.numTypes);
  if (config.krasueRoam && !basePalette.includes('krasue')) {
    basePalette[0] = 'krasue';
  }
  const palette = basePalette;

  const tripletTypes: TileType[] = [];
  for (let i = 0; i < actualTriplets; i++) {
    tripletTypes.push(palette[i % palette.length]);
  }
  const shuffledTripletTypes = shuffleArray(tripletTypes, rand);

  const remaining: SlotCoord[] = [...slots];
  const assignedType = new Map<string, TileType>();
  const peelIndex = new Map<string, number>();
  let peelStep = 0;

  let tripletCursor = 0;
  while (remaining.length >= 3 && tripletCursor < shuffledTripletTypes.length) {
    const tileType = shuffledTripletTypes[tripletCursor++];
    const picked: SlotCoord[] = [];

    for (let k = 0; k < 3; k++) {
      const free = remaining.filter((s) => !isTileCovered(s, remaining));
      const pool = free.length > 0 ? free : remaining;

      let chosenSlot: SlotCoord;
      if (picked.length === 0) {
        chosenSlot = pool[Math.floor(rand() * pool.length)];
      } else {
        let bestScore = -Infinity;
        chosenSlot = pool[0];
        for (const cand of pool) {
          let minDist = Infinity;
          for (const p of picked) {
            const d =
              Math.hypot(cand.col - p.col, cand.row - p.row) +
              Math.abs(cand.layer - p.layer) * 0.5;
            if (d < minDist) minDist = d;
          }
          const score = minDist + rand() * 4.5;
          if (score > bestScore) {
            bestScore = score;
            chosenSlot = cand;
          }
        }
      }

      picked.push(chosenSlot);
      const remIdx = remaining.findIndex((r) => r.id === chosenSlot.id);
      if (remIdx !== -1) remaining.splice(remIdx, 1);
    }

    for (const p of picked) {
      assignedType.set(p.id, tileType);
      peelIndex.set(p.id, peelStep++);
    }
  }

  const tiles: BoardTile[] = slots.map((s) => ({
    id: s.id,
    type: assignedType.get(s.id) || palette[0],
    col: s.col,
    row: s.row,
    layer: s.layer,
    bound: false,
    boundNeighborIds: [],
    shadow: false,
    revealed: true,
    cursed: false,
    cursedMs: CURSED_FUSE_MS,
  }));

  // 1. Place Sai Sin Bound Tiles (Lv 6+) with 0% deadlock guarantee
  if (config.saiSinCount > 0) {
    const safeCandidates: Array<{ tile: BoardTile; neighbors: string[] }> = [];
    for (const tile of tiles) {
      const myOrder = peelIndex.get(tile.id) ?? 0;
      const sameLayerNeighbors = tiles.filter((other) => isSameLayerAdjacent(tile, other));
      const hasEarlierNeighbor = sameLayerNeighbors.some(
        (n) => (peelIndex.get(n.id) ?? 9999) < myOrder
      );
      if (hasEarlierNeighbor && sameLayerNeighbors.length > 0) {
        safeCandidates.push({
          tile,
          neighbors: sameLayerNeighbors.map((n) => n.id),
        });
      }
    }

    const chosenBound = shuffleArray(safeCandidates, rand).slice(0, config.saiSinCount);
    for (const entry of chosenBound) {
      entry.tile.bound = true;
      entry.tile.boundNeighborIds = entry.neighbors;
    }
  }

  // 2. Place Shadow Shroud Tiles (Lv 11+) on initially covered tiles
  if (config.shadowRatio > 0) {
    const coveredTiles = tiles.filter((t) => isTileCovered(t, tiles));
    const shadowCount = Math.max(2, Math.round(coveredTiles.length * config.shadowRatio));
    const chosenShadow = shuffleArray(coveredTiles, rand).slice(0, shadowCount);
    for (const t of chosenShadow) {
      t.shadow = true;
      t.revealed = false;
    }
  }

  // 3. Place Cursed Haunting Tiles (Lv 4+): avoid placing on initially covered Shadow tiles
  if (config.cursedCount > 0) {
    const curseCandidates = tiles.filter((t) => !t.shadow && !t.bound);
    const chosenCursed = shuffleArray(curseCandidates, rand).slice(0, config.cursedCount);
    for (const t of chosenCursed) {
      t.cursed = true;
      t.cursedMs = CURSED_FUSE_MS;
    }
  }

  // 4. Place Cursed Mirror Mirage Decoy Tiles (Lv 16+ & higher Endless waves)
  if (config.mirageCount > 0) {
    const mirageCandidates = tiles.filter((t) => !t.shadow && !t.cursed);
    const chosenMirage = shuffleArray(mirageCandidates, rand).slice(0, config.mirageCount);
    for (const t of chosenMirage) {
      const otherTypes = palette.filter((pt) => pt !== t.type);
      if (otherTypes.length > 0) {
        t.mirageType = otherTypes[Math.floor(rand() * otherTypes.length)];
      }
    }
  }

  return {
    config,
    tiles,
    gridCols,
    gridRows,
  };
}

/** Generate standard campaign level */
export function generateSolvableLevel(level: number): GeneratedLevel {
  const config = getLevelConfig(level);
  return buildSolvableBoardFromConfig(config, Math.random);
}

/** Generate global deterministic Daily Cursed Shrine level seeded by YYYY-MM-DD */
export function generateDailyShrineLevel(dateKey: string = getTodayDateKey()): GeneratedLevel {
  const rand = createRng(`spirit-tiles-daily-${dateKey}`);
  const dayHash = hashStringSeed(dateKey);
  const patterns = ['pagoda', 'cross', 'pillars', 'diamond', 'altar', 'crypt'];
  const config: LevelConfig = {
    level: 0,
    isDaily: true,
    dailyDateKey: dateKey,
    isEndless: false,
    isBreather: false,
    triplets: 19,
    numTypes: 9,
    maxLayers: 4,
    saiSinCount: 6,
    shadowRatio: 0.3,
    cursedCount: 2,
    mirageCount: 2,
    krasueRoam: true,
    timeLimitSec: 88,
    patternName: patterns[dayHash % patterns.length],
  };

  return buildSolvableBoardFromConfig(config, rand);
}

// === Relaxing Strategic Endless Mode (0 Hearts Required, No Timer, Match & Wave Gold) ===
export function getEndlessWaveClearBonus(wave: number): number {
  const safeWave = Math.max(1, Math.floor(wave));
  return Math.min(28, 6 + safeWave * 2);
}

export function calculateEndlessStrategicGold(matchesCleared: number, waveBonusGold: number): number {
  const matchGold = Math.max(0, Math.floor(matchesCleared));
  return Math.max(0, matchGold + Math.max(0, Math.floor(waveBonusGold)));
}

/** Generate escalating relaxing Endless Mode wave with no countdown timer or timed curses */
export function generateEndlessWave(wave: number): GeneratedLevel {
  const safeWave = Math.max(1, Math.floor(wave));
  const patterns = ['pagoda', 'cross', 'pillars', 'diamond', 'altar', 'crypt'];

  const triplets = Math.min(8 + (safeWave - 1) * 2, 20);
  const numTypes = Math.min(6 + Math.floor((safeWave - 1) / 2), ALL_TILE_TYPES.length);
  const maxLayers = Math.min(3 + Math.floor((safeWave - 1) / 2), 5);
  const saiSinCount = safeWave >= 2 ? Math.min(2 + (safeWave - 2), 7) : 0;
  const shadowRatio = safeWave >= 3 ? Number(Math.min(0.16 + (safeWave - 3) * 0.04, 0.38).toFixed(2)) : 0;
  const mirageCount = safeWave >= 4 ? Math.min(1 + Math.floor((safeWave - 4) / 2), 3) : 0;
  const krasueRoam = safeWave >= 5;

  const config: LevelConfig = {
    level: safeWave,
    isDaily: false,
    isEndless: true,
    endlessWave: safeWave,
    isBreather: false,
    triplets,
    numTypes,
    maxLayers,
    saiSinCount,
    shadowRatio,
    cursedCount: 0, // Zero countdown pressure in relaxing Endless Mode
    mirageCount,
    krasueRoam,
    timeLimitSec: 0, // Timer disabled in Endless Mode
    patternName: patterns[(safeWave - 1) % patterns.length],
  };

  return buildSolvableBoardFromConfig(config, Math.random);
}

// === Head-to-Head PvP Duel Mode ===
export const PVP_INITIAL_TRIPLETS = 12; // 36 starting tiles
export const PVP_INITIAL_TILES = PVP_INITIAL_TRIPLETS * 3;
export const PVP_INITIAL_TIME_SEC = 60;
export const PVP_MAX_TIME_SEC = 90;
export const PVP_MATCH_TIME_BONUS_MS = 2500;
export const PVP_COMBO3_TIME_BONUS_MS = 2000;
export const PVP_TILES_PER_ATTACK = 3; // Send 3 tiles to rival on every Match-3 (3 tiles matched)
export const PVP_WIN_COINS = 25;
export const PVP_LOSE_COINS = 8;
export const PVP_BOT_WIN_COINS = 15;
export const PVP_BOT_LOSE_COINS = 5;
export const PVP_DEFLECT_WINDOW_MS = 1800;

/** Generate deterministic fair PvP board shared identically by both players from the match seed */
export function generatePvpBoard(seed: string): GeneratedLevel {
  const rand = createRng(`spirit-tiles-pvp-${seed}`);
  const seedHash = hashStringSeed(seed);
  const patterns = ['pagoda', 'cross', 'diamond', 'altar', 'pillars'];
  const config: LevelConfig = {
    level: 1,
    isDaily: false,
    isEndless: false,
    isBreather: false,
    triplets: PVP_INITIAL_TRIPLETS,
    numTypes: 8,
    maxLayers: 3,
    saiSinCount: 0,
    shadowRatio: 0,
    cursedCount: 0,
    mirageCount: 0,
    krasueRoam: false,
    timeLimitSec: PVP_INITIAL_TIME_SEC,
    patternName: patterns[seedHash % patterns.length],
  };

  return buildSolvableBoardFromConfig(config, rand);
}

/**
 * Drop 3 identical incoming attack tiles onto a player's PvP board.
 * Preserves 3-of-a-kind solvability and ensures incoming tiles land on uncovered, non-overlapping slots.
 * Combo Curses:
 * - combo >= 3: 1 tile arrives disguised as a Mirage decoy (shatters on 1st tap)
 * - combo >= 5: 1 tile arrives with a 13s Cursed countdown
 */
export function spawnIncomingPvpTiles(
  boardTiles: BoardTile[],
  tileType: TileType,
  attackId: string,
  gridCols = 12,
  gridRows = 14,
  curseCombo = 1
): { tiles: BoardTile[]; spawnedIds: string[]; appliedMirage: boolean; appliedCursed: boolean } {
  const nextTiles = [...boardTiles];
  const spawnedIds: string[] = [];
  const placedCoords: Array<{ col: number; row: number; layer: number }> = [];
  const otherTypes = ALL_TILE_TYPES.filter((t) => t !== tileType);
  const shouldMirage = curseCombo >= 3 && otherTypes.length > 0;
  const shouldCurse = curseCombo >= 5;

  // Prefer prominent upper/central layers first so incoming +3 attack tiles appear unmistakably in view
  const layerOrder = [2, 1, 3, 0, 4, 5];

  for (let i = 0; i < 3; i++) {
    let chosen: { col: number; row: number; layer: number } | null = null;
    let bestGlobalScore = -Infinity;

    for (let li = 0; li < layerOrder.length; li++) {
      const layer = layerOrder[li];
      const offset = layer % 2 === 1 ? 1 : 0;
      // Small bonus for visible upper layers (1-3) so tiles land prominently near center instead of hidden outer corners
      const layerVisibilityBonus = layer >= 1 && layer <= 3 ? 2.4 : layer === 0 ? 0.5 : -0.6;

      for (let r = offset; r <= gridRows - 2 - offset; r += 2) {
        for (let c = offset; c <= gridCols - 2 - offset; c += 2) {
          let blocked = false;
          for (let j = 0; j < nextTiles.length; j++) {
            const existing = nextTiles[j];
            if (
              existing.layer >= layer &&
              Math.abs(c - existing.col) < 2 &&
              Math.abs(r - existing.row) < 2
            ) {
              blocked = true;
              break;
            }
          }
          if (blocked) continue;

          // Prefer central-ish positions spaced nicely away from the other newly dropped tiles in this triplet
          const distFromCenter = Math.hypot(c + 1 - gridCols / 2, r + 1 - gridRows / 2);
          let spacingBonus = 0;
          if (placedCoords.length > 0) {
            let minDist = Infinity;
            for (const p of placedCoords) {
              const d = Math.hypot(c - p.col, r - p.row);
              if (d < minDist) minDist = d;
            }
            spacingBonus = Math.min(minDist, 6) * 1.35;
          }
          const score =
            10 + layerVisibilityBonus - distFromCenter * 0.72 + spacingBonus + Math.random() * 1.4;
          if (score > bestGlobalScore) {
            bestGlobalScore = score;
            chosen = { col: c, row: r, layer };
          }
        }
      }

      // Stop scanning deeper fallback layers once we have a strong central upper-layer candidate
      if (chosen && li >= 1 && bestGlobalScore >= 8) {
        break;
      }
    }

    // Extreme fallback if layers 0..5 are somehow packed: stack on layer 6
    if (!chosen) {
      chosen = {
        col: 2 + i * 3,
        row: 4 + (i % 2) * 2,
        layer: 6,
      };
    }

    const tileId = `pvp_atk_${attackId}_${i}`;
    const mirageType =
      shouldMirage && i === 0
        ? otherTypes[Math.floor(Math.random() * otherTypes.length)]
        : undefined;
    const isCursed = shouldCurse && i === 1;

    nextTiles.push({
      id: tileId,
      type: tileType,
      col: chosen.col,
      row: chosen.row,
      layer: chosen.layer,
      bound: false,
      boundNeighborIds: [],
      shadow: false,
      revealed: true,
      cursed: isCursed,
      cursedMs: 13000,
      mirageType,
    });
    placedCoords.push(chosen);
    spawnedIds.push(tileId);
  }

  return {
    tiles: nextTiles,
    spawnedIds,
    appliedMirage: shouldMirage,
    appliedCursed: shouldCurse,
  };
}

export function computeRenderedBoardTiles(
  boardTiles: BoardTile[]
): Array<{ tile: BoardTile; covered: boolean; playable: boolean }> {
  const len = boardTiles.length;
  if (len === 0) return [];
  const sorted = [...boardTiles].sort((a, b) => {
    if (a.layer !== b.layer) return a.layer - b.layer;
    if (a.row !== b.row) return a.row - b.row;
    return a.col - b.col;
  });

  // Precompute the starting index of the next higher layer for every tile to skip same-layer comparisons
  const nextLayerStart = new Int32Array(len);
  let nextStart = len;
  for (let i = len - 1; i >= 0; i--) {
    if (i < len - 1 && sorted[i].layer !== sorted[i + 1].layer) {
      nextStart = i + 1;
    }
    nextLayerStart[i] = nextStart;
  }

  const result = new Array<{ tile: BoardTile; covered: boolean; playable: boolean }>(len);
  for (let i = 0; i < len; i++) {
    const tile = sorted[i];
    const tCol = tile.col;
    const tRow = tile.row;
    let covered = false;
    for (let j = nextLayerStart[i]; j < len; j++) {
      const other = sorted[j];
      const dc = tCol - other.col;
      if (dc > -2 && dc < 2) {
        const dr = tRow - other.row;
        if (dr > -2 && dr < 2) {
          covered = true;
          break;
        }
      }
    }
    result[i] = { tile, covered, playable: !covered && !tile.bound };
  }
  return result;
}

export function getSortedTrayInsertIndex(tray: TrayTile[], type: TileType): number {
  let lastMatchIdx = -1;
  for (let i = 0; i < tray.length; i++) {
    if (tray[i].type === type) {
      lastMatchIdx = i;
    }
  }
  return lastMatchIdx !== -1 ? lastMatchIdx + 1 : tray.length;
}

export function updateBoardAfterRemoval(
  remainingTiles: BoardTile[],
  removedIds: Set<string>
): { tiles: BoardTile[]; unboundIds: string[]; revealedIds: string[] } {
  const unboundIds: string[] = [];
  const revealedIds: string[] = [];

  const updated = remainingTiles.map((tile) => {
    let nextBound = tile.bound;
    let nextRevealed = tile.revealed;

    if (nextBound && tile.boundNeighborIds.some((nid) => removedIds.has(nid))) {
      nextBound = false;
      unboundIds.push(tile.id);
    }

    if (tile.shadow && !nextRevealed && !isTileCovered(tile, remainingTiles)) {
      nextRevealed = true;
      revealedIds.push(tile.id);
    }

    if (nextBound !== tile.bound || nextRevealed !== tile.revealed) {
      return { ...tile, bound: nextBound, revealed: nextRevealed };
    }
    return tile;
  });

  return { tiles: updated, unboundIds, revealedIds };
}

/**
 * Holy Water / Monastic Seal Bonus (triggered when matching White Lotus or Sacred Yant):
 * Automatically snaps up to `snapCount` Sai Sin bound tiles, or reveals up to `revealCount` Shadow tiles.
 */
export function applyHolySealBonus(
  boardTiles: BoardTile[],
  snapCount = 1,
  revealCount = 2
): { tiles: BoardTile[]; unboundIds: string[]; revealedIds: string[] } {
  const unboundIds: string[] = [];
  const revealedIds: string[] = [];
  let snapsLeft = snapCount;
  let revealsLeft = revealCount;

  // Prefer snapping uncovered Sai Sin tiles first
  const nextTiles = boardTiles.map((tile) => ({ ...tile }));
  const boundCandidates = nextTiles.filter((t) => t.bound);
  boundCandidates.sort((a, b) => b.layer - a.layer);

  for (const t of boundCandidates) {
    if (snapsLeft <= 0) break;
    t.bound = false;
    unboundIds.push(t.id);
    snapsLeft--;
  }

  // Also reveal hidden shadow tiles if any exist
  if (unboundIds.length === 0) {
    const shadowCandidates = nextTiles.filter((t) => t.shadow && !t.revealed);
    shadowCandidates.sort((a, b) => b.layer - a.layer);
    for (const t of shadowCandidates) {
      if (revealsLeft <= 0) break;
      t.revealed = true;
      t.shadow = false;
      revealedIds.push(t.id);
      revealsLeft--;
    }
  }

  return { tiles: nextTiles, unboundIds, revealedIds };
}

/**
 * Shroud up to `count` uncovered, non-bound tiles into Shadow mist (triggered by Cursed eruption or Krasue Boss).
 */
export function shroudUncoveredTiles(
  boardTiles: BoardTile[],
  count: number,
  excludeId?: string
): { tiles: BoardTile[]; shroudedIds: string[] } {
  const candidates = boardTiles.filter(
    (t) =>
      t.id !== excludeId &&
      !t.bound &&
      !(t.shadow && !t.revealed) &&
      !isTileCovered(t, boardTiles)
  );
  const picked = shuffleArray(candidates).slice(0, count);
  const pickedSet = new Set(picked.map((p) => p.id));
  const tiles = boardTiles.map((t) =>
    pickedSet.has(t.id) ? { ...t, shadow: true, revealed: false } : t
  );
  return { tiles, shroudedIds: Array.from(pickedSet) };
}

/**
 * Swap `type` between `pairCount` pairs of uncovered non-matching tiles (Phi Ta Khon Trickster or Krasue Roam).
 * Preserves exact triplet counts and layer solvability!
 */
export function swapUncoveredTiles(
  boardTiles: BoardTile[],
  pairCount: number,
  preferType?: TileType
): { tiles: BoardTile[]; swappedIds: string[] } {
  const uncovered = boardTiles.filter(
    (t) => !t.bound && !(t.shadow && !t.revealed) && !isTileCovered(t, boardTiles)
  );
  if (uncovered.length < 2) return { tiles: boardTiles, swappedIds: [] };

  const copy = boardTiles.map((t) => ({ ...t }));
  const swappedIds: string[] = [];
  const used = new Set<string>();

  for (let p = 0; p < pairCount; p++) {
    const poolA = preferType
      ? uncovered.filter((u) => !used.has(u.id) && u.type === preferType)
      : uncovered.filter((u) => !used.has(u.id));
    if (poolA.length === 0) break;

    const a = poolA[Math.floor(Math.random() * poolA.length)];
    const poolB = uncovered.filter((u) => !used.has(u.id) && u.id !== a.id && u.type !== a.type);
    if (poolB.length === 0) break;

    const b = poolB[Math.floor(Math.random() * poolB.length)];
    used.add(a.id);
    used.add(b.id);

    const idxA = copy.findIndex((t) => t.id === a.id);
    const idxB = copy.findIndex((t) => t.id === b.id);
    if (idxA !== -1 && idxB !== -1) {
      const tmpType = copy[idxA].type;
      const tmpMirage = copy[idxA].mirageType;
      copy[idxA].type = copy[idxB].type;
      copy[idxA].mirageType = copy[idxB].mirageType;
      copy[idxB].type = tmpType;
      copy[idxB].mirageType = tmpMirage;
      swappedIds.push(a.id, b.id);
    }
  }

  return { tiles: copy, swappedIds };
}

export function findTrayMatchIndices(tray: TrayTile[]): { indices: number[]; type: TileType } | null {
  const counts = new Map<TileType, number[]>();
  for (let i = 0; i < tray.length; i++) {
    const t = tray[i].type;
    if (!counts.has(t)) counts.set(t, []);
    counts.get(t)!.push(i);
    if (counts.get(t)!.length === 3) {
      return { indices: counts.get(t)!, type: t };
    }
  }
  return null;
}

export function shuffleBoardTiles(boardTiles: BoardTile[]): BoardTile[] {
  const shuffledTypes = shuffleArray(boardTiles.map((t) => t.type));
  return boardTiles.map((tile, idx) => ({
    ...tile,
    type: shuffledTypes[idx],
    mirageType: undefined, // Spirit Wind clears mirage illusions too
  }));
}

export function findThirdEyeTriplet(
  boardTiles: BoardTile[],
  tray: TrayTile[]
): { trayIdsToClear: string[]; boardIdsToClear: string[]; type: TileType } | null {
  if (boardTiles.length === 0) return null;
  const trayCounts = new Map<TileType, TrayTile[]>();
  for (const t of tray) {
    if (!trayCounts.has(t.type)) trayCounts.set(t.type, []);
    trayCounts.get(t.type)!.push(t);
  }

  const sortedTrayEntries = Array.from(trayCounts.entries()).sort(
    (a, b) => b[1].length - a[1].length
  );

  for (const [type, trayMatches] of sortedTrayEntries) {
    const needed = 3 - trayMatches.length;
    if (needed <= 0) continue;
    const matchingBoard = boardTiles
      .filter((b) => b.type === type)
      .sort((a, b) => b.layer - a.layer);

    if (matchingBoard.length >= needed) {
      return {
        trayIdsToClear: trayMatches.map((t) => t.id),
        boardIdsToClear: matchingBoard.slice(0, needed).map((b) => b.id),
        type,
      };
    }
  }

  const boardGroups = new Map<TileType, BoardTile[]>();
  for (const b of boardTiles) {
    if (!boardGroups.has(b.type)) boardGroups.set(b.type, []);
    boardGroups.get(b.type)!.push(b);
  }

  for (const [type, group] of boardGroups.entries()) {
    if (group.length >= 3) {
      const sorted = [...group].sort((a, b) => b.layer - a.layer);
      return {
        trayIdsToClear: [],
        boardIdsToClear: sorted.slice(0, 3).map((b) => b.id),
        type,
      };
    }
  }

  return null;
}

/** 3-Star Mastery Rating calculator */
export function calculateLevelStars(
  timeRemainingMs: number,
  timeLimitSec: number,
  maxCombo: number,
  powerUpsUsed: number
): number {
  const ratio = timeLimitSec > 0 ? timeRemainingMs / (timeLimitSec * 1000) : 0;
  if (ratio >= 0.35 && (maxCombo >= 3 || powerUpsUsed === 0)) {
    return 3;
  }
  if (ratio >= 0.16 || maxCombo >= 3) {
    return 2;
  }
  return 1;
}

/** Spirit Coins earned upon clearing a stage (scales upward organically with stage level) */
export function calculateStageCoinReward(
  level: number,
  isDaily: boolean,
  stars: number
): number {
  const safeStars = Math.max(1, Math.min(3, stars));
  const safeLevel = Math.max(1, Math.floor(level));
  if (isDaily) {
    return 25 + safeStars * 5;
  }
  const levelBase = Math.min(120, 4 + safeLevel + Math.floor((safeLevel - 1) / 3));
  const milestoneBonus = safeLevel % 5 === 0 ? 6 : 0;
  return levelBase + milestoneBonus + safeStars * 2;
}

// === 3 Hearts System ===
export const MAX_HEARTS = 3;
const HEART_RECOVERY_MS = 30 * 60 * 1000; // 30 minutes per heart

export interface HeartState {
  hearts: number;
  heartsUpdatedAtMs: number;
  nextHeartInMs: number;
}

export function computeHeartState(
  rawHearts: number,
  rawUpdatedAtMs: number,
  nowMs: number = Date.now()
): HeartState {
  const clampedHearts = Math.max(0, Math.min(MAX_HEARTS, Math.floor(rawHearts)));
  if (clampedHearts >= MAX_HEARTS) {
    return { hearts: MAX_HEARTS, heartsUpdatedAtMs: 0, nextHeartInMs: 0 };
  }

  const anchorMs = rawUpdatedAtMs > 0 ? rawUpdatedAtMs : nowMs;
  const elapsed = Math.max(0, nowMs - anchorMs);
  const gained = Math.floor(elapsed / HEART_RECOVERY_MS);

  if (gained > 0) {
    const nextHearts = Math.min(MAX_HEARTS, clampedHearts + gained);
    if (nextHearts >= MAX_HEARTS) {
      return { hearts: MAX_HEARTS, heartsUpdatedAtMs: 0, nextHeartInMs: 0 };
    }
    const nextUpdatedAtMs = anchorMs + gained * HEART_RECOVERY_MS;
    return {
      hearts: nextHearts,
      heartsUpdatedAtMs: nextUpdatedAtMs,
      nextHeartInMs: Math.max(0, HEART_RECOVERY_MS - (nowMs - nextUpdatedAtMs)),
    };
  }

  return {
    hearts: clampedHearts,
    heartsUpdatedAtMs: anchorMs,
    nextHeartInMs: Math.max(0, HEART_RECOVERY_MS - elapsed),
  };
}

// === Inventory Items & Stage Loot Drop Table ===
export type InventoryItemId =
  | 'rewind'
  | 'shuffle'
  | 'thirdEye'
  | 'pocket'
  | 'potion'
  | 'highPotion';

export const ALL_INVENTORY_ITEMS: InventoryItemId[] = [
  'rewind',
  'shuffle',
  'thirdEye',
  'pocket',
  'potion',
  'highPotion',
];

const TOOL_DROP_ITEMS: InventoryItemId[] = [
  'rewind',
  'shuffle',
  'thirdEye',
  'pocket',
];

export const LOOT_ITEM_DISPLAY_NAMES: Record<InventoryItemId, string> = {
  rewind: 'Rewind',
  shuffle: 'Spirit Wind',
  thirdEye: 'Third Eye',
  pocket: 'Spirit Pocket',
  potion: 'Sacred Herb Potion',
  highPotion: 'Moonlight High Potion',
};

export const ALL_LOOT_GAME_MODES = [
  'Campaign (Normal Stage)',
  'Campaign (Every 5th Stage)',
  'Daily Cursed Shrine',
  'Endless Mode (Per Wave)',
  'Chapter 15-Star Chest',
  'PvP Spirit Duel',
] as const;

export type LootGameMode = (typeof ALL_LOOT_GAME_MODES)[number];

export type LootRollType =
  | 'Shared Tool Pool (1 of 4)'
  | 'Independent Roll'
  | 'Guaranteed'
  | 'None';

export interface LootPoolEntry {
  gameMode: LootGameMode;
  itemId: InventoryItemId;
  itemName: string;
  rollType: LootRollType;
  poolRollPct: number;
  effectiveDropPct: number;
  qty: number;
}

export const DEFAULT_LOOT_POOL: readonly LootPoolEntry[] = [
  // Campaign (Normal Stage)
  { gameMode: 'Campaign (Normal Stage)', itemId: 'rewind', itemName: 'Rewind', rollType: 'Shared Tool Pool (1 of 4)', poolRollPct: 28, effectiveDropPct: 7, qty: 1 },
  { gameMode: 'Campaign (Normal Stage)', itemId: 'shuffle', itemName: 'Spirit Wind', rollType: 'Shared Tool Pool (1 of 4)', poolRollPct: 28, effectiveDropPct: 7, qty: 1 },
  { gameMode: 'Campaign (Normal Stage)', itemId: 'thirdEye', itemName: 'Third Eye', rollType: 'Shared Tool Pool (1 of 4)', poolRollPct: 28, effectiveDropPct: 7, qty: 1 },
  { gameMode: 'Campaign (Normal Stage)', itemId: 'pocket', itemName: 'Spirit Pocket', rollType: 'Shared Tool Pool (1 of 4)', poolRollPct: 28, effectiveDropPct: 7, qty: 1 },
  { gameMode: 'Campaign (Normal Stage)', itemId: 'potion', itemName: 'Sacred Herb Potion', rollType: 'Independent Roll', poolRollPct: 22, effectiveDropPct: 22, qty: 1 },
  { gameMode: 'Campaign (Normal Stage)', itemId: 'highPotion', itemName: 'Moonlight High Potion', rollType: 'Independent Roll', poolRollPct: 6, effectiveDropPct: 6, qty: 1 },

  // Campaign (Every 5th Stage)
  { gameMode: 'Campaign (Every 5th Stage)', itemId: 'rewind', itemName: 'Rewind', rollType: 'Shared Tool Pool (1 of 4)', poolRollPct: 34, effectiveDropPct: 8.5, qty: 1 },
  { gameMode: 'Campaign (Every 5th Stage)', itemId: 'shuffle', itemName: 'Spirit Wind', rollType: 'Shared Tool Pool (1 of 4)', poolRollPct: 34, effectiveDropPct: 8.5, qty: 1 },
  { gameMode: 'Campaign (Every 5th Stage)', itemId: 'thirdEye', itemName: 'Third Eye', rollType: 'Shared Tool Pool (1 of 4)', poolRollPct: 34, effectiveDropPct: 8.5, qty: 1 },
  { gameMode: 'Campaign (Every 5th Stage)', itemId: 'pocket', itemName: 'Spirit Pocket', rollType: 'Shared Tool Pool (1 of 4)', poolRollPct: 34, effectiveDropPct: 8.5, qty: 1 },
  { gameMode: 'Campaign (Every 5th Stage)', itemId: 'potion', itemName: 'Sacred Herb Potion', rollType: 'Independent Roll', poolRollPct: 28, effectiveDropPct: 28, qty: 1 },
  { gameMode: 'Campaign (Every 5th Stage)', itemId: 'highPotion', itemName: 'Moonlight High Potion', rollType: 'Independent Roll', poolRollPct: 12, effectiveDropPct: 12, qty: 1 },

  // Daily Cursed Shrine
  { gameMode: 'Daily Cursed Shrine', itemId: 'rewind', itemName: 'Rewind', rollType: 'Shared Tool Pool (1 of 4)', poolRollPct: 28, effectiveDropPct: 7, qty: 1 },
  { gameMode: 'Daily Cursed Shrine', itemId: 'shuffle', itemName: 'Spirit Wind', rollType: 'Shared Tool Pool (1 of 4)', poolRollPct: 28, effectiveDropPct: 7, qty: 1 },
  { gameMode: 'Daily Cursed Shrine', itemId: 'thirdEye', itemName: 'Third Eye', rollType: 'Shared Tool Pool (1 of 4)', poolRollPct: 28, effectiveDropPct: 7, qty: 1 },
  { gameMode: 'Daily Cursed Shrine', itemId: 'pocket', itemName: 'Spirit Pocket', rollType: 'Shared Tool Pool (1 of 4)', poolRollPct: 28, effectiveDropPct: 7, qty: 1 },
  { gameMode: 'Daily Cursed Shrine', itemId: 'potion', itemName: 'Sacred Herb Potion', rollType: 'Independent Roll', poolRollPct: 22, effectiveDropPct: 22, qty: 1 },
  { gameMode: 'Daily Cursed Shrine', itemId: 'highPotion', itemName: 'Moonlight High Potion', rollType: 'Independent Roll', poolRollPct: 6, effectiveDropPct: 6, qty: 1 },

  // Endless Mode (Per Wave)
  { gameMode: 'Endless Mode (Per Wave)', itemId: 'rewind', itemName: 'Rewind', rollType: 'Shared Tool Pool (1 of 4)', poolRollPct: 12.5, effectiveDropPct: 3.125, qty: 1 },
  { gameMode: 'Endless Mode (Per Wave)', itemId: 'shuffle', itemName: 'Spirit Wind', rollType: 'Shared Tool Pool (1 of 4)', poolRollPct: 12.5, effectiveDropPct: 3.125, qty: 1 },
  { gameMode: 'Endless Mode (Per Wave)', itemId: 'thirdEye', itemName: 'Third Eye', rollType: 'Shared Tool Pool (1 of 4)', poolRollPct: 12.5, effectiveDropPct: 3.125, qty: 1 },
  { gameMode: 'Endless Mode (Per Wave)', itemId: 'pocket', itemName: 'Spirit Pocket', rollType: 'Shared Tool Pool (1 of 4)', poolRollPct: 12.5, effectiveDropPct: 3.125, qty: 1 },
  { gameMode: 'Endless Mode (Per Wave)', itemId: 'potion', itemName: 'Sacred Herb Potion', rollType: 'Independent Roll', poolRollPct: 10, effectiveDropPct: 10, qty: 1 },
  { gameMode: 'Endless Mode (Per Wave)', itemId: 'highPotion', itemName: 'Moonlight High Potion', rollType: 'Independent Roll', poolRollPct: 2.5, effectiveDropPct: 2.5, qty: 1 },

  // Chapter 15-Star Chest
  { gameMode: 'Chapter 15-Star Chest', itemId: 'rewind', itemName: 'Rewind', rollType: 'Guaranteed', poolRollPct: 100, effectiveDropPct: 100, qty: 1 },
  { gameMode: 'Chapter 15-Star Chest', itemId: 'shuffle', itemName: 'Spirit Wind', rollType: 'Guaranteed', poolRollPct: 100, effectiveDropPct: 100, qty: 1 },
  { gameMode: 'Chapter 15-Star Chest', itemId: 'thirdEye', itemName: 'Third Eye', rollType: 'Guaranteed', poolRollPct: 100, effectiveDropPct: 100, qty: 1 },
  { gameMode: 'Chapter 15-Star Chest', itemId: 'pocket', itemName: 'Spirit Pocket', rollType: 'Guaranteed', poolRollPct: 100, effectiveDropPct: 100, qty: 1 },
  { gameMode: 'Chapter 15-Star Chest', itemId: 'potion', itemName: 'Sacred Herb Potion', rollType: 'None', poolRollPct: 0, effectiveDropPct: 0, qty: 0 },
  { gameMode: 'Chapter 15-Star Chest', itemId: 'highPotion', itemName: 'Moonlight High Potion', rollType: 'None', poolRollPct: 0, effectiveDropPct: 0, qty: 0 },

  // PvP Spirit Duel
  { gameMode: 'PvP Spirit Duel', itemId: 'rewind', itemName: 'Rewind', rollType: 'None', poolRollPct: 0, effectiveDropPct: 0, qty: 0 },
  { gameMode: 'PvP Spirit Duel', itemId: 'shuffle', itemName: 'Spirit Wind', rollType: 'None', poolRollPct: 0, effectiveDropPct: 0, qty: 0 },
  { gameMode: 'PvP Spirit Duel', itemId: 'thirdEye', itemName: 'Third Eye', rollType: 'None', poolRollPct: 0, effectiveDropPct: 0, qty: 0 },
  { gameMode: 'PvP Spirit Duel', itemId: 'pocket', itemName: 'Spirit Pocket', rollType: 'None', poolRollPct: 0, effectiveDropPct: 0, qty: 0 },
  { gameMode: 'PvP Spirit Duel', itemId: 'potion', itemName: 'Sacred Herb Potion', rollType: 'None', poolRollPct: 0, effectiveDropPct: 0, qty: 0 },
  { gameMode: 'PvP Spirit Duel', itemId: 'highPotion', itemName: 'Moonlight High Potion', rollType: 'None', poolRollPct: 0, effectiveDropPct: 0, qty: 0 },
];

let activeLootPool: LootPoolEntry[] = DEFAULT_LOOT_POOL.map((row) => ({ ...row }));

export function getDefaultLootPool(): LootPoolEntry[] {
  return DEFAULT_LOOT_POOL.map((row) => ({ ...row }));
}

export function getActiveLootPool(): LootPoolEntry[] {
  return activeLootPool.map((row) => ({ ...row }));
}

export function setActiveLootPool(entries: LootPoolEntry[]): void {
  const byKey = new Map<string, LootPoolEntry>();
  for (const def of DEFAULT_LOOT_POOL) {
    byKey.set(`${def.gameMode}::${def.itemId}`, { ...def });
  }
  for (const item of entries) {
    const clampedPct = Math.max(0, Math.min(100, Number(item.effectiveDropPct) || 0));
    const clampedPoolPct = Math.max(0, Math.min(100, Number(item.poolRollPct) || 0));
    const clampedQty = Math.max(0, Math.min(99, Math.floor(Number(item.qty) || 0)));
    byKey.set(`${item.gameMode}::${item.itemId}`, {
      ...item,
      poolRollPct: clampedPoolPct,
      effectiveDropPct: clampedPct,
      qty: clampedQty,
    });
  }
  activeLootPool = Array.from(byKey.values());
}

export function resetActiveLootPool(): void {
  activeLootPool = getDefaultLootPool();
}

export function isLootPoolCustomized(): boolean {
  if (activeLootPool.length !== DEFAULT_LOOT_POOL.length) return true;
  for (let i = 0; i < DEFAULT_LOOT_POOL.length; i++) {
    const a = activeLootPool[i];
    const b = DEFAULT_LOOT_POOL[i];
    if (
      a.rollType !== b.rollType ||
      Math.abs(a.poolRollPct - b.poolRollPct) > 0.001 ||
      Math.abs(a.effectiveDropPct - b.effectiveDropPct) > 0.001 ||
      a.qty !== b.qty
    ) {
      return true;
    }
  }
  return false;
}

export function rollLootForMode(mode: LootGameMode): InventoryItemId[] {
  const modeEntries = activeLootPool.filter((e) => e.gameMode === mode && e.qty > 0);
  const dropped: InventoryItemId[] = [];

  const sharedEntries = modeEntries.filter(
    (e) => e.rollType.startsWith('Shared') && e.effectiveDropPct > 0
  );
  if (sharedEntries.length > 0) {
    const totalPct = sharedEntries.reduce((sum, e) => sum + e.effectiveDropPct, 0);
    const scaleMax = Math.max(100, totalPct);
    const roll = Math.random() * scaleMax;
    let acc = 0;
    for (const entry of sharedEntries) {
      acc += entry.effectiveDropPct;
      if (roll < acc) {
        for (let q = 0; q < entry.qty; q++) {
          dropped.push(entry.itemId);
        }
        break;
      }
    }
  }

  for (const entry of modeEntries) {
    if (entry.rollType === 'Guaranteed') {
      for (let q = 0; q < entry.qty; q++) {
        dropped.push(entry.itemId);
      }
    } else if (entry.rollType === 'Independent Roll' && entry.effectiveDropPct > 0) {
      if (Math.random() * 100 < entry.effectiveDropPct) {
        for (let q = 0; q < entry.qty; q++) {
          dropped.push(entry.itemId);
        }
      }
    }
  }

  return dropped;
}

export function isUsablePotionItem(itemId: InventoryItemId): boolean {
  return itemId === 'potion' || itemId === 'highPotion';
}

/**
 * Roll stage-clear loot using the active loot pool configuration.
 */
export function rollStageLoot(isMilestone: boolean = false, isDaily: boolean = false): InventoryItemId[] {
  if (isDaily) {
    return rollLootForMode('Daily Cursed Shrine');
  }
  return rollLootForMode(isMilestone ? 'Campaign (Every 5th Stage)' : 'Campaign (Normal Stage)');
}

export interface StageDropEntry {
  itemId: InventoryItemId;
  chancePct: number;
}

const STAGE_PREVIEW_ORDER: InventoryItemId[] = [
  'potion',
  'highPotion',
  'rewind',
  'shuffle',
  'thirdEye',
  'pocket',
];

/**
 * Exact possible item drop table for a campaign stage (matches rollStageLoot).
 */
export function getStagePossibleDrops(level: number): StageDropEntry[] {
  const safeLevel = Math.max(1, Math.floor(level));
  const isMilestone = safeLevel % 5 === 0;
  const mode: LootGameMode = isMilestone
    ? 'Campaign (Every 5th Stage)'
    : 'Campaign (Normal Stage)';
  const modeEntries = activeLootPool.filter((e) => e.gameMode === mode);

  return STAGE_PREVIEW_ORDER.map((itemId) => {
    const found = modeEntries.find((e) => e.itemId === itemId);
    const pct = found && found.qty > 0 && found.rollType !== 'None' ? found.effectiveDropPct : 0;
    return {
      itemId,
      chancePct: Number(pct.toFixed(2)),
    };
  });
}

/**
 * Roll Endless Mode wave-clear loot using the active loot pool configuration.
 */
export function rollEndlessLoot(): InventoryItemId[] {
  return rollLootForMode('Endless Mode (Per Wave)');
}

/** Shatter 1 Mirage decoy tile on the board (Kris Dagger power or Mirror Ward amulet) */
export function shatterOneMirageTile(
  boardTiles: BoardTile[]
): { tiles: BoardTile[]; shatteredId: string | null } {
  const candidates = boardTiles
    .filter((t) => Boolean(t.mirageType))
    .sort((a, b) => b.layer - a.layer);
  if (candidates.length === 0) {
    return { tiles: boardTiles, shatteredId: null };
  }
  const targetId = candidates[0].id;
  return {
    tiles: boardTiles.map((t) => (t.id === targetId ? { ...t, mirageType: undefined } : t)),
    shatteredId: targetId,
  };
}

/** Shatter all Mirage decoy tiles on the board (Endless Mirror Sight blessing) */
export function shatterAllMirageTiles(
  boardTiles: BoardTile[]
): { tiles: BoardTile[]; shatteredCount: number } {
  let shatteredCount = 0;
  const tiles = boardTiles.map((t) => {
    if (t.mirageType) {
      shatteredCount++;
      return { ...t, mirageType: undefined };
    }
    return t;
  });
  return { tiles, shatteredCount };
}

// === Equippable Thai Amulets & Compendium Mastery ===
export type AmuletId =
  | 'takrutSpeed'
  | 'monkRosary'
  | 'goldenKuman'
  | 'mirrorWard'
  | 'candleRelic'
  | 'spiritPouch';

export const ALL_AMULET_IDS: AmuletId[] = [
  'takrutSpeed',
  'monkRosary',
  'goldenKuman',
  'mirrorWard',
  'candleRelic',
  'spiritPouch',
];

export const MAX_EQUIPPED_AMULETS = 2;

export interface AmuletSpec {
  id: AmuletId;
  iconTile: TileType;
  coinCost: number;
  milestoneType: 'total' | 'holy' | 'kuman' | 'mirrorKrasue';
  milestoneTarget: number;
  accentClass: string;
}

export const AMULET_SPECS: Record<AmuletId, AmuletSpec> = {
  takrutSpeed: {
    id: 'takrutSpeed',
    iconTile: 'lantern',
    coinCost: 60,
    milestoneType: 'total',
    milestoneTarget: 15,
    accentClass: 'border-amber-400/60 bg-amber-950/35 text-amber-200',
  },
  monkRosary: {
    id: 'monkRosary',
    iconTile: 'lotus',
    coinCost: 80,
    milestoneType: 'holy',
    milestoneTarget: 10,
    accentClass: 'border-emerald-400/60 bg-emerald-950/35 text-emerald-200',
  },
  goldenKuman: {
    id: 'goldenKuman',
    iconTile: 'kuman',
    coinCost: 100,
    milestoneType: 'kuman',
    milestoneTarget: 8,
    accentClass: 'border-yellow-400/60 bg-yellow-950/35 text-yellow-200',
  },
  mirrorWard: {
    id: 'mirrorWard',
    iconTile: 'mirror',
    coinCost: 90,
    milestoneType: 'mirrorKrasue',
    milestoneTarget: 8,
    accentClass: 'border-purple-400/60 bg-purple-950/35 text-purple-200',
  },
  candleRelic: {
    id: 'candleRelic',
    iconTile: 'incense',
    coinCost: 110,
    milestoneType: 'total',
    milestoneTarget: 25,
    accentClass: 'border-orange-400/60 bg-orange-950/35 text-orange-200',
  },
  spiritPouch: {
    id: 'spiritPouch',
    iconTile: 'sanphraphum',
    coinCost: 120,
    milestoneType: 'total',
    milestoneTarget: 20,
    accentClass: 'border-cyan-400/60 bg-cyan-950/35 text-cyan-200',
  },
};

export function getTotalBanishedCount(counts: Record<TileType, number>): number {
  let total = 0;
  for (const t of ALL_TILE_TYPES) {
    total += Math.max(0, Math.floor(counts[t] || 0));
  }
  return total;
}

export function getAmuletMilestoneProgress(
  id: AmuletId,
  counts: Record<TileType, number>
): { current: number; target: number } {
  const spec = AMULET_SPECS[id];
  let current = 0;
  switch (spec.milestoneType) {
    case 'total':
      current = getTotalBanishedCount(counts);
      break;
    case 'holy':
      current = (counts.lotus || 0) + (counts.yant || 0);
      break;
    case 'kuman':
      current = counts.kuman || 0;
      break;
    case 'mirrorKrasue':
      current = (counts.mirror || 0) + (counts.krasue || 0);
      break;
  }
  return { current, target: spec.milestoneTarget };
}

export function isAmuletMilestoneMet(id: AmuletId, counts: Record<TileType, number>): boolean {
  const { current, target } = getAmuletMilestoneProgress(id, counts);
  return current >= target;
}

// === Roguelike Endless Shrine Blessings (Timer-Free Strategic Perks) ===
export type EndlessBlessingId =
  | 'waveRewind'
  | 'comboExtend'
  | 'autoSnap'
  | 'doubleGold'
  | 'mirrorSight'
  | 'pocketSanctuary';

export const ALL_ENDLESS_BLESSINGS: EndlessBlessingId[] = [
  'waveRewind',
  'comboExtend',
  'autoSnap',
  'doubleGold',
  'mirrorSight',
  'pocketSanctuary',
];

/** Pick 3 distinct Endless Shrine Blessings, preferring non-owned perks while keeping repeatable utility perks available */
export function rollEndlessBlessingChoices(
  activeIds: EndlessBlessingId[],
  count = 3
): EndlessBlessingId[] {
  const activeSet = new Set(activeIds);
  const unowned = ALL_ENDLESS_BLESSINGS.filter((b) => !activeSet.has(b));
  const repeatable: EndlessBlessingId[] = ['pocketSanctuary', 'waveRewind', 'comboExtend'];

  const pool = shuffleArray(unowned);
  if (pool.length < count) {
    const extras = shuffleArray(repeatable.filter((b) => !pool.includes(b)));
    for (const ex of extras) {
      if (pool.length >= count) break;
      pool.push(ex);
    }
  }
  return pool.slice(0, count);
}



