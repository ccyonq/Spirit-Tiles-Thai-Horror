import React from 'react';
import { HORROR_MENU_BACKDROP_IMG } from '../tileArt';

interface HorrorMistAtmosphereProps {
  /** 'menu' shows the full scary haunted graveyard backdrop + thick rolling fog; 'gameover' adds blood-crimson fog; 'game' is darker for board clarity */
  variant: 'menu' | 'game' | 'gameover';
  isTimerCritical?: boolean;
  isBossFrozen?: boolean;
  isFeverActive?: boolean;
}

interface EmberMote {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  driftX: string;
  color: string;
}

const EMBER_MOTES: EmberMote[] = [
  { id: 1, left: '8%', size: 2.5, duration: '9.5s', delay: '-1.2s', driftX: '18px', color: '#f59e0b' },
  { id: 2, left: '19%', size: 2, duration: '12.5s', delay: '-4.8s', driftX: '-14px', color: '#ef4444' },
  { id: 3, left: '31%', size: 3, duration: '10.8s', delay: '-2.6s', driftX: '22px', color: '#fbbf24' },
  { id: 4, left: '44%', size: 2, duration: '14s', delay: '-7.1s', driftX: '-20px', color: '#d6d3d1' },
  { id: 5, left: '57%', size: 2.5, duration: '11.2s', delay: '-3.4s', driftX: '16px', color: '#f97316' },
  { id: 6, left: '68%', size: 2, duration: '13.2s', delay: '-8.5s', driftX: '-18px', color: '#ef4444' },
  { id: 7, left: '79%', size: 3, duration: '9.8s', delay: '-0.9s', driftX: '12px', color: '#fbbf24' },
  { id: 8, left: '89%', size: 2, duration: '12.1s', delay: '-5.7s', driftX: '-15px', color: '#a8a29e' },
  { id: 9, left: '24%', size: 1.8, duration: '15.5s', delay: '-10.2s', driftX: '26px', color: '#d6d3d1' },
  { id: 10, left: '74%', size: 2.2, duration: '11.8s', delay: '-6.3s', driftX: '-24px', color: '#f59e0b' },
];

export const HorrorMistAtmosphere: React.FC<HorrorMistAtmosphereProps> = React.memo(
  ({ variant, isTimerCritical = false, isBossFrozen = false, isFeverActive = false }) => {
    const isMenu = variant === 'menu';
    const isGameOver = variant === 'gameover';

    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden select-none">
        {/* 1. Haunted Midnight Graveyard & Shrine Photography */}
        <img
          src={HORROR_MENU_BACKDROP_IMG}
          alt=""
          referrerPolicy="no-referrer"
          draggable={false}
          className={`w-full h-full object-cover object-top transition-opacity duration-700 ${
            isMenu
              ? 'opacity-65 animate-horror-breathe brightness-[0.82] contrast-[1.12] saturate-[0.85]'
              : isGameOver
                ? 'opacity-36 animate-horror-breathe brightness-[0.58] contrast-[1.22] saturate-[0.65]'
                : 'opacity-20 brightness-[0.55] contrast-[1.15] saturate-[0.7]'
          }`}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />

        {/* 2. Deep Late-Night Obsidian Scrim & Closing Vignette */}
        <div
          className="absolute inset-0"
          style={{
            background: isMenu
              ? 'linear-gradient(180deg, rgba(3,2,5,0.78) 0%, rgba(5,4,8,0.42) 32%, rgba(6,4,9,0.74) 64%, rgba(3,2,5,0.97) 100%)'
              : isGameOver
                ? 'linear-gradient(180deg, rgba(8,2,4,0.84) 0%, rgba(12,3,6,0.68) 38%, rgba(5,2,4,0.92) 78%, rgba(2,1,3,0.98) 100%)'
                : 'linear-gradient(180deg, rgba(4,3,7,0.9) 0%, rgba(7,5,11,0.86) 52%, rgba(3,2,6,0.97) 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background: isMenu
              ? 'radial-gradient(ellipse 85% 65% at 50% 34%, transparent 25%, rgba(2,1,4,0.72) 78%, rgba(1,1,3,0.96) 100%)'
              : isGameOver
                ? 'radial-gradient(ellipse 80% 62% at 50% 34%, rgba(127, 29, 29, 0.16) 15%, rgba(10, 2, 4, 0.78) 76%, rgba(2, 1, 3, 0.97) 100%)'
                : 'radial-gradient(ellipse 90% 75% at 50% 45%, transparent 35%, rgba(2,1,4,0.78) 100%)',
          }}
        />

        {/* 3. Subtle Flickering Candlelight & Dried-Blood Haze */}
        {(isMenu || isGameOver) && (
          <>
            <div
              className="absolute inset-0 animate-candle-ambience"
              style={{
                background: isGameOver
                  ? 'radial-gradient(circle at 50% 32%, rgba(185, 28, 28, 0.28), transparent 55%), radial-gradient(circle at 50% 72%, rgba(127, 29, 29, 0.2), transparent 50%)'
                  : 'radial-gradient(circle at 46% 68%, rgba(185, 28, 28, 0.2), transparent 52%), radial-gradient(circle at 52% 76%, rgba(217, 119, 6, 0.14), transparent 44%)',
              }}
            />
            {isMenu && (
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'radial-gradient(circle at 75% 42%, rgba(148, 163, 184, 0.11), transparent 40%)',
                }}
              />
            )}
          </>
        )}

        {/* 4. Volumetric Creeping Smoke & Rolling Fog Layers (GPU transform + opacity only) */}
        <div
          className={`absolute -inset-x-[35%] bottom-[-10%] h-[68%] animate-smoke-drift-slow ${
            isMenu ? 'opacity-75' : isGameOver ? 'opacity-58' : 'opacity-30'
          }`}
          style={{
            background: isGameOver
              ? 'radial-gradient(ellipse 46% 42% at 22% 72%, rgba(185, 28, 28, 0.22), transparent 72%), radial-gradient(ellipse 52% 46% at 62% 80%, rgba(148, 163, 184, 0.2), transparent 74%), radial-gradient(ellipse 44% 38% at 86% 65%, rgba(153, 27, 27, 0.18), transparent 70%)'
              : 'radial-gradient(ellipse 46% 42% at 22% 72%, rgba(196, 206, 218, 0.24), transparent 72%), radial-gradient(ellipse 52% 46% at 62% 80%, rgba(148, 163, 184, 0.22), transparent 74%), radial-gradient(ellipse 44% 38% at 86% 65%, rgba(180, 190, 205, 0.18), transparent 70%)',
            filter: 'blur(26px)',
          }}
        />

        <div
          className={`absolute -inset-x-[40%] top-[12%] h-[78%] animate-smoke-drift-reverse ${
            isMenu ? 'opacity-65' : isGameOver ? 'opacity-52' : 'opacity-22'
          }`}
          style={{
            background:
              'radial-gradient(ellipse 42% 32% at 28% 54%, rgba(203, 213, 225, 0.18), transparent 72%), radial-gradient(ellipse 48% 36% at 72% 48%, rgba(148, 163, 184, 0.16), transparent 70%), radial-gradient(ellipse 38% 30% at 50% 76%, rgba(127, 29, 29, 0.22), transparent 68%)',
            filter: 'blur(32px)',
          }}
        />

        {(isMenu || isGameOver) && (
          <div
            className="absolute -inset-x-[30%] bottom-[-16%] h-[46%] animate-smoke-billow"
            style={{
              background:
                'radial-gradient(ellipse 50% 55% at 18% 82%, rgba(226, 232, 240, 0.24), transparent 72%), radial-gradient(ellipse 55% 60% at 54% 92%, rgba(190, 200, 214, 0.25), transparent 74%), radial-gradient(ellipse 48% 50% at 85% 84%, rgba(203, 213, 225, 0.22), transparent 72%)',
              filter: 'blur(22px)',
            }}
          />
        )}

        {/* 5. Organic SVG Fractal Smoke Wisp Texture */}
        <svg
          className={`absolute inset-0 w-full h-full mix-blend-screen ${
            isMenu ? 'opacity-[0.14]' : isGameOver ? 'opacity-[0.1]' : 'opacity-[0.05]'
          }`}
          aria-hidden="true"
        >
          <filter id={`horror-fog-${variant}`}>
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.012 0.022"
              numOctaves="3"
              seed="13"
            />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0.72  0 0 0 0 0.76  0 0 0 0 0.82  0 0 0 0.55 -0.18"
            />
          </filter>
          <rect
            width="140%"
            height="120%"
            x="-20%"
            y="-10%"
            filter={`url(#horror-fog-${variant})`}
            className="animate-fog-veil"
          />
        </svg>

        {/* 6. Floating Candle Ash & Ember Motes (Menu & Game Over) */}
        {(isMenu || isGameOver) && (
          <div className="absolute inset-0 overflow-hidden">
            {EMBER_MOTES.map((mote) => (
              <span
                key={mote.id}
                className="absolute bottom-[-8px] rounded-full animate-ember-rise"
                style={
                  {
                    left: mote.left,
                    width: `${mote.size}px`,
                    height: `${mote.size}px`,
                    backgroundColor: mote.color,
                    boxShadow: `0 0 ${mote.size * 3.5}px ${mote.color}`,
                    animationDuration: mote.duration,
                    animationDelay: mote.delay,
                    '--drift-x': mote.driftX,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        )}

        {/* 7. Gameplay State Overlays (Critical Timer, Boss Freeze, Fever) */}
        {isTimerCritical && (
          <div
            className="absolute inset-0 animate-timer-vignette"
            style={{
              boxShadow: 'inset 0 0 76px rgba(220, 38, 38, 0.62)',
            }}
          />
        )}
        {isBossFrozen && (
          <div
            className="absolute inset-0 transition-opacity duration-200"
            style={{
              boxShadow: 'inset 0 0 58px rgba(34, 211, 238, 0.34)',
            }}
          />
        )}
        {isFeverActive && (
          <div
            className="absolute inset-0 transition-opacity duration-200"
            style={{
              boxShadow: 'inset 0 0 54px rgba(245, 158, 11, 0.26)',
            }}
          />
        )}
      </div>
    );
  }
);
