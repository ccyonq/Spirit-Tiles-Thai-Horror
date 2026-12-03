import { ALL_TILE_TYPES, TileType } from './tileArt';

export const MAX_TRAY_SLOTS = 7;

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
}

export interface TrayTile {
  id: string;
  type: TileType;
  originTile: BoardTile; // Preserved for Rewind (Undo)
}

export interface LevelConfig {
  level: number;
  isBoss: boolean;
  isBreather: boolean;
  bossTier: number;
  bossDrainMultiplier: number;
  matchTimeBonusSec: number;
  triplets: number;
  numTypes: number;
  maxLayers: number;
  saiSinCount: number;
  shadowRatio: number;
  timeLimitSec: number;
  patternName: string;
}

export interface GeneratedLevel {
  config: LevelConfig;
  tiles: BoardTile[];
  gridCols: number; // Total half-unit width
  gridRows: number; // Total half-unit height
}

/** Deterministic-feeling or fresh shuffle helper */
function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Sawtooth difficulty curve: ramp 9 levels, tense Boss every 10th level, brisk breather after */
export function getLevelConfig(level: number): LevelConfig {
  const safeLevel = Math.max(1, Math.floor(level));
  const isBoss = safeLevel % 10 === 0;
  const isBreather = safeLevel > 10 && safeLevel % 10 === 1;
  const bossTier = isBoss ? Math.floor(safeLevel / 10) : 0;
  const cycle = Math.floor((safeLevel - 1) / 10); // 0 for 1..10, 1 for 11..20, ...
  const step = (safeLevel - 1) % 10; // 0..8 normal ramp, 9 = Boss

  let triplets: number;
  let numTypes: number;
  let maxLayers: number;

  if (safeLevel === 1) {
    triplets = 6; // 18 tiles — snappy rewarding first win
    numTypes = 4;
    maxLayers = 2;
  } else if (safeLevel === 2) {
    triplets = 9; // 27 tiles
    numTypes = 6;
    maxLayers = 3;
  } else if (safeLevel === 3) {
    triplets = 11; // 33 tiles
    numTypes = 7;
    maxLayers = 3;
  } else if (safeLevel === 4) {
    triplets = 13; // 39 tiles
    numTypes = 8;
    maxLayers = 4;
  } else if (safeLevel === 5) {
    triplets = 15; // 45 tiles
    numTypes = 8;
    maxLayers = 4;
  } else if (isBreather) {
    // Brisk breather after a Curse Boss
    triplets = Math.min(14 + cycle * 2, 23);
    numTypes = Math.min(8 + Math.floor(cycle / 2), 11);
    maxLayers = Math.min(4 + Math.floor(cycle / 2), 5);
  } else if (isBoss) {
    // Tense Curse Boss every 10th level
    triplets = Math.min(20 + (bossTier - 1) * 3, 30);
    numTypes = Math.min(9 + (bossTier - 1), ALL_TILE_TYPES.length);
    maxLayers = Math.min(4 + Math.floor(bossTier / 2), 6);
  } else {
    // Steady ramp across steps 0..8 toward next Boss
    triplets = Math.min(13 + cycle * 2 + step, 27);
    numTypes = Math.min(7 + Math.floor((cycle + step) / 2), ALL_TILE_TYPES.length);
    maxLayers = Math.min(3 + Math.floor((cycle * 2 + step) / 4), 5);
  }

  const saiSinCount =
    safeLevel < 6
      ? 0
      : isBreather
        ? Math.min(3 + cycle, 8)
        : isBoss
          ? Math.min(8 + (bossTier - 1) * 2, 14)
          : Math.min(3 + cycle + Math.floor(step * 0.75), 11);

  const shadowRatio =
    safeLevel < 11
      ? 0
      : isBreather
        ? 0.28
        : isBoss
          ? Math.min(0.5 + (bossTier - 1) * 0.05, 0.72)
          : Math.min(0.32 + step * 0.03, 0.55);

  // Boss accelerated timer drain & per-match-3 time recovery
  const bossDrainMultiplier = isBoss
    ? Math.min(1.78, Number((1.45 + (bossTier - 1) * 0.08).toFixed(2)))
    : 1.0;

  const matchTimeBonusSec = isBoss
    ? Math.max(2.0, Number((2.8 - (bossTier - 1) * 0.2).toFixed(1)))
    : 0;

  // Challenging ritual countdown timer; bosses give tighter time at higher tiers while staying fair
  let timeLimitSec: number;
  if (safeLevel === 1) {
    timeLimitSec = 42;
  } else if (safeLevel === 2) {
    timeLimitSec = 54;
  } else if (safeLevel === 3) {
    timeLimitSec = 64;
  } else if (safeLevel === 4) {
    timeLimitSec = 74;
  } else if (safeLevel === 5) {
    timeLimitSec = 82;
  } else if (isBoss) {
    // Starts at 78s on Lv 10, gradually tightens on higher bosses down to a fair 52s floor
    timeLimitSec = Math.max(52, Math.round(50 + 28 * Math.pow(0.82, bossTier - 1)));
  } else {
    const secPerTriplet = Math.max(3.2, 4.4 - cycle * 0.16);
    const mechBonus = (saiSinCount > 0 ? 6 : 0) + (shadowRatio > 0 ? 8 : 0);
    timeLimitSec = Math.max(45, Math.min(150, Math.round(triplets * secPerTriplet + mechBonus + 4)));
  }

  const patterns = ['pagoda', 'cross', 'pillars', 'diamond', 'altar', 'crypt'];
  const patternName = isBoss ? 'boss_shrine' : patterns[(safeLevel - 1) % patterns.length];

  return {
    level: safeLevel,
    isBoss,
    isBreather,
    bossTier,
    bossDrainMultiplier,
    matchTimeBonusSec,
    triplets,
    numTypes,
    maxLayers,
    saiSinCount,
    shadowRatio,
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

/** Check if two slots overlap horizontally & vertically */
export function slotsOverlap(a: { col: number; row: number }, b: { col: number; row: number }): boolean {
  return Math.abs(a.col - b.col) < 2 && Math.abs(a.row - b.row) < 2;
}

/** Check if a tile is blocked by any tile on a strictly higher layer */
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

/** Check if two tiles are adjacent on the same layer */
export function isSameLayerAdjacent(
  a: { id: string; col: number; row: number; layer: number },
  b: { id: string; col: number; row: number; layer: number }
): boolean {
  if (a.id === b.id || a.layer !== b.layer) return false;
  const dc = Math.abs(a.col - b.col);
  const dr = Math.abs(a.row - b.row);
  // Touching edge-to-edge on the 2x2 half-unit grid
  return (dc === 2 && dr <= 1) || (dr === 2 && dc <= 1);
}

/** Check if a tile is currently playable (not covered AND not Sai Sin bound) */
export function isTilePlayable(tile: BoardTile, boardTiles: BoardTile[]): boolean {
  if (tile.bound) return false;
  return !isTileCovered(tile, boardTiles);
}

/** Generate clean non-overlapping layered coordinates for exact targetCount (multiple of 3) */
function buildLayoutSlots(config: LevelConfig): { slots: SlotCoord[]; gridCols: number; gridRows: number } {
  const targetCount = config.triplets * 3;
  // Compact portrait-friendly grid: 12 half-units wide (6 tiles across) x 14 half-units tall (7 tiles tall)
  const gridCols = 12;
  const gridRows = 14;

  // Build candidate positions per layer using symmetrical horror temple silhouettes
  const layerCandidates: Array<{ col: number; row: number; layer: number; priority: number }> = [];

  for (let layer = 0; layer < config.maxLayers; layer++) {
    const offset = layer % 2 === 1 ? 1 : 0; // Stagger odd layers by 1 half-unit for classic Mahjong/Tile Explorer overlap!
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
            // Pyramid temple roof silhouette
            include = dx + dy * 0.85 <= 6.8 - layer * 0.45;
            weight = 10 - (dx + dy);
            break;
          case 'cross':
            // Ritual cross
            include = dx <= 2.2 || dy <= 2.2 || layer === 0;
            weight = 10 - Math.min(dx, dy) - layer * 0.4;
            break;
          case 'pillars':
            // Twin temple pillars with central altar
            include = dx >= 1.5 || dy <= 2.5 || layer >= 2;
            weight = 10 - dy * 0.7;
            break;
          case 'diamond':
            include = dx + dy <= 7.2 - layer * 0.35;
            weight = 10 - (dx + dy);
            break;
          case 'altar':
            // Wide shrine base with elevated central reliquary
            include = layer === 0 ? true : dx <= 4.2 && dy <= 4.5;
            weight = 10 - (dx * 0.6 + dy * 0.8);
            break;
          case 'boss_shrine':
            // Dense stacked multi-tier cursed shrine
            include = dx <= 5.2 - layer * 0.35 && dy <= 6.2 - layer * 0.4;
            weight = 12 - (dx * 0.5 + dy * 0.5) + (layer > 0 ? 1.5 : 0);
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
            priority: weight + layer * 0.15 + (Math.random() * 0.6),
          });
        }
      }
    }
  }

  // Fallback full grid fill if pattern was smaller than targetCount
  if (layerCandidates.length < targetCount) {
    const existingKeys = new Set(layerCandidates.map((s) => `${s.layer}:${s.col}:${s.row}`));
    for (let layer = 0; layer < Math.max(config.maxLayers, 5); layer++) {
      const offset = layer % 2 === 1 ? 1 : 0;
      for (let r = offset; r <= gridRows - 2 - offset; r += 2) {
        for (let c = offset; c <= gridCols - 2 - offset; c += 2) {
          const key = `${layer}:${c}:${r}`;
          if (!existingKeys.has(key)) {
            layerCandidates.push({ col: c, row: r, layer, priority: -layer + Math.random() });
            existingKeys.add(key);
          }
        }
      }
    }
  }

  // Group into symmetric pairs (left-right mirror) so boards look intentionally crafted!
  const chosen: SlotCoord[] = [];
  const usedKeys = new Set<string>();

  // Sort lower layers first so upper layers have solid structural bases beneath them
  layerCandidates.sort((a, b) => {
    if (a.layer !== b.layer) return a.layer - b.layer;
    return b.priority - a.priority;
  });

  // Allocate quotas per layer so pyramid/depth feels rich and balanced
  const byLayer: Map<number, typeof layerCandidates> = new Map();
  for (const cand of layerCandidates) {
    if (!byLayer.has(cand.layer)) byLayer.set(cand.layer, []);
    byLayer.get(cand.layer)!.push(cand);
  }

  let idxCounter = 0;
  const addSlot = (c: number, r: number, layer: number): boolean => {
    const key = `${layer}:${c}:${r}`;
    if (usedKeys.has(key)) return false;
    // Double check no overlap on the same layer
    for (const s of chosen) {
      if (s.layer === layer && slotsOverlap(s, { col: c, row: r })) return false;
    }
    usedKeys.add(key);
    chosen.push({ id: `t_${config.level}_${idxCounter++}`, col: c, row: r, layer });
    return true;
  };

  // Round-robin pick from layers (with higher quota on base layers) for clean 3D depth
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
            // Try adding mirror slot for aesthetic symmetry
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

  // Ensure exact multiple of 3 (trim 1 or 2 if anything fell short)
  while (chosen.length % 3 !== 0) {
    chosen.pop();
  }

  return { slots: chosen, gridCols, gridRows };
}

/**
 * Mathematically Guaranteed Solvable Level Generator
 * Uses reverse top-down triplet peeling so every single generated board
 * has a proven 0-deadlock winning sequence within the 7-slot tray.
 */
export function generateSolvableLevel(level: number): GeneratedLevel {
  const config = getLevelConfig(level);
  const { slots, gridCols, gridRows } = buildLayoutSlots(config);
  const actualTriplets = Math.floor(slots.length / 3);

  // Select which distinct spirit tile icons appear in this level
  const palette = shuffleArray(ALL_TILE_TYPES).slice(0, config.numTypes);
  const tripletTypes: TileType[] = [];
  for (let i = 0; i < actualTriplets; i++) {
    tripletTypes.push(palette[i % palette.length]);
  }
  const shuffledTripletTypes = shuffleArray(tripletTypes);

  // Reverse peeling: repeatedly peel 3 currently accessible slots and assign them the same TileType
  const remaining: SlotCoord[] = [...slots];
  const assignedType = new Map<string, TileType>();
  const peelIndex = new Map<string, number>();
  let peelStep = 0;

  let tripletCursor = 0;
  while (remaining.length >= 3 && tripletCursor < shuffledTripletTypes.length) {
    const tileType = shuffledTripletTypes[tripletCursor++];
    const picked: SlotCoord[] = [];

    for (let k = 0; k < 3; k++) {
      // Find currently uncovered slots in remaining
      const free = remaining.filter((s) => !isTileCovered(s, remaining));
      const pool = free.length > 0 ? free : remaining;

      // Pick a slot favoring spatial spread from already picked slots in this triplet
      // so matching tiles aren't always sitting right next to each other
      let chosenSlot: SlotCoord;
      if (picked.length === 0) {
        chosenSlot = pool[Math.floor(Math.random() * pool.length)];
      } else {
        // Score candidates by distance from already-picked slots + randomness
        let bestScore = -Infinity;
        chosenSlot = pool[0];
        for (const cand of pool) {
          let minDist = Infinity;
          for (const p of picked) {
            const d = Math.hypot(cand.col - p.col, cand.row - p.row) + Math.abs(cand.layer - p.layer) * 0.5;
            if (d < minDist) minDist = d;
          }
          const score = minDist + Math.random() * 4.5;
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

  // Construct initial BoardTiles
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
  }));

  // 1. Place Sai Sin Bound Tiles (Levels 6+) strictly on slots whose guaranteed peelOrder
  // has at least one same-layer neighbor peeled strictly BEFORE it -> 0% deadlock risk!
  if (config.saiSinCount > 0) {
    const safeCandidates: Array<{ tile: BoardTile; neighbors: string[] }> = [];
    for (const tile of tiles) {
      const myOrder = peelIndex.get(tile.id) ?? 0;
      const sameLayerNeighbors = tiles.filter((other) => isSameLayerAdjacent(tile, other));
      const hasEarlierNeighbor = sameLayerNeighbors.some((n) => (peelIndex.get(n.id) ?? 9999) < myOrder);
      if (hasEarlierNeighbor && sameLayerNeighbors.length > 0) {
        safeCandidates.push({
          tile,
          neighbors: sameLayerNeighbors.map((n) => n.id),
        });
      }
    }

    const chosenBound = shuffleArray(safeCandidates).slice(0, config.saiSinCount);
    for (const entry of chosenBound) {
      entry.tile.bound = true;
      entry.tile.boundNeighborIds = entry.neighbors;
    }
  }

  // 2. Place Shadow Shroud Tiles (Levels 11+) only on initially covered tiles
  if (config.shadowRatio > 0) {
    const coveredTiles = tiles.filter((t) => isTileCovered(t, tiles));
    const shadowCount = Math.max(2, Math.round(coveredTiles.length * config.shadowRatio));
    const chosenShadow = shuffleArray(coveredTiles).slice(0, shadowCount);
    for (const t of chosenShadow) {
      t.shadow = true;
      t.revealed = false;
    }
  }

  return {
    config,
    tiles,
    gridCols,
    gridRows,
  };
}

/**
 * Compute sorted insertion index in tray:
 * Groups identical tiles together right after the last matching tile, or appends at end.
 */
export function getSortedTrayInsertIndex(tray: TrayTile[], type: TileType): number {
  let lastMatchIdx = -1;
  for (let i = 0; i < tray.length; i++) {
    if (tray[i].type === type) {
      lastMatchIdx = i;
    }
  }
  return lastMatchIdx !== -1 ? lastMatchIdx + 1 : tray.length;
}

/**
 * After removing a tile from the board, unlock any Sai Sin bound tiles that had it as a neighbor,
 * and unveil any Shadow tiles that are now uncovered on the top layer.
 */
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

/** Find a match-3 triplet in the tray */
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

/** Spirit Wind: Shuffle remaining board tile types while keeping exact type counts intact */
export function shuffleBoardTiles(boardTiles: BoardTile[]): BoardTile[] {
  const shuffledTypes = shuffleArray(boardTiles.map((t) => t.type));
  return boardTiles.map((tile, idx) => ({
    ...tile,
    type: shuffledTypes[idx],
  }));
}

/** Third Eye: Pick a valid triplet to auto-clear (prioritizing completing existing tray tiles) */
export function findThirdEyeTriplet(
  boardTiles: BoardTile[],
  tray: TrayTile[]
): { trayIdsToClear: string[]; boardIdsToClear: string[]; type: TileType } | null {
  // 1. Check if we can complete a pair (2 in tray + 1 on board) or single (1 in tray + 2 on board)
  const trayCounts = new Map<TileType, TrayTile[]>();
  for (const t of tray) {
    if (!trayCounts.has(t.type)) trayCounts.set(t.type, []);
    trayCounts.get(t.type)!.push(t);
  }

  // Sort tray types by count descending so 2-in-tray completes first (frees maximum space!)
  const sortedTrayEntries = Array.from(trayCounts.entries()).sort((a, b) => b[1].length - a[1].length);

  for (const [type, trayMatches] of sortedTrayEntries) {
    const needed = 3 - trayMatches.length;
    if (needed <= 0) continue;
    // Prefer higher-layer / uncovered board tiles of this type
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

  // 2. Otherwise pull 3 identical tiles from the board (preferring highest layers)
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
