import React from 'react';
import {
  BookOpen,
  Coins,
  Download,
  Ghost,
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
import { AMULET_SPECS, MAX_EQUIPPED_AMULETS, MAX_HEARTS } from '../game';
import { i18n, type Lang } from '../i18n';
import {
  HeroTileTrio,
  TILE_ACCENT_COLORS,
  TileIcon,
  type TileType,
} from '../tileArt';
import type { PlayerProgress } from '../firebase';
import { formatRecoveryCountdown } from './PortraitScreens';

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
  onOpenAmulets: () => void;
  onPressPlay: () => void;
  onOpenChapters: () => void;
  onOpenBestiary: () => void;
  onOpenInventory: () => void;
  onOpenMarket: () => void;
  onOpenRankings: () => void;
  onOpenSettings: () => void;
}

/**
 * Shared inline style factory replicating the exact 3D tactile Spirit Tile look
 * (dark nocturnal jewel gradient, glowing jewel rim, chunky 3D bottom lip, and top sheen).
 */
export function buildSpiritTileButtonStyle(
  tile: TileType,
  options?: { muted?: boolean; lipPx?: number; strongGlow?: boolean }
): React.CSSProperties {
  const lip = options?.lipPx ?? 4;
  if (options?.muted) {
    return {
      background: 'linear-gradient(180deg, #211633 0%, #110a1d 100%)',
      borderTop: '1.5px solid rgba(196, 181, 253, 0.22)',
      borderLeft: '1.5px solid rgba(196, 181, 253, 0.18)',
      borderRight: '1.5px solid rgba(196, 181, 253, 0.18)',
      borderBottom: `${lip}px solid #090412`,
      boxShadow: '0 4px 12px rgba(5, 2, 14, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
    };
  }
  const accent = TILE_ACCENT_COLORS[tile];
  return {
    background: `linear-gradient(180deg, ${accent.bgTop} 0%, ${accent.bgBottom} 100%)`,
    borderTop: `2px solid ${accent.rim}`,
    borderLeft: `1.5px solid ${accent.rim}`,
    borderRight: `1.5px solid ${accent.rim}`,
    borderBottom: `${lip}px solid ${accent.edgeBottom}`,
    boxShadow: options?.strongGlow
      ? `0 12px 28px rgba(5, 2, 14, 0.72), 0 0 22px ${accent.glow}, inset 0 1px 0 rgba(255, 255, 255, 0.28)`
      : `0 6px 14px rgba(5, 2, 14, 0.68), 0 0 10px ${accent.glow}, inset 0 1px 0 rgba(255, 255, 255, 0.22)`,
  };
}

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
  onOpenAmulets,
  onPressPlay,
  onOpenChapters,
  onOpenBestiary,
  onOpenInventory,
  onOpenMarket,
  onOpenRankings,
  onOpenSettings,
}) => {
  const t = i18n[lang];
  const equippedAmulets = progress.equippedAmulets || [];
  const playerName = progress.displayName || fallbackDisplayName || '';

  const tapAnd = (fn: () => void) => () => {
    audioEngine.unlock();
    audioEngine.playTileTap();
    triggerHaptic('tap');
    fn();
  };

  const dockItems: Array<{
    id: string;
    label: string;
    tile: TileType;
    iconClass: string;
    icon: React.ReactNode;
    onClick: () => void;
  }> = [
    {
      id: 'map',
      label: t.chapterMap,
      tile: 'krasue',
      iconClass: 'text-emerald-200',
      icon: <MapIcon className="w-[19px] h-[19px]" />,
      onClick: tapAnd(onOpenChapters),
    },
    {
      id: 'bestiary',
      label: t.compendium,
      tile: 'lotus',
      iconClass: 'text-pink-200',
      icon: <Ghost className="w-[19px] h-[19px]" />,
      onClick: tapAnd(onOpenBestiary),
    },
    {
      id: 'inventory',
      label: t.inventory,
      tile: 'lantern',
      iconClass: 'text-cyan-200',
      icon: <Package className="w-[19px] h-[19px]" />,
      onClick: tapAnd(onOpenInventory),
    },
    {
      id: 'market',
      label: t.market,
      tile: 'sanphraphum',
      iconClass: 'text-orange-200',
      icon: <Store className="w-[19px] h-[19px]" />,
      onClick: tapAnd(onOpenMarket),
    },
    {
      id: 'rankings',
      label: t.leaderboard,
      tile: 'kuman',
      iconClass: 'text-yellow-200',
      icon: <Trophy className="w-[19px] h-[19px]" />,
      onClick: tapAnd(onOpenRankings),
    },
    {
      id: 'settings',
      label: t.settings,
      tile: 'phitakhon',
      iconClass: 'text-purple-200',
      icon: <Settings className="w-[19px] h-[19px]" />,
      onClick: tapAnd(onOpenSettings),
    },
  ];

  return (
    <div className="relative z-10 flex-1 min-h-0 overflow-y-auto px-4 sm:px-5 pt-[max(0.85rem,env(safe-area-inset-top))] pb-[max(1rem,calc(env(safe-area-inset-bottom)+0.4rem))]">
      <div className="min-h-full flex flex-col justify-between gap-3 sm:gap-4">
        {/* === TOP MINI SPIRIT-TILE CONTROLS BAR === */}
        <header className="flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={tapAnd(() => onSetLang(lang === 'th' ? 'en' : 'th'))}
              style={buildSpiritTileButtonStyle('yant', { lipPx: 4 })}
              className="min-w-[46px] min-h-[44px] px-3 rounded-[14px] text-xs font-extrabold tracking-wide text-amber-100 hover:brightness-115 active:translate-y-[2px] transition cursor-pointer whitespace-nowrap flex items-center justify-center"
              aria-label={t.language}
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
              style={buildSpiritTileButtonStyle('phitakhon', {
                muted: !progress.musicEnabled,
                lipPx: 4,
              })}
              className="min-w-[44px] min-h-[44px] rounded-[14px] flex items-center justify-center hover:brightness-115 active:translate-y-[2px] transition cursor-pointer"
            >
              <Music
                className={`w-4 h-4 ${
                  progress.musicEnabled ? 'text-purple-200' : 'text-purple-300/35'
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
              style={buildSpiritTileButtonStyle('kuman', {
                muted: !progress.sfxEnabled,
                lipPx: 4,
              })}
              className="min-w-[44px] min-h-[44px] rounded-[14px] flex items-center justify-center hover:brightness-115 active:translate-y-[2px] transition cursor-pointer"
            >
              {progress.sfxEnabled ? (
                <Volume2 className="w-4 h-4 text-amber-200" />
              ) : (
                <VolumeX className="w-4 h-4 text-purple-300/35" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-2">
            {!isInstalled && isInstallable && (
              <button
                type="button"
                onClick={tapAnd(onInstallApp)}
                title={t.installApp}
                aria-label={t.installApp}
                style={buildSpiritTileButtonStyle('krasue', { lipPx: 4 })}
                className="min-w-[44px] min-h-[44px] rounded-[14px] flex items-center justify-center text-emerald-200 hover:brightness-115 active:translate-y-[2px] transition cursor-pointer"
              >
                <Download className="w-4 h-4" />
              </button>
            )}
            {!isInstalled && !isInstallable && isIOS && (
              <button
                type="button"
                onClick={tapAnd(onOpenIOSGuide)}
                title={t.installIOS}
                aria-label={t.installIOS}
                style={buildSpiritTileButtonStyle('krasue', { lipPx: 4 })}
                className="min-w-[44px] min-h-[44px] rounded-[14px] flex items-center justify-center text-emerald-200 hover:brightness-115 active:translate-y-[2px] transition cursor-pointer"
              >
                <Download className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={tapAnd(onOpenHowToPlay)}
              title={t.howToPlay}
              aria-label={t.howToPlay}
              style={buildSpiritTileButtonStyle('lantern', { lipPx: 4 })}
              className="min-w-[44px] min-h-[44px] rounded-[14px] flex items-center justify-center text-cyan-200 hover:brightness-115 active:translate-y-[2px] transition cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* === CENTERPIECE HERO SHRINE & PLAYER SPIRIT ALTAR === */}
        <div className="my-auto py-2 flex flex-col items-center text-center">
          <div className="relative mb-3">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-6 rounded-full opacity-75 blur-2xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(52,211,153,0.22) 0%, rgba(192,132,252,0.18) 45%, transparent 72%)',
              }}
            />
            <HeroTileTrio className="relative z-10" />
          </div>

          <h1
            className="font-display text-[36px] sm:text-[40px] font-bold tracking-tight text-amber-50 text-balance leading-none"
            style={{
              textShadow: '0 4px 18px rgba(8,3,18,0.95), 0 0 28px rgba(251,191,36,0.2)',
            }}
          >
            {t.appTitle}
          </h1>

          {/* Subtle Temple Diamond Hairline & Subtitle */}
          <div className="mt-2 flex items-center justify-center gap-2 max-w-[300px]">
            <span className="h-px w-6 bg-gradient-to-r from-transparent to-amber-300/45" />
            <p className="text-xs sm:text-[13px] font-medium text-rose-200/85 tracking-wide truncate">
              {t.appSubtitle}
            </p>
            <span className="h-px w-6 bg-gradient-to-l from-transparent to-amber-300/45" />
          </div>

          {/* Carved Dark-Velvet Shrine Player Info & Hearts Bar */}
          <div className="mt-4 w-full max-w-[360px] rounded-2xl bg-[#150c25]/82 border border-purple-300/20 border-b-[4px] border-b-[#080312] px-3.5 py-2.5 shadow-[0_10px_24px_rgba(5,2,14,0.58),inset_0_1px_0_rgba(255,255,255,0.1)] flex flex-col items-center gap-1.5">
            <div className="flex items-center justify-center gap-2 text-xs text-purple-100/95 tabular-nums flex-wrap">
              <span className="inline-flex items-center gap-1.5 min-w-0">
                <span className="w-5 h-5 rounded-md overflow-hidden border border-amber-200/45 bg-[#231438] shrink-0 flex items-center justify-center">
                  <TileIcon type={progress.avatarBadge} className="w-full h-full" />
                </span>
                {playerName && (
                  <span className="font-semibold text-amber-50 truncate max-w-[96px]">
                    {playerName}
                  </span>
                )}
              </span>
              <span aria-hidden="true" className="text-purple-300/35">
                ·
              </span>
              <span>
                {t.bestLevel} {progress.highestLevel}
              </span>
              <span aria-hidden="true" className="text-purple-300/35">
                ·
              </span>
              <span className="text-amber-300 font-semibold">{progress.totalStars} ★</span>
              <span aria-hidden="true" className="text-purple-300/35">
                ·
              </span>
              <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
                <Coins className="w-3.5 h-3.5 text-amber-300" />
                <span>{progress.spiritCoins}</span>
              </span>
            </div>

            <div className="h-px w-full bg-gradient-to-r from-transparent via-purple-300/18 to-transparent" />

            <div className="flex items-center justify-center gap-2 text-xs tabular-nums">
              <div className="flex items-center gap-1">
                {Array.from({ length: MAX_HEARTS }).map((_, idx) => {
                  const filled = idx < hearts;
                  return (
                    <Heart
                      key={idx}
                      className={`w-4 h-4 ${
                        filled
                          ? 'text-rose-400 fill-rose-500 drop-shadow-[0_0_6px_rgba(244,63,94,0.5)]'
                          : 'text-purple-900/95 fill-purple-950/65'
                      }`}
                    />
                  );
                })}
              </div>
              <span className="text-purple-100 font-bold">
                {hearts}/{MAX_HEARTS}
              </span>
              {hearts < MAX_HEARTS && nextHeartInMs > 0 && (
                <span className="font-mono text-[11px] text-rose-200/90">
                  · {formatRecoveryCountdown(nextHeartInMs)}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* === LOWER INTERACTION STACK: AMULET TILE + HERO PLAY TILE + 6-TILE ALTAR DOCK === */}
        <div className="space-y-2.5 shrink-0">
          {/* Tactile Sacred-Parchment Equipped Amulets Tile Bar */}
          <button
            type="button"
            onClick={tapAnd(onOpenAmulets)}
            style={buildSpiritTileButtonStyle('yant', { lipPx: 4 })}
            className="w-full px-3 py-2.5 rounded-2xl flex items-center justify-between gap-2.5 hover:brightness-110 active:translate-y-[2px] transition cursor-pointer"
          >
            <div className="flex items-center gap-1.5 shrink-0 whitespace-nowrap">
              <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span className="text-[11px] font-bold text-amber-100">{t.tabAmulets}</span>
              <span className="text-[10px] font-mono text-amber-200/75 tabular-nums">
                ({equippedAmulets.length}/{MAX_EQUIPPED_AMULETS})
              </span>
            </div>

            <div className="flex-1 min-w-0 flex items-center justify-end gap-1.5 overflow-hidden">
              {equippedAmulets.length > 0 ? (
                equippedAmulets.map((aid) => (
                  <span
                    key={aid}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#160d07]/75 border border-amber-200/35 text-[10px] font-semibold text-amber-100 min-w-0 overflow-hidden ${
                      equippedAmulets.length > 1 ? 'max-w-[calc(50%-3px)]' : 'max-w-full'
                    }`}
                  >
                    <TileIcon
                      type={AMULET_SPECS[aid].iconTile}
                      className="w-3.5 h-3.5 rounded shrink-0"
                    />
                    <span className="truncate">{t.amulets[aid].name}</span>
                  </span>
                ))
              ) : (
                <span className="text-[10px] text-amber-200/70 truncate">
                  {t.amuletMenuEmpty}
                </span>
              )}
            </div>
          </button>

          {/* Dominant Hero PLAY Spirit Tile CTA */}
          <button
            type="button"
            onClick={tapAnd(onPressPlay)}
            disabled={isCheckingUpdate}
            style={{
              background: 'linear-gradient(180deg, #b91c48 0%, #7d0d2e 52%, #4c071d 100%)',
              borderTop: '2.5px solid #fda4af',
              borderLeft: '2px solid #fb7185',
              borderRight: '2px solid #fb7185',
              borderBottom: '7px solid #2b0410',
              boxShadow:
                '0 14px 32px rgba(5, 2, 14, 0.78), 0 0 28px rgba(244, 63, 94, 0.45), inset 0 1px 0 rgba(255, 241, 242, 0.4)',
            }}
            className="relative w-full min-h-[64px] rounded-[22px] overflow-hidden disabled:opacity-80 text-amber-50 font-display font-bold text-2xl tracking-wide hover:brightness-110 active:translate-y-[3px] transition cursor-pointer flex items-center justify-center gap-3 whitespace-nowrap"
          >
            {/* Subtle Inner Tile Border Highlight matching board tiles */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-[4px] rounded-[16px] border border-rose-200/20"
            />
            <span className="relative z-10 w-8 h-8 rounded-xl bg-amber-300/20 border border-amber-200/50 flex items-center justify-center shadow-inner">
              <Play className="w-4 h-4 text-amber-200 fill-amber-200 ml-0.5 shrink-0" />
            </span>
            <span className="relative z-10 drop-shadow-[0_2px_6px_rgba(30,4,14,0.85)]">
              {isCheckingUpdate ? t.checkingUpdateLabel : t.playBtn}
            </span>
          </button>

          {/* 6-Slot Enchanted Altar Shelf Utility Dock (Matches In-Game 7-Slot Tray) */}
          <nav
            aria-label="Utility menu"
            className="grid grid-cols-6 gap-1.5 p-2 rounded-[22px] bg-[#150b24]/95 border-2 border-amber-300/28 border-b-[5px] border-b-[#080312] shadow-[inset_0_2px_12px_rgba(5,2,14,0.85),0_10px_24px_rgba(5,2,14,0.65)]"
          >
            {dockItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                title={item.label}
                aria-label={item.label}
                style={buildSpiritTileButtonStyle(item.tile, { lipPx: 4 })}
                className={`min-h-[48px] rounded-[13px] flex items-center justify-center hover:brightness-115 active:translate-y-[2px] transition cursor-pointer ${item.iconClass}`}
              >
                {item.icon}
              </button>
            ))}
          </nav>
        </div>
      </div>
    </div>
  );
};
