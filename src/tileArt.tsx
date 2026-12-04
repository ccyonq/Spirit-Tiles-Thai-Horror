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

/**
 * Rich dark-fantasy nocturnal jewel palettes — 12 non-colliding hues across the
 * color wheel so every tile keeps the moody cute Thai horror vibe while reading
 * instantly at a glance.
 */
export const TILE_ACCENT_COLORS: Record<
  TileType,
  {
    rim: string;
    glow: string;
    aura: string;
    particle: string;
    bgTop: string;
    bgBottom: string;
    edgeBottom: string;
  }
> = {
  // 1. Emerald-Mint (Krasue)
  krasue: {
    rim: '#34d399',
    glow: 'rgba(52, 211, 153, 0.44)',
    aura: 'rgba(52, 211, 153, 0.34)',
    particle: '#6ee7b7',
    bgTop: '#103b33',
    bgBottom: '#071a18',
    edgeBottom: '#052620',
  },
  // 2. Royal Amethyst Violet (Phi Ta Khon)
  phitakhon: {
    rim: '#c084fc',
    glow: 'rgba(192, 132, 252, 0.45)',
    aura: 'rgba(192, 132, 252, 0.36)',
    particle: '#e9d5ff',
    bgTop: '#341659',
    bgBottom: '#160929',
    edgeBottom: '#210a3d',
  },
  // 3. Warm Honey Gold (Kuman Thong)
  kuman: {
    rim: '#facc15',
    glow: 'rgba(250, 204, 21, 0.44)',
    aura: 'rgba(250, 204, 21, 0.32)',
    particle: '#fef08a',
    bgTop: '#453109',
    bgBottom: '#1d1405',
    edgeBottom: '#2c1e05',
  },
  // 4. Blazing Temple Orange (San Phra Phum)
  sanphraphum: {
    rim: '#fb923c',
    glow: 'rgba(251, 146, 60, 0.44)',
    aura: 'rgba(249, 115, 22, 0.34)',
    particle: '#fdba74',
    bgTop: '#4c1e0b',
    bgBottom: '#1f0b05',
    edgeBottom: '#331206',
  },
  // 5. Sacred Cream-Bronze Parchment (Yant Scroll)
  yant: {
    rim: '#e7c27d',
    glow: 'rgba(231, 194, 125, 0.38)',
    aura: 'rgba(217, 168, 92, 0.28)',
    particle: '#fde68a',
    bgTop: '#3e2919',
    bgBottom: '#1b1109',
    edgeBottom: '#291a0e',
  },
  // 6. Hot Sakura Magenta (Lotus)
  lotus: {
    rim: '#f472b6',
    glow: 'rgba(244, 114, 182, 0.48)',
    aura: 'rgba(236, 72, 153, 0.38)',
    particle: '#fbcfe8',
    bgTop: '#4f123d',
    bgBottom: '#21071b',
    edgeBottom: '#360a29',
  },
  // 7. Ruby Crimson Red (Incense Candles)
  incense: {
    rim: '#fb7185',
    glow: 'rgba(244, 63, 94, 0.48)',
    aura: 'rgba(225, 29, 72, 0.38)',
    particle: '#fda4af',
    bgTop: '#4d0e1e',
    bgBottom: '#20050d',
    edgeBottom: '#330813',
  },
  // 8. Electric Sky Cyan (Spirit Lantern)
  lantern: {
    rim: '#22d3ee',
    glow: 'rgba(34, 211, 238, 0.46)',
    aura: 'rgba(6, 182, 212, 0.36)',
    particle: '#a5f3fc',
    bgTop: '#0b3a4f',
    bgBottom: '#061a26',
    edgeBottom: '#062636',
  },
  // 9. Moonlit Cobalt Blue (Haunted Mirror)
  mirror: {
    rim: '#60a5fa',
    glow: 'rgba(96, 165, 250, 0.46)',
    aura: 'rgba(59, 130, 246, 0.36)',
    particle: '#bfdbfe',
    bgTop: '#12275c',
    bgBottom: '#08122e',
    edgeBottom: '#0b183d',
  },
  // 10. Moon-Silver Steel (Kris Dagger)
  kris: {
    rim: '#cbd5e1',
    glow: 'rgba(203, 213, 225, 0.4)',
    aura: 'rgba(148, 163, 184, 0.3)',
    particle: '#f1f5f9',
    bgTop: '#263245',
    bgBottom: '#0e141f',
    edgeBottom: '#18202e',
  },
  // 11. Fresh Jungle Lime-Green (Betel Leaf)
  betel: {
    rim: '#a3e635',
    glow: 'rgba(163, 230, 53, 0.44)',
    aura: 'rgba(132, 204, 22, 0.34)',
    particle: '#bef264',
    bgTop: '#1d3b0c',
    bgBottom: '#0b1a05',
    edgeBottom: '#132607',
  },
  // 12. Blood-Moon Pitch Obsidian (Graveyard Crow)
  crow: {
    rim: '#f43f5e',
    glow: 'rgba(244, 63, 94, 0.5)',
    aura: 'rgba(225, 29, 72, 0.28)',
    particle: '#fda4af',
    bgTop: '#1d0a24',
    bgBottom: '#08030d',
    edgeBottom: '#2d0614',
  },
};

const TILE_ALT_LABELS: Record<TileType, string> = {
  krasue: 'Cute chibi Krasue ghost girl with glowing mint spirit wisps',
  phitakhon: 'Cute chibi Phi Ta Khon festival mask with curled gold horns',
  kuman: 'Cute chibi golden Kuman Thong spirit child with jasmine topknot',
  sanphraphum: 'Cute miniature haunted Thai spirit house with peeking ghost',
  yant: 'Cute sacred Thai Yant parchment scroll with glowing crimson seal',
  lotus: 'Cute luminous magenta blooming Thai lotus flower',
  incense: 'Cute trio of red Thai ritual candles with golden flames',
  lantern: 'Cute glowing cyan Thai spirit paper lantern with gold tassels',
  mirror: 'Cute tilted cobalt handheld haunted moon mirror',
  kris: 'Cute diagonal silver Thai Kris ritual dagger with golden guard',
  betel: 'Cute lush green heart-shaped betel leaf with smiling crimson betel nuts',
  crow: 'Cute black midnight graveyard crow silhouetted against a glowing red moon',
};

/**
 * Cute dark-fantasy chibi Thai horror vector illustrations.
 * Preserves the adorable chibi charm (sparkling eyes, rosy blush, glowing wisps)
 * on rich nocturnal backgrounds while keeping bold, distinct silhouettes and
 * high-contrast outlines so every tile is effortless to tell apart at a glance.
 */
const ChibiSpiritSvg: React.FC<{ type: TileType }> = ({ type }) => {
  switch (type) {
    /* 1. KRASUE — Glowing Emerald-Mint · Dark navy bob + pale mint ghost face + cute fangs + floating heart */
    case 'krasue':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
          {/* Glowing emerald spectral flame aura */}
          <path
            d="M10 40 C5 30, 11 19, 17 13 C14 24, 16 32, 20 38 C16 46, 21 55, 32 60 C43 55, 48 46, 44 38 C48 32, 50 24, 47 13 C53 19, 59 30, 54 40 C51 49, 43 58, 32 62 C21 58, 13 49, 10 40 Z"
            fill="#34d399"
            opacity="0.32"
          />
          {/* Floating spectral wisps + cute glowing pink heart underneath */}
          <path
            d="M25 44 C23 50, 24 55, 28 58 M32 45 V59 M39 44 C41 50, 40 55, 36 58"
            stroke="#6ee7b7"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M32 48.8 C32 45.8, 26.8 45, 26.8 48.2 C26.8 51.2, 32 54.4, 32 54.4 C32 54.4, 37.2 51.2, 37.2 48.2 C37.2 45, 32 45.8, 32 48.8 Z"
            fill="#fb7185"
            stroke="#081c18"
            strokeWidth="1.8"
          />
          {/* Deep midnight-blue chibi bob hair */}
          <path
            d="M11 33 C9 16, 19 8, 32 8 C45 8, 55 16, 53 33 C52 41, 47 45, 43 44 L21 44 C17 45, 12 41, 11 33 Z"
            fill="#172554"
            stroke="#6ee7b7"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Luminous pale-mint chibi face */}
          <ellipse
            cx="32"
            cy="31"
            rx="15"
            ry="13.5"
            fill="#dcfce7"
            stroke="#0d1b2a"
            strokeWidth="2"
          />
          {/* Sweeping cute bangs */}
          <path
            d="M17 27 C18.5 15, 25 11.5, 32 11.5 C39 11.5, 45.5 15, 47 27 C42 24.5, 39 21, 36 25 C34 20.5, 30 20.5, 28 25 C25 21, 22 24.5, 17 27 Z"
            fill="#1e3a8a"
            stroke="#0d1b2a"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Cute pink lotus hairclip */}
          <path
            d="M42 17 C43 11, 48 11, 48 16 C53 14, 54 19, 49 21 C50 25, 45 25, 43 21 Z"
            fill="#f472b6"
            stroke="#4c0519"
            strokeWidth="1.4"
          />
          <circle cx="46" cy="18" r="1.7" fill="#fde047" />
          {/* Big sparkling emerald eyes */}
          <circle cx="25.5" cy="31.5" r="4.4" fill="#064e3b" />
          <circle cx="38.5" cy="31.5" r="4.4" fill="#064e3b" />
          <circle cx="25.5" cy="32.4" r="2.7" fill="#34d399" />
          <circle cx="38.5" cy="32.4" r="2.7" fill="#34d399" />
          <circle cx="23.9" cy="29.8" r="1.6" fill="#ffffff" />
          <circle cx="36.9" cy="29.8" r="1.6" fill="#ffffff" />
          <circle cx="27.2" cy="33.5" r="0.8" fill="#d1fae5" />
          <circle cx="40.2" cy="33.5" r="0.8" fill="#d1fae5" />
          {/* Rosy cheeks + cute little fangs */}
          <ellipse cx="20.3" cy="35.5" rx="2.5" ry="1.3" fill="#fb7185" opacity="0.65" />
          <ellipse cx="43.7" cy="35.5" rx="2.5" ry="1.3" fill="#fb7185" opacity="0.65" />
          <path d="M28 36.8 Q32 40.2 36 36.8" stroke="#0f172a" strokeWidth="1.9" strokeLinecap="round" />
          <polygon points="29.2,37.4 31,37.5 30,39.8" fill="#ffffff" />
          <polygon points="34.8,37.4 33,37.5 34,39.8" fill="#ffffff" />
        </svg>
      );

    /* 2. PHI TA KHON — Royal Amethyst Violet · Huge curled gold horns + narrow white V-mask + bell collar */
    case 'phitakhon':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
          {/* HUGE unmistakable curled golden festival horns spanning full width */}
          <path
            d="M21 20 C8 19, 2 9, 9 4.5 C14.5 2, 21 8.5, 25 15"
            fill="#fbbf24"
            stroke="#2e1065"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M43 20 C56 19, 62 9, 55 4.5 C49.5 2, 43 8.5, 39 15"
            fill="#fbbf24"
            stroke="#2e1065"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Decorative purple stripes on horns */}
          <path d="M10 10 L14 14 M15 8 L18 13 M54 10 L50 14 M49 8 L46 13" stroke="#9333ea" strokeWidth="1.8" strokeLinecap="round" />
          {/* Festive purple patchwork collar with tiny golden bells */}
          <path
            d="M15 47 L22 59 L32 52 L42 59 L49 47 Z"
            fill="#9333ea"
            stroke="#f5d0fe"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle cx="22" cy="58.5" r="2.7" fill="#fde047" stroke="#2e1065" strokeWidth="1.4" />
          <circle cx="42" cy="58.5" r="2.7" fill="#fde047" stroke="#2e1065" strokeWidth="1.4" />
          {/* Tall pointed snow-white Phi Ta Khon mask */}
          <path
            d="M18 24 C18 13, 25 10, 32 10 C39 10, 46 13, 46 24 C46 39, 40 50, 32 53 C24 50, 18 39, 18 24 Z"
            fill="#faf5ff"
            stroke="#2e1065"
            strokeWidth="2.4"
          />
          {/* Painted amethyst forehead diamond */}
          <polygon points="32,12 37,18.5 32,23.5 27,18.5" fill="#9333ea" />
          <circle cx="32" cy="18.2" r="1.6" fill="#fde047" />
          {/* Big sparkling violet chibi eyes */}
          <circle cx="25" cy="30" r="4.3" fill="#3b0764" />
          <circle cx="39" cy="30" r="4.3" fill="#3b0764" />
          <circle cx="25" cy="30.8" r="2.3" fill="#d8b4fe" />
          <circle cx="39" cy="30.8" r="2.3" fill="#d8b4fe" />
          <circle cx="23.5" cy="28.6" r="1.5" fill="#ffffff" />
          <circle cx="37.5" cy="28.6" r="1.5" fill="#ffffff" />
          {/* Cute rosy cheeks + painted Thai mask nose */}
          <ellipse cx="21" cy="36" rx="2.4" ry="1.3" fill="#f472b6" opacity="0.65" />
          <ellipse cx="43" cy="36" rx="2.4" ry="1.3" fill="#f472b6" opacity="0.65" />
          <path d="M32 32 L35 39 H29 Z" fill="#a855f7" stroke="#2e1065" strokeWidth="1.6" strokeLinejoin="round" />
          {/* Wide mischievous grin */}
          <path d="M24 43 Q32 49 40 43" stroke="#2e1065" strokeWidth="2.3" strokeLinecap="round" />
        </svg>
      );

    /* 3. KUMAN THONG — Warm Honey Gold · Plump golden child with black Juk topknot + jasmine wreath + red sash & soda */
    case 'kuman':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
          {/* Warm golden halo behind head */}
          <circle cx="32" cy="32" r="22" fill="#facc15" opacity="0.16" />
          {/* Tall black Thai topknot bun (Juk) */}
          <circle cx="32" cy="11.5" r="7.5" fill="#1c1917" stroke="#fde047" strokeWidth="1.8" />
          {/* White jasmine flower garland around bun */}
          <path d="M23 16.5 Q32 21.5 41 16.5" stroke="#fffbeb" strokeWidth="4.2" strokeLinecap="round" />
          <circle cx="26" cy="17.8" r="1.6" fill="#ef4444" />
          <circle cx="32" cy="18.8" r="1.7" fill="#f59e0b" />
          <circle cx="38" cy="17.8" r="1.6" fill="#ef4444" />
          {/* Golden robe with bright red diagonal sash */}
          <path
            d="M18 45 C18 41, 46 41, 46 45 L48 58 C48 60, 16 60, 16 58 Z"
            fill="#f59e0b"
            stroke="#291505"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M20 45 L44 57" stroke="#ef4444" strokeWidth="5.2" strokeLinecap="round" />
          {/* Chubby glowing golden face */}
          <circle cx="32" cy="32.5" r="14" fill="#fef08a" stroke="#291505" strokeWidth="2.2" />
          <circle cx="17.5" cy="32.5" r="3.4" fill="#fbbf24" stroke="#291505" strokeWidth="1.8" />
          <circle cx="46.5" cy="32.5" r="3.4" fill="#fbbf24" stroke="#291505" strokeWidth="1.8" />
          {/* Big happy sparkling eyes */}
          <circle cx="26.5" cy="31.5" r="3.7" fill="#2e1810" />
          <circle cx="37.5" cy="31.5" r="3.7" fill="#2e1810" />
          <circle cx="25.2" cy="30.1" r="1.5" fill="#ffffff" />
          <circle cx="36.2" cy="30.1" r="1.5" fill="#ffffff" />
          <ellipse cx="21.5" cy="36" rx="2.9" ry="1.5" fill="#fb7185" opacity="0.72" />
          <ellipse cx="42.5" cy="36" rx="2.9" ry="1.5" fill="#fb7185" opacity="0.72" />
          <path d="M28.5 37 Q32 40.3 35.5 37" stroke="#2e1810" strokeWidth="2" strokeLinecap="round" />
          {/* Iconic sweet red soda offering bottle */}
          <rect x="46" y="43" width="8.5" height="14.5" rx="3" fill="#ef4444" stroke="#291505" strokeWidth="1.9" />
          <path d="M50.2 43 L54.5 36.5" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    /* 4. SAN PHRA PHUM — Blazing Temple Orange · Sharp glowing Thai spirit house + tiny shy ghost inside */
    case 'sanphraphum':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
          {/* Pedestal pillar */}
          <rect x="26" y="46" width="12" height="13.5" rx="2" fill="#b45309" stroke="#290f05" strokeWidth="2.2" />
          <rect x="12" y="44" width="40" height="6" rx="2.5" fill="#fbbf24" stroke="#290f05" strokeWidth="2.2" />
          {/* Shrine room */}
          <rect x="17" y="27" width="30" height="18" rx="2" fill="#9a3412" stroke="#290f05" strokeWidth="2.2" />
          {/* Bright warm lantern-lit arched sanctuary doorway */}
          <path d="M23.5 45 V33 C23.5 28.2, 40.5 28.2, 40.5 33 V45 Z" fill="#fef08a" stroke="#f97316" strokeWidth="2" />
          {/* Cute tiny white ghost peeking out */}
          <path d="M27.5 44 V36.5 C27.5 33, 36.5 33, 36.5 36.5 V44 Z" fill="#ffffff" stroke="#290f05" strokeWidth="1.7" />
          <circle cx="30.2" cy="37.6" r="1.3" fill="#290f05" />
          <circle cx="33.8" cy="37.6" r="1.3" fill="#290f05" />
          <ellipse cx="28.7" cy="39.5" rx="1.1" ry="0.7" fill="#fb7185" opacity="0.7" />
          <ellipse cx="35.3" cy="39.5" rx="1.1" ry="0.7" fill="#fb7185" opacity="0.7" />
          {/* Sharp orange-gold Thai gabled triangle roof */}
          <path
            d="M6 29 L32 7.5 L58 29 L48 30 L32 16 L16 30 Z"
            fill="#f97316"
            stroke="#ffedd5"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Tall golden spire */}
          <path d="M32 2.5 L36.5 11 L32 14 L27.5 11 Z" fill="#fde047" stroke="#290f05" strokeWidth="1.8" />
          {/* Marigold flower garland drops */}
          <circle cx="15" cy="33" r="2.6" fill="#fde047" stroke="#290f05" strokeWidth="1.3" />
          <circle cx="15" cy="38" r="2.3" fill="#fb923c" stroke="#290f05" strokeWidth="1.3" />
          <circle cx="49" cy="33" r="2.6" fill="#fde047" stroke="#290f05" strokeWidth="1.3" />
          <circle cx="49" cy="38" r="2.3" fill="#fb923c" stroke="#290f05" strokeWidth="1.3" />
        </svg>
      );

    /* 5. YANT SCROLL — Sacred Cream-Bronze · Wide glowing parchment scroll + dark teak rods + bold red rune */
    case 'yant':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
          {/* Bright warm parchment scroll body */}
          <rect
            x="13"
            y="10"
            width="38"
            height="44"
            rx="4"
            fill="#fef3c7"
            stroke="#451a03"
            strokeWidth="2.4"
          />
          {/* Teak wooden rollers top & bottom */}
          <rect x="7" y="7" width="50" height="8" rx="4" fill="#92400e" stroke="#fde68a" strokeWidth="1.5" />
          <rect x="7" y="49" width="50" height="8" rx="4" fill="#92400e" stroke="#fde68a" strokeWidth="1.5" />
          {/* Gold end-caps */}
          <circle cx="11" cy="11" r="2.3" fill="#fde047" />
          <circle cx="53" cy="11" r="2.3" fill="#fde047" />
          <circle cx="11" cy="53" r="2.3" fill="#fde047" />
          <circle cx="53" cy="53" r="2.3" fill="#fde047" />
          {/* Bold crimson Thai sacred diamond Yant sigil */}
          <polygon
            points="32,18 46,32 32,46 18,32"
            fill="#ffe4e6"
            stroke="#be123c"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Cute tiny glowing mystic eye/smile in the center of the sacred seal */}
          <circle cx="32" cy="32" r="6.8" fill="#be123c" />
          <circle cx="29.5" cy="31" r="1.4" fill="#fef3c7" />
          <circle cx="34.5" cy="31" r="1.4" fill="#fef3c7" />
          <path d="M30.2 34.4 Q32 36 33.8 34.4" stroke="#fef3c7" strokeWidth="1.4" strokeLinecap="round" />
          {/* Four corner sacred ink dots */}
          <circle cx="19.5" cy="20.5" r="2.1" fill="#be123c" />
          <circle cx="44.5" cy="20.5" r="2.1" fill="#be123c" />
          <circle cx="19.5" cy="43.5" r="2.1" fill="#be123c" />
          <circle cx="44.5" cy="43.5" r="2.1" fill="#be123c" />
        </svg>
      );

    /* 6. LOTUS — Hot Sakura Magenta · Wide blooming 5-petal pink lotus + cute happy golden face */
    case 'lotus':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
          {/* Luminous pink glow */}
          <circle cx="32" cy="32" r="24" fill="#f472b6" opacity="0.2" />
          {/* Dark emerald lily pad */}
          <ellipse cx="32" cy="52.5" rx="25" ry="6.8" fill="#10b981" stroke="#064e3b" strokeWidth="2.2" />
          {/* Outer magenta blooming petals */}
          <path
            d="M32 7.5 C42 18, 45 34, 32 48 C19 34, 22 18, 32 7.5 Z"
            fill="#f472b6"
            stroke="#500724"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M9.5 20 C22 19, 31 32, 31 48 C17 46, 8 34, 9.5 20 Z"
            fill="#ec4899"
            stroke="#500724"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M54.5 20 C42 19, 33 32, 33 48 C47 46, 56 34, 54.5 20 Z"
            fill="#ec4899"
            stroke="#500724"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Front bright pastel-pink petals */}
          <path
            d="M6 38 C16 33, 27 39, 30 50 C18 52, 9 47, 6 38 Z"
            fill="#fbcfe8"
            stroke="#500724"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M58 38 C48 33, 37 39, 34 50 C46 52, 55 47, 58 38 Z"
            fill="#fbcfe8"
            stroke="#500724"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Sunny yellow lotus center with adorable happy face */}
          <circle cx="32" cy="38" r="9.8" fill="#fde047" stroke="#500724" strokeWidth="2.1" />
          <path d="M27.2 37.2 Q29 34.8 30.8 37.2 M33.2 37.2 Q35 34.8 36.8 37.2" stroke="#831843" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="26.4" cy="40" rx="1.7" ry="1" fill="#fb7185" opacity="0.7" />
          <ellipse cx="37.6" cy="40" rx="1.7" ry="1" fill="#fb7185" opacity="0.7" />
          <path d="M30.2 41 Q32 42.8 33.8 41" stroke="#831843" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    /* 7. INCENSE CANDLES — Ruby Crimson Red · 3 tall vertical candles & bright flames (trident shape!) + cute center face */
    case 'incense':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
          {/* Warm ruby flame glow */}
          <ellipse cx="32" cy="20" rx="22" ry="13" fill="#fb7185" opacity="0.22" />
          {/* Left candle + bright flame */}
          <rect x="9.5" y="28" width="13" height="25" rx="3.5" fill="#f43f5e" stroke="#2b0611" strokeWidth="2.2" />
          <path d="M16 14.5 C20.2 19.5, 20.2 26, 16 26 C11.8 26, 11.8 19.5, 16 14.5 Z" fill="#fb923c" stroke="#2b0611" strokeWidth="1.7" />
          <path d="M16 18.8 C17.7 21.5, 17.7 24.5, 16 24.5 C14.3 24.5, 14.3 21.5, 16 18.8 Z" fill="#fef08a" />

          {/* Right candle + bright flame */}
          <rect x="41.5" y="28" width="13" height="25" rx="3.5" fill="#f43f5e" stroke="#2b0611" strokeWidth="2.2" />
          <path d="M48 14.5 C52.2 19.5, 52.2 26, 48 26 C43.8 26, 43.8 19.5, 48 14.5 Z" fill="#fb923c" stroke="#2b0611" strokeWidth="1.7" />
          <path d="M48 18.8 C49.7 21.5, 49.7 24.5, 48 24.5 C46.3 24.5, 46.3 21.5, 48 18.8 Z" fill="#fef08a" />

          {/* Tall hero center candle */}
          <rect x="23.5" y="21" width="17" height="32" rx="4" fill="#e11d48" stroke="#fecdd3" strokeWidth="1.6" />
          {/* Dripping cream wax */}
          <path
            d="M23.5 25 C23.5 21, 40.5 21, 40.5 25 L40.5 29 C38 29, 37 26, 35 28 C33 29, 33 32.5, 31 32.5 C29 32.5, 29 28, 26 29 C24.5 29, 23.5 30, 23.5 28 Z"
            fill="#fff1f2"
            stroke="#2b0611"
            strokeWidth="1.5"
          />
          {/* Cute tiny sleepy/happy candle face */}
          <circle cx="29" cy="39" r="1.6" fill="#fff1f2" />
          <circle cx="35" cy="39" r="1.6" fill="#fff1f2" />
          <path d="M30.5 42.5 Q32 44 33.5 42.5" stroke="#fde047" strokeWidth="1.5" strokeLinecap="round" />

          {/* Tall glowing hero center flame */}
          <path d="M32 5.5 C37.8 11.5, 37.8 19, 32 19 C26.2 19, 26.2 11.5, 32 5.5 Z" fill="#fbbf24" stroke="#2b0611" strokeWidth="1.9" />
          <path d="M32 10 C34.5 13, 34.5 17.5, 32 17.5 C29.5 17.5, 29.5 13, 32 10 Z" fill="#fef9c3" />

          {/* Golden Thai offering dish */}
          <path d="M8 52 H56 L50 59 H14 Z" fill="#f59e0b" stroke="#2b0611" strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      );

    /* 8. SPIRIT LANTERN — Electric Sky Cyan · Tall glowing cyan paper lantern + dark gold caps + tassels */
    case 'lantern':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
          {/* Ethereal cyan halo */}
          <circle cx="32" cy="30" r="22" fill="#22d3ee" opacity="0.22" />
          {/* Hanging cord */}
          <line x1="32" y1="2.5" x2="32" y2="10" stroke="#67e8f9" strokeWidth="2.6" strokeLinecap="round" />
          {/* Golden tassels */}
          <path d="M25.5 49 L22.5 60 M32 50 L32 61 M38.5 49 L41.5 60" stroke="#fbbf24" strokeWidth="2.8" strokeLinecap="round" />
          {/* Plump glowing cyan paper lantern */}
          <rect x="14" y="13" width="36" height="34" rx="15" fill="#22d3ee" stroke="#ecfeff" strokeWidth="1.8" />
          <ellipse cx="32" cy="30" rx="11.5" ry="15" fill="#cffafe" opacity="0.88" />
          <ellipse cx="32" cy="30" rx="11.5" ry="15" stroke="#0891b2" strokeWidth="1.8" />
          {/* Dark lacquer & gold lantern caps */}
          <rect x="19.5" y="9" width="25" height="6.5" rx="3" fill="#0f172a" stroke="#facc15" strokeWidth="1.9" />
          <rect x="20.5" y="45" width="23" height="6" rx="2.8" fill="#0f172a" stroke="#facc15" strokeWidth="1.9" />
          {/* Cute glowing lantern spirit face */}
          <circle cx="26.5" cy="29.5" r="3.4" fill="#082f49" />
          <circle cx="37.5" cy="29.5" r="3.4" fill="#082f49" />
          <circle cx="25.3" cy="28.3" r="1.3" fill="#ffffff" />
          <circle cx="36.3" cy="28.3" r="1.3" fill="#ffffff" />
          <ellipse cx="22.5" cy="33.8" rx="2" ry="1.1" fill="#fb7185" opacity="0.6" />
          <ellipse cx="41.5" cy="33.8" rx="2" ry="1.1" fill="#fb7185" opacity="0.6" />
          <circle cx="32" cy="34.5" r="1.9" fill="#082f49" />
        </svg>
      );

    /* 9. HAUNTED MIRROR — Moonlit Cobalt Blue · Tilted diagonal handheld oval mirror + cute shy moon-spirit reflection */
    case 'mirror':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
          <g transform="rotate(24 32 32)">
            {/* Long royal-blue handheld mirror handle */}
            <rect x="27.5" y="43" width="9" height="17" rx="4.5" fill="#1d4ed8" stroke="#bfdbfe" strokeWidth="1.8" />
            <circle cx="32" cy="56" r="2.6" fill="#fde047" />
            {/* Ornate cobalt & gold oval frame */}
            <ellipse cx="32" cy="26" rx="18.5" ry="20.5" fill="#2563eb" stroke="#bfdbfe" strokeWidth="1.8" />
            <ellipse cx="32" cy="26" rx="13.5" ry="15.5" fill="#dbeafe" stroke="#fbbf24" strokeWidth="2.2" />
            {/* Crisp white glass gleam */}
            <path d="M21.5 17 L30 12 M20 24 L35 15" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" opacity="0.9" />
            {/* Cute little peeking blue moon-ghost inside mirror */}
            <circle cx="28" cy="27" r="2.5" fill="#1e3a8a" />
            <circle cx="36.5" cy="27" r="2.5" fill="#1e3a8a" />
            <circle cx="27.2" cy="26.1" r="1" fill="#ffffff" />
            <circle cx="35.7" cy="26.1" r="1" fill="#ffffff" />
            <ellipse cx="25" cy="30.5" rx="1.8" ry="1" fill="#f472b6" opacity="0.65" />
            <ellipse cx="39.5" cy="30.5" rx="1.8" ry="1" fill="#f472b6" opacity="0.65" />
            <path d="M30 31.2 Q32.2 33 34.4 31.2" stroke="#1e3a8a" strokeWidth="1.6" strokeLinecap="round" />
            {/* Mystic crack on edge */}
            <path d="M43 20 L38 24 L41 28" stroke="#1e3a8a" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
            {/* Top gold diamond gem */}
            <polygon points="32,1.5 37,7.5 32,11.5 27,7.5" fill="#fde047" stroke="#0f172a" strokeWidth="1.6" />
          </g>
        </svg>
      );

    /* 10. KRIS DAGGER — Moon-Silver Steel · Bold diagonal wavy blade corner-to-corner + gold guard + cute sparkle stars */
    case 'kris':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
          {/* Moonlit steel glow */}
          <path d="M16 48 L52 12" stroke="#cbd5e1" strokeWidth="18" strokeLinecap="round" opacity="0.16" />
          {/* Bold diagonal wavy Thai Kris blade */}
          <path
            d="M55.5 7.5 C52.5 17, 45 19, 42 26 C39 33, 32 34, 29 40 L20 33 C23 27, 30 25, 33 18 C36 12, 45.5 7.5, 55.5 7.5 Z"
            fill="#cbd5e1"
            stroke="#0f172a"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Gleaming bright white blade ridge */}
          <path
            d="M50.5 11.5 C44.5 16, 40 21, 36 27 C32 32, 29 35, 25 37"
            stroke="#ffffff"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          {/* Wide ornate golden crossguard with cute ruby spirit gem */}
          <path
            d="M13.5 30.5 L33.5 48.5 L28 53.5 L8.5 35.5 Z"
            fill="#fbbf24"
            stroke="#0f172a"
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <circle cx="21" cy="42" r="3" fill="#f43f5e" stroke="#fef08a" strokeWidth="1.2" />
          {/* Curved dark-wood Kris pistol-grip hilt */}
          <path
            d="M16.5 44 C10.5 49, 6.5 53, 11.5 57.5 C15.5 60.5, 20.5 55.5, 23 50 Z"
            fill="#78350f"
            stroke="#fde68a"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Bright cute starlight sparkles */}
          <path d="M16 14 L18 8.5 L20 14 L25.5 16 L20 18 L18 23.5 L16 18 L10.5 16 Z" fill="#f8fafc" />
          <path d="M48 41 L49.5 36.5 L51 41 L55.5 42.5 L51 44 L49.5 48.5 L48 44 L43.5 42.5 Z" fill="#fde047" />
        </svg>
      );

    /* 11. BETEL LEAF & NUTS — Fresh Jungle Lime-Green · Giant glossy lime heart leaf + 2 smiling red-orange nuts */
    case 'betel':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
          {/* Lush lime glow */}
          <circle cx="32" cy="34" r="23" fill="#84cc16" opacity="0.2" />
          {/* Giant bright lime-emerald heart-shaped Thai betel leaf */}
          <path
            d="M32 54 C9 48, 5 24, 17.5 13.5 C23.5 8.5, 30 13.5, 32 19.5 C34 13.5, 40.5 8.5, 46.5 13.5 C59 24, 55 48, 32 54 Z"
            fill="#65a30d"
            stroke="#d9f99d"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Crisp bright leaf veins */}
          <path
            d="M32 20 V50 M22 22 L32 34 M42 22 L32 34"
            stroke="#bef264"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Two adorable blushing red & orange smiling betel nuts */}
          <circle cx="24" cy="44" r="9.5" fill="#ef4444" stroke="#1a2e05" strokeWidth="2.2" />
          <circle cx="21.4" cy="42.8" r="1.7" fill="#ffffff" />
          <circle cx="26.6" cy="42.8" r="1.7" fill="#ffffff" />
          <circle cx="21.4" cy="42.8" r="0.7" fill="#1a2e05" />
          <circle cx="26.6" cy="42.8" r="0.7" fill="#1a2e05" />
          <path d="M22.3 46.6 Q24 48.4 25.7 46.6" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />

          <circle cx="41" cy="45" r="9" fill="#f97316" stroke="#1a2e05" strokeWidth="2.2" />
          <circle cx="38.5" cy="43.8" r="1.6" fill="#ffffff" />
          <circle cx="43.5" cy="43.8" r="1.6" fill="#ffffff" />
          <circle cx="38.5" cy="43.8" r="0.7" fill="#1a2e05" />
          <circle cx="43.5" cy="43.8" r="0.7" fill="#1a2e05" />
          <path d="M39.5 47.4 Q41 49 42.5 47.4" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    /* 12. GRAVEYARD CROW — Blood-Moon Pitch Obsidian · Giant glowing crimson moon + cute plump jet-black crow profile */
    case 'crow':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
          {/* HUGE unmistakable crimson-rose blood moon */}
          <circle cx="34" cy="27" r="21" fill="#f43f5e" />
          <circle cx="34" cy="27" r="16.5" fill="#fb7185" opacity="0.55" />
          {/* Tiny twilight stars */}
          <circle cx="11" cy="14" r="1.4" fill="#fde047" />
          <circle cx="53" cy="12" r="1.2" fill="#fda4af" />
          {/* Twisted branch */}
          <path d="M8 53 Q32 49 56 54" stroke="#7c2d12" strokeWidth="3.5" strokeLinecap="round" />
          {/* Plump cute side-profile jet-black crow facing right */}
          <path
            d="M15 49 L9 54 L19 52 C26 53, 39 50, 42 40 C44 33, 40 24, 34 22 C28 20, 22 25, 21 32 C17 36, 15 43, 15 49 Z"
            fill="#0b0514"
            stroke="#e2e8f0"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Sharp bright yellow beak facing right */}
          <polygon points="40,26 54,30 41,34" fill="#fde047" stroke="#0b0514" strokeWidth="1.7" strokeLinejoin="round" />
          {/* Cute sparkling golden eye + rosy dot */}
          <circle cx="35" cy="29" r="4.1" fill="#fde047" />
          <circle cx="36" cy="29" r="2.1" fill="#0b0514" />
          <circle cx="34.4" cy="27.7" r="1.2" fill="#ffffff" />
          <ellipse cx="32.5" cy="34.5" rx="2.1" ry="1.1" fill="#fb7185" opacity="0.7" />
          {/* Little yellow bird feet */}
          <path d="M28 50 V55 M35 49 V54" stroke="#fde047" strokeWidth="2.4" strokeLinecap="round" />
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
          background: `radial-gradient(circle at 50% 42%, ${accent.aura} 0%, ${accent.bgTop} 46%, ${accent.bgBottom} 100%)`,
        }}
      >
        {/* Subtle dark-fantasy glass bevel & colored inner rim */}
        <div
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
          style={{
            boxShadow: `inset 0 1px 0 rgba(255,255,255,0.26), inset 0 0 10px rgba(6,2,14,0.48)`,
          }}
        />
        <div className="relative z-10 w-[94%] h-[94%] flex items-center justify-center pointer-events-none select-none drop-shadow-[0_2px_4px_rgba(6,2,14,0.65)]">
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
