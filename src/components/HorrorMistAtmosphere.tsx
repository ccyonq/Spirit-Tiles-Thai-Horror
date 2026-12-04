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
  { id: 1, left: '8%', size: 4, duration: '9.5s', delay: '-1.2s', driftX: '18px', color: '#fde047' },
  { id: 2, left: '19%', size: 3.5, duration: '12.5s', delay: '-4.8s', driftX: '-14px', color: '#6ee7b7' },
  { id: 3, left: '31%', size: 4.5, duration: '10.8s', delay: '-2.6s', driftX: '22px', color: '#f9a8d4' },
  { id: 4, left: '44%', size: 3, duration: '14s', delay: '-7.1s', driftX: '-20px', color: '#e9d5ff' },
  { id: 5, left: '57%', size: 4, duration: '11.2s', delay: '-3.4s', driftX: '16px', color: '#fde047' },
  { id: 6, left: '68%', size: 3.5, duration: '13.2s', delay: '-8.5s', driftX: '-18px', color: '#fda4af' },
  { id: 7, left: '79%', size: 4.5, duration: '9.8s', delay: '-0.9s', driftX: '12px', color: '#6ee7b7' },
  { id: 8, left: '89%', size: 3, duration: '12.1s', delay: '-5.7s', driftX: '-15px', color: '#d8b4fe' },
  { id: 9, left: '24%', size: 3, duration: '15.5s', delay: '-10.2s', driftX: '26px', color: '#fef08a' },
  { id: 10, left: '74%', size: 3.5, duration: '11.8s', delay: '-6.3s', driftX: '-24px', color: '#f9a8d4' },
];

export const HorrorMistAtmosphere: React.FC<HorrorMistAtmosphereProps> = React.memo(
  ({ variant, isTimerCritical = false, isBossFrozen = false, isFeverActive = false }) => {
    const isMenu = variant === 'menu';
    const isGameOver = variant === 'gameover';
    const backdropSrc = isMenu || isGameOver ? HORROR_MENU_BACKDROP_IMG : HORROR_BOARD_BACKDROP_IMG;

    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden select-none">
        {/* 1. Enchanted Cute Dark-Fantasy Thai Shrine Illustration */}
        <img
          src={backdropSrc}
          alt=""
          referrerPolicy="no-referrer"
          draggable={false}
          className={`w-full h-full object-cover object-center transition-opacity duration-700 ${
            isMenu
              ? 'opacity-78 animate-horror-breathe brightness-[0.86] contrast-[1.06] saturate-[1.08]'
              : isGameOver
                ? 'opacity-42 animate-horror-breathe brightness-[0.62] contrast-[1.12] saturate-[0.85]'
                : 'opacity-52 brightness-[0.72] contrast-[1.06] saturate-[1.02]'
          }`}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />

        {/* 2. Velvety Twilight-Plum Scrim & Soft Storybook Vignette */}
        <div
          className="absolute inset-0"
          style={{
            background: isMenu
              ? 'linear-gradient(180deg, rgba(16,9,28,0.68) 0%, rgba(20,12,35,0.34) 34%, rgba(18,10,32,0.72) 66%, rgba(13,7,24,0.96) 100%)'
              : isGameOver
                ? 'linear-gradient(180deg, rgba(28,8,22,0.82) 0%, rgba(36,10,28,0.64) 38%, rgba(18,7,22,0.92) 78%, rgba(12,5,18,0.98) 100%)'
                : 'linear-gradient(180deg, rgba(16,9,28,0.78) 0%, rgba(18,11,32,0.62) 50%, rgba(14,8,26,0.92) 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background: isMenu
              ? 'radial-gradient(ellipse 85% 65% at 50% 30%, transparent 28%, rgba(14,7,25,0.64) 78%, rgba(10,5,19,0.92) 100%)'
              : isGameOver
                ? 'radial-gradient(ellipse 80% 62% at 50% 34%, rgba(225, 29, 72, 0.22) 16%, rgba(24, 7, 22, 0.76) 76%, rgba(12, 4, 16, 0.96) 100%)'
                : 'radial-gradient(ellipse 90% 75% at 50% 45%, rgba(14,8,26,0.22) 25%, rgba(12,6,22,0.72) 100%)',
          }}
        />

        {/* 3. Soft Moonlit Marigold & Berry-Candlelight Glow */}
        {(isMenu || isGameOver) && (
          <>
            <div
              className="absolute inset-0 animate-candle-ambience"
              style={{
                background: isGameOver
                  ? 'radial-gradient(circle at 50% 32%, rgba(244, 63, 94, 0.3), transparent 56%), radial-gradient(circle at 50% 72%, rgba(168, 85, 247, 0.18), transparent 52%)'
                  : 'radial-gradient(circle at 48% 66%, rgba(244, 63, 94, 0.16), transparent 52%), radial-gradient(circle at 52% 76%, rgba(251, 191, 36, 0.18), transparent 46%)',
              }}
            />
            {isMenu && (
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'radial-gradient(circle at 50% 20%, rgba(192, 132, 252, 0.2), transparent 48%)',
                }}
              />
            )}
          </>
        )}

        {/* 4. Dreamy Drifting Lavender & Twilight-Rose Mist Layers */}
        <div
          className={`absolute -inset-x-[35%] bottom-[-10%] h-[62%] animate-smoke-drift-slow ${
            isMenu ? 'opacity-72' : isGameOver ? 'opacity-60' : 'opacity-28'
          }`}
          style={{
            background: isGameOver
              ? 'radial-gradient(ellipse 46% 42% at 22% 72%, rgba(244, 63, 94, 0.24), transparent 72%), radial-gradient(ellipse 52% 46% at 62% 80%, rgba(192, 132, 252, 0.22), transparent 74%), radial-gradient(ellipse 44% 38% at 86% 65%, rgba(190, 24, 93, 0.2), transparent 70%)'
              : 'radial-gradient(ellipse 46% 42% at 22% 72%, rgba(216, 180, 254, 0.24), transparent 72%), radial-gradient(ellipse 52% 46% at 62% 80%, rgba(167, 243, 208, 0.16), transparent 74%), radial-gradient(ellipse 44% 38% at 86% 65%, rgba(249, 168, 212, 0.18), transparent 70%)',
            filter: 'blur(26px)',
          }}
        />

        <div
          className={`absolute -inset-x-[40%] top-[14%] h-[72%] animate-smoke-drift-reverse ${
            isMenu ? 'opacity-58' : isGameOver ? 'opacity-48' : 'opacity-20'
          }`}
          style={{
            background:
              'radial-gradient(ellipse 42% 32% at 28% 54%, rgba(233, 213, 255, 0.18), transparent 72%), radial-gradient(ellipse 48% 36% at 72% 48%, rgba(249, 168, 212, 0.14), transparent 70%), radial-gradient(ellipse 38% 30% at 50% 76%, rgba(168, 85, 247, 0.18), transparent 68%)',
            filter: 'blur(32px)',
          }}
        />

        {(isMenu || isGameOver) && (
          <div
            className="absolute -inset-x-[30%] bottom-[-14%] h-[42%] animate-smoke-billow"
            style={{
              background:
                'radial-gradient(ellipse 50% 55% at 18% 82%, rgba(233, 213, 255, 0.22), transparent 72%), radial-gradient(ellipse 55% 60% at 54% 92%, rgba(216, 180, 254, 0.24), transparent 74%), radial-gradient(ellipse 48% 50% at 85% 84%, rgba(251, 207, 232, 0.2), transparent 72%)',
              filter: 'blur(22px)',
            }}
          />
        )}

        {/* 5. Twinkling Spirit Fireflies & Marigold Motes */}
        <div className="absolute inset-0 overflow-hidden">
          {(isMenu || isGameOver ? FIREFLY_MOTES : FIREFLY_MOTES.slice(0, 5)).map((mote) => (
            <span
              key={mote.id}
              className="absolute bottom-[-10px] rounded-full animate-ember-rise"
              style={
                {
                  left: mote.left,
                  width: `${mote.size}px`,
                  height: `${mote.size}px`,
                  backgroundColor: mote.color,
                  boxShadow: `0 0 ${mote.size * 3.2}px ${mote.color}`,
                  animationDuration: mote.duration,
                  animationDelay: mote.delay,
                  '--drift-x': mote.driftX,
                } as React.CSSProperties
              }
            />
          ))}
        </div>

        {/* 6. Gameplay State Overlays (Critical Timer, Boss Freeze, Fever) */}
        {isTimerCritical && (
          <div
            className="absolute inset-0 animate-timer-vignette"
            style={{
              boxShadow: 'inset 0 0 76px rgba(244, 63, 94, 0.58)',
            }}
          />
        )}
        {isBossFrozen && (
          <div
            className="absolute inset-0 transition-opacity duration-200"
            style={{
              boxShadow: 'inset 0 0 58px rgba(103, 232, 249, 0.36)',
            }}
          />
        )}
        {isFeverActive && (
          <div
            className="absolute inset-0 transition-opacity duration-200"
            style={{
              boxShadow: 'inset 0 0 54px rgba(253, 224, 71, 0.28)',
            }}
          />
        )}
      </div>
    );
  }
);
