import React from 'react';
import { HORROR_BOARD_BACKDROP_IMG, HORROR_MENU_BACKDROP_IMG } from '../tileArt';

interface HorrorMistAtmosphereProps {
  /** 'menu' shows the enchanted midnight Thai spirit house + soft moonlit mist; 'gameover' adds berry-crimson twilight fog; 'game' uses the quiet framed shrine courtyard for board clarity */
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
  { id: 1, left: '10%', size: 4, duration: '9.5s', delay: '-1.2s', driftX: '18px', color: '#fde047' },
  { id: 2, left: '24%', size: 3.5, duration: '12.5s', delay: '-4.8s', driftX: '-14px', color: '#6ee7b7' },
  { id: 3, left: '38%', size: 4.5, duration: '10.8s', delay: '-2.6s', driftX: '22px', color: '#f9a8d4' },
  { id: 4, left: '54%', size: 3.5, duration: '13.2s', delay: '-7.1s', driftX: '-20px', color: '#e9d5ff' },
  { id: 5, left: '68%', size: 4, duration: '11.2s', delay: '-3.4s', driftX: '16px', color: '#fde047' },
  { id: 6, left: '82%', size: 3.5, duration: '12.1s', delay: '-8.5s', driftX: '-18px', color: '#fda4af' },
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
        {/* 1. Enchanted Cute Dark-Fantasy Thai Shrine Illustration (zero CSS filter passes on full-screen image) */}
        <img
          src={backdropSrc}
          alt=""
          referrerPolicy="no-referrer"
          draggable={false}
          decoding="async"
          className={`w-full h-full object-cover object-center ${
            isMenu
              ? 'opacity-72 animate-horror-breathe'
              : isGameOver
                ? 'opacity-36'
                : 'opacity-46'
          }`}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />

        {/* 2. Combined Velvety Twilight-Plum Scrim & Soft Storybook Vignette (single composite layer) */}
        <div
          className="absolute inset-0"
          style={{
            background: isMenu
              ? 'radial-gradient(ellipse 85% 65% at 50% 30%, transparent 28%, rgba(14,7,25,0.62) 78%, rgba(10,5,19,0.92) 100%), linear-gradient(180deg, rgba(16,9,28,0.72) 0%, rgba(20,12,35,0.38) 34%, rgba(18,10,32,0.74) 66%, rgba(13,7,24,0.96) 100%)'
              : isGameOver
                ? 'radial-gradient(ellipse 80% 62% at 50% 34%, rgba(225, 29, 72, 0.24) 16%, rgba(24, 7, 22, 0.78) 76%, rgba(12, 4, 16, 0.96) 100%), linear-gradient(180deg, rgba(28,8,22,0.84) 0%, rgba(36,10,28,0.66) 38%, rgba(18,7,22,0.92) 78%, rgba(12,5,18,0.98) 100%)'
                : 'radial-gradient(ellipse 90% 75% at 50% 45%, rgba(14,8,26,0.24) 25%, rgba(12,6,22,0.76) 100%), linear-gradient(180deg, rgba(16,9,28,0.82) 0%, rgba(18,11,32,0.68) 50%, rgba(14,8,26,0.94) 100%)',
          }}
        />

        {/* 3. Soft Moonlit Marigold & Berry-Candlelight Glow (Menu & Game Over only) */}
        {(isMenu || isGameOver) && (
          <div
            className="absolute inset-0 animate-candle-ambience"
            style={{
              background: isGameOver
                ? 'radial-gradient(circle at 50% 32%, rgba(244, 63, 94, 0.28), transparent 56%), radial-gradient(circle at 50% 72%, rgba(168, 85, 247, 0.18), transparent 52%)'
                : 'radial-gradient(circle at 50% 20%, rgba(192, 132, 252, 0.2), transparent 48%), radial-gradient(circle at 48% 66%, rgba(244, 63, 94, 0.16), transparent 52%), radial-gradient(circle at 52% 76%, rgba(251, 191, 36, 0.18), transparent 46%)',
            }}
          />
        )}

        {/* 4. Dreamy Lavender & Twilight-Rose Mist (soft radial gradients — ZERO GPU filter:blur!) */}
        {isMenu || isGameOver ? (
          <>
            <div
              className={`absolute -inset-x-[24%] bottom-[-8%] h-[56%] animate-smoke-drift-slow ${
                isMenu ? 'opacity-65' : 'opacity-55'
              }`}
              style={{
                background: isGameOver
                  ? 'radial-gradient(ellipse 48% 44% at 24% 72%, rgba(244, 63, 94, 0.22), transparent 72%), radial-gradient(ellipse 52% 48% at 64% 80%, rgba(192, 132, 252, 0.2), transparent 74%), radial-gradient(ellipse 46% 40% at 86% 65%, rgba(190, 24, 93, 0.18), transparent 70%)'
                  : 'radial-gradient(ellipse 48% 44% at 24% 72%, rgba(216, 180, 254, 0.22), transparent 72%), radial-gradient(ellipse 52% 48% at 64% 80%, rgba(167, 243, 208, 0.15), transparent 74%), radial-gradient(ellipse 46% 40% at 86% 65%, rgba(249, 168, 212, 0.17), transparent 70%)',
              }}
            />
            <div
              className={`absolute -inset-x-[24%] top-[18%] h-[62%] animate-smoke-drift-reverse ${
                isMenu ? 'opacity-50' : 'opacity-42'
              }`}
              style={{
                background:
                  'radial-gradient(ellipse 44% 34% at 28% 54%, rgba(233, 213, 255, 0.16), transparent 72%), radial-gradient(ellipse 48% 36% at 72% 48%, rgba(249, 168, 212, 0.13), transparent 70%)',
              }}
            />
          </>
        ) : (
          /* Quiet, static moonlit ambient glow during active gameplay so 100% of GPU budget serves the tiles */
          <div
            className="absolute inset-0 opacity-65"
            style={{
              background:
                'radial-gradient(ellipse 55% 40% at 26% 78%, rgba(216, 180, 254, 0.14), transparent 70%), radial-gradient(ellipse 50% 38% at 76% 30%, rgba(244, 114, 182, 0.1), transparent 68%)',
            }}
          />
        )}

        {/* 5. Twinkling Spirit Fireflies (lightweight transform-only circles, no per-mote box-shadow blur) */}
        {(isMenu || isGameOver) && (
          <div className="absolute inset-0 overflow-hidden">
            {FIREFLY_MOTES.map((mote) => (
              <span
                key={mote.id}
                className="absolute bottom-[-10px] rounded-full animate-ember-rise"
                style={
                  {
                    left: mote.left,
                    width: `${mote.size + 3}px`,
                    height: `${mote.size + 3}px`,
                    background: `radial-gradient(circle, ${mote.color} 0%, ${mote.color}66 55%, transparent 100%)`,
                    animationDuration: mote.duration,
                    animationDelay: mote.delay,
                    '--drift-x': mote.driftX,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        )}

        {/* 6. Gameplay State Overlays (compositor-only opacity gradients — zero inset box-shadow repaints) */}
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
