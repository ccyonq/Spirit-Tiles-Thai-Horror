import React from 'react';
import { HORROR_BOARD_BACKDROP_IMG, HORROR_MENU_BACKDROP_IMG } from '../tileArt';

interface HorrorMistAtmosphereProps {
  /** 'menu' shows the enchanted midnight Thai spirit house + soft moonlit glow; 'gameover' adds berry-crimson twilight fog; 'game' uses the quiet framed shrine courtyard for board clarity & zero background GPU churn */
  variant: 'menu' | 'game' | 'gameover';
  isTimerCritical?: boolean;
  isBossFrozen?: boolean;
  isFeverActive?: boolean;
}

interface FireflyMote {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  driftX: string;
  color: string;
}

const FIREFLY_MOTES: FireflyMote[] = [
  { id: 1, left: '16%', size: 5, duration: '11s', delay: '-2.0s', driftX: '16px', color: '#fde047' },
  { id: 2, left: '40%', size: 5, duration: '13s', delay: '-5.5s', driftX: '-14px', color: '#6ee7b7' },
  { id: 3, left: '64%', size: 5, duration: '12s', delay: '-3.2s', driftX: '18px', color: '#f9a8d4' },
  { id: 4, left: '84%', size: 4.5, duration: '14s', delay: '-8.1s', driftX: '-16px', color: '#e9d5ff' },
];

export const HorrorMistAtmosphere: React.FC<HorrorMistAtmosphereProps> = React.memo(
  ({ variant, isTimerCritical = false, isBossFrozen = false, isFeverActive = false }) => {
    const isMenu = variant === 'menu';
    const isGameOver = variant === 'gameover';
    const backdropSrc = isMenu || isGameOver ? HORROR_MENU_BACKDROP_IMG : HORROR_BOARD_BACKDROP_IMG;

    return (
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden select-none"
        style={{ contain: 'strict' }}
      >
        {/* 1. Static Enchanted Thai Shrine Illustration (no continuous full-screen scaling or CSS filters) */}
        <img
          src={backdropSrc}
          alt=""
          referrerPolicy="no-referrer"
          draggable={false}
          decoding="async"
          fetchPriority="high"
          className={`w-full h-full object-cover object-center ${
            isMenu ? 'opacity-68' : isGameOver ? 'opacity-36' : 'opacity-44'
          }`}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />

        {/* 2. Single Composite Twilight Scrim & Ambient Glow (zero overlapping animated full-screen mist layers) */}
        <div
          className="absolute inset-0"
          style={{
            background: isMenu
              ? 'radial-gradient(ellipse 80% 58% at 50% 28%, rgba(192, 132, 252, 0.14) 0%, rgba(14,7,25,0.68) 72%, rgba(10,5,19,0.96) 100%), linear-gradient(180deg, rgba(16,9,28,0.68) 0%, rgba(18,10,32,0.42) 34%, rgba(16,9,28,0.82) 68%, rgba(12,6,22,0.97) 100%)'
              : isGameOver
                ? 'radial-gradient(ellipse 80% 62% at 50% 34%, rgba(225, 29, 72, 0.24) 16%, rgba(24, 7, 22, 0.8) 76%, rgba(12, 4, 16, 0.97) 100%), linear-gradient(180deg, rgba(28,8,22,0.84) 0%, rgba(36,10,28,0.66) 38%, rgba(18,7,22,0.92) 78%, rgba(12,5,18,0.98) 100%)'
                : 'radial-gradient(ellipse 90% 75% at 50% 45%, rgba(14,8,26,0.22) 25%, rgba(12,6,22,0.78) 100%), linear-gradient(180deg, rgba(16,9,28,0.84) 0%, rgba(18,11,32,0.7) 50%, rgba(14,8,26,0.95) 100%)',
          }}
        />

        {/* 3. Subtle Twinkling Spirit Fireflies (Menu only, 4 lightweight GPU transform-only motes) */}
        {isMenu && (
          <div className="absolute inset-0 overflow-hidden" style={{ contain: 'strict' }}>
            {FIREFLY_MOTES.map((mote) => (
              <span
                key={mote.id}
                className="absolute bottom-[-8px] rounded-full animate-ember-rise"
                style={
                  {
                    left: mote.left,
                    width: `${mote.size}px`,
                    height: `${mote.size}px`,
                    backgroundColor: mote.color,
                    animationDuration: mote.duration,
                    animationDelay: mote.delay,
                    '--drift-x': mote.driftX,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        )}

        {/* 4. Gameplay State Overlays (compositor-only opacity gradients — zero inset box-shadow repaints) */}
        {isTimerCritical && (
          <div
            className="absolute inset-0 animate-timer-vignette"
            style={{
              background:
                'radial-gradient(ellipse 72% 72% at 50% 50%, transparent 56%, rgba(244, 63, 94, 0.42) 100%)',
            }}
          />
        )}
        {isBossFrozen && (
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 74% 74% at 50% 50%, transparent 60%, rgba(103, 232, 249, 0.28) 100%)',
            }}
          />
        )}
        {isFeverActive && (
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 74% 74% at 50% 50%, transparent 62%, rgba(253, 224, 71, 0.24) 100%)',
            }}
          />
        )}
      </div>
    );
  }
);
