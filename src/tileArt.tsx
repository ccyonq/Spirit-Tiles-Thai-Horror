import React from 'react';
import cuteShrineMenuImg from './assets/images/cute_thai_shrine_menu_1796364563421.jpg';
import cuteBoardBgImg from './assets/images/cute_thai_board_bg_1796364565784.jpg';
import cuteKrasueHeroImg from './assets/images/cute_krasue_hero_1796364566792.jpg';
import cutePhitakhonHeroImg from './assets/images/cute_phitakhon_hero_1796364567183.jpg';
import cuteSkullCandleImg from './assets/images/cute_skull_candle_1796364568193.jpg';
import tileShadowHandImg from './assets/images/tile_shadow_hand.jpg';
import cuteItemRewindImg from './assets/images/cute_item_rewind_1796366418335.jpg';
import cuteItemShuffleImg from './assets/images/cute_item_shuffle_1796366420527.jpg';
import cuteItemThirdEyeImg from './assets/images/cute_item_thirdeye_1796366420705.jpg';
import cuteItemPocketImg from './assets/images/cute_item_pocket_1796366422883.jpg';
import cuteItemPotionImg from './assets/images/cute_item_potion_1796366422389.jpg';
import cuteItemHighPotionImg from './assets/images/cute_item_high_potion_1796366425042.jpg';

export const HORROR_MENU_BACKDROP_IMG = cuteShrineMenuImg;
export const HORROR_BOARD_BACKDROP_IMG = cuteBoardBgImg;
export const CUTE_KRASUE_HERO_IMG = cuteKrasueHeroImg;
export const CUTE_PHITAKHON_HERO_IMG = cutePhitakhonHeroImg;
export const SKULL_CANDLE_IMG = cuteSkullCandleImg;
export const SHADOW_HAND_IMG = tileShadowHandImg;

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

export const TILE_ACCENT_COLORS: Record<
  TileType,
  { rim: string; glow: string; particle: string; bgTop: string; bgBottom: string; edgeBottom: string }
> = {
  krasue: {
    rim: '#10b981',
    glow: 'rgba(16, 185, 129, 0.45)',
    particle: '#6ee7b7',
    bgTop: '#ecfdf5',
    bgBottom: '#a7f3d0',
    edgeBottom: '#065f46',
  },
  phitakhon: {
    rim: '#9333ea',
    glow: 'rgba(168, 85, 247, 0.46)',
    particle: '#d8b4fe',
    bgTop: '#f5f3ff',
    bgBottom: '#d8b4fe',
    edgeBottom: '#581c87',
  },
  kuman: {
    rim: '#d97706',
    glow: 'rgba(250, 204, 21, 0.48)',
    particle: '#fde047',
    bgTop: '#fefce8',
    bgBottom: '#fde047',
    edgeBottom: '#92400e',
  },
  sanphraphum: {
    rim: '#ea580c',
    glow: 'rgba(249, 115, 22, 0.46)',
    particle: '#fdba74',
    bgTop: '#fff7ed',
    bgBottom: '#fdba74',
    edgeBottom: '#9a3412',
  },
  yant: {
    rim: '#a16207',
    glow: 'rgba(217, 119, 6, 0.42)',
    particle: '#fde68a',
    bgTop: '#fef9e7',
    bgBottom: '#e7cfa5',
    edgeBottom: '#6b4214',
  },
  lotus: {
    rim: '#db2777',
    glow: 'rgba(236, 72, 153, 0.48)',
    particle: '#f9a8d4',
    bgTop: '#fdf2f8',
    bgBottom: '#f9a8d4',
    edgeBottom: '#831843',
  },
  incense: {
    rim: '#e11d48',
    glow: 'rgba(244, 63, 94, 0.48)',
    particle: '#fda4af',
    bgTop: '#fff1f2',
    bgBottom: '#fda4af',
    edgeBottom: '#881337',
  },
  lantern: {
    rim: '#0891b2',
    glow: 'rgba(6, 182, 212, 0.48)',
    particle: '#67e8f9',
    bgTop: '#ecfeff',
    bgBottom: '#67e8f9',
    edgeBottom: '#155e75',
  },
  mirror: {
    rim: '#2563eb',
    glow: 'rgba(59, 130, 246, 0.48)',
    particle: '#93c5fd',
    bgTop: '#eff6ff',
    bgBottom: '#93c5fd',
    edgeBottom: '#1e3a8a',
  },
  kris: {
    rim: '#64748b',
    glow: 'rgba(148, 163, 184, 0.44)',
    particle: '#e2e8f0',
    bgTop: '#f8fafc',
    bgBottom: '#cbd5e1',
    edgeBottom: '#334155',
  },
  betel: {
    rim: '#15803d',
    glow: 'rgba(34, 197, 94, 0.46)',
    particle: '#86efac',
    bgTop: '#f0fdf4',
    bgBottom: '#86efac',
    edgeBottom: '#14532d',
  },
  crow: {
    rim: '#f43f5e',
    glow: 'rgba(244, 63, 94, 0.52)',
    particle: '#fb7185',
    bgTop: '#2b133d',
    bgBottom: '#140821',
    edgeBottom: '#4c0519',
  },
};

const TILE_ALT_LABELS: Record<TileType, string> = {
  krasue: 'Cute chibi Krasue ghost girl with glowing mint spirit wisps',
  phitakhon: 'Cute chibi Phi Ta Khon festival mask with curled gold horns',
  kuman: 'Cute chibi golden Kuman Thong spirit child with jasmine topknot',
  sanphraphum: 'Cute miniature haunted Thai spirit house with peeking ghost',
  yant: 'Cute sacred Thai Yant parchment scroll with bold crimson seal',
  lotus: 'Cute luminous magenta blooming Thai lotus flower',
  incense: 'Cute trio of red Thai ritual candles with golden flames',
  lantern: 'Cute glowing cyan Thai spirit paper lantern with gold tassels',
  mirror: 'Cute tilted cobalt handheld haunted moon mirror',
  kris: 'Cute diagonal silver Thai Kris ritual dagger with golden guard',
  betel: 'Cute glossy green heart-shaped betel leaf with crimson betel nuts',
  crow: 'Cute black midnight graveyard crow silhouetted against a giant red moon',
};

/** High-contrast cute dark-fantasy chibi Thai horror vector art engineered for instant silhouette & color recognition */
const ChibiSpiritSvg: React.FC<{ type: TileType }> = ({ type }) => {
  switch (type) {
    /* 1. KRASUE — Mint card · Dark midnight bob hair + ghostly mint head + floating heart below */
    case 'krasue':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
          {/* Vibrant swirling emerald flame aura */}
          <path
            d="M11 40 C6 30, 12 20, 17 14 C14 25, 16 32, 21 38 C17 45, 21 54, 32 59 C43 54, 47 45, 43 38 C48 32, 50 25, 47 14 C52 20, 58 30, 53 40 C50 48, 43 58, 32 61 C21 58, 14 48, 11 40 Z"
            fill="#10b981"
            opacity="0.4"
          />
          {/* Floating pastel heart & spectral wisps underneath */}
          <path
            d="M26 44 C24 50, 24 55, 28 58 M32 45 V59 M38 44 C40 50, 40 55, 36 58"
            stroke="#059669"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M32 49 C32 46, 27 45, 27 48.2 C27 51, 32 54, 32 54 C32 54, 37 51, 37 48.2 C37 45, 32 46, 32 49 Z"
            fill="#f43f5e"
            stroke="#160a24"
            strokeWidth="2"
          />
          {/* Bold midnight-navy bob hair */}
          <path
            d="M11 33 C9 17, 19 8, 32 8 C45 8, 55 17, 53 33 C52 41, 47 45, 43 44 L21 44 C17 45, 12 41, 11 33 Z"
            fill="#172554"
            stroke="#0f071c"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Pale glowing mint face */}
          <ellipse
            cx="32"
            cy="31"
            rx="15"
            ry="13.5"
            fill="#f0fdf4"
            stroke="#0f071c"
            strokeWidth="2.4"
          />
          {/* Bangs */}
          <path
            d="M17 27 C18.5 15, 25 12, 32 12 C39 12, 45.5 15, 47 27 C42 24.5, 39 21, 36 25 C34 20.5, 30 20.5, 28 25 C25 21, 22 24.5, 17 27 Z"
            fill="#1e3a8a"
            stroke="#0f071c"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Bright hot-pink lotus hairclip */}
          <path
            d="M42 17 C43 11, 48 11, 48 16 C53 14, 54 19, 49 21 C50 25, 45 25, 43 21 Z"
            fill="#ec4899"
            stroke="#0f071c"
            strokeWidth="1.8"
          />
          <circle cx="46" cy="18" r="1.8" fill="#fde047" />
          {/* Big sparkling emerald eyes */}
          <circle cx="25.5" cy="31.5" r="4.3" fill="#064e3b" />
          <circle cx="38.5" cy="31.5" r="4.3" fill="#064e3b" />
          <circle cx="25.5" cy="32.3" r="2.7" fill="#34d399" />
          <circle cx="38.5" cy="32.3" r="2.7" fill="#34d399" />
          <circle cx="24" cy="29.8" r="1.6" fill="#ffffff" />
          <circle cx="37" cy="29.8" r="1.6" fill="#ffffff" />
          {/* Cute fangs smile */}
          <path d="M28 36.5 Q32 40 36 36.5" stroke="#0f071c" strokeWidth="2" strokeLinecap="round" />
          <polygon points="29.2,37.2 31,37.3 30,39.6" fill="#ffffff" />
          <polygon points="34.8,37.2 33,37.3 34,39.6" fill="#ffffff" />
        </svg>
      );

    /* 2. PHI TA KHON — Vivid Purple card · Tall V-mask + WIDE dramatic curled golden horns */
    case 'phitakhon':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
          {/* HUGE dramatic curved golden horns spanning full width */}
          <path
            d="M21 20 C9 19, 3 9, 10 5 C15 3, 21 9, 25 15"
            fill="#f59e0b"
            stroke="#1a092e"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M43 20 C55 19, 61 9, 54 5 C49 3, 43 9, 39 15"
            fill="#f59e0b"
            stroke="#1a092e"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Jagged purple-magenta patchwork collar */}
          <path
            d="M15 47 L22 59 L32 52 L42 59 L49 47 Z"
            fill="#7e22ce"
            stroke="#1a092e"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <circle cx="22" cy="58.5" r="2.6" fill="#fde047" stroke="#1a092e" strokeWidth="1.5" />
          <circle cx="42" cy="58.5" r="2.6" fill="#fde047" stroke="#1a092e" strokeWidth="1.5" />
          {/* Tall pointed white Phi Ta Khon mask */}
          <path
            d="M18 24 C18 13, 25 10, 32 10 C39 10, 46 13, 46 24 C46 39, 40 50, 32 53 C24 50, 18 39, 18 24 Z"
            fill="#ffffff"
            stroke="#1a092e"
            strokeWidth="2.8"
          />
          {/* Bold purple painted forehead motif */}
          <polygon points="32,12 37,19 32,24 27,19" fill="#9333ea" />
          <circle cx="32" cy="18.5" r="1.6" fill="#fde047" />
          {/* Big playful purple eyes */}
          <circle cx="25" cy="30" r="4.4" fill="#3b0764" />
          <circle cx="39" cy="30" r="4.4" fill="#3b0764" />
          <circle cx="25" cy="30.6" r="2.3" fill="#c084fc" />
          <circle cx="39" cy="30.6" r="2.3" fill="#c084fc" />
          <circle cx="23.6" cy="28.6" r="1.5" fill="#ffffff" />
          <circle cx="37.6" cy="28.6" r="1.5" fill="#ffffff" />
          {/* Distinct long painted Thai mask nose */}
          <path
            d="M32 32 L35 39 H29 Z"
            fill="#a855f7"
            stroke="#1a092e"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Wide cheeky grin */}
          <path d="M24 43 Q32 49 40 43" stroke="#1a092e" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    /* 3. KUMAN THONG — Sunny Yellow card · Golden child with tall black topknot bun + bright red sash */
    case 'kuman':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
          {/* Tall distinct black Thai topknot hair bun (Juk) */}
          <circle cx="32" cy="12" r="7.5" fill="#1e1b2e" stroke="#160a1e" strokeWidth="2.6" />
          {/* White jasmine wreath around bun */}
          <path d="M23 16.5 Q32 21 41 16.5" stroke="#ffffff" strokeWidth="4.2" strokeLinecap="round" />
          <circle cx="26" cy="17.6" r="1.6" fill="#ef4444" />
          <circle cx="32" cy="18.6" r="1.7" fill="#f59e0b" />
          <circle cx="38" cy="17.6" r="1.6" fill="#ef4444" />
          {/* Plump golden robe body with bold red diagonal sash */}
          <path
            d="M19 45 C19 41, 45 41, 45 45 L47 58 C47 60, 17 60, 17 58 Z"
            fill="#f59e0b"
            stroke="#160a1e"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path d="M21 45 L44 57" stroke="#dc2626" strokeWidth="5.2" strokeLinecap="round" />
          {/* Chubby warm-gold face */}
          <circle cx="32" cy="32.5" r="14" fill="#fef08a" stroke="#160a1e" strokeWidth="2.6" />
          <circle cx="17.5" cy="32.5" r="3.4" fill="#fbbf24" stroke="#160a1e" strokeWidth="2" />
          <circle cx="46.5" cy="32.5" r="3.4" fill="#fbbf24" stroke="#160a1e" strokeWidth="2" />
          {/* Happy bright eyes */}
          <circle cx="26.5" cy="31.5" r="3.6" fill="#2e1810" />
          <circle cx="37.5" cy="31.5" r="3.6" fill="#2e1810" />
          <circle cx="25.3" cy="30.2" r="1.4" fill="#ffffff" />
          <circle cx="36.3" cy="30.2" r="1.4" fill="#ffffff" />
          <ellipse cx="21.5" cy="35.8" rx="2.8" ry="1.6" fill="#fb7185" opacity="0.75" />
          <ellipse cx="42.5" cy="35.8" rx="2.8" ry="1.6" fill="#fb7185" opacity="0.75" />
          <path d="M28.5 36.8 Q32 40 35.5 36.8" stroke="#2e1810" strokeWidth="2.1" strokeLinecap="round" />
          {/* Iconic bright red soda offering bottle on right */}
          <rect x="46" y="43" width="8" height="14" rx="3" fill="#ef4444" stroke="#160a1e" strokeWidth="2" />
          <path d="M50 43 L54 37" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    /* 4. SAN PHRA PHUM — Bright Orange card · Sharp architectural triangular Thai spirit house */
    case 'sanphraphum':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
          {/* Pedestal pillar */}
          <rect x="26" y="46" width="12" height="13" rx="2" fill="#9a3412" stroke="#1a0d16" strokeWidth="2.4" />
          <rect x="13" y="44" width="38" height="6" rx="2.5" fill="#fbbf24" stroke="#1a0d16" strokeWidth="2.4" />
          {/* Shrine room */}
          <rect x="17" y="27" width="30" height="18" rx="2" fill="#7c2d12" stroke="#1a0d16" strokeWidth="2.5" />
          {/* Bright glowing arched sanctuary doorway */}
          <path d="M24 45 V33 C24 28.5, 40 28.5, 40 33 V45 Z" fill="#fef08a" stroke="#f59e0b" strokeWidth="2" />
          {/* Tiny cute white ghost peeking inside doorway */}
          <path d="M27.5 44 V36.5 C27.5 33.2, 36.5 33.2, 36.5 36.5 V44 Z" fill="#ffffff" stroke="#1a0d16" strokeWidth="1.8" />
          <circle cx="30.2" cy="37.8" r="1.2" fill="#1a0d16" />
          <circle cx="33.8" cy="37.8" r="1.2" fill="#1a0d16" />
          {/* HUGE unmistakable sharp orange Thai gabled triangle roof */}
          <path
            d="M7 29 L32 8 L57 29 L48 30 L32 16 L16 30 Z"
            fill="#ea580c"
            stroke="#1a0d16"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          {/* Tall golden spire */}
          <path d="M32 3 L36 11 L32 14 L28 11 Z" fill="#facc15" stroke="#1a0d16" strokeWidth="2" />
          {/* Hanging marigold beads */}
          <circle cx="15" cy="33" r="2.6" fill="#facc15" stroke="#1a0d16" strokeWidth="1.5" />
          <circle cx="15" cy="38" r="2.4" fill="#fb923c" stroke="#1a0d16" strokeWidth="1.5" />
          <circle cx="49" cy="33" r="2.6" fill="#facc15" stroke="#1a0d16" strokeWidth="1.5" />
          <circle cx="49" cy="38" r="2.4" fill="#fb923c" stroke="#1a0d16" strokeWidth="1.5" />
        </svg>
      );

    /* 5. YANT SCROLL — Warm Parchment card · Bold graphic rectangular scroll with dark wooden rods & red rune (NO face!) */
    case 'yant':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
          {/* Wide parchment rectangle */}
          <rect
            x="14"
            y="10"
            width="36"
            height="44"
            rx="4"
            fill="#fffbeb"
            stroke="#291509"
            strokeWidth="2.8"
          />
          {/* Thick dark teak scroll rollers top & bottom */}
          <rect x="8" y="7" width="48" height="8" rx="4" fill="#78350f" stroke="#291509" strokeWidth="2.4" />
          <rect x="8" y="49" width="48" height="8" rx="4" fill="#78350f" stroke="#291509" strokeWidth="2.4" />
          {/* Golden end-caps on rollers */}
          <circle cx="12" cy="11" r="2.2" fill="#fbbf24" />
          <circle cx="52" cy="11" r="2.2" fill="#fbbf24" />
          <circle cx="12" cy="53" r="2.2" fill="#fbbf24" />
          <circle cx="52" cy="53" r="2.2" fill="#fbbf24" />
          {/* Bold unmistakable crimson Thai sacred Yant geometric sigil */}
          <polygon
            points="32,19 45,32 32,45 19,32"
            fill="#ffe4e6"
            stroke="#be123c"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="32" r="6" fill="#be123c" />
          <circle cx="32" cy="32" r="2.4" fill="#fef3c7" />
          {/* Four cardinal sacred dots */}
          <circle cx="20" cy="21" r="2.2" fill="#be123c" />
          <circle cx="44" cy="21" r="2.2" fill="#be123c" />
          <circle cx="20" cy="43" r="2.2" fill="#be123c" />
          <circle cx="44" cy="43" r="2.2" fill="#be123c" />
        </svg>
      );

    /* 6. LOTUS — Hot Pink card · Wide blooming 5-petal magenta flower filling the whole tile */
    case 'lotus':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
          {/* Dark emerald lily pad base */}
          <ellipse cx="32" cy="52" rx="25" ry="7" fill="#047857" stroke="#160a1e" strokeWidth="2.5" />
          {/* Wide outer hot-pink petals */}
          <path
            d="M32 8 C42 18, 45 34, 32 48 C19 34, 22 18, 32 8 Z"
            fill="#ec4899"
            stroke="#160a1e"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M10 20 C22 19, 31 32, 31 48 C17 46, 8 34, 10 20 Z"
            fill="#db2777"
            stroke="#160a1e"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M54 20 C42 19, 33 32, 33 48 C47 46, 56 34, 54 20 Z"
            fill="#db2777"
            stroke="#160a1e"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          {/* Front bright pastel-pink blooming petals */}
          <path
            d="M6 38 C16 33, 27 39, 30 50 C18 52, 9 47, 6 38 Z"
            fill="#f9a8d4"
            stroke="#160a1e"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M58 38 C48 33, 37 39, 34 50 C46 52, 55 47, 58 38 Z"
            fill="#f9a8d4"
            stroke="#160a1e"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Bright sunny-yellow lotus heart center */}
          <circle cx="32" cy="38" r="9.5" fill="#fde047" stroke="#160a1e" strokeWidth="2.4" />
          <path d="M27.5 37.5 Q29.2 35 31 37.5 M33 37.5 Q34.8 35 36.5 37.5" stroke="#831843" strokeWidth="2" strokeLinecap="round" />
          <path d="M30.2 41 Q32 42.6 33.8 41" stroke="#831843" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    /* 7. INCENSE CANDLES — Crimson-Rose card · Three bold vertical red candles + 3 bright flames (trident silhouette!) */
    case 'incense':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
          {/* Left bright red candle */}
          <rect x="10" y="28" width="13" height="25" rx="3.5" fill="#e11d48" stroke="#1a0710" strokeWidth="2.5" />
          <path d="M16.5 15 C20.5 20, 20.5 26, 16.5 26 C12.5 26, 12.5 20, 16.5 15 Z" fill="#f97316" stroke="#1a0710" strokeWidth="2" />
          <path d="M16.5 19 C18 21.5, 18 24.5, 16.5 24.5 C15 24.5, 15 21.5, 16.5 19 Z" fill="#fef08a" />

          {/* Right bright red candle */}
          <rect x="41" y="28" width="13" height="25" rx="3.5" fill="#e11d48" stroke="#1a0710" strokeWidth="2.5" />
          <path d="M47.5 15 C51.5 20, 51.5 26, 47.5 26 C43.5 26, 43.5 20, 47.5 15 Z" fill="#f97316" stroke="#1a0710" strokeWidth="2" />
          <path d="M47.5 19 C49 21.5, 49 24.5, 47.5 24.5 C46 24.5, 46 21.5, 47.5 19 Z" fill="#fef08a" />

          {/* Tall center hero red candle */}
          <rect x="24" y="21" width="16" height="32" rx="4" fill="#be123c" stroke="#1a0710" strokeWidth="2.6" />
          {/* Dripping cream wax top */}
          <path
            d="M24 25 C24 21, 40 21, 40 25 L40 29 C38 29, 37 26, 35 28 C33 29, 33 33, 31 33 C29 33, 29 28, 26 29 C25 29, 24 30, 24 28 Z"
            fill="#fff1f2"
            stroke="#1a0710"
            strokeWidth="1.8"
          />
          {/* Big bright golden-orange center flame */}
          <path d="M32 6 C37.5 12, 37.5 19, 32 19 C26.5 19, 26.5 12, 32 6 Z" fill="#f59e0b" stroke="#1a0710" strokeWidth="2.2" />
          <path d="M32 10.5 C34.5 13.5, 34.5 17.5, 32 17.5 C29.5 17.5, 29.5 13.5, 32 10.5 Z" fill="#fef08a" />

          {/* Golden Thai offering dish */}
          <path d="M8 52 H56 L50 59 H14 Z" fill="#f59e0b" stroke="#1a0710" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      );

    /* 8. SPIRIT LANTERN — Electric Cyan card · Tall glowing hanging Lanna paper lantern with black caps & gold tassels */
    case 'lantern':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
          {/* Top hanging cord */}
          <line x1="32" y1="3" x2="32" y2="10" stroke="#0e7490" strokeWidth="3" strokeLinecap="round" />
          {/* Long hanging golden tassels */}
          <path d="M26 49 L23 60 M32 50 L32 61 M38 49 L41 60" stroke="#d97706" strokeWidth="3" strokeLinecap="round" />
          {/* Tall plump glowing cyan lantern */}
          <rect x="14" y="13" width="36" height="34" rx="15" fill="#06b6d4" stroke="#082f49" strokeWidth="2.8" />
          {/* Bright inner glow */}
          <ellipse cx="32" cy="30" rx="11" ry="15" fill="#a5f3fc" opacity="0.85" />
          <ellipse cx="32" cy="30" rx="11" ry="15" stroke="#0891b2" strokeWidth="2" />
          {/* Bold dark-wood & gold lantern caps */}
          <rect x="20" y="9" width="24" height="6.5" rx="3" fill="#0f172a" stroke="#facc15" strokeWidth="2" />
          <rect x="21" y="45" width="22" height="6" rx="2.8" fill="#0f172a" stroke="#facc15" strokeWidth="2" />
          {/* Cute glowing spirit eyes inside */}
          <circle cx="26.5" cy="29.5" r="3.2" fill="#082f49" />
          <circle cx="37.5" cy="29.5" r="3.2" fill="#082f49" />
          <circle cx="25.5" cy="28.4" r="1.2" fill="#ffffff" />
          <circle cx="36.5" cy="28.4" r="1.2" fill="#ffffff" />
          <circle cx="32" cy="34.5" r="2" fill="#082f49" />
        </svg>
      );

    /* 9. HAUNTED MIRROR — Royal Blue card · Tilted diagonal handheld ornate oval mirror with gleaming glass */
    case 'mirror':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
          <g transform="rotate(24 32 32)">
            {/* Long handheld mirror handle */}
            <rect x="27.5" y="43" width="9" height="17" rx="4.5" fill="#1e3a8a" stroke="#0f172a" strokeWidth="2.6" />
            <circle cx="32" cy="56" r="2.6" fill="#fbbf24" />
            {/* Thick royal-blue & gold oval frame */}
            <ellipse cx="32" cy="26" rx="18" ry="20" fill="#2563eb" stroke="#0f172a" strokeWidth="2.8" />
            <ellipse cx="32" cy="26" rx="13.5" ry="15.5" fill="#dbeafe" stroke="#fbbf24" strokeWidth="2.2" />
            {/* Crisp diagonal white glass reflection bars */}
            <path d="M22 18 L32 12 M20 26 L38 15" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" />
            {/* Dramatic mystic lightning crack */}
            <path
              d="M42 19 L34 26 L39 31 L31 39"
              stroke="#1e3a8a"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Top diamond crown gem */}
            <polygon points="32,2 37,8 32,12 27,8" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.8" />
          </g>
        </svg>
      );

    /* 10. KRIS DAGGER — Cool Silver-Grey card · Bold diagonal wavy blade corner-to-corner (NO face!) */
    case 'kris':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
          {/* Bold dark-outlined diagonal wavy Thai Kris steel blade */}
          <path
            d="M55 8 C52 17, 45 19, 42 26 C39 33, 32 34, 29 40 L20 33 C23 27, 30 25, 33 18 C36 12, 45 8, 55 8 Z"
            fill="#64748b"
            stroke="#0f172a"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Gleaming bright-white blade ridge */}
          <path
            d="M50 12 C44 16, 40 21, 36 27 C32 32, 29 35, 25 37"
            stroke="#f8fafc"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          {/* Wide ornate golden crossguard */}
          <path
            d="M14 31 L33 48 L28 53 L9 36 Z"
            fill="#f59e0b"
            stroke="#0f172a"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          {/* Curved dark-wood Kris pistol-grip hilt */}
          <path
            d="M17 44 C11 49, 7 53, 12 57 C16 60, 21 55, 23 50 Z"
            fill="#451a03"
            stroke="#0f172a"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Crisp metallic sparkles */}
          <path d="M16 14 L18 9 L20 14 L25 16 L20 18 L18 23 L16 18 L11 16 Z" fill="#334155" />
          <path d="M48 41 L49.5 37 L51 41 L55 42.5 L51 44 L49.5 48 L48 44 L44 42.5 Z" fill="#f59e0b" />
        </svg>
      );

    /* 11. BETEL LEAF & NUTS — Bright Forest-Green card · Giant lush heart leaf + 2 bright red-orange nuts */
    case 'betel':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
          {/* Giant unmistakable bright emerald heart-shaped Thai betel leaf */}
          <path
            d="M32 54 C10 48, 6 24, 18 14 C24 9, 30 14, 32 20 C34 14, 40 9, 46 14 C58 24, 54 48, 32 54 Z"
            fill="#16a34a"
            stroke="#052e16"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Bright leaf veins */}
          <path
            d="M32 20 V50 M22 22 L32 34 M42 22 L32 34"
            stroke="#86efac"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Two bold bright crimson-red smiling betel nuts popping off the green leaf */}
          <circle cx="24" cy="44" r="9.5" fill="#dc2626" stroke="#052e16" strokeWidth="2.5" />
          <circle cx="21.5" cy="43" r="1.6" fill="#ffffff" />
          <circle cx="26.5" cy="43" r="1.6" fill="#ffffff" />
          <path d="M22.5 46.5 Q24 48.2 25.5 46.5" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />

          <circle cx="41" cy="45" r="9" fill="#ea580c" stroke="#052e16" strokeWidth="2.5" />
          <circle cx="38.5" cy="44" r="1.5" fill="#ffffff" />
          <circle cx="43.5" cy="44" r="1.5" fill="#ffffff" />
          <path d="M39.5 47.2 Q41 48.8 42.5 47.2" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    /* 12. GRAVEYARD CROW — ONLY Dark Midnight card · HUGE bright red moon + sharp jet-black crow profile! */
    case 'crow':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
          {/* HUGE unmistakable crimson-rose full moon filling upper half */}
          <circle cx="34" cy="27" r="21" fill="#f43f5e" />
          <circle cx="34" cy="27" r="16.5" fill="#fb7185" opacity="0.55" />
          {/* Dark branch */}
          <path d="M8 53 Q32 49 56 54" stroke="#7c2d12" strokeWidth="3.6" strokeLinecap="round" />
          {/* Distinct side-profile cute plump jet-black crow facing right */}
          <path
            d="M15 49 L9 54 L19 52 C26 53, 39 50, 42 40 C44 33, 40 24, 34 22 C28 20, 22 25, 21 32 C17 36, 15 43, 15 49 Z"
            fill="#090512"
            stroke="#e2e8f0"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Sharp bright-yellow pointed beak facing right */}
          <polygon points="40,26 54,30 41,34" fill="#facc15" stroke="#090512" strokeWidth="1.8" strokeLinejoin="round" />
          {/* Big bright glowing golden eye */}
          <circle cx="35" cy="29" r="4" fill="#fde047" />
          <circle cx="36" cy="29" r="2" fill="#090512" />
          <circle cx="34.5" cy="27.8" r="1.1" fill="#ffffff" />
          {/* Little gold bird feet */}
          <path d="M28 50 V55 M35 49 V54" stroke="#facc15" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
  }
};

interface TileIconProps {
  type: TileType;
  className?: string;
}

export const TileIcon: React.FC<TileIconProps> = React.memo(
  ({ type, className = 'w-full h-full' }) => {
    const accent = TILE_ACCENT_COLORS[type];
    return (
      <div
        role="img"
        aria-label={TILE_ALT_LABELS[type]}
        className={`relative overflow-hidden rounded-[inherit] select-none flex items-center justify-center ${className}`}
        style={{
          background: `linear-gradient(180deg, ${accent.bgTop} 0%, ${accent.bgBottom} 100%)`,
        }}
      >
        {/* Crisp glossy enamel top highlight */}
        <div
          className="pointer-events-none absolute inset-x-1 top-0.5 h-2 rounded-full opacity-45"
          style={{
            background: 'linear-gradient(180deg, rgba(255,255,255,0.9), transparent)',
          }}
        />
        <div className="relative z-10 w-[94%] h-[94%] flex items-center justify-center pointer-events-none select-none">
          <ChibiSpiritSvg type={type} />
        </div>
      </div>
    );
  }
);

/** Adorable peeking shadow-spirit cover for shrouded mystery tiles */
export const ShadowSpiritFace: React.FC<{ className?: string }> = React.memo(
  ({ className = 'w-full h-full' }) => (
    <div
      className={`relative overflow-hidden rounded-[inherit] flex items-center justify-center select-none ${className}`}
      style={{
        background: 'radial-gradient(circle at 50% 40%, #2a1842 0%, #11091f 75%, #090412 100%)',
      }}
    >
      <svg viewBox="0 0 64 64" className="w-[88%] h-[88%]" fill="none" aria-hidden="true">
        {/* Soft ghostly shadow puff */}
        <path
          d="M14 40 C12 24, 21 15, 32 15 C43 15, 52 24, 50 40 C50 48, 45 50, 41 47 C38 51, 34 51, 32 47 C30 51, 26 51, 23 47 C19 50, 14 48, 14 40 Z"
          fill="#1b0f2e"
          stroke="#c084fc"
          strokeWidth="1.8"
          strokeOpacity="0.65"
        />
        {/* Peeking glowing moonbeam eyes */}
        <circle cx="25.5" cy="31" r="4" fill="#e9d5ff" />
        <circle cx="38.5" cy="31" r="4" fill="#e9d5ff" />
        <circle cx="26" cy="31.3" r="1.8" fill="#2e1065" />
        <circle cx="39" cy="31.3" r="1.8" fill="#2e1065" />
        <circle cx="24.5" cy="29.8" r="1.1" fill="#ffffff" />
        <circle cx="37.5" cy="29.8" r="1.1" fill="#ffffff" />
        {/* Tiny shy blush */}
        <ellipse cx="20.5" cy="35.5" rx="2" ry="1.1" fill="#f472b6" opacity="0.55" />
        <ellipse cx="43.5" cy="35.5" rx="2" ry="1.1" fill="#f472b6" opacity="0.55" />
        {/* Tiny floating mystery sparkles */}
        <circle cx="15" cy="16" r="1.4" fill="#d8b4fe" opacity="0.8" />
        <circle cx="50" cy="18" r="1.3" fill="#fde047" opacity="0.8" />
      </svg>
    </div>
  )
);

interface RitualCandleProps {
  ratio: number;
  urgent: boolean;
  frozen: boolean;
}

export const RitualCandle: React.FC<RitualCandleProps> = React.memo(
  ({ ratio, urgent, frozen }) => {
    const clamped = Math.max(0.14, Math.min(1, ratio));
    const waxHeight = Math.round(16 * clamped);
    const waxY = 30 - waxHeight;
    const flameY = waxY - 2;

    return (
      <svg viewBox="0 0 26 36" className="w-6 h-8 shrink-0" fill="none" aria-hidden="true">
        {!frozen ? (
          <g
            className={urgent ? 'animate-timer-critical' : 'animate-candle-flicker'}
            style={{ transformOrigin: `13px ${flameY}px` }}
          >
            <path
              d={`M13 ${Math.max(1, flameY - 10)} C17 ${flameY - 5}, 17 ${flameY}, 13 ${flameY} C9 ${flameY}, 9 ${flameY - 5}, 13 ${Math.max(1, flameY - 10)} Z`}
              fill={urgent ? '#fb7185' : '#fbbf24'}
            />
            <path
              d={`M13 ${Math.max(3, flameY - 6)} C14.9 ${flameY - 3}, 14.9 ${flameY - 0.5}, 13 ${flameY - 0.5} C11.1 ${flameY - 0.5}, 11.1 ${flameY - 3}, 13 ${Math.max(3, flameY - 6)} Z`}
              fill="#fef9c3"
            />
          </g>
        ) : (
          <g>
            <circle cx="13" cy={flameY - 4} r="4.2" fill="#67e8f9" opacity="0.92" />
            <circle cx="12" cy={flameY - 5} r="1.4" fill="#ffffff" />
          </g>
        )}
        <line x1="13" y1={waxY} x2="13" y2={waxY - 2.5} stroke="#4b365f" strokeWidth="1.4" />
        {/* Chubby rounded candle body */}
        <rect
          x="7.5"
          y={waxY}
          width="11"
          height={waxHeight}
          rx="3"
          fill={frozen ? '#cffafe' : urgent ? '#ffe4e6' : '#fef3c7'}
          stroke={frozen ? '#22d3ee' : urgent ? '#fb7185' : '#f59e0b'}
          strokeWidth="1.3"
        />
        {/* Tiny cute face when enough wax remains */}
        {waxHeight >= 9 && (
          <g>
            <circle cx="11" cy={waxY + 5} r="0.9" fill="#2e1065" />
            <circle cx="15" cy={waxY + 5} r="0.9" fill="#2e1065" />
            <circle cx="13" cy={waxY + 6.6} r="0.7" fill={urgent ? '#f43f5e' : '#fb7185'} />
          </g>
        )}
        {/* Golden lotus candle saucer */}
        <path
          d="M5 30 H21 L18.5 34 H7.5 Z"
          fill="#f59e0b"
          stroke="#fef08a"
          strokeWidth="1"
          strokeLinejoin="round"
        />
      </svg>
    );
  },
  (prev, next) => {
    const prevStep = Math.round(Math.max(0.14, Math.min(1, prev.ratio)) * 16);
    const nextStep = Math.round(Math.max(0.14, Math.min(1, next.ratio)) * 16);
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

const ITEM_ART_MAP: Record<
  VisualItemKind,
  { src: string; alt: string; glow: string; fallbackBg: string }
> = {
  rewind: {
    src: cuteItemRewindImg,
    alt: 'Cute Thai Golden Spirit Pocket Watch (Rewind)',
    glow: 'rgba(251, 191, 36, 0.25)',
    fallbackBg: 'radial-gradient(circle at 50% 35%, #472814 0%, #1a0d24 100%)',
  },
  shuffle: {
    src: cuteItemShuffleImg,
    alt: 'Cute Thai Spirit Wind Lotus Fan (Shuffle)',
    glow: 'rgba(103, 232, 249, 0.25)',
    fallbackBg: 'radial-gradient(circle at 50% 35%, #123b45 0%, #160a24 100%)',
  },
  thirdEye: {
    src: cuteItemThirdEyeImg,
    alt: 'Cute Thai Mystic Third Eye Lotus Amulet',
    glow: 'rgba(192, 132, 252, 0.28)',
    fallbackBg: 'radial-gradient(circle at 50% 35%, #371654 0%, #160a24 100%)',
  },
  pocket: {
    src: cuteItemPocketImg,
    alt: 'Cute Thai Velvet Spirit Amulet Pouch',
    glow: 'rgba(110, 231, 183, 0.26)',
    fallbackBg: 'radial-gradient(circle at 50% 35%, #10382c 0%, #160a24 100%)',
  },
  potion: {
    src: cuteItemPotionImg,
    alt: 'Cute Thai Holy-Water Spirit Healing Potion',
    glow: 'rgba(52, 211, 153, 0.3)',
    fallbackBg: 'radial-gradient(circle at 50% 35%, #0f3c2f 0%, #160a24 100%)',
  },
  highPotion: {
    src: cuteItemHighPotionImg,
    alt: 'Cute Thai Royal Crown Heart Elixir',
    glow: 'rgba(232, 121, 249, 0.3)',
    fallbackBg: 'radial-gradient(circle at 50% 35%, #3e1454 0%, #160a24 100%)',
  },
};

interface ItemIconProps {
  itemId: VisualItemKind;
  className?: string;
}

export const ItemIcon: React.FC<ItemIconProps> = React.memo(
  ({ itemId, className = 'w-full h-full' }) => {
    const art = ITEM_ART_MAP[itemId];
    return (
      <div
        className={`relative overflow-hidden rounded-[inherit] select-none flex items-center justify-center ${className}`}
        style={{
          background: art.fallbackBg,
          boxShadow: `inset 0 0 10px ${art.glow}`,
        }}
      >
        <img
          src={art.src}
          alt={art.alt}
          referrerPolicy="no-referrer"
          draggable={false}
          className="w-full h-full object-cover pointer-events-none select-none"
        />
        <div
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
          style={{
            boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.16), inset 0 0 6px rgba(10, 5, 20, 0.45)',
          }}
        />
      </div>
    );
  }
);
