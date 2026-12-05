import React, { useCallback, useEffect, useRef } from 'react';
import type { BoardTile } from '../game';
import {
  MIRAGE_CRACK_OVERLAY_URI,
  SAI_SIN_OVERLAY_URI,
  ShadowSpiritFace,
  TILE_ACCENT_COLORS,
  TileIcon,
  type TileType,
} from '../tileArt';

export interface RenderedBoardTileEntry {
  tile: BoardTile;
  covered: boolean;
  playable: boolean;
}

interface BoardTileItemProps {
  id: string;
  col: number;
  row: number;
  layer: number;
  displayType: TileType;
  covered: boolean;
  playable: boolean;
  bound: boolean;
  isHiddenShadow: boolean;
  isCursedActive: boolean;
  cursedSec: number;
  cursedPaused: boolean;
  isMirageActive: boolean;
  lanternPeekActive: boolean;
  mirrorWardActive: boolean;
  isUnbinding: boolean;
  isRevealing: boolean;
  isShroudedFlash: boolean;
  isSwappedFlash: boolean;
  isIncomingFlash: boolean;
  isEnteringBoard: boolean;
  unitSize: number;
  tilePx: number;
  ariaLabel: string;
  onTapId: (tileId: string) => void;
  tileDomRefs: React.MutableRefObject<Map<string, HTMLButtonElement>>;
}

const BoardTileItem: React.FC<BoardTileItemProps> = React.memo(
  ({
    id,
    col,
    row,
    layer,
    displayType,
    covered,
    playable,
    bound,
    isHiddenShadow,
    isCursedActive,
    cursedSec,
    cursedPaused,
    isMirageActive,
    lanternPeekActive,
    mirrorWardActive,
    isUnbinding,
    isRevealing,
    isShroudedFlash,
    isSwappedFlash,
    isIncomingFlash,
    isEnteringBoard,
    unitSize,
    tilePx,
    ariaLabel,
    onTapId,
    tileDomRefs,
  }) => {
    const btnRef = useRef<HTMLButtonElement | null>(null);

    useEffect(() => {
      const el = btnRef.current;
      const map = tileDomRefs.current;
      if (el) map.set(id, el);
      return () => {
        if (map.get(id) === el) {
          map.delete(id);
        }
      };
    }, [id, tileDomRefs]);

    const handleClick = useCallback(() => {
      onTapId(id);
    }, [id, onTapId]);

    const accent = TILE_ACCENT_COLORS[displayType];

    return (
      <button
        ref={btnRef}
        type="button"
        onClick={handleClick}
        disabled={!playable}
        aria-label={ariaLabel}
        className={`absolute rounded-[15px] flex items-center justify-center select-none ${
          playable ? 'cursor-pointer active:scale-95 transition-transform duration-100' : 'cursor-default'
        } ${isRevealing ? 'animate-shadow-unveil' : ''} ${
          isEnteringBoard ? 'animate-tile-enter' : ''
        } ${isCursedActive && playable ? 'animate-cursed-pulse' : ''}`}
        style={{
          width: `${tilePx - 1}px`,
          height: `${tilePx + 3}px`,
          left: `${col * unitSize + 0.5}px`,
          top: `${row * unitSize - layer * 3.5}px`,
          zIndex: layer * 100 + row,
          contain: 'layout style',
          background: isHiddenShadow
            ? '#1a0e2e'
            : isCursedActive
              ? '#320b1d'
              : accent.bgBottom,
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
          boxShadow: playable ? '0 4px 8px rgba(6,2,14,0.74)' : undefined,
        }}
      >
        <div className="w-full h-full p-[1.5px] flex items-center justify-center relative overflow-hidden rounded-[12px]">
          {isHiddenShadow ? (
            lanternPeekActive ? (
              <>
                <TileIcon type={displayType} className="w-full h-full rounded-[10px] opacity-80" />
                <div className="pointer-events-none absolute inset-0 rounded-[10px] bg-cyan-950/40 border border-cyan-300/75" />
              </>
            ) : (
              <ShadowSpiritFace className="w-full h-full rounded-[10px]" />
            )
          ) : (
            <TileIcon type={displayType} className="w-full h-full rounded-[10px]" />
          )}

          {/* Fast alpha-blend depth scrim (replaces GPU-expensive CSS filter: brightness/saturate on 60+ tiles) */}
          {covered ? (
            <div className="pointer-events-none absolute inset-0 rounded-[10px] bg-[#06020e]/64" />
          ) : bound ? (
            <div className="pointer-events-none absolute inset-0 rounded-[10px] bg-[#090414]/26" />
          ) : null}

          {/* Cursed Tile Countdown Badge */}
          {isCursedActive && (
            <span
              className={`pointer-events-none absolute top-0.5 right-0.5 px-1.5 rounded-md text-[9px] font-mono font-extrabold text-white leading-tight ${
                cursedPaused ? 'bg-cyan-500 ring-1 ring-cyan-200' : 'bg-rose-500'
              }`}
            >
              {cursedPaused ? `❄${cursedSec}` : cursedSec}
            </span>
          )}

          {/* Mirage Cracked-Mirror Overlay (cached SVG texture) */}
          {isMirageActive && (
            <>
              <img
                src={MIRAGE_CRACK_OVERLAY_URI}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="pointer-events-none absolute inset-0 w-full h-full"
              />
              {mirrorWardActive && (
                <span className="pointer-events-none absolute top-0.5 left-0.5 px-1 rounded bg-purple-600/90 border border-amber-300/80 text-[8px] font-black text-amber-200 leading-tight">
                  !
                </span>
              )}
            </>
          )}

          {/* Sai Sin Sacred White Ribbon & Charm Knot Overlay (cached SVG texture) */}
          {bound && (
            <img
              src={SAI_SIN_OVERLAY_URI}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="pointer-events-none absolute inset-0 w-full h-full"
            />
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
          {isIncomingFlash && (
            <div className="pointer-events-none absolute inset-0 rounded-[10px] border-2 border-rose-300 bg-rose-500/40 animate-unbind-flash" />
          )}
        </div>
      </button>
    );
  }
);

interface GameBoardProps {
  renderedBoardTiles: RenderedBoardTileEntry[];
  unitSize: number;
  tilePx: number;
  boardWidthPx: number;
  boardHeightPx: number;
  isSwirling: boolean;
  isShaking: boolean;
  isEnteringBoard: boolean;
  unboundFlashIds: Set<string>;
  revealedFlashIds: Set<string>;
  shroudedFlashIds: Set<string>;
  swappedFlashIds: Set<string>;
  incomingFlashIds?: Set<string>;
  lanternPeekActive?: boolean;
  cursedPaused?: boolean;
  mirrorWardActive?: boolean;
  shadowTitle: string;
  tileLabels: Record<TileType, string>;
  onTapTileId: (tileId: string) => void;
  tileDomRefs: React.MutableRefObject<Map<string, HTMLButtonElement>>;
}

export const GameBoard: React.FC<GameBoardProps> = React.memo(
  ({
    renderedBoardTiles,
    unitSize,
    tilePx,
    boardWidthPx,
    boardHeightPx,
    isSwirling,
    isShaking,
    isEnteringBoard,
    unboundFlashIds,
    revealedFlashIds,
    shroudedFlashIds,
    swappedFlashIds,
    incomingFlashIds,
    lanternPeekActive = false,
    cursedPaused = false,
    mirrorWardActive = false,
    shadowTitle,
    tileLabels,
    onTapTileId,
    tileDomRefs,
  }) => {
    return (
      <div
        className={`relative ${isSwirling ? 'animate-spirit-swirl' : ''} ${
          isShaking ? 'animate-micro-shake' : ''
        }`}
        style={{
          width: `${boardWidthPx}px`,
          height: `${boardHeightPx}px`,
          contain: 'layout style',
        }}
      >
        {renderedBoardTiles.map(({ tile, covered, playable }) => {
          const isHiddenShadow = tile.shadow && !tile.revealed;
          const displayType = !isHiddenShadow && tile.mirageType ? tile.mirageType : tile.type;
          const isCursedActive = tile.cursed && !isHiddenShadow;
          const cursedSec = isCursedActive ? Math.max(1, Math.ceil(tile.cursedMs / 1000)) : 0;
          const isMirageActive = Boolean(tile.mirageType) && !isHiddenShadow;

          return (
            <BoardTileItem
              key={tile.id}
              id={tile.id}
              col={tile.col}
              row={tile.row}
              layer={tile.layer}
              displayType={displayType}
              covered={covered}
              playable={playable}
              bound={tile.bound}
              isHiddenShadow={isHiddenShadow}
              isCursedActive={isCursedActive}
              cursedSec={cursedSec}
              cursedPaused={cursedPaused}
              isMirageActive={isMirageActive}
              lanternPeekActive={lanternPeekActive}
              mirrorWardActive={mirrorWardActive}
              isUnbinding={unboundFlashIds.size > 0 && unboundFlashIds.has(tile.id)}
              isRevealing={revealedFlashIds.size > 0 && revealedFlashIds.has(tile.id)}
              isShroudedFlash={shroudedFlashIds.size > 0 && shroudedFlashIds.has(tile.id)}
              isSwappedFlash={swappedFlashIds.size > 0 && swappedFlashIds.has(tile.id)}
              isIncomingFlash={Boolean(incomingFlashIds && incomingFlashIds.size > 0 && incomingFlashIds.has(tile.id))}
              isEnteringBoard={isEnteringBoard}
              unitSize={unitSize}
              tilePx={tilePx}
              ariaLabel={isHiddenShadow ? shadowTitle : tileLabels[displayType]}
              onTapId={onTapTileId}
              tileDomRefs={tileDomRefs}
            />
          );
        })}
      </div>
    );
  }
);
