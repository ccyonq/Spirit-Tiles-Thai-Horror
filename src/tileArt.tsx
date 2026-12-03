import React from 'react';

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

export const TILE_ACCENT_COLORS: Record<TileType, { rim: string; glow: string; particle: string }> = {
  krasue: { rim: '#f43f5e', glow: 'rgba(244,63,94,0.45)', particle: '#fb7185' },
  phitakhon: { rim: '#a855f7', glow: 'rgba(168,85,247,0.48)', particle: '#c084fc' },
  kuman: { rim: '#f59e0b', glow: 'rgba(245,158,11,0.45)', particle: '#fbbf24' },
  sanphraphum: { rim: '#eab308', glow: 'rgba(234,179,8,0.42)', particle: '#fde047' },
  yant: { rim: '#fbbf24', glow: 'rgba(251,191,36,0.48)', particle: '#fcd34d' },
  lotus: { rim: '#e2e8f0', glow: 'rgba(226,232,240,0.45)', particle: '#f8fafc' },
  incense: { rim: '#fb923c', glow: 'rgba(251,146,60,0.45)', particle: '#fdba74' },
  lantern: { rim: '#22d3ee', glow: 'rgba(34,211,238,0.52)', particle: '#67e8f9' },
  mirror: { rim: '#38bdf8', glow: 'rgba(56,189,248,0.45)', particle: '#7dd3fc' },
  kris: { rim: '#94a3b8', glow: 'rgba(148,163,184,0.45)', particle: '#cbd5e1' },
  betel: { rim: '#10b981', glow: 'rgba(16,185,129,0.45)', particle: '#34d399' },
  crow: { rim: '#ef4444', glow: 'rgba(239,68,68,0.5)', particle: '#f87171' },
};

interface TileIconProps {
  type: TileType;
  className?: string;
}

export const TileIcon: React.FC<TileIconProps> = ({ type, className = 'w-full h-full' }) => {
  switch (type) {
    case 'krasue':
      // 1. Krasue: Floating ghostly pale head with glowing crimson/cyan spirit viscera
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          {/* Eerie spirit-fire aura */}
          <path d="M22 44 C18 52, 24 58, 28 54 C30 60, 36 59, 38 53 C43 57, 47 50, 42 43" fill="#be123c" opacity="0.85" />
          <path d="M26 42 C24 50, 29 53, 32 49 C35 55, 40 50, 38 42" fill="#fb7185" />
          <circle cx="32" cy="48" r="4" fill="#67e8f9" opacity="0.9" />
          <path d="M29 52 L27 59 M35 51 L38 58 M32 52 L32 60" stroke="#f43f5e" strokeWidth="2.2" strokeLinecap="round" />
          {/* Flowing dark hair */}
          <path d="M16 30 C14 14, 22 7, 32 7 C42 7, 50 14, 48 30 C51 37, 48 44, 43 43 C44 35, 44 26, 42 20 C36 16, 28 16, 22 20 C20 26, 20 35, 21 43 C16 44, 13 37, 16 30 Z" fill="#0f172a" stroke="#64748b" strokeWidth="1.2" />
          {/* Pale ghostly face */}
          <ellipse cx="32" cy="27" rx="11" ry="13" fill="#e2e8f0" />
          {/* Glowing hollow eyes */}
          <ellipse cx="27.5" cy="25.5" rx="2.5" ry="1.8" fill="#09090b" />
          <ellipse cx="36.5" cy="25.5" rx="2.5" ry="1.8" fill="#09090b" />
          <circle cx="27.5" cy="25.5" r="1.1" fill="#22d3ee" className="animate-spirit-glint" />
          <circle cx="36.5" cy="25.5" r="1.1" fill="#22d3ee" className="animate-spirit-glint" />
          {/* Crimson lips */}
          <path d="M28.5 33 Q32 35.5 35.5 33" stroke="#e11d48" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'phitakhon':
      // 2. Phi Ta Khon: Vibrant eerie ghost festival mask with tall crown & long curved nose
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          {/* Tall woven spire headdress */}
          <path d="M20 22 L32 5 L44 22 Z" fill="#7e22ce" stroke="#facc15" strokeWidth="2" strokeLinejoin="round" />
          <path d="M25 22 L32 10 L39 22" stroke="#22d3ee" strokeWidth="1.8" />
          {/* Side ear tassels */}
          <path d="M18 24 L11 32 L17 34" fill="#ef4444" stroke="#fde047" strokeWidth="1.4" />
          <path d="M46 24 L53 32 L47 34" fill="#ef4444" stroke="#fde047" strokeWidth="1.4" />
          {/* Painted face base */}
          <path d="M18 22 H46 L43 49 Q32 57 21 49 Z" fill="#f8fafc" stroke="#a855f7" strokeWidth="2.2" />
          {/* Eerie red/green cheek stripes */}
          <path d="M21 36 L27 38 M43 36 L37 38" stroke="#e11d48" strokeWidth="2.5" strokeLinecap="round" />
          {/* Large glowing eyes */}
          <circle cx="26" cy="30" r="4" fill="#0f172a" stroke="#f59e0b" strokeWidth="1.6" />
          <circle cx="38" cy="30" r="4" fill="#0f172a" stroke="#f59e0b" strokeWidth="1.6" />
          <circle cx="26" cy="30" r="1.5" fill="#22d3ee" />
          <circle cx="38" cy="30" r="1.5" fill="#22d3ee" />
          {/* Iconic hooked nose */}
          <path d="M32 30 Q37 37 32 42 Q29 38 32 30 Z" fill="#ef4444" stroke="#fde047" strokeWidth="1.2" />
          {/* Jagged ghostly grin */}
          <path d="M23 45 L26 48 L29 45 L32 48 L35 45 L38 48 L41 45" stroke="#0f172a" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'kuman':
      // 3. Kuman Thong: Golden spirit doll with traditional Thai topknot (จุก) and red sash
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          {/* Halo shimmer */}
          <circle cx="32" cy="25" r="16" fill="#f59e0b" opacity="0.2" />
          {/* Topknot (Juk) with gold ring */}
          <circle cx="32" cy="10" r="5" fill="#1c1917" stroke="#fbbf24" strokeWidth="1.6" />
          <rect x="27.5" y="13.5" width="9" height="2.8" rx="1.4" fill="#facc15" />
          {/* Golden head */}
          <circle cx="32" cy="25" r="11" fill="#fbbf24" stroke="#fef08a" strokeWidth="1.6" />
          {/* Glowing eyes */}
          <circle cx="28" cy="24.5" r="1.9" fill="#1c1917" />
          <circle cx="36" cy="24.5" r="1.9" fill="#1c1917" />
          <circle cx="28.3" cy="24.2" r="0.7" fill="#fef08a" />
          <circle cx="36.3" cy="24.2" r="0.7" fill="#fef08a" />
          <path d="M29.5 30 Q32 32 34.5 30" stroke="#78350f" strokeWidth="1.8" strokeLinecap="round" />
          {/* Golden torso & folded hands */}
          <path d="M21 37 Q32 34 43 37 L46 54 Q32 58 18 54 Z" fill="#d97706" stroke="#fde047" strokeWidth="1.6" />
          {/* Sacred crimson sash */}
          <path d="M23 37 L42 53" stroke="#dc2626" strokeWidth="4.5" strokeLinecap="round" />
          {/* Raised blessing hands */}
          <circle cx="24" cy="46" r="3" fill="#fbbf24" />
          <circle cx="40" cy="46" r="3" fill="#fbbf24" />
        </svg>
      );

    case 'sanphraphum':
      // 4. San Phra Phum: Ornate Thai Spirit House on pedestal with eerie candle light inside
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          {/* Tiered Thai roof with chofa spire */}
          <path d="M32 6 L34 14 L52 25 L47 28 L17 28 L12 25 L30 14 Z" fill="#b45309" stroke="#fde047" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M10 25 Q13 21 17 23 M54 25 Q51 21 47 23" stroke="#facc15" strokeWidth="2.2" strokeLinecap="round" />
          {/* Shrine chamber */}
          <rect x="20" y="28" width="24" height="17" fill="#1e1b4b" stroke="#f59e0b" strokeWidth="1.8" />
          {/* Glowing spirit sanctuary arch */}
          <path d="M27 45 V35 Q32 30 37 35 V45 Z" fill="#fef08a" opacity="0.92" />
          <circle cx="32" cy="39" r="2.2" fill="#ef4444" />
          {/* Base platform & pillar */}
          <rect x="16" y="45" width="32" height="4" rx="1" fill="#d97706" stroke="#fde047" strokeWidth="1.2" />
          <rect x="28" y="49" width="8" height="10" fill="#92400e" stroke="#f59e0b" strokeWidth="1.4" />
          <rect x="22" y="57" width="20" height="3" rx="1" fill="#b45309" />
        </svg>
      );

    case 'yant':
      // 5. Yant / Sacred Amulet: Glowing golden Thai Unalome & geometric sacred talisman
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          {/* Aged crimson/obsidian cloth border */}
          <rect x="11" y="9" width="42" height="46" rx="4" fill="#450a0a" stroke="#fbbf24" strokeWidth="2" />
          <rect x="15" y="13" width="34" height="38" rx="2" stroke="#f59e0b" strokeWidth="1.2" strokeDasharray="3 2" />
          {/* Sacred diamond geometry */}
          <polygon points="32,17 44,32 32,47 20,32" stroke="#fde047" strokeWidth="1.8" fill="#7f1d1d" fillOpacity="0.6" />
          {/* Central Unalome sacred spiral & spire */}
          <path d="M32 20 L32 25 M29 27 Q32 24 35 27 Q32 30 29 33 Q32 36 35 39" stroke="#fef08a" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="32" cy="41.5" r="3" stroke="#fef08a" strokeWidth="2" />
          <circle cx="32" cy="18" r="1.5" fill="#fef08a" />
          {/* Corner mystical dots */}
          <circle cx="20" cy="19" r="1.5" fill="#fbbf24" />
          <circle cx="44" cy="19" r="1.5" fill="#fbbf24" />
          <circle cx="20" cy="45" r="1.5" fill="#fbbf24" />
          <circle cx="44" cy="45" r="1.5" fill="#fbbf24" />
        </svg>
      );

    case 'lotus':
      // 6. White Lotus: Eerie glowing moonlight white lotus
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          {/* Dark water ripple */}
          <ellipse cx="32" cy="50" rx="22" ry="5" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.4" opacity="0.7" />
          {/* Outer petals */}
          <path d="M32 46 C18 46, 10 38, 12 28 C19 31, 25 36, 32 46 Z" fill="#cbd5e1" stroke="#f8fafc" strokeWidth="1.4" />
          <path d="M32 46 C46 46, 54 38, 52 28 C45 31, 39 36, 32 46 Z" fill="#cbd5e1" stroke="#f8fafc" strokeWidth="1.4" />
          {/* Mid petals */}
          <path d="M32 46 C20 40, 16 26, 22 17 C27 23, 30 33, 32 46 Z" fill="#e2e8f0" stroke="#ffffff" strokeWidth="1.4" />
          <path d="M32 46 C44 40, 48 26, 42 17 C37 23, 34 33, 32 46 Z" fill="#e2e8f0" stroke="#ffffff" strokeWidth="1.4" />
          {/* Center tall glowing petal */}
          <path d="M32 10 C39 21, 40 35, 32 46 C24 35, 25 21, 32 10 Z" fill="#ffffff" stroke="#bae6fd" strokeWidth="1.6" />
          {/* Moonlight spirit core */}
          <circle cx="32" cy="34" r="3.5" fill="#67e8f9" />
        </svg>
      );

    case 'incense':
      // 7. Incense Sticks: 3 burning sticks in brass urn with glowing red embers & curling smoke
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          {/* Rising spirit smoke wisps */}
          <path d="M22 22 C18 16, 25 13, 21 7" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
          <path d="M32 18 C36 12, 28 9, 33 4" stroke="#e2e8f0" strokeWidth="2.2" strokeLinecap="round" opacity="0.9" />
          <path d="M42 22 C46 16, 39 13, 43 7" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
          {/* 3 sticks */}
          <line x1="25" y1="42" x2="22" y2="23" stroke="#d97706" strokeWidth="3" strokeLinecap="round" />
          <line x1="32" y1="42" x2="32" y2="19" stroke="#f59e0b" strokeWidth="3.2" strokeLinecap="round" />
          <line x1="39" y1="42" x2="42" y2="23" stroke="#d97706" strokeWidth="3" strokeLinecap="round" />
          {/* Glowing crimson embers */}
          <circle cx="22" cy="23" r="2.6" fill="#ef4444" />
          <circle cx="32" cy="19" r="2.8" fill="#f97316" />
          <circle cx="42" cy="23" r="2.6" fill="#ef4444" />
          <circle cx="32" cy="19" r="1.2" fill="#fef08a" />
          {/* Temple urn */}
          <path d="M18 41 H46 L42 54 Q32 58 22 54 Z" fill="#44403c" stroke="#fbbf24" strokeWidth="2" />
          <ellipse cx="32" cy="41" rx="14" ry="3" fill="#78716c" stroke="#fbbf24" strokeWidth="1.4" />
        </svg>
      );

    case 'lantern':
      // 8. Spirit Lantern: Floating dark temple lantern with bright cyan spirit-flame core
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          {/* Hanging hook */}
          <path d="M32 6 V12 M26 12 H38" stroke="#94a3b8" strokeWidth="2.2" strokeLinecap="round" />
          {/* Lantern roof */}
          <path d="M16 20 L32 11 L48 20 Z" fill="#1e293b" stroke="#22d3ee" strokeWidth="1.8" strokeLinejoin="round" />
          {/* Lantern body glass */}
          <path d="M20 20 H44 L41 46 H23 Z" fill="#083344" stroke="#67e8f9" strokeWidth="2" />
          {/* Inner glowing cyan spirit flame */}
          <path d="M32 24 C38 30, 38 40, 32 43 C26 40, 26 30, 32 24 Z" fill="#22d3ee" />
          <path d="M32 29 C35 33, 35 38, 32 40 C29 38, 29 33, 32 29 Z" fill="#ecfeff" />
          {/* Lattice bars */}
          <line x1="27" y1="20" x2="28" y2="46" stroke="#0f172a" strokeWidth="1.5" />
          <line x1="37" y1="20" x2="36" y2="46" stroke="#0f172a" strokeWidth="1.5" />
          {/* Base & tassel */}
          <rect x="21" y="46" width="22" height="4" rx="1.5" fill="#1e293b" stroke="#22d3ee" strokeWidth="1.4" />
          <path d="M32 50 V58 M29 53 L27 57 M35 53 L37 57" stroke="#22d3ee" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case 'mirror':
      // 9. Cursed Mirror: Antique cracked Thai mirror with eerie spectral glow
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          {/* Ornate handle */}
          <rect x="29" y="43" width="6" height="15" rx="3" fill="#92400e" stroke="#fbbf24" strokeWidth="1.6" />
          {/* Ornate Thai crest frame */}
          <path d="M32 5 L36 12 H28 Z" fill="#fbbf24" />
          <ellipse cx="32" cy="28" rx="17" ry="18" fill="#78350f" stroke="#fbbf24" strokeWidth="2.4" />
          {/* Ghostly glass surface */}
          <ellipse cx="32" cy="28" rx="13" ry="14" fill="#0c4a6e" />
          <ellipse cx="32" cy="28" rx="11" ry="12" fill="#38bdf8" opacity="0.32" />
          {/* Jagged glowing cracks */}
          <path d="M23 18 L31 27 L41 21 M31 27 L27 38 M31 27 L39 36" stroke="#e0f2fe" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          {/* Eerie reflected eyes inside glass */}
          <circle cx="27" cy="24" r="1.4" fill="#f43f5e" />
          <circle cx="37" cy="24" r="1.4" fill="#f43f5e" />
        </svg>
      );

    case 'kris':
      // 10. Sacred Kris / Dagger: Wavy Thai exorcism ritual blade (มีดหมอ)
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          {/* Wavy ceremonial blade */}
          <path
            d="M49 10 C42 15, 45 21, 38 25 C32 28, 35 35, 28 38 L22 33 C28 28, 26 22, 33 19 C39 16, 39 11, 49 10 Z"
            fill="#e2e8f0"
            stroke="#38bdf8"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Engraved gold fuller line */}
          <path d="M44 14 C38 19, 36 25, 27 34" stroke="#f59e0b" strokeWidth="1.4" strokeLinecap="round" />
          {/* Gilded crossguard */}
          <path d="M18 30 L32 44 L28 47 L15 34 Z" fill="#f59e0b" stroke="#fef08a" strokeWidth="1.5" />
          {/* Carved dark wood hilt */}
          <path d="M22 41 L12 51 C10 53, 13 56, 15 54 L25 44 Z" fill="#7c2d12" stroke="#fbbf24" strokeWidth="1.6" />
          {/* Pommel ruby */}
          <circle cx="13" cy="52" r="2.2" fill="#ef4444" />
        </svg>
      );

    case 'betel':
      // 11. Betel Nut Offering: Deep-crimson betel nut & emerald leaf on brass offering plate
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          {/* Emerald betel leaves */}
          <path d="M32 40 C16 38, 11 25, 19 15 C28 19, 32 29, 32 40 Z" fill="#059669" stroke="#6ee7b7" strokeWidth="1.6" />
          <path d="M32 40 C48 38, 53 25, 45 15 C36 19, 32 29, 32 40 Z" fill="#10b981" stroke="#6ee7b7" strokeWidth="1.6" />
          <path d="M21 20 L29 33 M43 20 L35 33" stroke="#a7f3d0" strokeWidth="1.2" />
          {/* Crimson betel nuts */}
          <circle cx="27" cy="34" r="7.5" fill="#9f1239" stroke="#fb7185" strokeWidth="1.6" />
          <circle cx="37" cy="34" r="7.5" fill="#be123c" stroke="#fda4af" strokeWidth="1.6" />
          <circle cx="32" cy="27" r="7" fill="#e11d48" stroke="#fecdd3" strokeWidth="1.6" />
          {/* Traditional lime-paste white swirl */}
          <circle cx="32" cy="26" r="2.4" fill="#fef3c7" />
          {/* Brass offering tray (Phan) */}
          <path d="M14 43 H50 L44 50 H20 Z" fill="#d97706" stroke="#fde047" strokeWidth="1.6" />
          <path d="M27 50 L24 56 H40 L37 50 Z" fill="#b45309" stroke="#fbbf24" strokeWidth="1.4" />
        </svg>
      );

    case 'crow':
      // 12. Crow / Midnight Owl: Ominous dark bird with piercing glowing red eyes & blood moon
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          {/* Blood-tinted crescent moon */}
          <path d="M44 10 A14 14 0 1 0 54 28 A11 11 0 1 1 44 10 Z" fill="#fca5a5" opacity="0.8" />
          {/* Perched dark owl/crow silhouette */}
          <path
            d="M20 21 L24 14 L29 19 H35 L40 14 L44 21 C47 28, 46 42, 41 51 L32 56 L23 51 C18 42, 17 28, 20 21 Z"
            fill="#1e1b4b"
            stroke="#94a3b8"
            strokeWidth="1.8"
          />
          {/* Wing feathers */}
          <path d="M21 31 Q26 40 24 49 M43 31 Q38 40 40 49" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
          {/* Piercing glowing red eyes */}
          <circle cx="26.5" cy="26" r="3.4" fill="#ef4444" className="animate-spirit-glint" />
          <circle cx="37.5" cy="26" r="3.4" fill="#ef4444" className="animate-spirit-glint" />
          <circle cx="26.5" cy="26" r="1.4" fill="#fef08a" />
          <circle cx="37.5" cy="26" r="1.4" fill="#fef08a" />
          {/* Sharp hooked beak */}
          <polygon points="32,29 29,34 32,37 35,34" fill="#fbbf24" />
        </svg>
      );
  }
};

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
          {/* Cork & neck */}
          <rect x="20" y="6" width="8" height="5" rx="1.5" fill="#b45309" stroke="#fde047" strokeWidth="1.2" />
          <rect x="19" y="11" width="10" height="5" rx="1" fill="#065f46" stroke="#6ee7b7" strokeWidth="1.5" />
          {/* Emerald glass bulb */}
          <path
            d="M19 16 L12 25 C10 29, 11 39, 18 41 H30 C37 39, 38 29, 36 25 L29 16 Z"
            fill="#022c22"
            stroke="#34d399"
            strokeWidth="2.2"
          />
          {/* Glowing green herbal elixir */}
          <path
            d="M13.5 28 C16 26, 20 29, 24 27.5 C28 26, 32 28.5, 34.5 28 C35.5 34, 33 38.5, 29 39.5 H19 C15 38.5, 12.5 34, 13.5 28 Z"
            fill="#10b981"
          />
          {/* Sacred leaf / sparkle */}
          <circle cx="20" cy="33" r="1.6" fill="#a7f3d0" />
          <circle cx="27" cy="35" r="1.2" fill="#ecfdf5" />
          <path d="M16 23 L19 19" stroke="#a7f3d0" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
        </svg>
      );

    case 'highPotion':
      // Purple border royal high potion (+3 Hearts)
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          {/* Crown stopper */}
          <path d="M19 6 L22 10 L24 5 L26 10 L29 6 L28 11 H20 Z" fill="#facc15" />
          <rect x="19" y="11" width="10" height="5" rx="1" fill="#4c1d95" stroke="#d8b4fe" strokeWidth="1.5" />
          {/* Ornate crystal body */}
          <path
            d="M19 16 L10 26 L16 41 H32 L38 26 L29 16 Z"
            fill="#1e1038"
            stroke="#c084fc"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Luminous violet elixir */}
          <path
            d="M12.5 27 C17 25, 21 28, 24 26.5 C27 25, 31 28, 35.5 27 L31 39 H17 Z"
            fill="#9333ea"
          />
          {/* Golden crescent emblem inside */}
          <path
            d="M25.5 28 A4.5 4.5 0 1 0 28.5 35.5 A3.5 3.5 0 1 1 25.5 28 Z"
            fill="#fde047"
          />
          <circle cx="19" cy="31" r="1.4" fill="#e9d5ff" />
        </svg>
      );
  }
};
