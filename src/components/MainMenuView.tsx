import React, { useState } from 'react';
import {
  BookOpen,
  Coins,
  Download,
  Heart,
  Map as MapIcon,
  Music,
  Package,
  Play,
  Settings,
  Sparkles,
  Store,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { audioEngine, triggerHaptic } from '../audio';
import { MAX_EQUIPPED_AMULETS, MAX_HEARTS } from '../game';
import { i18n, type Lang } from '../i18n';
import { TILE_ACCENT_COLORS, TileIcon, type TileType } from '../tileArt';
import type { PlayerProgress } from '../firebase';
import { formatRecoveryCountdown } from './PortraitScreens';
import chibiLobbyGuardianImg from '../assets/images/chibi_lobby_guardian_1796465544161.jpg';

export interface MainMenuViewProps {
  lang: Lang;
  progress: PlayerProgress;
  fallbackDisplayName?: string | null;
  hearts: number;
  nextHeartInMs: number;
  isCheckingUpdate: boolean;
  isInstalled: boolean;
  isInstallable: boolean;
  isIOS: boolean;
  onSetLang: (lang: Lang) => void;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  onInstallApp: () => void;
  onOpenIOSGuide: () => void;
  onOpenHowToPlay: () => void;
  onOpenProfile: () => void;
  onOpenAmulets: () => void;
  onPressPlay: () => void;
  onOpenChapters: () => void;
  onOpenInventory: () => void;
  onOpenMarket: () => void;
  onOpenRankings: () => void;
  onOpenSettings: () => void;
}

const LOBBY_FIREFLIES: Array<{
  left: string;
  top: string;
  size: number;
  delay: string;
  duration: string;
  driftX: string;
  color: string;
}> = [
  { left: '18%', top: '62%', size: 5, delay: '0s', duration: '5.6s', driftX: '16px', color: '#fde68a' },
  { left: '42%', top: '68%', size: 5, delay: '0.7s', duration: '6.0s', driftX: '12px', color: '#fef08a' },
  { left: '72%', top: '44%', size: 4.5, delay: '1.8s', duration: '5.4s', driftX: '-14px', color: '#6ee7b7' },
  { left: '80%', top: '60%', size: 4.5, delay: '0.9s', duration: '6.4s', driftX: '-12px', color: '#f9a8d4' },
];

const LOBBY_STARS: Array<{ left: string; top: string; size: number; delay: string }> = [
  { left: '20%', top: '14%', size: 3.5, delay: '0.2s' },
  { left: '68%', top: '15%', size: 4, delay: '0.9s' },
  { left: '81%', top: '22%', size: 3, delay: '2.1s' },
];

const FLOATING_LOBBY_TILES: Array<{
  type: TileType;
  posClass: string;
  animClass: string;
  delay: string;
}> = [
  {
    type: 'lotus',
    posClass: 'right-4 top-[30%]',
    animClass: 'animate-lobby-tile-b',
    delay: '0s',
  },
  {
    type: 'lantern',
    posClass: 'right-6 top-[56%]',
    animClass: 'animate-lobby-tile-a',
    delay: '0.9s',
  },
];

export const MainMenuView: React.FC<MainMenuViewProps> = ({
  lang,
  progress,
  fallbackDisplayName,
  hearts,
  nextHeartInMs,
  isCheckingUpdate,
  isInstalled,
  isInstallable,
  isIOS,
  onSetLang,
  onToggleMusic,
  onToggleSfx,
  onInstallApp,
  onOpenIOSGuide,
  onOpenHowToPlay,
  onOpenProfile,
  onOpenAmulets,
  onPressPlay,
  onOpenChapters,
  onOpenInventory,
  onOpenMarket,
  onOpenRankings,
  onOpenSettings,
}) => {
  const t = i18n[lang];
  const equippedAmulets = progress.equippedAmulets || [];
  const playerName = progress.displayName || fallbackDisplayName || 'Hunter';
  const [chibiTapCount, setChibiTapCount] = useState(0);

  const tapAnd = (fn: () => void) => () => {
    audioEngine.unlock();
    audioEngine.playTileTap();
    triggerHaptic('tap');
    fn();
  };

  const handleTapChibiStage = () => {
    audioEngine.unlock();
    audioEngine.playStarChime((chibiTapCount % 3) + 1);
    triggerHaptic('tap');
    setChibiTapCount((c) => c + 1);
  };

  return (
    <div
      className="relative z-10 flex-1 min-h-0 flex flex-col justify-between overflow-hidden select-none"
      style={{
        background: 'linear-gradient(180deg, #0b0916 0%, #141028 52%, #080610 100%)',
      }}
    >
      {/* === CHIBI CHARACTER LOBBY STAGE (GPU-lightweight for 60fps on mobile) === */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" style={{ contain: 'strict' }}>
        {/* Crisp chibi shrine guardian key art (interactive bounce on tap, no continuous full-viewport zoom/rotate) */}
        <div
          key={chibiTapCount}
          className={`w-full h-full ${chibiTapCount > 0 ? 'animate-chibi-tap' : ''}`}
        >
          <img
            src={chibiLobbyGuardianImg}
            alt="Animated chibi Thai spirit guardian holding a glowing golden lantern in a moonlit temple courtyard"
            loading="eager"
            decoding="async"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
        </div>

        {/* Soft static warm lantern glow over the chibi centerpiece */}
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-[53%] -translate-x-1/2 -translate-y-1/2 w-[220px] h-[220px] rounded-full opacity-55"
          style={{
            background:
              'radial-gradient(circle, rgba(254, 240, 138, 0.3) 0%, rgba(245, 158, 11, 0.12) 48%, transparent 72%)',
          }}
        />

        {/* Twinkling night stars */}
        {LOBBY_STARS.map((star, idx) => (
          <span
            key={idx}
            aria-hidden="true"
            className="absolute rounded-full bg-amber-100 animate-lobby-twinkle"
            style={{
              left: star.left,
              top: star.top,
              width: `${star.size}px`,
              height: `${star.size}px`,
              animationDelay: star.delay,
            }}
          />
        ))}

        {/* Drifting golden spirit fireflies */}
        {LOBBY_FIREFLIES.map((ff, idx) => (
          <span
            key={idx}
            aria-hidden="true"
            className="absolute rounded-full animate-lobby-firefly"
            style={
              {
                left: ff.left,
                top: ff.top,
                width: `${ff.size}px`,
                height: `${ff.size}px`,
                backgroundColor: ff.color,
                animationDelay: ff.delay,
                animationDuration: ff.duration,
                '--ff-x': ff.driftX,
              } as React.CSSProperties
            }
          />
        ))}

        {/* Gentle orbiting miniature Spirit Tiles on the right flank tying the chibi hero to the tiles */}
        {FLOATING_LOBBY_TILES.map((ft) => {
          const pal = TILE_ACCENT_COLORS[ft.type];
          return (
            <div
              key={ft.type}
              aria-hidden="true"
              className={`absolute ${ft.posClass} ${ft.animClass} opacity-90`}
              style={{ animationDelay: ft.delay }}
            >
              <div
                className="w-10 h-10 rounded-xl p-[3px] border-[1.5px] border-b-[4px]"
                style={{
                  borderColor: pal.rim,
                  borderBottomColor: pal.edgeBottom,
                  background: `linear-gradient(180deg, ${pal.bgTop} 0%, ${pal.bgBottom} 100%)`,
                }}
              >
                <TileIcon type={ft.type} className="w-full h-full rounded-[7px]" />
              </div>
            </div>
          );
        })}

        {/* Measured top & bottom obsidian HUD scrims so center chibi artwork stays vivid & unobstructed */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(8,6,14,0.84) 0%, rgba(8,6,14,0.22) 17%, rgba(8,6,14,0.03) 48%, rgba(8,6,14,0.28) 72%, rgba(7,5,13,0.94) 92%, rgba(7,5,13,0.99) 100%)',
          }}
        />
      </div>

      {/* === TOP LOBBY HUD BAR (PROFILE PLATE + CURRENCY + SYSTEM ICONS) === */}
      <header className="relative z-20 shrink-0 px-3 pt-[max(0.65rem,env(safe-area-inset-top))] pb-2 flex items-start justify-between gap-2">
        {/* Top-Left: Framed Avatar & Player Nameplate -> Tap to edit Name & Icon */}
        <button
          type="button"
          onClick={tapAnd(onOpenProfile)}
          aria-label={t.saveProfile}
          className="group flex items-center gap-2 pr-3 pl-1 py-1 rounded-xl bg-[#0d0a17]/92 border border-amber-200/35 hover:border-amber-200/70 transition active:scale-[0.98] cursor-pointer min-w-0 max-w-[54%] shadow-[0_4px_12px_rgba(0,0,0,0.5)]"
        >
          <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-amber-300/80 bg-[#171128] shrink-0">
            <TileIcon type={progress.avatarBadge} className="w-full h-full" />
            <span className="absolute bottom-0 right-0 px-1 bg-[#0b0814]/92 text-[9px] font-mono font-bold text-amber-200 leading-tight rounded-tl tabular-nums">
              {progress.highestLevel}
            </span>
          </div>
          <div className="min-w-0 text-left">
            <div className="text-xs font-bold text-amber-50 truncate leading-tight">
              {playerName}
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 text-[10px] font-mono text-amber-200/90 tabular-nums whitespace-nowrap">
              <span>{progress.totalStars} ★</span>
              <span className="text-white/25">·</span>
              <span className="text-stone-300/80">
                {t.level} {progress.currentLevel}
              </span>
            </div>
          </div>
        </button>

        {/* Top-Right: Resource Counters + Clean Minimal Utility Icons */}
        <div className="flex flex-col items-end gap-1.5 shrink-0">
          {/* Obsidian Currency & Hearts Strip */}
          <div className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#0d0a17]/92 border border-amber-200/25 shadow-[0_4px_12px_rgba(0,0,0,0.45)] text-[11px] font-mono font-bold tabular-nums">
            <span className="inline-flex items-center gap-1 text-rose-200">
              <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-500 shrink-0" />
              <span>
                {hearts}/{MAX_HEARTS}
              </span>
              {hearts < MAX_HEARTS && nextHeartInMs > 0 && (
                <span className="text-[10px] text-rose-200/75">
                  {formatRecoveryCountdown(nextHeartInMs)}
                </span>
              )}
            </span>
            <span className="w-px h-3 bg-amber-200/20" />
            <span className="inline-flex items-center gap-1 text-amber-200">
              <Coins className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>{progress.spiritCoins}</span>
            </span>
          </div>

          {/* Compact System Controls (Lang, Music, SFX, Settings) */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={tapAnd(() => onSetLang(lang === 'th' ? 'en' : 'th'))}
              aria-label={t.language}
              className="min-w-[36px] min-h-[34px] px-2 rounded-lg bg-[#0d0a17]/90 hover:bg-[#1a142b]/95 border border-white/15 hover:border-amber-200/45 text-[10px] font-bold text-amber-100 transition active:scale-95 cursor-pointer"
            >
              {lang === 'th' ? 'ไทย' : 'EN'}
            </button>
            <button
              type="button"
              onClick={() => {
                audioEngine.unlock();
                audioEngine.playTileTap();
                triggerHaptic('tap');
                onToggleMusic();
              }}
              title={t.music}
              aria-label={t.music}
              className="w-[34px] h-[34px] rounded-lg bg-[#0d0a17]/90 hover:bg-[#1a142b]/95 border border-white/15 hover:border-amber-200/45 flex items-center justify-center transition active:scale-95 cursor-pointer"
            >
              <Music
                className={`w-3.5 h-3.5 ${
                  progress.musicEnabled ? 'text-amber-200' : 'text-stone-500'
                }`}
              />
            </button>
            <button
              type="button"
              onClick={() => {
                audioEngine.unlock();
                triggerHaptic('tap');
                onToggleSfx();
              }}
              title={t.sfx}
              aria-label={t.sfx}
              className="w-[34px] h-[34px] rounded-lg bg-[#0d0a17]/90 hover:bg-[#1a142b]/95 border border-white/15 hover:border-amber-200/45 flex items-center justify-center transition active:scale-95 cursor-pointer"
            >
              {progress.sfxEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-amber-200" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-stone-500" />
              )}
            </button>
            <button
              type="button"
              onClick={tapAnd(onOpenSettings)}
              title={t.settings}
              aria-label={t.settings}
              className="w-[34px] h-[34px] rounded-lg bg-[#0d0a17]/90 hover:bg-[#1a142b]/95 border border-white/15 hover:border-amber-200/45 flex items-center justify-center text-stone-200 hover:text-amber-100 transition active:scale-95 cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* === OPEN CENTER HERO STAGE WITH SLIM LEFT SIDE-RAIL & INTERACTIVE CHIBI TAP ZONE === */}
      <div className="relative z-20 flex-1 min-h-0 flex items-start justify-between px-3 pt-2 pointer-events-none">
        {/* Left Floating Quick-Feature Column (Market, Guide, Install) */}
        <div className="pointer-events-auto flex flex-col gap-2.5">
          <button
            type="button"
            onClick={tapAnd(onOpenMarket)}
            className="group flex flex-col items-center gap-1 cursor-pointer active:scale-95 transition"
          >
            <div className="w-11 h-11 rounded-xl bg-[#0e0b19]/92 group-hover:bg-[#1c1530] border border-amber-200/30 group-hover:border-amber-200/60 flex items-center justify-center text-amber-100 shadow-[0_4px_12px_rgba(0,0,0,0.48)]">
              <Store className="w-[18px] h-[18px]" />
            </div>
            <span
              className="text-[10px] font-semibold text-stone-200/95 leading-none whitespace-nowrap"
              style={{ textShadow: '0 1px 4px rgba(0,0,0,0.95)' }}
            >
              {lang === 'th' ? 'ตลาด' : 'Market'}
            </span>
          </button>

          <button
            type="button"
            onClick={tapAnd(onOpenHowToPlay)}
            className="group flex flex-col items-center gap-1 cursor-pointer active:scale-95 transition"
          >
            <div className="w-11 h-11 rounded-xl bg-[#0e0b19]/92 group-hover:bg-[#1c1530] border border-amber-200/30 group-hover:border-amber-200/60 flex items-center justify-center text-stone-200 group-hover:text-amber-100 shadow-[0_4px_12px_rgba(0,0,0,0.48)]">
              <BookOpen className="w-[18px] h-[18px]" />
            </div>
            <span
              className="text-[10px] font-semibold text-stone-200/95 leading-none whitespace-nowrap"
              style={{ textShadow: '0 1px 4px rgba(0,0,0,0.95)' }}
            >
              {lang === 'th' ? 'วิธีเล่น' : 'Guide'}
            </span>
          </button>

          {!isInstalled && (isInstallable || isIOS) && (
            <button
              type="button"
              onClick={tapAnd(isInstallable ? onInstallApp : onOpenIOSGuide)}
              className="group flex flex-col items-center gap-1 cursor-pointer active:scale-95 transition"
            >
              <div className="w-11 h-11 rounded-xl bg-[#0e0b19]/92 group-hover:bg-[#1c1530] border border-emerald-300/40 flex items-center justify-center text-emerald-200 shadow-[0_4px_12px_rgba(0,0,0,0.48)]">
                <Download className="w-[18px] h-[18px]" />
              </div>
              <span
                className="text-[10px] font-semibold text-emerald-200/95 leading-none whitespace-nowrap"
                style={{ textShadow: '0 1px 4px rgba(0,0,0,0.95)' }}
              >
                {lang === 'th' ? 'ติดตั้ง' : 'Install'}
              </span>
            </button>
          )}
        </div>

        {/* Invisible center tap area so tapping the chibi character triggers a happy chime & bounce */}
        <button
          type="button"
          onClick={handleTapChibiStage}
          aria-label={t.appTitle}
          className="pointer-events-auto flex-1 h-full min-h-[180px] cursor-pointer focus:outline-none"
        />
      </div>

      {/* === LOWER TITLE LOCKUP + MLBB-STYLE BOTTOM LOBBY BAR & ANGLED GOLD PLAY CTA === */}
      <div className="relative z-20 shrink-0 flex flex-col">
        {/* Clean Regal Game Logo Floating Above Lobby Bar */}
        <div className="pointer-events-none px-4 pb-3 flex flex-col items-start">
          <h1
            className="font-display text-[32px] sm:text-[36px] font-bold tracking-tight text-amber-50 leading-none"
            style={{
              textShadow:
                '0 3px 16px rgba(0,0,0,0.95), 0 0 28px rgba(251,191,36,0.28)',
            }}
          >
            {t.appTitle}
          </h1>
          <p
            className="mt-1 text-xs font-medium text-amber-200/90 tracking-wide"
            style={{ textShadow: '0 2px 10px rgba(0,0,0,0.95)' }}
          >
            {t.appSubtitle}
          </p>
        </div>

        {/* Mobile Legends-Style Sleek Bottom Lobby Dock + Raised Diagonal PLAY Button */}
        <div className="relative bg-[#0b0814]/96 border-t border-amber-200/25 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          <div className="flex items-end">
            {/* Left 59%: Clean 4-Item Flat Game HUD Bar (Chapters | Amulets | Bag | Rankings) */}
            <nav
              aria-label="Lobby navigation"
              className="flex-1 min-w-0 grid grid-cols-4 items-center px-1.5 py-1.5"
            >
              <button
                type="button"
                onClick={tapAnd(onOpenChapters)}
                className="min-h-[52px] flex flex-col items-center justify-center gap-1 text-stone-200 hover:text-amber-200 active:scale-95 transition cursor-pointer"
              >
                <MapIcon className="w-[19px] h-[19px]" />
                <span className="text-[10px] font-semibold leading-none whitespace-nowrap">
                  {t.chapterMap}
                </span>
              </button>

              <button
                type="button"
                onClick={tapAnd(onOpenAmulets)}
                className="relative min-h-[52px] flex flex-col items-center justify-center gap-1 text-amber-100 hover:text-amber-200 active:scale-95 transition cursor-pointer border-l border-white/10"
              >
                <div className="relative">
                  <Sparkles className="w-[19px] h-[19px] text-amber-300" />
                  <span className="absolute -top-1.5 -right-3 px-1 rounded bg-amber-400 text-[#180d03] font-mono text-[8.5px] font-extrabold leading-tight tabular-nums shadow">
                    {equippedAmulets.length}/{MAX_EQUIPPED_AMULETS}
                  </span>
                </div>
                <span className="text-[10px] font-semibold leading-none whitespace-nowrap">
                  {t.tabAmulets}
                </span>
              </button>

              <button
                type="button"
                onClick={tapAnd(onOpenInventory)}
                className="min-h-[52px] flex flex-col items-center justify-center gap-1 text-stone-200 hover:text-amber-200 active:scale-95 transition cursor-pointer border-l border-white/10"
              >
                <Package className="w-[19px] h-[19px]" />
                <span className="text-[10px] font-semibold leading-none whitespace-nowrap">
                  {lang === 'th' ? 'กระเป๋า' : 'Bag'}
                </span>
              </button>

              <button
                type="button"
                onClick={tapAnd(onOpenRankings)}
                className="min-h-[52px] flex flex-col items-center justify-center gap-1 text-stone-200 hover:text-amber-200 active:scale-95 transition cursor-pointer border-l border-white/10"
              >
                <Trophy className="w-[19px] h-[19px]" />
                <span className="text-[10px] font-semibold leading-none whitespace-nowrap">
                  {t.leaderboard}
                </span>
              </button>
            </nav>

            {/* Right 41%: Signature Raised Diagonal-Cut Metallic Gold PLAY Button */}
            <div className="shrink-0 w-[41%] max-w-[176px] -mt-3.5 pr-2.5 pb-1.5">
              <button
                type="button"
                onClick={tapAnd(onPressPlay)}
                disabled={isCheckingUpdate}
                style={{
                  clipPath: 'polygon(14px 0%, 100% 0%, 100% 100%, 0% 100%)',
                  background:
                    'linear-gradient(180deg, #fef08a 0%, #f59e0b 46%, #b45309 100%)',
                  boxShadow:
                    '0 -2px 24px rgba(245, 158, 11, 0.45), inset 0 2px 0 rgba(255, 255, 255, 0.72)',
                }}
                className="relative w-full min-h-[62px] pl-4 pr-3 rounded-r-xl flex items-center justify-center gap-2 text-[#1b0f03] font-display font-extrabold text-xl tracking-wider uppercase hover:brightness-110 active:scale-[0.98] disabled:opacity-75 transition cursor-pointer whitespace-nowrap"
              >
                {/* Brushed gold inner rim highlight */}
                <span
                  aria-hidden="true"
                  style={{
                    clipPath: 'polygon(13px 0%, 100% 0%, 100% 100%, 0% 100%)',
                  }}
                  className="pointer-events-none absolute inset-[2px] rounded-r-[10px] border border-amber-100/55"
                />
                <Play className="relative z-10 w-5 h-5 fill-[#1b0f03] shrink-0" />
                <span className="relative z-10">
                  {isCheckingUpdate ? t.checkingUpdateLabel : t.playBtn}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
