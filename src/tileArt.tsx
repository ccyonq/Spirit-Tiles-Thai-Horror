import React from 'react';
import cuteShrineMenuImg from './assets/images/cute_thai_shrine_menu_1796364563421.jpg';
import cuteBoardBgImg from './assets/images/cute_thai_board_bg_1796364565784.jpg';
import cuteKrasueHeroImg from './assets/images/cute_krasue_hero_1796364566792.jpg';
import cutePhitakhonHeroImg from './assets/images/cute_phitakhon_hero_1796364567183.jpg';
import cuteSkullCandleImg from './assets/images/cute_skull_candle_1796364568193.jpg';
import tileShadowHandImg from './assets/images/tile_shadow_hand.jpg';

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
  { rim: string; glow: string; particle: string; bgTop: string; bgBottom: string }
> = {
  krasue: {
    rim: '#6ee7b7',
    glow: 'rgba(110, 231, 183, 0.48)',
    particle: '#a7f3d0',
    bgTop: '#16292a',
    bgBottom: '#0d151d',
  },
  phitakhon: {
    rim: '#d8b4fe',
    glow: 'rgba(192, 132, 252, 0.48)',
    particle: '#e9d5ff',
    bgTop: '#2a1842',
    bgBottom: '#150d26',
  },
  kuman: {
    rim: '#fde047',
    glow: 'rgba(250, 204, 21, 0.48)',
    particle: '#fef08a',
    bgTop: '#332215',
    bgBottom: '#1a110d',
  },
  sanphraphum: {
    rim: '#fdba74',
    glow: 'rgba(251, 146, 60, 0.48)',
    particle: '#fed7aa',
    bgTop: '#341c1d',
    bgBottom: '#1b0f17',
  },
  yant: {
    rim: '#fde68a',
    glow: 'rgba(253, 230, 138, 0.45)',
    particle: '#fef3c7',
    bgTop: '#2c2020',
    bgBottom: '#171016',
  },
  lotus: {
    rim: '#f9a8d4',
    glow: 'rgba(244, 114, 182, 0.5)',
    particle: '#fbcfe8',
    bgTop: '#361630',
    bgBottom: '#1c0c1f',
  },
  incense: {
    rim: '#fda4af',
    glow: 'rgba(244, 63, 94, 0.48)',
    particle: '#fecdd3',
    bgTop: '#381524',
    bgBottom: '#1b0a16',
  },
  lantern: {
    rim: '#67e8f9',
    glow: 'rgba(34, 211, 238, 0.5)',
    particle: '#a5f3fc',
    bgTop: '#122a38',
    bgBottom: '#0b1624',
  },
  mirror: {
    rim: '#93c5fd',
    glow: 'rgba(96, 165, 250, 0.48)',
    particle: '#bfdbfe',
    bgTop: '#192344',
    bgBottom: '#0f1329',
  },
  kris: {
    rim: '#e2e8f0',
    glow: 'rgba(203, 213, 225, 0.44)',
    particle: '#f1f5f9',
    bgTop: '#262139',
    bgBottom: '#131022',
  },
  betel: {
    rim: '#5eead4',
    glow: 'rgba(45, 212, 191, 0.48)',
    particle: '#99f6e4',
    bgTop: '#122c28',
    bgBottom: '#0a181a',
  },
  crow: {
    rim: '#fb7185',
    glow: 'rgba(251, 113, 133, 0.5)',
    particle: '#fda4af',
    bgTop: '#321325',
    bgBottom: '#160916',
  },
};

const TILE_ALT_LABELS: Record<TileType, string> = {
  krasue: 'Cute chibi Krasue ghost girl with glowing mint spirit wisps',
  phitakhon: 'Cute chibi Phi Ta Khon festival mask with curled gold horns',
  kuman: 'Cute chibi golden Kuman Thong spirit child with jasmine topknot',
  sanphraphum: 'Cute miniature haunted Thai spirit house with peeking ghost',
  yant: 'Cute sacred Thai Yant parchment scroll tied with crimson ribbon',
  lotus: 'Cute luminous pink moonlit lotus with sleepy spirit dewdrop',
  incense: 'Cute smiling crimson ritual candles with heart incense smoke',
  lantern: 'Cute glowing cyan Thai spirit paper lantern with gold tassels',
  mirror: 'Cute ornate haunted moon mirror with tiny ghostly paw print',
  kris: 'Cute starlight Thai Kris ritual dagger with little Naga eyes',
  betel: 'Cute heart-shaped emerald betel leaves and smiling crimson betel nuts',
  crow: 'Cute fluffy midnight graveyard crow in front of a rosy full moon',
};

/** Cute dark-fantasy kawaii vector artwork for each of the 12 Thai horror spirits */
const ChibiSpiritSvg: React.FC<{ type: TileType }> = ({ type }) => {
  switch (type) {
    case 'krasue':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
          {/* Glowing pastel-mint spectral flame aura */}
          <path
            d="M11 42 C6 33, 12 22, 16 17 C14 26, 15 33, 20 38 C16 44, 20 53, 32 58 C44 53, 48 44, 44 38 C49 33, 50 26, 48 17 C52 22, 58 33, 53 42 C50 49, 43 58, 32 60 C21 58, 14 49, 11 42 Z"
            fill="#6ee7b7"
            opacity="0.34"
          />
          {/* Cute pastel floating spectral heart & wisps below neck */}
          <path
            d="M27 44 C25 49, 24 54, 28 57 M32 45 C32 51, 30 55, 33 59 M37 44 C39 49, 40 53, 36 57"
            stroke="#a7f3d0"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M32 49 C32 46.5, 28 45.5, 28 48.2 C28 50.6, 32 53, 32 53 C32 53, 36 50.6, 36 48.2 C36 45.5, 32 46.5, 32 49 Z"
            fill="#fda4af"
            stroke="#1b0e26"
            strokeWidth="1.6"
          />
          {/* Midnight bob hair back */}
          <path
            d="M13 33 C11 19, 20 10, 32 10 C44 10, 53 19, 51 33 C51 40, 47 44, 43 43 L21 43 C17 44, 13 40, 13 33 Z"
            fill="#1e2942"
            stroke="#12091d"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Pale ghostly mint-ivory face */}
          <ellipse
            cx="32"
            cy="31"
            rx="14.5"
            ry="13"
            fill="#e6fff5"
            stroke="#12091d"
            strokeWidth="2.2"
          />
          {/* Hair bangs */}
          <path
            d="M17.5 27 C19 16, 26 13, 32 13 C38 13, 45 16, 46.5 27 C42 25, 39 22, 36 25 C34 21, 30 21, 28 25 C25 22, 22 25, 17.5 27 Z"
            fill="#273654"
            stroke="#12091d"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Cute pink lotus hairclip */}
          <path
            d="M42 18 C43 13, 47 13, 47 17 C51 15, 52 19, 48 21 C49 24, 45 24, 43 21 Z"
            fill="#f9a8d4"
            stroke="#12091d"
            strokeWidth="1.5"
          />
          <circle cx="45.5" cy="18.5" r="1.6" fill="#fde047" />
          {/* Big glossy starry emerald eyes */}
          <circle cx="25.5" cy="31.5" r="4.1" fill="#064e3b" />
          <circle cx="38.5" cy="31.5" r="4.1" fill="#064e3b" />
          <circle cx="25.5" cy="32.2" r="2.6" fill="#34d399" />
          <circle cx="38.5" cy="32.2" r="2.6" fill="#34d399" />
          <circle cx="24.2" cy="30" r="1.5" fill="#ffffff" />
          <circle cx="37.2" cy="30" r="1.5" fill="#ffffff" />
          <circle cx="26.8" cy="33.2" r="0.8" fill="#ecfdf5" />
          <circle cx="39.8" cy="33.2" r="0.8" fill="#ecfdf5" />
          {/* Rosy cheeks */}
          <ellipse cx="20.5" cy="35" rx="2.6" ry="1.5" fill="#fb7185" opacity="0.65" />
          <ellipse cx="43.5" cy="35" rx="2.6" ry="1.5" fill="#fb7185" opacity="0.65" />
          {/* Cute tiny vampire fang smile */}
          <path
            d="M28.5 36.2 Q32 39.2 35.5 36.2"
            stroke="#12091d"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <polygon points="29.4,36.8 30.8,36.9 30,38.8" fill="#ffffff" />
          <polygon points="34.6,36.8 33.2,36.9 34,38.8" fill="#ffffff" />
          {/* Tiny floating stars */}
          <circle cx="11" cy="14" r="1.6" fill="#a7f3d0" />
          <circle cx="53" cy="13" r="1.3" fill="#fde047" />
          <circle cx="14" cy="52" r="1.4" fill="#6ee7b7" />
        </svg>
      );

    case 'phitakhon':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
          {/* Curled golden festival horns */}
          <path
            d="M20 20 C11 16, 8 9, 14 7 C19 6, 22 11, 24 16"
            fill="#fbbf24"
            stroke="#160a24"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M44 20 C53 16, 56 9, 50 7 C45 6, 42 11, 40 16"
            fill="#fbbf24"
            stroke="#160a24"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Cute patchwork tassel collar */}
          <path
            d="M17 47 L23 57 L32 51 L41 57 L47 47 Z"
            fill="#be185d"
            stroke="#160a24"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="23" cy="57" r="2.2" fill="#fde047" stroke="#160a24" strokeWidth="1.2" />
          <circle cx="41" cy="57" r="2.2" fill="#fde047" stroke="#160a24" strokeWidth="1.2" />
          {/* Rounded white-lavender carved Phi Ta Khon mask */}
          <path
            d="M17 26 C17 15, 24 11, 32 11 C40 11, 47 15, 47 26 C47 39, 41 49, 32 51 C23 49, 17 39, 17 26 Z"
            fill="#f5f0ff"
            stroke="#160a24"
            strokeWidth="2.4"
          />
          {/* Ornate Thai forehead diamond & swirls */}
          <polygon points="32,14 35,19 32,23 29,19" fill="#a855f7" />
          <circle cx="32" cy="18.5" r="1.2" fill="#fde047" />
          <path
            d="M21 20 Q25 18 27 21 M43 20 Q39 18 37 21"
            stroke="#c084fc"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          {/* Big playful starry eyes */}
          <circle cx="25" cy="30" r="4.3" fill="#2e1065" />
          <circle cx="39" cy="30" r="4.3" fill="#2e1065" />
          <circle cx="25" cy="30.6" r="2.4" fill="#c084fc" />
          <circle cx="39" cy="30.6" r="2.4" fill="#c084fc" />
          <circle cx="23.7" cy="28.6" r="1.5" fill="#ffffff" />
          <circle cx="37.7" cy="28.6" r="1.5" fill="#ffffff" />
          {/* Cute painted rosy swirls */}
          <circle cx="20.5" cy="36.5" r="2.6" fill="#fb7185" opacity="0.72" />
          <circle cx="43.5" cy="36.5" r="2.6" fill="#fb7185" opacity="0.72" />
          {/* Little button nose + cheeky grin */}
          <ellipse cx="32" cy="35" rx="2.2" ry="1.6" fill="#d8b4fe" stroke="#160a24" strokeWidth="1.3" />
          <path
            d="M26.5 40.5 Q32 45 37.5 40.5"
            stroke="#160a24"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Twinkling spirit motes */}
          <circle cx="10" cy="30" r="1.5" fill="#fde047" />
          <circle cx="54" cy="28" r="1.5" fill="#e9d5ff" />
        </svg>
      );

    case 'kuman':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
          {/* Warm golden spirit halo */}
          <circle cx="32" cy="33" r="23" fill="#facc15" opacity="0.2" />
          <circle
            cx="32"
            cy="33"
            r="21"
            stroke="#fde047"
            strokeWidth="1.4"
            strokeDasharray="3 3"
            opacity="0.7"
          />
          {/* Cute Thai topknot hair bun (Juk) */}
          <circle cx="32" cy="13" r="6.5" fill="#291b2e" stroke="#160a1e" strokeWidth="2.2" />
          {/* Jasmine garland ring around topknot */}
          <path
            d="M25 16.5 Q32 20 39 16.5"
            stroke="#fef9c3"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <circle cx="27" cy="17.5" r="1.3" fill="#fb7185" />
          <circle cx="32" cy="18.3" r="1.4" fill="#fbbf24" />
          <circle cx="37" cy="17.5" r="1.3" fill="#fb7185" />
          {/* Plump golden robe body */}
          <path
            d="M21 44 C21 40, 43 40, 43 44 L45 55 C45 57, 19 57, 19 55 Z"
            fill="#f59e0b"
            stroke="#160a1e"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Crimson Thai sash */}
          <path d="M23 44 L42 54" stroke="#f43f5e" strokeWidth="4" strokeLinecap="round" />
          {/* Cute chubby golden face */}
          <circle cx="32" cy="32" r="13.5" fill="#fde68a" stroke="#160a1e" strokeWidth="2.2" />
          {/* Cute little ears */}
          <circle cx="18.2" cy="32" r="3" fill="#fcd34d" stroke="#160a1e" strokeWidth="1.8" />
          <circle cx="45.8" cy="32" r="3" fill="#fcd34d" stroke="#160a1e" strokeWidth="1.8" />
          {/* Happy sparkling eyes */}
          <circle cx="26.5" cy="31" r="3.4" fill="#2e1810" />
          <circle cx="37.5" cy="31" r="3.4" fill="#2e1810" />
          <circle cx="25.5" cy="29.8" r="1.3" fill="#ffffff" />
          <circle cx="36.5" cy="29.8" r="1.3" fill="#ffffff" />
          {/* Chubby rosy cheeks */}
          <ellipse cx="22" cy="35" rx="2.6" ry="1.6" fill="#fb7185" opacity="0.65" />
          <ellipse cx="42" cy="35" rx="2.6" ry="1.6" fill="#fb7185" opacity="0.65" />
          {/* Sweet happy smile */}
          <path
            d="M29 36.2 Q32 39 35 36.2"
            stroke="#2e1810"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          {/* Tiny red sweet-drink bottle offering */}
          <rect
            x="44"
            y="43"
            width="6.5"
            height="11"
            rx="2.5"
            fill="#fb7185"
            stroke="#160a1e"
            strokeWidth="1.6"
          />
          <path d="M47.2 43 L50 38" stroke="#fef08a" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case 'sanphraphum':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
          {/* Pedestal column & base */}
          <rect
            x="27"
            y="45"
            width="10"
            height="12"
            rx="2"
            fill="#9a3412"
            stroke="#1a0d16"
            strokeWidth="2"
          />
          <rect
            x="16"
            y="43"
            width="32"
            height="5"
            rx="2.2"
            fill="#f59e0b"
            stroke="#1a0d16"
            strokeWidth="2"
          />
          {/* Miniature Thai Shrine body */}
          <rect
            x="19"
            y="26"
            width="26"
            height="18"
            rx="2.5"
            fill="#431407"
            stroke="#1a0d16"
            strokeWidth="2.2"
          />
          {/* Warm glowing sanctuary doorway */}
          <path
            d="M25 44 V32 C25 28.5, 39 28.5, 39 32 V44 Z"
            fill="#fef08a"
            stroke="#fb923c"
            strokeWidth="1.6"
          />
          {/* Tiny cute ghost peeking out of the spirit house! */}
          <path
            d="M28 43 V36 C28 33.2, 36 33.2, 36 36 V43 Z"
            fill="#ffffff"
            stroke="#1a0d16"
            strokeWidth="1.4"
          />
          <circle cx="30.5" cy="37.2" r="1.1" fill="#1a0d16" />
          <circle cx="33.5" cy="37.2" r="1.1" fill="#1a0d16" />
          <circle cx="29" cy="39" r="0.9" fill="#fda4af" />
          <circle cx="35" cy="39" r="0.9" fill="#fda4af" />
          {/* Curved Thai gable roof with golden Chofa spire */}
          <path
            d="M11 28 L32 10 L53 28 L46 29 L32 17 L18 29 Z"
            fill="#ea580c"
            stroke="#1a0d16"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M32 6 L34.5 12 L32 15 L29.5 12 Z"
            fill="#fde047"
            stroke="#1a0d16"
            strokeWidth="1.6"
          />
          {/* Marigold garlands hanging on sides */}
          <circle cx="17" cy="32" r="2.2" fill="#fbbf24" stroke="#1a0d16" strokeWidth="1.2" />
          <circle cx="17" cy="36" r="2" fill="#fb923c" stroke="#1a0d16" strokeWidth="1.2" />
          <circle cx="47" cy="32" r="2.2" fill="#fbbf24" stroke="#1a0d16" strokeWidth="1.2" />
          <circle cx="47" cy="36" r="2" fill="#fb923c" stroke="#1a0d16" strokeWidth="1.2" />
          {/* Floating twinkle */}
          <circle cx="13" cy="14" r="1.5" fill="#fde047" />
          <circle cx="52" cy="15" r="1.3" fill="#fdba74" />
        </svg>
      );

    case 'yant':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
          {/* Rolled parchment scroll */}
          <rect
            x="15"
            y="11"
            width="34"
            height="42"
            rx="5"
            fill="#fef3c7"
            stroke="#1b101d"
            strokeWidth="2.4"
          />
          {/* Top & bottom wooden scroll rods */}
          <rect
            x="11"
            y="9"
            width="42"
            height="6.5"
            rx="3.2"
            fill="#b45309"
            stroke="#1b101d"
            strokeWidth="2"
          />
          <rect
            x="11"
            y="48.5"
            width="42"
            height="6.5"
            rx="3.2"
            fill="#b45309"
            stroke="#1b101d"
            strokeWidth="2"
          />
          {/* Sacred Thai Unalom spiral & protective diamond */}
          <path
            d="M32 19 C32 23, 36 24, 34 27 C32 29, 28 28, 29 25 C30 23, 33 23, 33 25"
            stroke="#be123c"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <polygon
            points="32,29 41,37 32,45 23,37"
            fill="#ffe4e6"
            stroke="#be123c"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Cute tiny guardian face inside the sacred charm */}
          <circle cx="29.5" cy="36.2" r="1.3" fill="#881337" />
          <circle cx="34.5" cy="36.2" r="1.3" fill="#881337" />
          <path
            d="M30.5 39 Q32 40.5 33.5 39"
            stroke="#881337"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          {/* Cute blush & corner sparkles */}
          <circle cx="21" cy="22" r="1.4" fill="#f59e0b" />
          <circle cx="43" cy="22" r="1.4" fill="#f59e0b" />
          <circle cx="21" cy="43" r="1.4" fill="#f43f5e" />
          <circle cx="43" cy="43" r="1.4" fill="#f43f5e" />
        </svg>
      );

    case 'lotus':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
          {/* Soft moonlight halo */}
          <circle cx="32" cy="35" r="22" fill="#f472b6" opacity="0.22" />
          {/* Lily pad base */}
          <ellipse cx="32" cy="50" rx="22" ry="6" fill="#0f766e" stroke="#160a1e" strokeWidth="2" />
          {/* Outer back petals */}
          <path
            d="M32 13 C39 20, 42 32, 32 45 C22 32, 25 20, 32 13 Z"
            fill="#f472b6"
            stroke="#160a1e"
            strokeWidth="2"
          />
          <path
            d="M15 24 C23 24, 30 33, 30 46 C19 44, 13 35, 15 24 Z"
            fill="#ec4899"
            stroke="#160a1e"
            strokeWidth="2"
          />
          <path
            d="M49 24 C41 24, 34 33, 34 46 C45 44, 51 35, 49 24 Z"
            fill="#ec4899"
            stroke="#160a1e"
            strokeWidth="2"
          />
          {/* Front plump pastel petals */}
          <path
            d="M10 37 C18 34, 26 40, 29 48 C19 49, 12 45, 10 37 Z"
            fill="#fbcfe8"
            stroke="#160a1e"
            strokeWidth="2"
          />
          <path
            d="M54 37 C46 34, 38 40, 35 48 C45 49, 52 45, 54 37 Z"
            fill="#fbcfe8"
            stroke="#160a1e"
            strokeWidth="2"
          />
          {/* Cute glowing spirit pearl/dewdrop nestled in the lotus */}
          <circle cx="32" cy="36" r="9.5" fill="#fff1f2" stroke="#160a1e" strokeWidth="2" />
          {/* Happy sleepy eyes & blush */}
          <path
            d="M27.2 35.5 Q29 33.5 30.8 35.5 M33.2 35.5 Q35 33.5 36.8 35.5"
            stroke="#4c0519"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="26.5" cy="38" r="1.6" fill="#f472b6" opacity="0.7" />
          <circle cx="37.5" cy="38" r="1.6" fill="#f472b6" opacity="0.7" />
          <path
            d="M30.5 39 Q32 40.5 33.5 39"
            stroke="#4c0519"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          {/* Shimmering moon spores */}
          <circle cx="14" cy="16" r="1.8" fill="#fbcfe8" />
          <circle cx="50" cy="16" r="1.6" fill="#fde047" />
          <circle cx="32" cy="8" r="1.5" fill="#f9a8d4" />
        </svg>
      );

    case 'incense':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
          {/* Swirling lavender heart incense smoke */}
          <path
            d="M32 10 C32 7, 27 6, 27 9 C27 11.5, 32 14, 32 14 C32 14, 37 11.5, 37 9 C37 6, 32 7, 32 10 Z"
            fill="#d8b4fe"
            opacity="0.75"
          />
          {/* Left chubby candle */}
          <rect
            x="13"
            y="30"
            width="12"
            height="22"
            rx="4"
            fill="#fb7185"
            stroke="#1a0915"
            strokeWidth="2"
          />
          <path
            d="M19 20 C22 24, 22 28, 19 28 C16 28, 16 24, 19 20 Z"
            fill="#fbbf24"
            stroke="#1a0915"
            strokeWidth="1.4"
          />
          {/* Right chubby candle */}
          <rect
            x="39"
            y="32"
            width="12"
            height="20"
            rx="4"
            fill="#f43f5e"
            stroke="#1a0915"
            strokeWidth="2"
          />
          <path
            d="M45 22 C48 26, 48 30, 45 30 C42 30, 42 26, 45 22 Z"
            fill="#fbbf24"
            stroke="#1a0915"
            strokeWidth="1.4"
          />
          {/* Center hero chubby dripping candle */}
          <rect
            x="23"
            y="24"
            width="18"
            height="28"
            rx="5"
            fill="#ffe4e6"
            stroke="#1a0915"
            strokeWidth="2.2"
          />
          {/* Dripping berry wax crown */}
          <path
            d="M23 29 C23 24, 41 24, 41 29 L41 33 C39 33, 38 30, 36 31 C34 32, 34 36, 32 36 C30 36, 30 31, 27 32 C25 32, 24 34, 23 32 Z"
            fill="#e11d48"
            stroke="#1a0915"
            strokeWidth="1.6"
          />
          {/* Center golden teardrop flame */}
          <path
            d="M32 12 C36.5 17, 36.5 23, 32 23 C27.5 23, 27.5 17, 32 12 Z"
            fill="#f59e0b"
            stroke="#1a0915"
            strokeWidth="1.6"
          />
          <path d="M32 15.5 C34 18, 34 21.5, 32 21.5 C30 21.5, 30 18, 32 15.5 Z" fill="#fef08a" />
          {/* Cute little kawaii face on center candle */}
          <circle cx="28.5" cy="41" r="1.7" fill="#1a0915" />
          <circle cx="35.5" cy="41" r="1.7" fill="#1a0915" />
          <circle cx="28" cy="40.4" r="0.6" fill="#ffffff" />
          <circle cx="35" cy="40.4" r="0.6" fill="#ffffff" />
          <ellipse cx="26.2" cy="43.2" rx="1.6" ry="1" fill="#fb7185" opacity="0.7" />
          <ellipse cx="37.8" cy="43.2" rx="1.6" ry="1" fill="#fb7185" opacity="0.7" />
          <path d="M30.5 43.5 Q32 45 33.5 43.5" stroke="#1a0915" strokeWidth="1.4" strokeLinecap="round" />
          {/* Golden offering dish */}
          <path
            d="M11 51 H53 L48 57 H16 Z"
            fill="#f59e0b"
            stroke="#1a0915"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'lantern':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
          {/* Glowing spirit aura */}
          <circle cx="32" cy="31" r="21" fill="#22d3ee" opacity="0.22" />
          {/* Hanging cord */}
          <line x1="32" y1="6" x2="32" y2="12" stroke="#fde047" strokeWidth="2.2" strokeLinecap="round" />
          {/* Cute swaying golden tassels */}
          <path
            d="M27 49 L25 58 M32 50 L32 60 M37 49 L39 58"
            stroke="#fbbf24"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Plump paper Lanna spirit lantern */}
          <rect
            x="16"
            y="14"
            width="32"
            height="34"
            rx="14"
            fill="#cffafe"
            stroke="#101828"
            strokeWidth="2.4"
          />
          {/* Soft turquoise inner lantern ribs */}
          <ellipse cx="32" cy="31" rx="10" ry="16" stroke="#22d3ee" strokeWidth="1.5" opacity="0.65" />
          {/* Top & bottom golden lantern caps */}
          <rect
            x="22"
            y="11"
            width="20"
            height="5.5"
            rx="2.5"
            fill="#f59e0b"
            stroke="#101828"
            strokeWidth="2"
          />
          <rect
            x="23"
            y="45.5"
            width="18"
            height="5"
            rx="2.2"
            fill="#f59e0b"
            stroke="#101828"
            strokeWidth="2"
          />
          {/* Cute glowing spirit wisp face inside the lantern */}
          <circle cx="26.5" cy="30" r="3" fill="#0e7490" />
          <circle cx="37.5" cy="30" r="3" fill="#0e7490" />
          <circle cx="25.6" cy="29" r="1.2" fill="#ffffff" />
          <circle cx="36.6" cy="29" r="1.2" fill="#ffffff" />
          <ellipse cx="22.8" cy="33.5" rx="2.2" ry="1.3" fill="#f472b6" opacity="0.6" />
          <ellipse cx="41.2" cy="33.5" rx="2.2" ry="1.3" fill="#f472b6" opacity="0.6" />
          <circle cx="32" cy="34.5" r="1.8" fill="#0e7490" />
          {/* Tiny floating cyan wisps */}
          <circle cx="11" cy="22" r="1.6" fill="#67e8f9" />
          <circle cx="53" cy="36" r="1.5" fill="#a5f3fc" />
        </svg>
      );

    case 'mirror':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
          {/* Ornate mirror handle */}
          <rect
            x="28"
            y="45"
            width="8"
            height="14"
            rx="4"
            fill="#f59e0b"
            stroke="#120c22"
            strokeWidth="2.2"
          />
          <circle cx="32" cy="55" r="2.2" fill="#fde047" />
          {/* Baroque-Thai golden oval frame */}
          <ellipse
            cx="32"
            cy="28"
            rx="19"
            ry="21"
            fill="#fbbf24"
            stroke="#120c22"
            strokeWidth="2.4"
          />
          {/* Top lotus gem */}
          <polygon points="32,4 36,9 32,12 28,9" fill="#c084fc" stroke="#120c22" strokeWidth="1.5" />
          {/* Icy pastel-sky mirror glass */}
          <ellipse
            cx="32"
            cy="28"
            rx="14"
            ry="16"
            fill="#bae6fd"
            stroke="#120c22"
            strokeWidth="1.8"
          />
          {/* Diagonal glass sheen */}
          <path d="M22 18 L30 13 M20 24 L35 15" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
          {/* Sparkly cute crack line */}
          <path
            d="M41 18 L35 25 L39 30 L34 36"
            stroke="#1e3a8a"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Cute little ghostly spirit winking from inside the glass */}
          <path
            d="M23 39 C23 30, 39 30, 39 39"
            fill="#e0f2fe"
            stroke="#3b82f6"
            strokeWidth="1.4"
            opacity="0.9"
          />
          <circle cx="27.5" cy="31" r="2.4" fill="#1e1b4b" />
          <circle cx="26.8" cy="30.2" r="0.9" fill="#ffffff" />
          <path d="M33.5 31 Q35.8 29 38 31" stroke="#1e1b4b" strokeWidth="1.9" strokeLinecap="round" />
          <circle cx="25" cy="34.5" r="1.6" fill="#f472b6" opacity="0.65" />
          <circle cx="38" cy="34.5" r="1.6" fill="#f472b6" opacity="0.65" />
          <path d="M29.8 35 Q31.5 36.8 33.2 35" stroke="#1e1b4b" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );

    case 'kris':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
          {/* Soft starlight glow */}
          <circle cx="32" cy="32" r="21" fill="#e2e8f0" opacity="0.16" />
          {/* Wavy Thai Kris silver-lavender blade */}
          <path
            d="M48 11 C46 18, 41 20, 39 25 C37 30, 31 31, 29 36 C27 40, 23 43, 21 45 L17 41 C19 37, 23 35, 25 30 C27 25, 33 24, 35 19 C37 15, 42 12, 48 11 Z"
            fill="#e2e8f0"
            stroke="#160f26"
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          {/* Gleaming highlight edge */}
          <path
            d="M44 14 C39 18, 36 22, 33 27 C30 32, 26 36, 22 40"
            stroke="#ffffff"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          {/* Ornate golden crossguard */}
          <path
            d="M14 37 L27 50 L23 53 L11 41 Z"
            fill="#fbbf24"
            stroke="#160f26"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Cute chibi Naga serpent pommel with tiny sparkly eyes */}
          <circle cx="13" cy="51" r="6.5" fill="#f59e0b" stroke="#160f26" strokeWidth="2.2" />
          <circle cx="11.5" cy="50" r="1.4" fill="#160f26" />
          <circle cx="11.1" cy="49.5" r="0.5" fill="#ffffff" />
          <circle cx="15" cy="52" r="1.3" fill="#fb7185" opacity="0.75" />
          {/* Twinkling magic stars around blade */}
          <path d="M18 17 L19.5 13 L21 17 L25 18.5 L21 20 L19.5 24 L18 20 L14 18.5 Z" fill="#fde047" />
          <path d="M47 38 L48 35 L49 38 L52 39 L49 40 L48 43 L47 40 L44 39 Z" fill="#c084fc" />
        </svg>
      );

    case 'betel':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
          {/* Golden offering tray rim */}
          <ellipse cx="32" cy="49" rx="22" ry="7" fill="#f59e0b" stroke="#0f1b1a" strokeWidth="2.2" />
          {/* Two lush heart-shaped emerald betel leaves */}
          <path
            d="M32 45 C14 44, 10 26, 20 18 C25 14, 30 18, 32 23 C34 18, 39 14, 44 18 C54 26, 50 44, 32 45 Z"
            fill="#10b981"
            stroke="#0f1b1a"
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <path d="M23 23 L31 38 M41 23 L33 38" stroke="#6ee7b7" strokeWidth="1.6" strokeLinecap="round" opacity="0.75" />
          {/* Two plump cute rosy-crimson betel nuts with smiling eyes */}
          <circle cx="25" cy="39" r="8.5" fill="#fb7185" stroke="#0f1b1a" strokeWidth="2.2" />
          <circle cx="22.5" cy="38" r="1.4" fill="#1b0a14" />
          <circle cx="27.5" cy="38" r="1.4" fill="#1b0a14" />
          <path d="M23.8 41 Q25 42.4 26.2 41" stroke="#1b0a14" strokeWidth="1.4" strokeLinecap="round" />

          <circle cx="39" cy="40" r="8" fill="#f43f5e" stroke="#0f1b1a" strokeWidth="2.2" />
          <circle cx="36.8" cy="39" r="1.3" fill="#1b0a14" />
          <circle cx="41.2" cy="39" r="1.3" fill="#1b0a14" />
          <path d="M37.8 42 Q39 43.3 40.2 42" stroke="#1b0a14" strokeWidth="1.4" strokeLinecap="round" />

          {/* Tiny golden sparkles */}
          <circle cx="15" cy="14" r="1.6" fill="#99f6e4" />
          <circle cx="50" cy="15" r="1.6" fill="#fde047" />
        </svg>
      );

    case 'crow':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
          {/* Glowing rosy-crimson full moon behind */}
          <circle cx="34" cy="26" r="18" fill="#fb7185" opacity="0.88" />
          <circle cx="34" cy="26" r="15" fill="#fda4af" opacity="0.45" />
          {/* Little branch */}
          <path d="M12 52 Q32 49 52 53" stroke="#573242" strokeWidth="3.2" strokeLinecap="round" />
          {/* Plump round fluffy midnight crow body */}
          <ellipse
            cx="31"
            cy="37"
            rx="15.5"
            ry="14.5"
            fill="#231934"
            stroke="#0f081a"
            strokeWidth="2.4"
          />
          {/* Cute little head tuft feathers */}
          <path
            d="M27 23 L25 17 L30 21 L33 16 L35 22"
            fill="#231934"
            stroke="#0f081a"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Chubby tucked wings */}
          <path
            d="M16 37 C13 43, 18 48, 22 45 M46 37 C49 43, 44 48, 40 45"
            fill="#31244a"
            stroke="#0f081a"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Big glossy golden button eyes */}
          <circle cx="25.5" cy="34" r="3.9" fill="#fde047" stroke="#0f081a" strokeWidth="1.4" />
          <circle cx="36.5" cy="34" r="3.9" fill="#fde047" stroke="#0f081a" strokeWidth="1.4" />
          <circle cx="25.5" cy="34.2" r="2.2" fill="#0f081a" />
          <circle cx="36.5" cy="34.2" r="2.2" fill="#0f081a" />
          <circle cx="24.5" cy="33" r="1.1" fill="#ffffff" />
          <circle cx="35.5" cy="33" r="1.1" fill="#ffffff" />
          {/* Rosy cheeks */}
          <ellipse cx="20.5" cy="38" rx="2.2" ry="1.3" fill="#fb7185" opacity="0.65" />
          <ellipse cx="41.5" cy="38" rx="2.2" ry="1.3" fill="#fb7185" opacity="0.65" />
          {/* Cute little orange beak */}
          <polygon points="31,36.5 34.2,39.5 31,42 27.8,39.5" fill="#fbbf24" stroke="#0f081a" strokeWidth="1.4" />
          {/* Tiny bird feet gripping branch */}
          <path d="M26 50 V53 M36 50 V53" stroke="#fbbf24" strokeWidth="2.2" strokeLinecap="round" />
          {/* Star sparkles */}
          <circle cx="13" cy="16" r="1.5" fill="#fef08a" />
          <circle cx="52" cy="18" r="1.4" fill="#fecdd3" />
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
          background: `radial-gradient(circle at 50% 30%, ${accent.bgTop} 0%, ${accent.bgBottom} 100%)`,
        }}
      >
        {/* Subtle soft storybook highlight gleam on top */}
        <div
          className="pointer-events-none absolute inset-x-1.5 top-1 h-2.5 rounded-full opacity-20"
          style={{
            background: 'linear-gradient(180deg, rgba(255,255,255,0.85), transparent)',
          }}
        />
        <div className="relative z-10 w-[92%] h-[92%] flex items-center justify-center pointer-events-none select-none">
          <ChibiSpiritSvg type={type} />
        </div>
        {/* Soft inner velvet vignette */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            boxShadow: 'inset 0 0 8px 1px rgba(10, 5, 18, 0.45)',
          }}
        />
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

interface ItemIconProps {
  itemId: VisualItemKind;
  className?: string;
}

export const ItemIcon: React.FC<ItemIconProps> = ({ itemId, className = 'w-full h-full' }) => {
  switch (itemId) {
    case 'rewind':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <circle cx="24" cy="25" r="16" fill="#422006" stroke="#fde047" strokeWidth="2.4" />
          <circle cx="24" cy="25" r="12" fill="#fef3c7" stroke="#b45309" strokeWidth="1.4" />
          <path
            d="M24 18 V25 L29 28"
            stroke="#78350f"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Cute top bell ears */}
          <circle cx="13" cy="11" r="3.5" fill="#fbbf24" stroke="#1b0e26" strokeWidth="1.6" />
          <circle cx="35" cy="11" r="3.5" fill="#fbbf24" stroke="#1b0e26" strokeWidth="1.6" />
          {/* Rewind swirl arrow */}
          <path
            d="M11 22 A14 14 0 0 1 20 11"
            stroke="#fde047"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <polygon points="8,18 15,19 11,25" fill="#fde047" />
        </svg>
      );

    case 'shuffle':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <circle cx="24" cy="24" r="18" fill="#164e63" opacity="0.45" />
          <path
            d="M8 19 C15 19, 20 11, 29 13 C34 14, 37 18, 34 22 C32 25, 27 24, 27 21"
            stroke="#67e8f9"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M9 27 H33 C38 27, 41 31, 38 35 C36 38, 31 37, 31 34"
            stroke="#a5f3fc"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M13 35 H23 C26 35, 28 38, 26 41"
            stroke="#5eead4"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <circle cx="38" cy="14" r="2.2" fill="#fde047" />
          <circle cx="12" cy="13" r="1.6" fill="#e9d5ff" />
        </svg>
      );

    case 'thirdEye':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <path
            d="M6 24 C13 12, 35 12, 42 24 C35 36, 13 36, 6 24 Z"
            fill="#2e1065"
            stroke="#d8b4fe"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="24" r="8" fill="#a855f7" stroke="#f5d0fe" strokeWidth="1.8" />
          <circle cx="24" cy="24" r="4" fill="#1b0933" />
          <circle cx="21.5" cy="21.5" r="2.1" fill="#ffffff" />
          <circle cx="26.5" cy="26.2" r="1" fill="#fde047" />
          <path
            d="M24 7 V10 M24 38 V41 M13 10 L15 13 M35 10 L33 13"
            stroke="#fde047"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'pocket':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          {/* Cute Thai amulet charm pouch */}
          <path
            d="M16 12 C16 8, 32 8, 32 12"
            stroke="#fde047"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M13 17 H35 L38 35 C38 40, 32 42, 24 42 C16 42, 10 40, 10 35 Z"
            fill="#065f46"
            stroke="#6ee7b7"
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          {/* Drawstring bow */}
          <line x1="13" y1="18" x2="35" y2="18" stroke="#fbbf24" strokeWidth="2.6" strokeLinecap="round" />
          {/* Cute glowing diamond charm on pouch */}
          <polygon points="24,23 29.5,29.5 24,36 18.5,29.5" fill="#34d399" stroke="#ecfdf5" strokeWidth="1.6" />
          <circle cx="24" cy="29.5" r="2" fill="#fef08a" />
        </svg>
      );

    case 'potion':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          {/* Cork & ribbon */}
          <rect x="20" y="6" width="8" height="5.5" rx="2" fill="#d97706" stroke="#1b0e26" strokeWidth="1.5" />
          <rect x="18" y="11" width="12" height="5" rx="2" fill="#065f46" stroke="#6ee7b7" strokeWidth="1.6" />
          {/* Chubby round healing flask */}
          <circle cx="24" cy="29" r="13" fill="#022c22" stroke="#5eead4" strokeWidth="2.4" />
          <path
            d="M13 29 C16 27, 20 30, 24 28.5 C28 27, 32 30, 35 29 C35 36, 30 40.5, 24 40.5 C18 40.5, 13 36, 13 29 Z"
            fill="#10b981"
          />
          {/* Cute floating heart bubble inside */}
          <path
            d="M24 31.5 C24 30, 21.5 29.5, 21.5 31.2 C21.5 32.8, 24 34.4, 24 34.4 C24 34.4, 26.5 32.8, 26.5 31.2 C26.5 29.5, 24 30, 24 31.5 Z"
            fill="#a7f3d0"
          />
          <path d="M16 23 C17 21, 18.5 20, 20 19.5" stroke="#ecfdf5" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
        </svg>
      );

    case 'highPotion':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          {/* Royal golden crown stopper */}
          <path
            d="M18 6 L21.5 10 L24 5 L26.5 10 L30 6 L29 12 H19 Z"
            fill="#fde047"
            stroke="#1b0e26"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <rect x="18.5" y="11.5" width="11" height="4.5" rx="1.8" fill="#581c87" stroke="#e9d5ff" strokeWidth="1.6" />
          {/* Cute heart-shaped royal potion bottle */}
          <path
            d="M24 19 C20 15, 11 17, 11 26 C11 35, 24 42, 24 42 C24 42, 37 35, 37 26 C37 17, 28 15, 24 19 Z"
            fill="#2e1065"
            stroke="#d8b4fe"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M13 27 C17 25.5, 21 28, 24 26.5 C27 25.5, 31 28, 35 27 C34 34, 24 40, 24 40 C24 40, 14 34, 13 27 Z"
            fill="#a855f7"
          />
          {/* Little crescent moon charm inside */}
          <path
            d="M25.5 28.5 A4.2 4.2 0 1 0 28 35.2 A3.2 3.2 0 1 1 25.5 28.5 Z"
            fill="#fef08a"
          />
          <circle cx="17.5" cy="23.5" r="1.6" fill="#ffffff" opacity="0.85" />
        </svg>
      );
  }
};
