import React, { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { TILE_ACCENT_COLORS, TileIcon, type TileType } from '../tileArt';

export interface FlyingTileAnim {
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

export interface MatchFxHandle {
  spawnFlyingTile: (anim: FlyingTileAnim, durationMs: number) => void;
  spawnMatchBurst: (
    x: number,
    y: number,
    type: TileType,
    comboNum: number,
    subtext?: string
  ) => void;
  clearAll: () => void;
}

const MAX_ACTIVE_PARTICLES = 32;

export const MatchFxOverlay = React.memo(
  forwardRef<MatchFxHandle>(function MatchFxOverlay(_, ref) {
    const [flyingTiles, setFlyingTiles] = useState<FlyingTileAnim[]>([]);
    const [particles, setParticles] = useState<Particle[]>([]);
    const [shockwaves, setShockwaves] = useState<ShockwaveRing[]>([]);
    const [combos, setCombos] = useState<FloatingCombo[]>([]);
    const timersRef = useRef<Set<number>>(new Set());

    const schedule = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        timersRef.current.delete(id);
        fn();
      }, ms);
      timersRef.current.add(id);
    };

    useImperativeHandle(
      ref,
      () => ({
        spawnFlyingTile(anim: FlyingTileAnim, durationMs: number) {
          setFlyingTiles((prev) => [...prev, anim]);
          schedule(() => {
            setFlyingTiles((prev) => prev.filter((f) => f.id !== anim.id));
          }, durationMs);
        },

        spawnMatchBurst(
          x: number,
          y: number,
          type: TileType,
          comboNum: number,
          subtext?: string
        ) {
          const accent = TILE_ACCENT_COLORS[type];
          const burstId = `b_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
          const palette = [accent.particle, '#22d3ee', '#fbbf24', '#f8fafc'];
          // Balanced crisp particle count for smooth 60/120fps on mid-range & older mobile GPUs
          const particleCount = 10 + Math.min(comboNum * 2, 8);
          const newParticles: Particle[] = [];

          for (let i = 0; i < particleCount; i++) {
            const angle = (Math.PI * 2 * i) / particleCount + (Math.random() - 0.5) * 0.35;
            const dist = 26 + Math.random() * (42 + Math.min(comboNum * 5, 24));
            newParticles.push({
              id: `${burstId}_p${i}`,
              x,
              y,
              px: Math.cos(angle) * dist,
              py: Math.sin(angle) * dist - 12,
              color: palette[i % palette.length],
              size: 4.5 + Math.random() * (comboNum >= 3 ? 4.5 : 3.5),
            });
          }

          const newIds = new Set(newParticles.map((p) => p.id));
          setParticles((prev) => {
            const combined = [...prev, ...newParticles];
            return combined.length > MAX_ACTIVE_PARTICLES
              ? combined.slice(combined.length - MAX_ACTIVE_PARTICLES)
              : combined;
          });
          schedule(() => {
            setParticles((prev) => prev.filter((p) => !newIds.has(p.id)));
          }, 520);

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
          setShockwaves((prev) => [...prev.slice(-3), ringObj]);
          schedule(() => {
            setShockwaves((prev) => prev.filter((r) => r.id !== ringObj.id));
          }, 450);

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
          setCombos((prev) => [...prev.slice(-3), comboObj]);
          schedule(() => {
            setCombos((prev) => prev.filter((c) => c.id !== comboObj.id));
          }, 920);
        },

        clearAll() {
          for (const id of timersRef.current) {
            clearTimeout(id);
          }
          timersRef.current.clear();
          setFlyingTiles([]);
          setParticles([]);
          setShockwaves([]);
          setCombos([]);
        },
      }),
      []
    );

    if (
      flyingTiles.length === 0 &&
      particles.length === 0 &&
      shockwaves.length === 0 &&
      combos.length === 0
    ) {
      return null;
    }

    return (
      <div
        className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
        style={{ contain: 'strict' }}
      >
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
                  background: accent.bgBottom,
                  borderTop: `2px solid ${accent.rim}`,
                  borderLeft: `2px solid ${accent.rim}`,
                  borderRight: `2px solid ${accent.rim}`,
                  borderBottom: `4px solid ${accent.edgeBottom}`,
                  boxShadow: `0 8px 16px rgba(8,4,16,0.85)`,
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
              className={`font-display font-bold tracking-wider leading-none ${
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
                textShadow: `0 2px 8px rgba(0,0,0,0.95)`,
              }}
            >
              {c.text}
            </span>
            {c.subtext && (
              <span
                className="mt-0.5 text-[10px] font-bold tracking-widest uppercase whitespace-nowrap"
                style={{ color: c.color, textShadow: '0 2px 6px rgba(0,0,0,0.95)' }}
              >
                {c.subtext}
              </span>
            )}
          </div>
        ))}
      </div>
    );
  })
);
