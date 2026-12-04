import React, { useState } from 'react';
import tileKrasueImg from './assets/images/tile_krasue.jpg';
import tilePhitakhonImg from './assets/images/tile_phitakhon.jpg';
import tileKumanImg from './assets/images/tile_kuman.jpg';
import tileSanphraphumImg from './assets/images/tile_sanphraphum.jpg';
import tileYantImg from './assets/images/tile_yant.jpg';
import tileLotusImg from './assets/images/tile_lotus.jpg';
import tileIncenseImg from './assets/images/tile_incense.jpg';
import tileLanternImg from './assets/images/tile_lantern.jpg';
import tileMirrorImg from './assets/images/tile_mirror.jpg';
import tileKrisImg from './assets/images/tile_kris.jpg';
import tileBetelImg from './assets/images/tile_betel.jpg';
import tileCrowImg from './assets/images/tile_crow.jpg';
import tileShadowHandImg from './assets/images/tile_shadow_hand.jpg';
import tileSkullCandleImg from './assets/images/tile_skull_candle.jpg';
import horrorMenuBackdropImg from './assets/images/horror_menu_backdrop_1796330507678.jpg';

export const HORROR_MENU_BACKDROP_IMG = horrorMenuBackdropImg;
export const SHADOW_HAND_IMG = tileShadowHandImg;
export const SKULL_CANDLE_IMG = tileSkullCandleImg;

export type TileType =
  | 'krasue'
  | 'phitakhon'
  | 'kuman'
  | 'sanphraphum'
  | 'yant'
  | 'lotus'
  | 'incense'
  | 'lantern'
  | 'mirror'
  | 'kris'
  | 'betel'
  | 'crow';

export const ALL_TILE_TYPES: TileType[] = [
  'krasue',
  'phitakhon',
  'kuman',
  'sanphraphum',
  'yant',
  'lotus',
  'incense',
  'lantern',
  'mirror',
  'kris',
  'betel',
  'crow',
];

export type GhostBadge =
  | 'krasue'
  | 'phitakhon'
  | 'kuman'
  | 'sanphraphum'
  | 'yant'
  | 'lotus'
  | 'lantern'
  | 'crow';

export const GHOST_BADGES: GhostBadge[] = [
  'krasue',
  'phitakhon',
  'kuman',
  'sanphraphum',
  'yant',
  'lotus',
  'lantern',
  'crow',
];

export const TILE_IMAGE_MAP: Record<TileType, string> = {
  krasue: tileKrasueImg,
  phitakhon: tilePhitakhonImg,
  kuman: tileKumanImg,
  sanphraphum: tileSanphraphumImg,
  yant: tileYantImg,
  lotus: tileLotusImg,
  incense: tileIncenseImg,
  lantern: tileLanternImg,
  mirror: tileMirrorImg,
  kris: tileKrisImg,
  betel: tileBetelImg,
  crow: tileCrowImg,
};

const TILE_ALT_LABELS: Record<TileType, string> = {
  krasue: 'Krasue floating ghost with toxic green wisps',
  phitakhon: 'Horned chalk-white and purple Phi Ta Khon mask',
  kuman: 'Golden Kuman Thong spirit statue',
  sanphraphum: 'Burning orange haunted spirit house',
  yant: 'Blood-splattered ivory Yant talisman scroll',
  lotus: 'Luminous rose-pink haunted lotus',
  incense: 'Blazing scarlet funeral candles with smoke',
  lantern: 'Electric cyan corpse-flame spirit lantern',
  mirror: 'Shattered silver mirror with icy-blue ghostly handprint',
  kris: 'Gleaming silver wavy ritual Kris dagger',
  betel: 'Vibrant emerald betel leaves and crimson betel nuts',
  crow: 'Black graveyard crow silhouetted against blood-red full moon',
};

export const TILE_ACCENT_COLORS: Record<TileType, { rim: string; glow: string; particle: string }> = {
  krasue: { rim: '#4ade80', glow: 'rgba(74,222,128,0.52)', particle: '#86efac' },
  phitakhon: { rim: '#a855f7', glow: 'rgba(168,85,247,0.52)', particle: '#d8b4fe' },
  kuman: { rim: '#facc15', glow: 'rgba(250,204,21,0.52)', particle: '#fef08a' },
  sanphraphum: { rim: '#f97316', glow: 'rgba(249,115,22,0.52)', particle: '#fdba74' },
  yant: { rim: '#f5e6c8', glow: 'rgba(245,230,200,0.48)', particle: '#fef3c7' },
  lotus: { rim: '#f472b6', glow: 'rgba(244,114,182,0.52)', particle: '#fbcfe8' },
  incense: { rim: '#ef4444', glow: 'rgba(239,68,68,0.52)', particle: '#fca5a5' },
  lantern: { rim: '#22d3ee', glow: 'rgba(34,211,238,0.55)', particle: '#67e8f9' },
  mirror: { rim: '#38bdf8', glow: 'rgba(56,189,248,0.5)', particle: '#bae6fd' },
  kris: { rim: '#e2e8f0', glow: 'rgba(226,232,240,0.48)', particle: '#f8fafc' },
  betel: { rim: '#10b981', glow: 'rgba(16,185,129,0.52)', particle: '#34d399' },
  crow: { rim: '#dc2626', glow: 'rgba(220,38,38,0.55)', particle: '#f87171' },
};

interface TileIconProps {
  type: TileType;
  className?: string;
}

const TileFallbackGlyph: React.FC<{ type: TileType; className?: string }> = ({
  type,
  className = 'w-full h-full',
}) => {
  const accent = TILE_ACCENT_COLORS[type];
  return (
    <div
      className={`flex items-center justify-center rounded-[inherit] bg-gradient-to-b from-[#16111a] to-[#070509] ${className}`}
    >
      <svg viewBox="0 0 64 64" className="w-3/4 h-3/4" fill="none" aria-hidden="true">
        <circle cx="32" cy="32" r="22" stroke={accent.rim} strokeWidth="2" opacity="0.65" />
        <path
          d="M22 36 C22 22, 42 22, 42 36 C42 46, 36 50, 32 46 C28 50, 22 46, 22 36 Z"
          fill="#1f1722"
          stroke={accent.rim}
          strokeWidth="1.8"
        />
        <circle cx="27.5" cy="31" r="2.2" fill={accent.particle} />
        <circle cx="36.5" cy="31" r="2.2" fill={accent.particle} />
      </svg>
    </div>
  );
};

export const TileIcon: React.FC<TileIconProps> = React.memo(
  ({ type, className = 'w-full h-full' }) => {
    const [failed, setFailed] = useState(false);

    if (failed) {
      return <TileFallbackGlyph type={type} className={className} />;
    }

    return (
      <div
        className={`relative overflow-hidden rounded-[inherit] bg-[#050408] select-none ${className}`}
      >
        <img
          src={TILE_IMAGE_MAP[type]}
          alt={TILE_ALT_LABELS[type]}
          referrerPolicy="no-referrer"
          draggable={false}
          decoding="async"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover scale-[1.02] contrast-[1.05] saturate-[1.05] pointer-events-none select-none"
        />
        {/* Light inner vignette preserves dark horror framing without dimming vivid tile silhouettes */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            boxShadow: 'inset 0 0 7px 1px rgba(3, 2, 6, 0.42)',
          }}
        />
      </div>
    );
  }
);

interface RitualCandleProps {
  ratio: number;
  urgent: boolean;
  frozen: boolean;
}

export const RitualCandle: React.FC<RitualCandleProps> = React.memo(
  ({ ratio, urgent, frozen }) => {
    const clamped = Math.max(0.08, Math.min(1, ratio));
    const waxHeight = Math.round(16 * clamped);
    const waxY = 30 - waxHeight;
    const flameY = waxY - 2;

    return (
      <svg viewBox="0 0 24 34" className="w-5 h-7 shrink-0" fill="none" aria-hidden="true">
        {/* Candle flame */}
        {!frozen ? (
          <g
            className={urgent ? 'animate-timer-critical' : 'animate-candle-flicker'}
            style={{ transformOrigin: `12px ${flameY}px` }}
          >
            <path
              d={`M12 ${Math.max(1, flameY - 10)} C15.5 ${flameY - 5}, 15.5 ${flameY}, 12 ${flameY} C8.5 ${flameY}, 8.5 ${flameY - 5}, 12 ${Math.max(1, flameY - 10)} Z`}
              fill={urgent ? '#ef4444' : '#f59e0b'}
            />
            <path
              d={`M12 ${Math.max(3, flameY - 6)} C13.7 ${flameY - 3}, 13.7 ${flameY - 0.5}, 12 ${flameY - 0.5} C10.3 ${flameY - 0.5}, 10.3 ${flameY - 3}, 12 ${Math.max(3, flameY - 6)} Z`}
              fill="#fef08a"
            />
          </g>
        ) : (
          <circle cx="12" cy={flameY - 4} r="3.5" fill="#67e8f9" opacity="0.9" />
        )}
        {/* Wick */}
        <line x1="12" y1={waxY} x2="12" y2={waxY - 2.5} stroke="#78716c" strokeWidth="1.2" />
        {/* Wax body that burns down as ratio drops */}
        <rect
          x="8"
          y={waxY}
          width="8"
          height={waxHeight}
          rx="1.5"
          fill={frozen ? '#bae6fd' : urgent ? '#fecaca' : '#fef3c7'}
          stroke={frozen ? '#22d3ee' : urgent ? '#ef4444' : '#d97706'}
          strokeWidth="1"
        />
        {/* Brass candle holder */}
        <path d="M5 30 H19 L17 33 H7 Z" fill="#b45309" stroke="#fde047" strokeWidth="0.9" />
      </svg>
    );
  },
  (prev, next) => {
    const prevStep = Math.round(Math.max(0.08, Math.min(1, prev.ratio)) * 16);
    const nextStep = Math.round(Math.max(0.08, Math.min(1, next.ratio)) * 16);
    return prevStep === nextStep && prev.urgent === next.urgent && prev.frozen === next.frozen;
  }
);

export type VisualItemKind =
  | 'rewind'
  | 'shuffle'
  | 'thirdEye'
  | 'pocket'
  | 'potion'
  | 'highPotion';

interface ItemIconProps {
  itemId: VisualItemKind;
  className?: string;
}

export const ItemIcon: React.FC<ItemIconProps> = ({ itemId, className = 'w-full h-full' }) => {
  switch (itemId) {
    case 'rewind':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <circle cx="24" cy="24" r="17" stroke="#fbbf24" strokeWidth="2.5" strokeDasharray="4 3" opacity="0.7" />
          <path
            d="M15 20 A11 11 0 1 1 16 31"
            stroke="#fde047"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <polygon points="10,16 19,15 15,24" fill="#fbbf24" />
          <path d="M24 18 V24 L28 27" stroke="#fef3c7" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'shuffle':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <path
            d="M8 18 C16 18, 22 10, 31 12 C36 13, 39 17, 36 21 C34 24, 29 23, 29 20"
            stroke="#22d3ee"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M8 26 H34 C39 26, 42 30, 39 34 C37 37, 32 36, 32 33"
            stroke="#67e8f9"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M12 34 H24 C27 34, 29 37, 27 40"
            stroke="#a5f3fc"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'thirdEye':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <path
            d="M6 24 C13 13, 35 13, 42 24 C35 35, 13 35, 6 24 Z"
            fill="#1e1b4b"
            stroke="#38bdf8"
            strokeWidth="2.4"
          />
          <circle cx="24" cy="24" r="7" fill="#0ea5e9" stroke="#bae6fd" strokeWidth="1.8" />
          <circle cx="24" cy="24" r="3" fill="#09090b" />
          <circle cx="26" cy="22" r="1.3" fill="#f8fafc" />
          <path d="M24 9 V12 M24 36 V39 M14 12 L16 15 M34 12 L32 15" stroke="#7dd3fc" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'pocket':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <path
            d="M12 15 H36 L34 36 C33.5 39, 30 41, 24 41 C18 41, 14.5 39, 14 36 Z"
            fill="#064e3b"
            stroke="#34d399"
            strokeWidth="2.2"
          />
          <path d="M16 15 C16 10, 32 10, 32 15" stroke="#6ee7b7" strokeWidth="2.2" strokeLinecap="round" />
          <polygon points="24,20 30,27 24,34 18,27" fill="#10b981" stroke="#a7f3d0" strokeWidth="1.5" />
          <circle cx="24" cy="27" r="2.2" fill="#ecfdf5" />
        </svg>
      );

    case 'potion':
      // Green border healing vial (+1 Heart)
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <rect x="20" y="6" width="8" height="5" rx="1.5" fill="#b45309" stroke="#fde047" strokeWidth="1.2" />
          <rect x="19" y="11" width="10" height="5" rx="1" fill="#065f46" stroke="#6ee7b7" strokeWidth="1.5" />
          <path
            d="M19 16 L12 25 C10 29, 11 39, 18 41 H30 C37 39, 38 29, 36 25 L29 16 Z"
            fill="#022c22"
            stroke="#34d399"
            strokeWidth="2.2"
          />
          <path
            d="M13.5 28 C16 26, 20 29, 24 27.5 C28 26, 32 28.5, 34.5 28 C35.5 34, 33 38.5, 29 39.5 H19 C15 38.5, 12.5 34, 13.5 28 Z"
            fill="#10b981"
          />
          <circle cx="20" cy="33" r="1.6" fill="#a7f3d0" />
          <circle cx="27" cy="35" r="1.2" fill="#ecfdf5" />
          <path d="M16 23 L19 19" stroke="#a7f3d0" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
        </svg>
      );

    case 'highPotion':
      // Purple border royal high potion (+3 Hearts)
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <path d="M19 6 L22 10 L24 5 L26 10 L29 6 L28 11 H20 Z" fill="#facc15" />
          <rect x="19" y="11" width="10" height="5" rx="1" fill="#4c1d95" stroke="#d8b4fe" strokeWidth="1.5" />
          <path
            d="M19 16 L10 26 L16 41 H32 L38 26 L29 16 Z"
            fill="#1e1038"
            stroke="#c084fc"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M12.5 27 C17 25, 21 28, 24 26.5 C27 25, 31 28, 35.5 27 L31 39 H17 Z"
            fill="#9333ea"
          />
          <path
            d="M25.5 28 A4.5 4.5 0 1 0 28.5 35.5 A3.5 3.5 0 1 1 25.5 28 Z"
            fill="#fde047"
          />
          <circle cx="19" cy="31" r="1.4" fill="#e9d5ff" />
        </svg>
      );
  }
};
