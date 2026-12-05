import React, { useEffect, useState } from 'react';
import cuteShrineMenuImg from './assets/images/cute_thai_shrine_menu_1796364563421.jpg';
import cuteBoardBgImg from './assets/images/cute_thai_board_bg_1796364565784.jpg';

export const HORROR_MENU_BACKDROP_IMG = cuteShrineMenuImg;
export const HORROR_BOARD_BACKDROP_IMG = cuteBoardBgImg;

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
 * Vivid, luminous jewel-toned palettes across all 12 non-colliding hues of the
 * color wheel so every tile pops vibrantly off the dark twilight board and is
 * effortlessly recognizable at a glance.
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
  // 1. Vivid Emerald-Mint (Krasue)
  krasue: {
    rim: '#6ee7b7',
    glow: 'rgba(52, 211, 153, 0.56)',
    aura: 'rgba(110, 231, 183, 0.52)',
    particle: '#6ee7b7',
    bgTop: '#10b981',
    bgBottom: '#047857',
    edgeBottom: '#064e3b',
  },
  // 2. Electric Royal Amethyst (Phi Ta Khon)
  phitakhon: {
    rim: '#e9d5ff',
    glow: 'rgba(192, 132, 252, 0.58)',
    aura: 'rgba(216, 180, 254, 0.5)',
    particle: '#e9d5ff',
    bgTop: '#9333ea',
    bgBottom: '#581c87',
    edgeBottom: '#3b0764',
  },
  // 3. Radiant Sunburst Gold (Kuman Thong)
  kuman: {
    rim: '#fef08a',
    glow: 'rgba(250, 204, 21, 0.58)',
    aura: 'rgba(254, 240, 138, 0.54)',
    particle: '#fef08a',
    bgTop: '#f59e0b',
    bgBottom: '#b45309',
    edgeBottom: '#78350f',
  },
  // 4. Vivid Tangerine Sunset Orange (Spirit House)
  sanphraphum: {
    rim: '#fed7aa',
    glow: 'rgba(251, 146, 60, 0.56)',
    aura: 'rgba(253, 186, 116, 0.5)',
    particle: '#fdba74',
    bgTop: '#f97316',
    bgBottom: '#c2410c',
    edgeBottom: '#7c2d12',
  },
  // 5. Luminous Ivory-Gold Parchment (Sacred Yant)
  yant: {
    rim: '#fffbeb',
    glow: 'rgba(254, 243, 199, 0.55)',
    aura: 'rgba(255, 251, 235, 0.68)',
    particle: '#fde68a',
    bgTop: '#fde68a',
    bgBottom: '#d97706',
    edgeBottom: '#78350f',
  },
  // 6. Hot Sakura Magenta-Pink (Pink Lotus)
  lotus: {
    rim: '#fbcfe8',
    glow: 'rgba(244, 114, 182, 0.6)',
    aura: 'rgba(249, 168, 212, 0.55)',
    particle: '#fbcfe8',
    bgTop: '#ec4899',
    bgBottom: '#9d174d',
    edgeBottom: '#500724',
  },
  // 7. Vivid Cherry-Ruby Red (Ritual Candles)
  incense: {
    rim: '#fda4af',
    glow: 'rgba(244, 63, 94, 0.6)',
    aura: 'rgba(253, 164, 175, 0.5)',
    particle: '#fda4af',
    bgTop: '#e11d48',
    bgBottom: '#9f1239',
    edgeBottom: '#4c0519',
  },
  // 8. Electric Aqua Cyan (Spirit Lantern)
  lantern: {
    rim: '#a5f3fc',
    glow: 'rgba(34, 211, 238, 0.6)',
    aura: 'rgba(165, 243, 252, 0.54)',
    particle: '#a5f3fc',
    bgTop: '#06b6d4',
    bgBottom: '#0e7490',
    edgeBottom: '#164e63',
  },
  // 9. Vivid Royal Sapphire Blue (Cursed Mirror)
  mirror: {
    rim: '#93c5fd',
    glow: 'rgba(96, 165, 250, 0.58)',
    aura: 'rgba(147, 197, 253, 0.52)',
    particle: '#bfdbfe',
    bgTop: '#2563eb',
    bgBottom: '#1d4ed8',
    edgeBottom: '#1e3a8a',
  },
  // 10. Vibrant Indigo-Periwinkle & Silver (Sacred Kris)
  kris: {
    rim: '#c7d2fe',
    glow: 'rgba(129, 140, 248, 0.56)',
    aura: 'rgba(199, 210, 254, 0.52)',
    particle: '#e0e7ff',
    bgTop: '#6366f1',
    bgBottom: '#3730a3',
    edgeBottom: '#1e1b4b',
  },
  // 11. Bright Spring Lime-Green (Betel Offering)
  betel: {
    rim: '#ecfccb',
    glow: 'rgba(163, 230, 53, 0.56)',
    aura: 'rgba(217, 249, 157, 0.52)',
    particle: '#d9f99d',
    bgTop: '#84cc16',
    bgBottom: '#3f6212',
    edgeBottom: '#1a2e05',
  },
  // 12. Twilight Plum & Scarlet Blood-Moon (Blood-Moon Crow)
  crow: {
    rim: '#fda4af',
    glow: 'rgba(244, 63, 94, 0.58)',
    aura: 'rgba(251, 113, 133, 0.48)',
    particle: '#fda4af',
    bgTop: '#be123c',
    bgBottom: '#581c87',
    edgeBottom: '#3b0764',
  },
};

const TILE_ALT_LABELS: Record<TileType, string> = {
  krasue: 'Cute colorful chibi Krasue ghost girl on emerald-mint tile',
  phitakhon: 'Cute colorful chibi Phi Ta Khon festival mask with curled gold horns on royal purple tile',
  kuman: 'Cute golden Kuman Thong spirit child with jasmine topknot on sunburst gold tile',
  sanphraphum: 'Cute miniature Thai spirit house with peeking ghost on tangerine orange tile',
  yant: 'Cute sacred cream Thai Yant parchment scroll with glowing crimson seal',
  lotus: 'Cute luminous sakura-pink blooming Thai lotus flower on magenta tile',
  incense: 'Cute trio of ruby-red Thai ritual candles with golden flames',
  lantern: 'Cute glowing aqua-cyan Thai spirit lantern with gold tassels',
  mirror: 'Cute tilted sapphire-blue handheld haunted moon mirror',
  kris: 'Cute diagonal gleaming silver Thai Kris ritual dagger on indigo tile',
  betel: 'Cute bright lime-green heart-shaped betel leaf with smiling red and orange betel nuts',
  crow: 'Cute black midnight crow silhouetted against a glowing scarlet blood moon',
};

function encodeSvgDataUri(innerSvg: string): string {
  const full = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">${innerSvg}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(full)}`;
}

/**
 * Pre-encoded cute dark-fantasy chibi Thai horror SVG textures.
 * Rendering as cached data-URI <img> reduces a 90-tile board from ~2,200 inline SVG
 * DOM nodes down to 90 simple image nodes sharing 12 GPU-cached textures.
 */
const CHIBI_TILE_SVG_URIS: Record<TileType, string> = {
  krasue: encodeSvgDataUri(
    `<path d="M10 40 C5 30, 11 19, 17 13 C14 24, 16 32, 20 38 C16 46, 21 55, 32 60 C43 55, 48 46, 44 38 C48 32, 50 24, 47 13 C53 19, 59 30, 54 40 C51 49, 43 58, 32 62 C21 58, 13 49, 10 40 Z" fill="#34d399" opacity="0.32"/>` +
      `<path d="M25 44 C23 50, 24 55, 28 58 M32 45 V59 M39 44 C41 50, 40 55, 36 58" stroke="#6ee7b7" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path d="M32 48.8 C32 45.8, 26.8 45, 26.8 48.2 C26.8 51.2, 32 54.4, 32 54.4 C32 54.4, 37.2 51.2, 37.2 48.2 C37.2 45, 32 45.8, 32 48.8 Z" fill="#fb7185" stroke="#081c18" stroke-width="1.8"/>` +
      `<path d="M11 33 C9 16, 19 8, 32 8 C45 8, 55 16, 53 33 C52 41, 47 45, 43 44 L21 44 C17 45, 12 41, 11 33 Z" fill="#172554" stroke="#6ee7b7" stroke-width="1.6" stroke-linejoin="round"/>` +
      `<ellipse cx="32" cy="31" rx="15" ry="13.5" fill="#dcfce7" stroke="#0d1b2a" stroke-width="2"/>` +
      `<path d="M17 27 C18.5 15, 25 11.5, 32 11.5 C39 11.5, 45.5 15, 47 27 C42 24.5, 39 21, 36 25 C34 20.5, 30 20.5, 28 25 C25 21, 22 24.5, 17 27 Z" fill="#1e3a8a" stroke="#0d1b2a" stroke-width="1.6" stroke-linejoin="round"/>` +
      `<path d="M42 17 C43 11, 48 11, 48 16 C53 14, 54 19, 49 21 C50 25, 45 25, 43 21 Z" fill="#f472b6" stroke="#4c0519" stroke-width="1.4"/>` +
      `<circle cx="46" cy="18" r="1.7" fill="#fde047"/>` +
      `<circle cx="25.5" cy="31.5" r="4.4" fill="#064e3b"/>` +
      `<circle cx="38.5" cy="31.5" r="4.4" fill="#064e3b"/>` +
      `<circle cx="25.5" cy="32.4" r="2.7" fill="#34d399"/>` +
      `<circle cx="38.5" cy="32.4" r="2.7" fill="#34d399"/>` +
      `<circle cx="23.9" cy="29.8" r="1.6" fill="#ffffff"/>` +
      `<circle cx="36.9" cy="29.8" r="1.6" fill="#ffffff"/>` +
      `<circle cx="27.2" cy="33.5" r="0.8" fill="#d1fae5"/>` +
      `<circle cx="40.2" cy="33.5" r="0.8" fill="#d1fae5"/>` +
      `<ellipse cx="20.3" cy="35.5" rx="2.5" ry="1.3" fill="#fb7185" opacity="0.65"/>` +
      `<ellipse cx="43.7" cy="35.5" rx="2.5" ry="1.3" fill="#fb7185" opacity="0.65"/>` +
      `<path d="M28 36.8 Q32 40.2 36 36.8" stroke="#0f172a" stroke-width="1.9" stroke-linecap="round"/>` +
      `<polygon points="29.2,37.4 31,37.5 30,39.8" fill="#ffffff"/>` +
      `<polygon points="34.8,37.4 33,37.5 34,39.8" fill="#ffffff"/>`
  ),

  phitakhon: encodeSvgDataUri(
    `<path d="M21 20 C8 19, 2 9, 9 4.5 C14.5 2, 21 8.5, 25 15" fill="#facc15" stroke="#2e1065" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M43 20 C56 19, 62 9, 55 4.5 C49.5 2, 43 8.5, 39 15" fill="#facc15" stroke="#2e1065" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M10 10 L14 14 M15 8 L18 13 M54 10 L50 14 M49 8 L46 13" stroke="#ec4899" stroke-width="2" stroke-linecap="round"/>` +
      `<path d="M15 47 L22 59 L32 52 L42 59 L49 47 Z" fill="#06b6d4" stroke="#f5d0fe" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<circle cx="22" cy="58.5" r="2.8" fill="#fde047" stroke="#2e1065" stroke-width="1.4"/>` +
      `<circle cx="42" cy="58.5" r="2.8" fill="#fde047" stroke="#2e1065" stroke-width="1.4"/>` +
      `<path d="M18 24 C18 13, 25 10, 32 10 C39 10, 46 13, 46 24 C46 39, 40 50, 32 53 C24 50, 18 39, 18 24 Z" fill="#ffffff" stroke="#2e1065" stroke-width="2.4"/>` +
      `<polygon points="32,12 37.5,18.5 32,23.5 26.5,18.5" fill="#ec4899"/>` +
      `<circle cx="32" cy="18.2" r="1.8" fill="#fde047"/>` +
      `<circle cx="25" cy="30" r="4.4" fill="#3b0764"/>` +
      `<circle cx="39" cy="30" r="4.4" fill="#3b0764"/>` +
      `<circle cx="25" cy="30.8" r="2.4" fill="#22d3ee"/>` +
      `<circle cx="39" cy="30.8" r="2.4" fill="#22d3ee"/>` +
      `<circle cx="23.5" cy="28.6" r="1.5" fill="#ffffff"/>` +
      `<circle cx="37.5" cy="28.6" r="1.5" fill="#ffffff"/>` +
      `<ellipse cx="21" cy="36" rx="2.6" ry="1.4" fill="#f472b6" opacity="0.82"/>` +
      `<ellipse cx="43" cy="36" rx="2.6" ry="1.4" fill="#f472b6" opacity="0.82"/>` +
      `<path d="M32 32 L35.5 39 H28.5 Z" fill="#f97316" stroke="#2e1065" stroke-width="1.6" stroke-linejoin="round"/>` +
      `<path d="M24 43 Q32 49 40 43" stroke="#e11d48" stroke-width="2.5" stroke-linecap="round"/>`
  ),

  kuman: encodeSvgDataUri(
    `<circle cx="32" cy="32" r="22" fill="#facc15" opacity="0.16"/>` +
      `<circle cx="32" cy="11.5" r="7.5" fill="#1c1917" stroke="#fde047" stroke-width="1.8"/>` +
      `<path d="M23 16.5 Q32 21.5 41 16.5" stroke="#fffbeb" stroke-width="4.2" stroke-linecap="round"/>` +
      `<circle cx="26" cy="17.8" r="1.6" fill="#ef4444"/>` +
      `<circle cx="32" cy="18.8" r="1.7" fill="#f59e0b"/>` +
      `<circle cx="38" cy="17.8" r="1.6" fill="#ef4444"/>` +
      `<path d="M18 45 C18 41, 46 41, 46 45 L48 58 C48 60, 16 60, 16 58 Z" fill="#f59e0b" stroke="#291505" stroke-width="2.2" stroke-linejoin="round"/>` +
      `<path d="M20 45 L44 57" stroke="#ef4444" stroke-width="5.2" stroke-linecap="round"/>` +
      `<circle cx="32" cy="32.5" r="14" fill="#fef08a" stroke="#291505" stroke-width="2.2"/>` +
      `<circle cx="17.5" cy="32.5" r="3.4" fill="#fbbf24" stroke="#291505" stroke-width="1.8"/>` +
      `<circle cx="46.5" cy="32.5" r="3.4" fill="#fbbf24" stroke="#291505" stroke-width="1.8"/>` +
      `<circle cx="26.5" cy="31.5" r="3.7" fill="#2e1810"/>` +
      `<circle cx="37.5" cy="31.5" r="3.7" fill="#2e1810"/>` +
      `<circle cx="25.2" cy="30.1" r="1.5" fill="#ffffff"/>` +
      `<circle cx="36.2" cy="30.1" r="1.5" fill="#ffffff"/>` +
      `<ellipse cx="21.5" cy="36" rx="2.9" ry="1.5" fill="#fb7185" opacity="0.72"/>` +
      `<ellipse cx="42.5" cy="36" rx="2.9" ry="1.5" fill="#fb7185" opacity="0.72"/>` +
      `<path d="M28.5 37 Q32 40.3 35.5 37" stroke="#2e1810" stroke-width="2" stroke-linecap="round"/>` +
      `<rect x="46" y="43" width="8.5" height="14.5" rx="3" fill="#ef4444" stroke="#291505" stroke-width="1.9"/>` +
      `<path d="M50.2 43 L54.5 36.5" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/>`
  ),

  sanphraphum: encodeSvgDataUri(
    `<rect x="26" y="46" width="12" height="13.5" rx="2" fill="#b45309" stroke="#290f05" stroke-width="2.2"/>` +
      `<rect x="12" y="44" width="40" height="6" rx="2.5" fill="#fbbf24" stroke="#290f05" stroke-width="2.2"/>` +
      `<rect x="17" y="27" width="30" height="18" rx="2" fill="#9a3412" stroke="#290f05" stroke-width="2.2"/>` +
      `<path d="M23.5 45 V33 C23.5 28.2, 40.5 28.2, 40.5 33 V45 Z" fill="#fef08a" stroke="#f97316" stroke-width="2"/>` +
      `<path d="M27.5 44 V36.5 C27.5 33, 36.5 33, 36.5 36.5 V44 Z" fill="#ffffff" stroke="#290f05" stroke-width="1.7"/>` +
      `<circle cx="30.2" cy="37.6" r="1.3" fill="#290f05"/>` +
      `<circle cx="33.8" cy="37.6" r="1.3" fill="#290f05"/>` +
      `<ellipse cx="28.7" cy="39.5" rx="1.1" ry="0.7" fill="#fb7185" opacity="0.7"/>` +
      `<ellipse cx="35.3" cy="39.5" rx="1.1" ry="0.7" fill="#fb7185" opacity="0.7"/>` +
      `<path d="M6 29 L32 7.5 L58 29 L48 30 L32 16 L16 30 Z" fill="#f97316" stroke="#ffedd5" stroke-width="1.6" stroke-linejoin="round"/>` +
      `<path d="M32 2.5 L36.5 11 L32 14 L27.5 11 Z" fill="#fde047" stroke="#290f05" stroke-width="1.8"/>` +
      `<circle cx="15" cy="33" r="2.6" fill="#fde047" stroke="#290f05" stroke-width="1.3"/>` +
      `<circle cx="15" cy="38" r="2.3" fill="#fb923c" stroke="#290f05" stroke-width="1.3"/>` +
      `<circle cx="49" cy="33" r="2.6" fill="#fde047" stroke="#290f05" stroke-width="1.3"/>` +
      `<circle cx="49" cy="38" r="2.3" fill="#fb923c" stroke="#290f05" stroke-width="1.3"/>`
  ),

  yant: encodeSvgDataUri(
    `<rect x="13" y="10" width="38" height="44" rx="4" fill="#fef3c7" stroke="#451a03" stroke-width="2.4"/>` +
      `<rect x="7" y="7" width="50" height="8" rx="4" fill="#92400e" stroke="#fde68a" stroke-width="1.5"/>` +
      `<rect x="7" y="49" width="50" height="8" rx="4" fill="#92400e" stroke="#fde68a" stroke-width="1.5"/>` +
      `<circle cx="11" cy="11" r="2.3" fill="#fde047"/>` +
      `<circle cx="53" cy="11" r="2.3" fill="#fde047"/>` +
      `<circle cx="11" cy="53" r="2.3" fill="#fde047"/>` +
      `<circle cx="53" cy="53" r="2.3" fill="#fde047"/>` +
      `<polygon points="32,18 46,32 32,46 18,32" fill="#ffe4e6" stroke="#be123c" stroke-width="3" stroke-linejoin="round"/>` +
      `<circle cx="32" cy="32" r="6.8" fill="#be123c"/>` +
      `<circle cx="29.5" cy="31" r="1.4" fill="#fef3c7"/>` +
      `<circle cx="34.5" cy="31" r="1.4" fill="#fef3c7"/>` +
      `<path d="M30.2 34.4 Q32 36 33.8 34.4" stroke="#fef3c7" stroke-width="1.4" stroke-linecap="round"/>` +
      `<circle cx="19.5" cy="20.5" r="2.1" fill="#be123c"/>` +
      `<circle cx="44.5" cy="20.5" r="2.1" fill="#be123c"/>` +
      `<circle cx="19.5" cy="43.5" r="2.1" fill="#be123c"/>` +
      `<circle cx="44.5" cy="43.5" r="2.1" fill="#be123c"/>`
  ),

  lotus: encodeSvgDataUri(
    `<circle cx="32" cy="32" r="24" fill="#f472b6" opacity="0.2"/>` +
      `<ellipse cx="32" cy="52.5" rx="25" ry="6.8" fill="#10b981" stroke="#064e3b" stroke-width="2.2"/>` +
      `<path d="M32 7.5 C42 18, 45 34, 32 48 C19 34, 22 18, 32 7.5 Z" fill="#f472b6" stroke="#500724" stroke-width="2.2" stroke-linejoin="round"/>` +
      `<path d="M9.5 20 C22 19, 31 32, 31 48 C17 46, 8 34, 9.5 20 Z" fill="#ec4899" stroke="#500724" stroke-width="2.2" stroke-linejoin="round"/>` +
      `<path d="M54.5 20 C42 19, 33 32, 33 48 C47 46, 56 34, 54.5 20 Z" fill="#ec4899" stroke="#500724" stroke-width="2.2" stroke-linejoin="round"/>` +
      `<path d="M6 38 C16 33, 27 39, 30 50 C18 52, 9 47, 6 38 Z" fill="#fbcfe8" stroke="#500724" stroke-width="2" stroke-linejoin="round"/>` +
      `<path d="M58 38 C48 33, 37 39, 34 50 C46 52, 55 47, 58 38 Z" fill="#fbcfe8" stroke="#500724" stroke-width="2" stroke-linejoin="round"/>` +
      `<circle cx="32" cy="38" r="9.8" fill="#fde047" stroke="#500724" stroke-width="2.1"/>` +
      `<path d="M27.2 37.2 Q29 34.8 30.8 37.2 M33.2 37.2 Q35 34.8 36.8 37.2" stroke="#831843" stroke-width="2" stroke-linecap="round"/>` +
      `<ellipse cx="26.4" cy="40" rx="1.7" ry="1" fill="#fb7185" opacity="0.7"/>` +
      `<ellipse cx="37.6" cy="40" rx="1.7" ry="1" fill="#fb7185" opacity="0.7"/>` +
      `<path d="M30.2 41 Q32 42.8 33.8 41" stroke="#831843" stroke-width="1.8" stroke-linecap="round"/>`
  ),

  incense: encodeSvgDataUri(
    `<ellipse cx="32" cy="20" rx="22" ry="13" fill="#fb7185" opacity="0.22"/>` +
      `<rect x="9.5" y="28" width="13" height="25" rx="3.5" fill="#f43f5e" stroke="#2b0611" stroke-width="2.2"/>` +
      `<path d="M16 14.5 C20.2 19.5, 20.2 26, 16 26 C11.8 26, 11.8 19.5, 16 14.5 Z" fill="#fb923c" stroke="#2b0611" stroke-width="1.7"/>` +
      `<path d="M16 18.8 C17.7 21.5, 17.7 24.5, 16 24.5 C14.3 24.5, 14.3 21.5, 16 18.8 Z" fill="#fef08a"/>` +
      `<rect x="41.5" y="28" width="13" height="25" rx="3.5" fill="#f43f5e" stroke="#2b0611" stroke-width="2.2"/>` +
      `<path d="M48 14.5 C52.2 19.5, 52.2 26, 48 26 C43.8 26, 43.8 19.5, 48 14.5 Z" fill="#fb923c" stroke="#2b0611" stroke-width="1.7"/>` +
      `<path d="M48 18.8 C49.7 21.5, 49.7 24.5, 48 24.5 C46.3 24.5, 46.3 21.5, 48 18.8 Z" fill="#fef08a"/>` +
      `<rect x="23.5" y="21" width="17" height="32" rx="4" fill="#e11d48" stroke="#fecdd3" stroke-width="1.6"/>` +
      `<path d="M23.5 25 C23.5 21, 40.5 21, 40.5 25 L40.5 29 C38 29, 37 26, 35 28 C33 29, 33 32.5, 31 32.5 C29 32.5, 29 28, 26 29 C24.5 29, 23.5 30, 23.5 28 Z" fill="#fff1f2" stroke="#2b0611" stroke-width="1.5"/>` +
      `<circle cx="29" cy="39" r="1.6" fill="#fff1f2"/>` +
      `<circle cx="35" cy="39" r="1.6" fill="#fff1f2"/>` +
      `<path d="M30.5 42.5 Q32 44 33.5 42.5" stroke="#fde047" stroke-width="1.5" stroke-linecap="round"/>` +
      `<path d="M32 5.5 C37.8 11.5, 37.8 19, 32 19 C26.2 19, 26.2 11.5, 32 5.5 Z" fill="#fbbf24" stroke="#2b0611" stroke-width="1.9"/>` +
      `<path d="M32 10 C34.5 13, 34.5 17.5, 32 17.5 C29.5 17.5, 29.5 13, 32 10 Z" fill="#fef9c3"/>` +
      `<path d="M8 52 H56 L50 59 H14 Z" fill="#f59e0b" stroke="#2b0611" stroke-width="2.2" stroke-linejoin="round"/>`
  ),

  lantern: encodeSvgDataUri(
    `<circle cx="32" cy="30" r="22" fill="#22d3ee" opacity="0.22"/>` +
      `<line x1="32" y1="2.5" x2="32" y2="10" stroke="#67e8f9" stroke-width="2.6" stroke-linecap="round"/>` +
      `<path d="M25.5 49 L22.5 60 M32 50 L32 61 M38.5 49 L41.5 60" stroke="#fbbf24" stroke-width="2.8" stroke-linecap="round"/>` +
      `<rect x="14" y="13" width="36" height="34" rx="15" fill="#22d3ee" stroke="#ecfeff" stroke-width="1.8"/>` +
      `<ellipse cx="32" cy="30" rx="11.5" ry="15" fill="#cffafe" opacity="0.88"/>` +
      `<ellipse cx="32" cy="30" rx="11.5" ry="15" stroke="#0891b2" stroke-width="1.8"/>` +
      `<rect x="19.5" y="9" width="25" height="6.5" rx="3" fill="#0f172a" stroke="#facc15" stroke-width="1.9"/>` +
      `<rect x="20.5" y="45" width="23" height="6" rx="2.8" fill="#0f172a" stroke="#facc15" stroke-width="1.9"/>` +
      `<circle cx="26.5" cy="29.5" r="3.4" fill="#082f49"/>` +
      `<circle cx="37.5" cy="29.5" r="3.4" fill="#082f49"/>` +
      `<circle cx="25.3" cy="28.3" r="1.3" fill="#ffffff"/>` +
      `<circle cx="36.3" cy="28.3" r="1.3" fill="#ffffff"/>` +
      `<ellipse cx="22.5" cy="33.8" rx="2" ry="1.1" fill="#fb7185" opacity="0.6"/>` +
      `<ellipse cx="41.5" cy="33.8" rx="2" ry="1.1" fill="#fb7185" opacity="0.6"/>` +
      `<circle cx="32" cy="34.5" r="1.9" fill="#082f49"/>`
  ),

  mirror: encodeSvgDataUri(
    `<g transform="rotate(24 32 32)">` +
      `<rect x="27.5" y="43" width="9" height="17" rx="4.5" fill="#1d4ed8" stroke="#bfdbfe" stroke-width="1.8"/>` +
      `<circle cx="32" cy="56" r="2.6" fill="#fde047"/>` +
      `<ellipse cx="32" cy="26" rx="18.5" ry="20.5" fill="#2563eb" stroke="#bfdbfe" stroke-width="1.8"/>` +
      `<ellipse cx="32" cy="26" rx="13.5" ry="15.5" fill="#dbeafe" stroke="#fbbf24" stroke-width="2.2"/>` +
      `<path d="M21.5 17 L30 12 M20 24 L35 15" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round" opacity="0.9"/>` +
      `<circle cx="28" cy="27" r="2.5" fill="#1e3a8a"/>` +
      `<circle cx="36.5" cy="27" r="2.5" fill="#1e3a8a"/>` +
      `<circle cx="27.2" cy="26.1" r="1" fill="#ffffff"/>` +
      `<circle cx="35.7" cy="26.1" r="1" fill="#ffffff"/>` +
      `<ellipse cx="25" cy="30.5" rx="1.8" ry="1" fill="#f472b6" opacity="0.65"/>` +
      `<ellipse cx="39.5" cy="30.5" rx="1.8" ry="1" fill="#f472b6" opacity="0.65"/>` +
      `<path d="M30 31.2 Q32.2 33 34.4 31.2" stroke="#1e3a8a" stroke-width="1.6" stroke-linecap="round"/>` +
      `<path d="M43 20 L38 24 L41 28" stroke="#1e3a8a" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<polygon points="32,1.5 37,7.5 32,11.5 27,7.5" fill="#fde047" stroke="#0f172a" stroke-width="1.6"/>` +
      `</g>`
  ),

  kris: encodeSvgDataUri(
    `<path d="M16 48 L52 12" stroke="#e0e7ff" stroke-width="18" stroke-linecap="round" opacity="0.22"/>` +
      `<path d="M55.5 7.5 C52.5 17, 45 19, 42 26 C39 33, 32 34, 29 40 L20 33 C23 27, 30 25, 33 18 C36 12, 45.5 7.5, 55.5 7.5 Z" fill="#e0f2fe" stroke="#1e1b4b" stroke-width="2.4" stroke-linejoin="round"/>` +
      `<path d="M50.5 11.5 C44.5 16, 40 21, 36 27 C32 32, 29 35, 25 37" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M13.5 30.5 L33.5 48.5 L28 53.5 L8.5 35.5 Z" fill="#facc15" stroke="#1e1b4b" stroke-width="2.3" stroke-linejoin="round"/>` +
      `<circle cx="21" cy="42" r="3.3" fill="#f43f5e" stroke="#fef08a" stroke-width="1.4"/>` +
      `<path d="M16.5 44 C10.5 49, 6.5 53, 11.5 57.5 C15.5 60.5, 20.5 55.5, 23 50 Z" fill="#b45309" stroke="#fde68a" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<path d="M16 14 L18 8.5 L20 14 L25.5 16 L20 18 L18 23.5 L16 18 L10.5 16 Z" fill="#ffffff"/>` +
      `<path d="M48 41 L49.5 36.5 L51 41 L55.5 42.5 L51 44 L49.5 48.5 L48 44 L43.5 42.5 Z" fill="#fde047"/>`
  ),

  betel: encodeSvgDataUri(
    `<circle cx="32" cy="34" r="23" fill="#d9f99d" opacity="0.24"/>` +
      `<path d="M32 54 C9 48, 5 24, 17.5 13.5 C23.5 8.5, 30 13.5, 32 19.5 C34 13.5, 40.5 8.5, 46.5 13.5 C59 24, 55 48, 32 54 Z" fill="#4d7c0f" stroke="#ecfccb" stroke-width="2.2" stroke-linejoin="round"/>` +
      `<path d="M32 20 V50 M22 22 L32 34 M42 22 L32 34" stroke="#bef264" stroke-width="2.4" stroke-linecap="round"/>` +
      `<circle cx="24" cy="44" r="9.5" fill="#ef4444" stroke="#1a2e05" stroke-width="2.2"/>` +
      `<circle cx="21.4" cy="42.8" r="1.8" fill="#ffffff"/>` +
      `<circle cx="26.6" cy="42.8" r="1.8" fill="#ffffff"/>` +
      `<circle cx="21.4" cy="42.8" r="0.7" fill="#1a2e05"/>` +
      `<circle cx="26.6" cy="42.8" r="0.7" fill="#1a2e05"/>` +
      `<path d="M22.3 46.6 Q24 48.4 25.7 46.6" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round"/>` +
      `<circle cx="41" cy="45" r="9" fill="#fb923c" stroke="#1a2e05" stroke-width="2.2"/>` +
      `<circle cx="38.5" cy="43.8" r="1.7" fill="#ffffff"/>` +
      `<circle cx="43.5" cy="43.8" r="1.7" fill="#ffffff"/>` +
      `<circle cx="38.5" cy="43.8" r="0.7" fill="#1a2e05"/>` +
      `<circle cx="43.5" cy="43.8" r="0.7" fill="#1a2e05"/>` +
      `<path d="M39.5 47.4 Q41 49 42.5 47.4" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round"/>`
  ),

  crow: encodeSvgDataUri(
    `<circle cx="34" cy="27" r="21.5" fill="#fb7185"/>` +
      `<circle cx="34" cy="27" r="17" fill="#fda4af" opacity="0.65"/>` +
      `<circle cx="11" cy="14" r="1.8" fill="#fef08a"/>` +
      `<circle cx="53" cy="12" r="1.5" fill="#fef08a"/>` +
      `<path d="M8 53 Q32 49 56 54" stroke="#f59e0b" stroke-width="3.6" stroke-linecap="round"/>` +
      `<path d="M15 49 L9 54 L19 52 C26 53, 39 50, 42 40 C44 33, 40 24, 34 22 C28 20, 22 25, 21 32 C17 36, 15 43, 15 49 Z" fill="#1e1b4b" stroke="#f8fafc" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<polygon points="40,26 54,30 41,34" fill="#fde047" stroke="#0b0514" stroke-width="1.7" stroke-linejoin="round"/>` +
      `<circle cx="35" cy="29" r="4.2" fill="#fde047"/>` +
      `<circle cx="36" cy="29" r="2.1" fill="#0b0514"/>` +
      `<circle cx="34.4" cy="27.7" r="1.2" fill="#ffffff"/>` +
      `<ellipse cx="32.5" cy="34.5" rx="2.2" ry="1.2" fill="#f472b6" opacity="0.8"/>` +
      `<path d="M28 50 V55 M35 49 V54" stroke="#fde047" stroke-width="2.4" stroke-linecap="round"/>`
  ),
};

const SHADOW_SPIRIT_SVG_URI = encodeSvgDataUri(
  `<path d="M14 40 C12 24, 21 15, 32 15 C43 15, 52 24, 50 40 C50 48, 45 50, 41 47 C38 51, 34 51, 32 47 C30 51, 26 51, 23 47 C19 50, 14 48, 14 40 Z" fill="#1b0f2e" stroke="#c084fc" stroke-width="1.8" stroke-opacity="0.65"/>` +
    `<circle cx="25.5" cy="31" r="4" fill="#e9d5ff"/>` +
    `<circle cx="38.5" cy="31" r="4" fill="#e9d5ff"/>` +
    `<circle cx="26" cy="31.3" r="1.8" fill="#2e1065"/>` +
    `<circle cx="39" cy="31.3" r="1.8" fill="#2e1065"/>` +
    `<circle cx="24.5" cy="29.8" r="1.1" fill="#ffffff"/>` +
    `<circle cx="37.5" cy="29.8" r="1.1" fill="#ffffff"/>` +
    `<ellipse cx="20.5" cy="35.5" rx="2" ry="1.1" fill="#f472b6" opacity="0.55"/>` +
    `<ellipse cx="43.5" cy="35.5" rx="2" ry="1.1" fill="#f472b6" opacity="0.55"/>` +
    `<circle cx="15" cy="16" r="1.4" fill="#d8b4fe" opacity="0.8"/>` +
    `<circle cx="50" cy="18" r="1.3" fill="#fde047" opacity="0.8"/>`
);

export const SAI_SIN_OVERLAY_URI = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 64" fill="none">` +
    `<path d="M3 10 L57 54 M57 10 L3 54" stroke="#2e1065" stroke-width="6.2" stroke-linecap="round" opacity="0.72"/>` +
    `<path d="M3 10 L57 54 M57 10 L3 54" stroke="#fffbeb" stroke-width="3.6" stroke-linecap="round" opacity="0.98"/>` +
    `<path d="M3 10 L57 54 M57 10 L3 54" stroke="#dc2626" stroke-width="1.4" stroke-dasharray="4 4" opacity="0.92"/>` +
    `<circle cx="30" cy="32" r="6.2" fill="#fef3c7" stroke="#b91c1c" stroke-width="2"/>` +
    `<circle cx="30" cy="32" r="2.2" fill="#dc2626"/>` +
    `</svg>`
)}`;

export const MIRAGE_CRACK_OVERLAY_URI = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 64" fill="none">` +
    `<path d="M10 4 L28 24 L18 42 L34 60 M48 8 L30 28 L44 48" stroke="#3b0764" stroke-width="3.2" stroke-linecap="round" opacity="0.78"/>` +
    `<path d="M10 4 L28 24 L18 42 L34 60 M48 8 L30 28 L44 48" stroke="#f5d0fe" stroke-width="1.7" stroke-linecap="round" opacity="0.95"/>` +
    `<circle cx="14" cy="14" r="3" fill="#a855f7" stroke="#f5d0fe" stroke-width="1"/>` +
    `</svg>`
)}`;

// Pre-rasterize SVG tile data URIs once into crisp 128x128 PNG data URLs so mobile GPUs
// sample pure cached bitmap textures instead of re-tessellating SVG paths on every tile transform.
const RASTERIZED_TILE_URIS: Partial<Record<TileType, string>> = {};
let rasterizedShadowUri: string | null = null;
let rasterWarmupStarted = false;
const rasterListeners = new Set<() => void>();

function rasterizeSvgToPng(svgUri: string, size: number, onDone: (pngUri: string) => void): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, size, size);
      ctx.drawImage(img, 0, 0, size, size);
      const pngUrl = canvas.toDataURL('image/png');
      if (pngUrl.startsWith('data:image/png')) {
        onDone(pngUrl);
      }
    } catch {
      // Fallback cleanly to SVG URI if canvas export is unavailable
    }
  };
  img.src = svgUri;
}

export function ensureTileBitmapsRasterized(): void {
  if (rasterWarmupStarted || typeof window === 'undefined') return;
  rasterWarmupStarted = true;

  let remaining = ALL_TILE_TYPES.length + 1;
  const notifyDone = () => {
    remaining -= 1;
    if (remaining <= 0) {
      for (const listener of rasterListeners) {
        listener();
      }
      rasterListeners.clear();
    }
  };

  for (const type of ALL_TILE_TYPES) {
    rasterizeSvgToPng(CHIBI_TILE_SVG_URIS[type], 128, (pngUri) => {
      RASTERIZED_TILE_URIS[type] = pngUri;
      notifyDone();
    });
  }
  rasterizeSvgToPng(SHADOW_SPIRIT_SVG_URI, 128, (pngUri) => {
    rasterizedShadowUri = pngUri;
    notifyDone();
  });
}

const TILE_ICON_STYLES: Record<TileType, React.CSSProperties> = Object.fromEntries(
  ALL_TILE_TYPES.map((type) => {
    const accent = TILE_ACCENT_COLORS[type];
    return [
      type,
      {
        background: `linear-gradient(180deg, ${accent.bgTop} 0%, ${accent.bgBottom} 100%)`,
      },
    ];
  })
) as Record<TileType, React.CSSProperties>;

interface TileIconProps {
  type: TileType;
  className?: string;
}

export const TileIcon: React.FC<TileIconProps> = React.memo(
  ({ type, className = 'w-full h-full' }) => {
    const [rasterReady, setRasterReady] = useState(() => Boolean(RASTERIZED_TILE_URIS[type]));

    useEffect(() => {
      if (RASTERIZED_TILE_URIS[type]) {
        setRasterReady(true);
        return;
      }
      const onReady = () => setRasterReady(true);
      rasterListeners.add(onReady);
      ensureTileBitmapsRasterized();
      return () => {
        rasterListeners.delete(onReady);
      };
    }, [type]);

    const src = (rasterReady && RASTERIZED_TILE_URIS[type]) || CHIBI_TILE_SVG_URIS[type];

    return (
      <div
        className={`relative overflow-hidden rounded-[inherit] select-none flex items-center justify-center ${className}`}
        style={TILE_ICON_STYLES[type]}
      >
        <img
          src={src}
          alt={TILE_ALT_LABELS[type]}
          draggable={false}
          decoding="async"
          className="w-[96%] h-[96%] object-contain pointer-events-none select-none"
        />
      </div>
    );
  }
);

const HERO_LOGO_TILES: Array<{
  type: TileType;
  sizeClass: string;
  innerRadius: string;
  frameClass: string;
  bottomWidth: string;
}> = [
  {
    type: 'phitakhon',
    sizeClass: 'w-[58px] h-[64px]',
    innerRadius: 'rounded-[13px]',
    frameClass: 'rounded-[17px] -rotate-8 shadow-[0_10px_20px_rgba(6,2,14,0.72)]',
    bottomWidth: '5px',
  },
  {
    type: 'krasue',
    sizeClass: 'w-[78px] h-[86px]',
    innerRadius: 'rounded-[17px]',
    frameClass: 'rounded-[21px] shadow-[0_14px_26px_rgba(6,2,14,0.82)] animate-ghost-hover',
    bottomWidth: '6px',
  },
  {
    type: 'sanphraphum',
    sizeClass: 'w-[58px] h-[64px]',
    innerRadius: 'rounded-[13px]',
    frameClass: 'rounded-[17px] rotate-8 shadow-[0_10px_20px_rgba(6,2,14,0.72)]',
    bottomWidth: '5px',
  },
];

/** Authentic in-game spirit tile trio used as the main title & auth emblem */
export const HeroTileTrio: React.FC<{ className?: string }> = React.memo(({ className = '' }) => (
  <div className={`relative flex items-end justify-center gap-2.5 select-none ${className}`}>
    <div
      className="pointer-events-none absolute -inset-x-10 -inset-y-5 rounded-full opacity-80"
      style={{
        background:
          'radial-gradient(circle at 50% 56%, rgba(52, 211, 153, 0.22), rgba(192, 132, 252, 0.14) 48%, transparent 72%)',
      }}
    />
    {HERO_LOGO_TILES.map((item) => {
      const accent = TILE_ACCENT_COLORS[item.type];
      return (
        <div
          key={item.type}
          className={`relative p-[2.5px] overflow-hidden shrink-0 ${item.sizeClass} ${item.frameClass}`}
          style={{
            background: accent.bgBottom,
            borderTop: `2px solid ${accent.rim}`,
            borderLeft: `2px solid ${accent.rim}`,
            borderRight: `2px solid ${accent.rim}`,
            borderBottom: `${item.bottomWidth} solid ${accent.edgeBottom}`,
          }}
        >
          <TileIcon type={item.type} className={`w-full h-full ${item.innerRadius}`} />
        </div>
      );
    })}
  </div>
));

const SHADOW_FACE_STYLE: React.CSSProperties = {
  background: 'radial-gradient(circle at 50% 40%, #2a1842 0%, #11091f 75%, #090412 100%)',
};

/** Adorable peeking shadow-spirit cover for shrouded mystery tiles */
export const ShadowSpiritFace: React.FC<{ className?: string }> = React.memo(
  ({ className = 'w-full h-full' }) => {
    const [rasterReady, setRasterReady] = useState(() => Boolean(rasterizedShadowUri));

    useEffect(() => {
      if (rasterizedShadowUri) {
        setRasterReady(true);
        return;
      }
      const onReady = () => setRasterReady(true);
      rasterListeners.add(onReady);
      ensureTileBitmapsRasterized();
      return () => {
        rasterListeners.delete(onReady);
      };
    }, []);

    return (
      <div
        className={`relative overflow-hidden rounded-[inherit] flex items-center justify-center select-none ${className}`}
        style={SHADOW_FACE_STYLE}
      >
        <img
          src={(rasterReady && rasterizedShadowUri) || SHADOW_SPIRIT_SVG_URI}
          alt=""
          aria-hidden="true"
          draggable={false}
          decoding="async"
          className="w-[88%] h-[88%] object-contain pointer-events-none select-none"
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

const CHIBI_ITEM_SVG_URIS: Record<VisualItemKind, string> = {
  // Golden Thai Spirit Pocket Watch with glowing rewind arc
  rewind: encodeSvgDataUri(
    `<circle cx="32" cy="35" r="22" fill="#f59e0b" opacity="0.22"/>` +
      `<circle cx="32" cy="11" r="4.6" stroke="#fde047" stroke-width="2.6" fill="#451a03"/>` +
      `<rect x="27.5" y="14" width="9" height="5.5" rx="2" fill="#f59e0b" stroke="#290f05" stroke-width="1.9"/>` +
      `<circle cx="32" cy="36.5" r="18.5" fill="#f59e0b" stroke="#290f05" stroke-width="2.4"/>` +
      `<circle cx="32" cy="36.5" r="14.2" fill="#fef3c7" stroke="#92400e" stroke-width="2"/>` +
      `<circle cx="32" cy="25.5" r="1.4" fill="#92400e"/>` +
      `<circle cx="43" cy="36.5" r="1.4" fill="#92400e"/>` +
      `<circle cx="32" cy="47.5" r="1.4" fill="#92400e"/>` +
      `<circle cx="21" cy="36.5" r="1.4" fill="#92400e"/>` +
      `<path d="M32 36.5 L32 28.5 M32 36.5 L25.5 39.5" stroke="#451a03" stroke-width="2.6" stroke-linecap="round"/>` +
      `<circle cx="32" cy="36.5" r="2.6" fill="#ef4444" stroke="#290f05" stroke-width="1.4"/>` +
      `<path d="M12.5 28 C15 16, 28 11, 41 14.5" stroke="#fef08a" stroke-width="3.6" stroke-linecap="round"/>` +
      `<polygon points="9.5,24 19,26 11.5,33" fill="#fef08a" stroke="#451a03" stroke-width="1.5" stroke-linejoin="round"/>` +
      `<path d="M51 16 L52.5 12 L54 16 L58 17.5 L54 19 L52.5 23 L51 19 L47 17.5 Z" fill="#fef08a"/>`
  ),

  // Spirit Wind Thai Lotus Hand-Fan with swirling cyan aura
  shuffle: encodeSvgDataUri(
    `<circle cx="32" cy="31" r="23" fill="#22d3ee" opacity="0.22"/>` +
      `<path d="M29 45 H35 L34.2 59.5 C34 61, 30 61, 29.8 59.5 Z" fill="#b45309" stroke="#082f49" stroke-width="2.1" stroke-linejoin="round"/>` +
      `<circle cx="32" cy="56" r="2.6" fill="#fde047" stroke="#082f49" stroke-width="1.4"/>` +
      `<path d="M10 30 C10 15, 20 8.5, 32 8.5 C44 8.5, 54 15, 54 30 C54 41, 45 47, 32 47 C19 47, 10 41, 10 30 Z" fill="#06b6d4" stroke="#ecfeff" stroke-width="2"/>` +
      `<path d="M15.5 30 C15.5 19, 23 13.5, 32 13.5 C41 13.5, 48.5 19, 48.5 30 C48.5 38.5, 41.5 43, 32 43 C22.5 43, 15.5 38.5, 15.5 30 Z" fill="#cffafe" stroke="#0e7490" stroke-width="1.8"/>` +
      `<path d="M32 43 L22 18 M32 43 L32 14 M32 43 L42 18" stroke="#67e8f9" stroke-width="1.7" stroke-linecap="round"/>` +
      `<circle cx="27" cy="28.5" r="2.8" fill="#082f49"/>` +
      `<circle cx="37" cy="28.5" r="2.8" fill="#082f49"/>` +
      `<circle cx="26" cy="27.5" r="1.1" fill="#ffffff"/>` +
      `<circle cx="36" cy="27.5" r="1.1" fill="#ffffff"/>` +
      `<ellipse cx="23.5" cy="32.5" rx="2" ry="1.1" fill="#fb7185" opacity="0.65"/>` +
      `<ellipse cx="40.5" cy="32.5" rx="2" ry="1.1" fill="#fb7185" opacity="0.65"/>` +
      `<path d="M29.5 33.2 Q32 35.6 34.5 33.2" stroke="#082f49" stroke-width="1.8" stroke-linecap="round"/>` +
      `<path d="M6.5 21 C4 14, 10 8, 17 11 M57.5 38 C60 45, 53 51, 46 47" stroke="#e0f2fe" stroke-width="2.8" stroke-linecap="round"/>`
  ),

  // Mystic Third-Eye Thai Lotus Amulet
  thirdEye: encodeSvgDataUri(
    `<circle cx="32" cy="33" r="23" fill="#c084fc" opacity="0.24"/>` +
      `<path d="M32 4.5 L36.5 13 L32 16 L27.5 13 Z" fill="#fde047" stroke="#2e1065" stroke-width="1.9" stroke-linejoin="round"/>` +
      `<path d="M16 14 L20 19 M48 14 L44 19 M16 52 L20 47 M48 52 L44 47" stroke="#f5d0fe" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path d="M7.5 33 C15.5 20.5, 24.5 16.5, 32 16.5 C39.5 16.5, 48.5 20.5, 56.5 33 C48.5 45.5, 39.5 49.5, 32 49.5 C24.5 49.5, 15.5 45.5, 7.5 33 Z" fill="#fbbf24" stroke="#2e1065" stroke-width="2.4" stroke-linejoin="round"/>` +
      `<path d="M13 33 C19.5 24, 26 21, 32 21 C38 21, 44.5 24, 51 33 C44.5 42, 38 45, 32 45 C26 45, 19.5 42, 13 33 Z" fill="#faf5ff" stroke="#4c1d95" stroke-width="2"/>` +
      `<circle cx="32" cy="33" r="10.2" fill="#9333ea" stroke="#2e1065" stroke-width="2"/>` +
      `<circle cx="32" cy="33" r="5.6" fill="#2e1065"/>` +
      `<path d="M32 28.2 L33.3 31.7 L36.8 33 L33.3 34.3 L32 37.8 L30.7 34.3 L27.2 33 L30.7 31.7 Z" fill="#fde047"/>` +
      `<circle cx="28" cy="28.8" r="2.2" fill="#ffffff"/>` +
      `<circle cx="36.2" cy="36.6" r="1.2" fill="#e9d5ff"/>` +
      `<polygon points="32,51 36,56 32,60.5 28,56" fill="#c084fc" stroke="#2e1065" stroke-width="1.8" stroke-linejoin="round"/>`
  ),

  // Emerald Velvet Thai Spirit Amulet Pouch
  pocket: encodeSvgDataUri(
    `<circle cx="32" cy="35" r="22" fill="#34d399" opacity="0.22"/>` +
      `<path d="M22 10 L26 21 H38 L42 10 C38 13, 35 9.5, 32 13 C29 9.5, 26 13, 22 10 Z" fill="#10b981" stroke="#064e3b" stroke-width="2.2" stroke-linejoin="round"/>` +
      `<path d="M12 41 C12 28, 20 21, 32 21 C44 21, 52 28, 52 41 C52 53, 44 58.5, 32 58.5 C20 58.5, 12 53, 12 41 Z" fill="#059669" stroke="#d1fae5" stroke-width="2"/>` +
      `<rect x="20" y="19" width="24" height="5.5" rx="2.7" fill="#fbbf24" stroke="#064e3b" stroke-width="1.9"/>` +
      `<path d="M44 22 C49 23, 52 28, 50 33" stroke="#fde047" stroke-width="2.4" stroke-linecap="round"/>` +
      `<circle cx="50" cy="34.5" r="2.8" fill="#fbbf24" stroke="#064e3b" stroke-width="1.5"/>` +
      `<polygon points="32,29 44,41 32,53 20,41" fill="#fef3c7" stroke="#f59e0b" stroke-width="2.2" stroke-linejoin="round"/>` +
      `<circle cx="28.4" cy="40" r="2" fill="#064e3b"/>` +
      `<circle cx="35.6" cy="40" r="2" fill="#064e3b"/>` +
      `<circle cx="27.7" cy="39.3" r="0.8" fill="#ffffff"/>` +
      `<circle cx="34.9" cy="39.3" r="0.8" fill="#ffffff"/>` +
      `<ellipse cx="25.5" cy="42.8" rx="1.6" ry="0.9" fill="#fb7185" opacity="0.72"/>` +
      `<ellipse cx="38.5" cy="42.8" rx="1.6" ry="0.9" fill="#fb7185" opacity="0.72"/>` +
      `<path d="M29.8 43.2 Q32 45.2 34.2 43.2" stroke="#064e3b" stroke-width="1.7" stroke-linecap="round"/>` +
      `<path d="M14 14 L15.4 10.5 L16.8 14 L20.2 15.4 L16.8 16.8 L15.4 20.2 L14 16.8 L10.5 15.4 Z" fill="#fef08a"/>`
  ),

  // Sacred Herb Healing Potion (+1 Heart)
  potion: encodeSvgDataUri(
    `<circle cx="32" cy="37" r="22" fill="#10b981" opacity="0.26"/>` +
      `<rect x="26.5" y="7.5" width="11" height="8" rx="2.5" fill="#d97706" stroke="#052e16" stroke-width="2.1"/>` +
      `<rect x="23.5" y="14" width="17" height="5.5" rx="2.7" fill="#ecfdf5" stroke="#052e16" stroke-width="2"/>` +
      `<path d="M26 19.5 V25 C16 28.5, 13.5 37.5, 14.5 45.5 C15.8 54, 23 58.5, 32 58.5 C41 58.5, 48.2 54, 49.5 45.5 C50.5 37.5, 48 28.5, 38 25 V19.5 Z" fill="#d1fae5" stroke="#052e16" stroke-width="2.3" stroke-linejoin="round"/>` +
      `<path d="M17.2 39.5 C22 36.5, 28 42, 32 39.5 C36 37, 42 42, 46.8 39.5 C48.2 47.5, 42.5 55.5, 32 55.5 C21.5 55.5, 15.8 47.5, 17.2 39.5 Z" fill="#10b981"/>` +
      `<path d="M20 44 C24 41.8, 30 45.2, 44 43.2" stroke="#6ee7b7" stroke-width="2" stroke-linecap="round"/>` +
      `<path d="M32 45.5 C32 42.5, 26.8 41.8, 26.8 45 C26.8 48.2, 32 51.6, 32 51.6 C32 51.6, 37.2 48.2, 37.2 45 C37.2 41.8, 32 42.5, 32 45.5 Z" fill="#fb7185" stroke="#052e16" stroke-width="1.6"/>` +
      `<rect x="24" y="20.5" width="16" height="4.2" rx="2" fill="#f43f5e" stroke="#052e16" stroke-width="1.5"/>` +
      `<path d="M40 22 C47 16, 53 19, 49 26 C45 28, 41 25, 40 22 Z" fill="#84cc16" stroke="#052e16" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<path d="M21 31 C19.5 34.5, 19.5 38.5, 21.5 41.5" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" opacity="0.9"/>` +
      `<circle cx="38" cy="34.5" r="2.2" fill="#a7f3d0"/>` +
      `<circle cx="29" cy="32" r="1.5" fill="#ffffff"/>`
  ),

  // Moonlight High Potion (+3 Full Hearts)
  highPotion: encodeSvgDataUri(
    `<circle cx="32" cy="37" r="23" fill="#e879f9" opacity="0.28"/>` +
      `<path d="M35 6 C28.5 6.5, 25 12, 28 17 C31.5 19.5, 37.5 18.5, 39.5 14 C35.5 15.2, 32 13, 32.5 9.5 C32.8 7.8, 33.8 6.8, 35 6 Z" fill="#fde047" stroke="#3b0764" stroke-width="1.9" stroke-linejoin="round"/>` +
      `<rect x="24" y="17.5" width="16" height="5" rx="2.4" fill="#fbbf24" stroke="#3b0764" stroke-width="1.9"/>` +
      `<path d="M26.5 22.5 V26 L13.5 37.5 L19.5 55.5 C21 57.8, 26 59, 32 59 C38 59, 43 57.8, 44.5 55.5 L50.5 37.5 L37.5 26 V22.5 Z" fill="#fae8ff" stroke="#3b0764" stroke-width="2.3" stroke-linejoin="round"/>` +
      `<path d="M17.2 39 L46.8 39 L42.4 53.5 C41 55.5, 36.8 56.4, 32 56.4 C27.2 56.4, 23 55.5, 21.6 53.5 Z" fill="#c026d3"/>` +
      `<path d="M19 39.5 C24 37.5, 30 41.5, 35 39.2 C40 37.2, 43 39.8, 45.5 39.2" stroke="#f0abfc" stroke-width="2.2" stroke-linecap="round"/>` +
      `<path d="M32 44.8 C32 41.4, 26 40.6, 26 44.4 C26 48, 32 52.2, 32 52.2 C32 52.2, 38 48, 38 44.4 C38 40.6, 32 41.4, 32 44.8 Z" fill="#fde047" stroke="#3b0764" stroke-width="1.8"/>` +
      `<path d="M21 34 L18.5 38.5 L20.5 45" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="0.9"/>` +
      `<path d="M12 19 L13.6 15 L15.2 19 L19.2 20.6 L15.2 22.2 L13.6 26.2 L12 22.2 L8 20.6 Z" fill="#fde047"/>` +
      `<path d="M51 22 L52.2 18.8 L53.4 22 L56.6 23.2 L53.4 24.4 L52.2 27.6 L51 24.4 L47.8 23.2 Z" fill="#f5d0fe"/>`
  ),
};

const ITEM_ART_MAP: Record<
  VisualItemKind,
  {
    src: string;
    alt: string;
    bgTop: string;
    bgBottom: string;
    aura: string;
  }
> = {
  rewind: {
    src: CHIBI_ITEM_SVG_URIS.rewind,
    alt: 'Chibi Thai Golden Spirit Pocket Watch (Rewind)',
    bgTop: '#4a2a0b',
    bgBottom: '#1c0e06',
    aura: 'rgba(251, 191, 36, 0.34)',
  },
  shuffle: {
    src: CHIBI_ITEM_SVG_URIS.shuffle,
    alt: 'Chibi Thai Spirit Wind Lotus Fan (Shuffle)',
    bgTop: '#083b4a',
    bgBottom: '#051924',
    aura: 'rgba(34, 211, 238, 0.34)',
  },
  thirdEye: {
    src: CHIBI_ITEM_SVG_URIS.thirdEye,
    alt: 'Chibi Thai Mystic Third Eye Lotus Amulet',
    bgTop: '#3b1263',
    bgBottom: '#16072b',
    aura: 'rgba(192, 132, 252, 0.36)',
  },
  pocket: {
    src: CHIBI_ITEM_SVG_URIS.pocket,
    alt: 'Chibi Thai Velvet Spirit Amulet Pouch',
    bgTop: '#0b3d30',
    bgBottom: '#051a16',
    aura: 'rgba(52, 211, 153, 0.34)',
  },
  potion: {
    src: CHIBI_ITEM_SVG_URIS.potion,
    alt: 'Chibi Thai Sacred Herb Healing Potion',
    bgTop: '#0a422e',
    bgBottom: '#041b14',
    aura: 'rgba(16, 185, 129, 0.38)',
  },
  highPotion: {
    src: CHIBI_ITEM_SVG_URIS.highPotion,
    alt: 'Chibi Thai Moonlight High Potion Elixir',
    bgTop: '#4b1359',
    bgBottom: '#190729',
    aura: 'rgba(232, 121, 249, 0.38)',
  },
};

const ITEM_CARD_STYLE_CACHE: Record<VisualItemKind, React.CSSProperties> = (
  Object.keys(ITEM_ART_MAP) as VisualItemKind[]
).reduce(
  (acc, key) => {
    const art = ITEM_ART_MAP[key];
    acc[key] = {
      background: `radial-gradient(circle at 50% 42%, ${art.aura} 0%, ${art.bgTop} 46%, ${art.bgBottom} 100%)`,
      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.24)',
    };
    return acc;
  },
  {} as Record<VisualItemKind, React.CSSProperties>
);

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
        style={ITEM_CARD_STYLE_CACHE[itemId]}
      >
        <img
          src={art.src}
          alt={art.alt}
          draggable={false}
          decoding="async"
          className="w-[92%] h-[92%] object-contain pointer-events-none select-none"
        />
      </div>
    );
  }
);

export type StatusEmblemKind =
  | 'died'
  | 'victory'
  | 'bossVictory'
  | 'dailyVictory'
  | 'brokenHeart'
  | 'endless'
  | 'coins'
  | 'pvpVictory'
  | 'shrineUpdate';

const CHIBI_EMBLEM_SVG_URIS: Record<StatusEmblemKind, string> = {
  // Adorable teary-eyed chibi Thai spirit skull with a melting berry-crimson ritual candle on top
  died: encodeSvgDataUri(
    `<circle cx="32" cy="36" r="23" fill="#f43f5e" opacity="0.24"/>` +
      // Floating little spirit wisps
      `<path d="M9 36 C7 31, 10 27, 13 30 C14 33, 12 37, 9 36 Z" fill="#fda4af" opacity="0.72"/>` +
      `<path d="M55 34 C57 29, 54 25, 51 28 C50 31, 52 35, 55 34 Z" fill="#fda4af" opacity="0.72"/>` +
      // Candle flame
      `<path d="M32 3 C36.8 8.2, 36.8 14.2, 32 14.2 C27.2 14.2, 27.2 8.2, 32 3 Z" fill="#fbbf24" stroke="#2b0611" stroke-width="1.8"/>` +
      `<path d="M32 6.8 C34 9.2, 34 12.6, 32 12.6 C30 12.6, 30 9.2, 32 6.8 Z" fill="#fef9c3"/>` +
      // Tiny melting berry candle sitting on skull crown
      `<rect x="26.5" y="13.5" width="11" height="10" rx="3" fill="#e11d48" stroke="#2b0611" stroke-width="2"/>` +
      `<path d="M26.5 16.5 C26.5 13.5, 37.5 13.5, 37.5 16.5 L37.5 19.5 C36 19.5, 35.5 22.5, 34 22.5 C32.5 22.5, 32.5 19, 30.5 19.5 C29 19.8, 28.5 21.8, 27.2 21.5 C26.6 21.2, 26.5 19.5, 26.5 16.5 Z" fill="#ffe4e6" stroke="#2b0611" stroke-width="1.3"/>` +
      // Plump chibi skull cranium + jaw
      `<path d="M15 37 C14 25, 22 20, 32 20 C42 20, 50 25, 49 37 C48.5 43, 44.5 46, 42 47.5 V53 C42 56.5, 38.5 58.5, 32 58.5 C25.5 58.5, 22 56.5, 22 53 V47.5 C19.5 46, 15.5 43, 15 37 Z" fill="#fff1f2" stroke="#2b0611" stroke-width="2.4" stroke-linejoin="round"/>` +
      // Melting berry wax drip onto forehead
      `<path d="M23 22 C26 24, 28 28, 30 28 C31.5 28, 32 24.5, 34 25 C36 25.5, 36.5 29.5, 38.5 29.5 C40 29.5, 40.5 25, 42 23.5" stroke="#f43f5e" stroke-width="2.6" stroke-linecap="round"/>` +
      // Cute big dizzy/teary eye sockets
      `<circle cx="24.8" cy="37.5" r="5.6" fill="#2b0611"/>` +
      `<circle cx="39.2" cy="37.5" r="5.6" fill="#2b0611"/>` +
      `<path d="M22.2 35.2 L27.4 39.8 M27.4 35.2 L22.2 39.8" stroke="#fda4af" stroke-width="2.1" stroke-linecap="round"/>` +
      `<path d="M36.6 35.2 L41.8 39.8 M41.8 35.2 L36.6 39.8" stroke="#fda4af" stroke-width="2.1" stroke-linecap="round"/>` +
      // Little shimmering tear drop + rosy cheeks
      `<path d="M20.5 43.2 C22.4 45.8, 22.4 48.5, 20.5 48.5 C18.6 48.5, 18.6 45.8, 20.5 43.2 Z" fill="#67e8f9" stroke="#082f49" stroke-width="1.2"/>` +
      `<ellipse cx="44" cy="43" rx="2.4" ry="1.3" fill="#fb7185" opacity="0.7"/>` +
      // Cute heart-shaped skull nose + stitched teeth
      `<path d="M32 42.5 L34.2 46 H29.8 Z" fill="#4c0519"/>` +
      `<path d="M26 51.5 H38 M29 50 V55.5 M32 50 V56 M35 50 V55.5" stroke="#2b0611" stroke-width="1.9" stroke-linecap="round"/>`
  ),

  // Glowing golden Thai lotus spirit seal for stage victory
  victory: encodeSvgDataUri(
    `<circle cx="32" cy="33" r="24" fill="#34d399" opacity="0.24"/>` +
      `<path d="M32 7 C40 16, 43 30, 32 43 C21 30, 24 16, 32 7 Z" fill="#fde047" stroke="#064e3b" stroke-width="2.2" stroke-linejoin="round"/>` +
      `<path d="M12 20 C23 19, 31 30, 31 44 C18 42, 10 32, 12 20 Z" fill="#34d399" stroke="#064e3b" stroke-width="2.2" stroke-linejoin="round"/>` +
      `<path d="M52 20 C41 19, 33 30, 33 44 C46 42, 54 32, 52 20 Z" fill="#34d399" stroke="#064e3b" stroke-width="2.2" stroke-linejoin="round"/>` +
      `<path d="M18 45 H46 L42 54 H22 Z" fill="#f59e0b" stroke="#064e3b" stroke-width="2.2" stroke-linejoin="round"/>` +
      `<rect x="16" y="53" width="32" height="5.5" rx="2.5" fill="#fde047" stroke="#064e3b" stroke-width="2"/>` +
      `<circle cx="32" cy="33" r="8.2" fill="#fffbeb" stroke="#064e3b" stroke-width="2"/>` +
      `<path d="M28.2 32.5 Q29.6 30.5 31 32.5 M33 32.5 Q34.4 30.5 35.8 32.5" stroke="#064e3b" stroke-width="1.9" stroke-linecap="round"/>` +
      `<path d="M30 35.8 Q32 37.6 34 35.8" stroke="#064e3b" stroke-width="1.7" stroke-linecap="round"/>` +
      `<path d="M13 11 L14.6 7 L16.2 11 L20.2 12.6 L16.2 14.2 L14.6 18.2 L13 14.2 L9 12.6 Z" fill="#fef08a"/>` +
      `<path d="M50 10 L51.4 6.5 L52.8 10 L56.2 11.4 L52.8 12.8 L51.4 16.2 L50 12.8 L46.6 11.4 Z" fill="#a7f3d0"/>`
  ),

  // Golden Thai Chada Royal Crown for Boss Victory
  bossVictory: encodeSvgDataUri(
    `<circle cx="32" cy="34" r="24" fill="#fbbf24" opacity="0.26"/>` +
      `<path d="M32 5 L39 24 L53 19 L47 45 H17 L11 19 L25 24 Z" fill="#fbbf24" stroke="#290f05" stroke-width="2.4" stroke-linejoin="round"/>` +
      `<path d="M25 24 L32 10 L39 24 L36 45 H28 Z" fill="#fef08a" stroke="#92400e" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<rect x="14.5" y="44" width="35" height="9" rx="4" fill="#f59e0b" stroke="#290f05" stroke-width="2.3"/>` +
      `<polygon points="32,27 37,33 32,39 27,33" fill="#f43f5e" stroke="#290f05" stroke-width="1.9" stroke-linejoin="round"/>` +
      `<circle cx="21.5" cy="48.5" r="2.2" fill="#34d399" stroke="#290f05" stroke-width="1.2"/>` +
      `<circle cx="32" cy="48.5" r="2.6" fill="#fb7185" stroke="#290f05" stroke-width="1.2"/>` +
      `<circle cx="42.5" cy="48.5" r="2.2" fill="#34d399" stroke="#290f05" stroke-width="1.2"/>` +
      `<circle cx="11" cy="18" r="2.6" fill="#fef08a" stroke="#290f05" stroke-width="1.6"/>` +
      `<circle cx="53" cy="18" r="2.6" fill="#fef08a" stroke="#290f05" stroke-width="1.6"/>` +
      `<path d="M12 10 L13.4 6.5 L14.8 10 L18.2 11.4 L14.8 12.8 L13.4 16.2 L12 12.8 L8.6 11.4 Z" fill="#fef08a"/>` +
      `<path d="M51 34 L52.3 30.5 L53.6 34 L57 35.3 L53.6 36.6 L52.3 40 L51 36.6 L47.6 35.3 Z" fill="#fda4af"/>`
  ),

  // Mystic Moonlit Shrine Amulet for Daily Cursed Shrine
  dailyVictory: encodeSvgDataUri(
    `<circle cx="32" cy="33" r="23" fill="#d946ef" opacity="0.26"/>` +
      `<path d="M11 32 L32 9 L53 32 L46 53 H18 Z" fill="#7e22ce" stroke="#f5d0fe" stroke-width="2" stroke-linejoin="round"/>` +
      `<path d="M17 33 L32 16 L47 33 L42 49 H22 Z" fill="#3b0764" stroke="#fde047" stroke-width="1.9" stroke-linejoin="round"/>` +
      `<path d="M35.5 23.5 C27.5 24, 23 30.5, 25 37.5 C27 44, 34.5 46.5, 40.5 42.5 C35 42.8, 31 39.2, 30.5 34 C30.1 29.5, 32.2 25.8, 35.5 23.5 Z" fill="#fde047" stroke="#2e1065" stroke-width="1.9" stroke-linejoin="round"/>` +
      `<path d="M39.5 29 L41 25 L42.5 29 L46.5 30.5 L42.5 32 L41 36 L39.5 32 L35.5 30.5 Z" fill="#f5d0fe"/>` +
      `<path d="M14 14 L15.4 10.5 L16.8 14 L20.2 15.4 L16.8 16.8 L15.4 20.2 L14 16.8 L10.6 15.4 Z" fill="#fde047"/>` +
      `<circle cx="51" cy="17" r="2.2" fill="#f0abfc"/>`
  ),

  // Cute cracked glowing crimson spirit heart with tiny golden yant band-aid
  brokenHeart: encodeSvgDataUri(
    `<circle cx="32" cy="34" r="23" fill="#f43f5e" opacity="0.24"/>` +
      `<path d="M32 23 C28 13, 12 13, 11 26 C10 38, 22 47, 32 55 C42 47, 54 38, 53 26 C52 13, 36 13, 32 23 Z" fill="#e11d48" stroke="#2b0611" stroke-width="2.5" stroke-linejoin="round"/>` +
      `<path d="M19 22 C16 24, 15.5 28, 17 31" stroke="#ffe4e6" stroke-width="2.8" stroke-linecap="round" opacity="0.8"/>` +
      `<path d="M32 23 L28 31 L35 36 L29.5 44 L32 54" stroke="#2b0611" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M32 23 L28 31 L35 36 L29.5 44" stroke="#fda4af" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<g transform="rotate(-18 33 36)">` +
      `<rect x="23" y="32" width="20" height="8" rx="3.5" fill="#fef3c7" stroke="#451a03" stroke-width="1.9"/>` +
      `<rect x="29.5" y="32.5" width="7" height="7" fill="#fde047" stroke="#92400e" stroke-width="1.2"/>` +
      `</g>` +
      `<path d="M46 42 C48.2 45.2, 48.2 48.2, 46 48.2 C43.8 48.2, 43.8 45.2, 46 42 Z" fill="#67e8f9" stroke="#082f49" stroke-width="1.4"/>`
  ),

  // Golden Infinity Spirit Flame Ring with Thai Spirit Coin for Endless Mode
  endless: encodeSvgDataUri(
    `<circle cx="32" cy="33" r="24" fill="#fbbf24" opacity="0.24"/>` +
      `<path d="M21 23 C12 23, 8 28.5, 8 34 C8 39.5, 12 45, 21 45 C27 45, 31 39, 32 34 C33 29, 37 23, 43 23 C52 23, 56 28.5, 56 34 C56 39.5, 52 45, 43 45 C37 45, 33 39, 32 34 C31 29, 27 23, 21 23 Z" stroke="#290f05" stroke-width="9.5" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M21 23 C12 23, 8 28.5, 8 34 C8 39.5, 12 45, 21 45 C27 45, 31 39, 32 34 C33 29, 37 23, 43 23 C52 23, 56 28.5, 56 34 C56 39.5, 52 45, 43 45 C37 45, 33 39, 32 34 C31 29, 27 23, 21 23 Z" stroke="#fbbf24" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M21 23 C12 23, 8 28.5, 8 34 C8 39.5, 12 45, 21 45 C27 45, 31 39, 32 34 C33 29, 37 23, 43 23" stroke="#fef08a" stroke-width="1.8" stroke-linecap="round"/>` +
      `<circle cx="32" cy="34" r="7.5" fill="#f59e0b" stroke="#290f05" stroke-width="2.1"/>` +
      `<polygon points="32,29 36.5,34 32,39 27.5,34" fill="#fef08a" stroke="#92400e" stroke-width="1.2"/>` +
      `<path d="M32 8 L33.8 12.2 L38 14 L33.8 15.8 L32 20 L30.2 15.8 L26 14 L30.2 12.2 Z" fill="#34d399"/>` +
      `<path d="M49 12 L50.4 8.5 L51.8 12 L55.2 13.4 L51.8 14.8 L50.4 18.2 L49 14.8 L45.6 13.4 Z" fill="#fef08a"/>`
  ),

  // Gleaming Thai Spirit Coins stack
  coins: encodeSvgDataUri(
    `<circle cx="32" cy="35" r="23" fill="#fbbf24" opacity="0.24"/>` +
      `<ellipse cx="26" cy="48" rx="15" ry="7" fill="#b45309" stroke="#290f05" stroke-width="2.2"/>` +
      `<ellipse cx="26" cy="43" rx="15" ry="7" fill="#f59e0b" stroke="#290f05" stroke-width="2.2"/>` +
      `<ellipse cx="26" cy="38" rx="15" ry="7" fill="#fbbf24" stroke="#290f05" stroke-width="2.2"/>` +
      `<circle cx="39" cy="30" r="15" fill="#fbbf24" stroke="#290f05" stroke-width="2.4"/>` +
      `<circle cx="39" cy="30" r="10.5" fill="#fef08a" stroke="#b45309" stroke-width="1.8"/>` +
      `<polygon points="39,23 45,30 39,37 33,30" fill="#f59e0b" stroke="#92400e" stroke-width="1.5"/>` +
      `<path d="M14 17 L15.6 12.5 L17.2 17 L21.5 18.6 L17.2 20.2 L15.6 24.5 L14 20.2 L9.5 18.6 Z" fill="#fef08a"/>` +
      `<circle cx="52" cy="47" r="2.2" fill="#fde047"/>`
  ),

  // Crossed Thai Kris Ritual Daggers with Golden Crown for PvP Arena & Victory
  pvpVictory: encodeSvgDataUri(
    `<circle cx="32" cy="33" r="23" fill="#f43f5e" opacity="0.26"/>` +
      // Left-to-right dagger
      `<path d="M12 12 C21 15, 25 22, 32 29 C38 35, 44 41, 49 46 L44 51 C39 46, 33 40, 27 34 C20 27, 14 22, 12 12 Z" fill="#e2e8f0" stroke="#0f172a" stroke-width="2.2" stroke-linejoin="round"/>` +
      // Right-to-left dagger
      `<path d="M52 12 C43 15, 39 22, 32 29 C26 35, 20 41, 15 46 L20 51 C25 46, 31 40, 37 34 C44 27, 50 22, 52 12 Z" fill="#cbd5e1" stroke="#0f172a" stroke-width="2.2" stroke-linejoin="round"/>` +
      // Golden hilts
      `<path d="M10 43 L22 55 M54 43 L42 55" stroke="#fbbf24" stroke-width="5" stroke-linecap="round"/>` +
      `<circle cx="13.5" cy="51.5" r="3.4" fill="#f43f5e" stroke="#290f05" stroke-width="1.6"/>` +
      `<circle cx="50.5" cy="51.5" r="3.4" fill="#f43f5e" stroke="#290f05" stroke-width="1.6"/>` +
      // Center golden crown medallion
      `<path d="M21 26 L26 32 L32 21 L38 32 L43 26 L41 39 H23 Z" fill="#fbbf24" stroke="#290f05" stroke-width="2.2" stroke-linejoin="round"/>` +
      `<circle cx="32" cy="34" r="2.6" fill="#f43f5e" stroke="#290f05" stroke-width="1.3"/>` +
      `<path d="M32 7 L33.5 11 L37.5 12.5 L33.5 14 L32 18 L30.5 14 L26.5 12.5 L30.5 11 Z" fill="#fef08a"/>`
  ),

  // Golden Thai Shrine Bell for App Update Gate
  shrineUpdate: encodeSvgDataUri(
    `<circle cx="32" cy="34" r="23" fill="#fbbf24" opacity="0.24"/>` +
      `<circle cx="32" cy="12" r="4" fill="#fde047" stroke="#290f05" stroke-width="2"/>` +
      `<path d="M18 44 C18 28, 22 17, 32 17 C42 17, 46 28, 46 44 L51 50 H13 Z" fill="#fbbf24" stroke="#290f05" stroke-width="2.4" stroke-linejoin="round"/>` +
      `<circle cx="32" cy="52" r="4.5" fill="#f59e0b" stroke="#290f05" stroke-width="2.1"/>` +
      `<path d="M22 44 H42" stroke="#fef08a" stroke-width="2.4" stroke-linecap="round"/>` +
      `<circle cx="28" cy="34" r="2.2" fill="#290f05"/>` +
      `<circle cx="36" cy="34" r="2.2" fill="#290f05"/>` +
      `<path d="M29.5 38 Q32 40.5 34.5 38" stroke="#290f05" stroke-width="1.8" stroke-linecap="round"/>` +
      `<path d="M12 18 L13.5 14 L15 18 L19 19.5 L15 21 L13.5 25 L12 21 L8 19.5 Z" fill="#fef08a"/>` +
      `<path d="M51 20 L52.3 16.5 L53.6 20 L57 21.3 L53.6 22.6 L52.3 26 L51 22.6 L47.6 21.3 Z" fill="#6ee7b7"/>`
  ),
};

const EMBLEM_STYLE_META: Record<
  StatusEmblemKind,
  { alt: string; bgTop: string; bgBottom: string; aura: string }
> = {
  died: {
    alt: 'Chibi teary spirit skull with melting berry candle',
    bgTop: '#4c0d24',
    bgBottom: '#1a0611',
    aura: 'rgba(244, 63, 94, 0.42)',
  },
  victory: {
    alt: 'Chibi golden Thai lotus victory chalice',
    bgTop: '#0d4736',
    bgBottom: '#061f18',
    aura: 'rgba(52, 211, 153, 0.36)',
  },
  bossVictory: {
    alt: 'Chibi golden Thai Chada royal crown',
    bgTop: '#542a0e',
    bgBottom: '#1e0b0a',
    aura: 'rgba(251, 191, 36, 0.42)',
  },
  dailyVictory: {
    alt: 'Chibi mystic moonlit Thai shrine talisman',
    bgTop: '#471569',
    bgBottom: '#19072b',
    aura: 'rgba(217, 70, 239, 0.4)',
  },
  brokenHeart: {
    alt: 'Chibi cracked spirit heart with golden yant bandage',
    bgTop: '#4f1028',
    bgBottom: '#1c0713',
    aura: 'rgba(244, 63, 94, 0.38)',
  },
  endless: {
    alt: 'Chibi golden infinity spirit ring',
    bgTop: '#4c2b0e',
    bgBottom: '#1c0e06',
    aura: 'rgba(251, 191, 36, 0.38)',
  },
  coins: {
    alt: 'Chibi stack of Thai Spirit Coins',
    bgTop: '#4f300d',
    bgBottom: '#1c1005',
    aura: 'rgba(251, 191, 36, 0.38)',
  },
  pvpVictory: {
    alt: 'Chibi crossed Thai Kris daggers and golden crown',
    bgTop: '#521129',
    bgBottom: '#1d0712',
    aura: 'rgba(244, 63, 94, 0.42)',
  },
  shrineUpdate: {
    alt: 'Chibi golden Thai temple spirit bell',
    bgTop: '#4c2c0f',
    bgBottom: '#1c0f06',
    aura: 'rgba(251, 191, 36, 0.36)',
  },
};

const EMBLEM_CARD_STYLE_CACHE: Record<StatusEmblemKind, React.CSSProperties> = (
  Object.keys(EMBLEM_STYLE_META) as StatusEmblemKind[]
).reduce(
  (acc, key) => {
    const meta = EMBLEM_STYLE_META[key];
    acc[key] = {
      background: `radial-gradient(circle at 50% 42%, ${meta.aura} 0%, ${meta.bgTop} 46%, ${meta.bgBottom} 100%)`,
      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.24)',
    };
    return acc;
  },
  {} as Record<StatusEmblemKind, React.CSSProperties>
);

interface StatusEmblemProps {
  kind: StatusEmblemKind;
  className?: string;
}

export const StatusEmblem: React.FC<StatusEmblemProps> = React.memo(
  ({ kind, className = 'w-full h-full' }) => (
    <div
      className={`relative overflow-hidden rounded-[inherit] select-none flex items-center justify-center ${className}`}
      style={EMBLEM_CARD_STYLE_CACHE[kind]}
    >
      <img
        src={CHIBI_EMBLEM_SVG_URIS[kind]}
        alt={EMBLEM_STYLE_META[kind].alt}
        draggable={false}
        decoding="async"
        className="w-[92%] h-[92%] object-contain pointer-events-none select-none"
      />
    </div>
  )
);


