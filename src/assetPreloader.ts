import biomeTempleImg from './assets/images/biome_abandoned_temple_1796458176580.jpg';
import biomeBanyanImg from './assets/images/biome_banyan_grove_1796458177114.jpg';
import biomeCrematoriumImg from './assets/images/biome_crematorium_mist_1796458176790.jpg';
import biomeShrineImg from './assets/images/biome_midnight_shrine_1796458176641.jpg';
import biomeEclipseImg from './assets/images/biome_eclipse_realms_1796458176494.jpg';
import biomeHeavenImg from './assets/images/biome_celestial_heaven_1796461413718.jpg';
import biomeUnderworldImg from './assets/images/biome_astral_underworld_1796461413907.jpg';
import chibiLobbyGuardianImg from './assets/images/chibi_lobby_guardian_1796465544161.jpg';
import modeCampaignImg from './assets/images/chibi_mode_campaign_1796466429519.jpg';
import modeEndlessImg from './assets/images/chibi_mode_endless_1796466431837.jpg';
import modeChallengeImg from './assets/images/chibi_mode_challenge_1796466434166.jpg';
import modePvpImg from './assets/images/chibi_mode_pvp_1796466434193.jpg';
import cuteShrineMenuImg from './assets/images/cute_thai_shrine_menu_1796364563421.jpg';
import cuteBoardBgImg from './assets/images/cute_thai_board_bg_1796364565784.jpg';

export interface AssetPreloadProgress {
  loaded: number;
  total: number;
  ratio: number;
  done: boolean;
}

const ALL_GAME_IMAGE_URLS: readonly string[] = [
  chibiLobbyGuardianImg,
  modeCampaignImg,
  modeEndlessImg,
  modeChallengeImg,
  modePvpImg,
  biomeTempleImg,
  biomeBanyanImg,
  biomeCrematoriumImg,
  biomeShrineImg,
  biomeEclipseImg,
  biomeHeavenImg,
  biomeUnderworldImg,
  cuteShrineMenuImg,
  cuteBoardBgImg,
];

// Keep strong references to preloaded HTMLImageElement instances so mobile WebViews
// do not evict decoded bitmaps from memory before the player opens Mode Select or Chapter Map.
const RETAINED_IMAGES: HTMLImageElement[] = [];

let cachedPreloadPromise: Promise<void> | null = null;
let loadedCount = 0;
let preloadCompleted = false;
const listeners = new Set<(progress: AssetPreloadProgress) => void>();

function getSnapshot(): AssetPreloadProgress {
  const total = ALL_GAME_IMAGE_URLS.length;
  const clampedLoaded = preloadCompleted ? total : Math.min(loadedCount, total);
  return {
    loaded: clampedLoaded,
    total,
    ratio: total > 0 ? clampedLoaded / total : 1,
    done: preloadCompleted,
  };
}

function notifyListeners(): void {
  const snapshot = getSnapshot();
  listeners.forEach((cb) => cb(snapshot));
}

function preloadAndDecodeImage(url: string, timeoutMs = 10000): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || typeof Image === 'undefined') {
      resolve();
      return;
    }

    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve();
    };

    const timer = window.setTimeout(finish, timeoutMs);
    const img = new Image();
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';
    RETAINED_IMAGES.push(img);

    const decodeAndFinish = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(finish).catch(finish);
      } else {
        finish();
      }
    };

    img.onload = decodeAndFinish;
    img.onerror = finish;
    img.src = url;

    if (img.complete && img.naturalWidth > 0) {
      decodeAndFinish();
    }
  });
}

export function getAssetPreloadSnapshot(): AssetPreloadProgress {
  return getSnapshot();
}

export function preloadAllGameAssets(
  onProgress?: (progress: AssetPreloadProgress) => void
): Promise<void> {
  if (onProgress) {
    listeners.add(onProgress);
    onProgress(getSnapshot());
  }

  if (preloadCompleted) {
    return Promise.resolve();
  }

  if (!cachedPreloadPromise) {
    loadedCount = 0;
    const tasks = ALL_GAME_IMAGE_URLS.map((url) =>
      preloadAndDecodeImage(url).then(() => {
        loadedCount += 1;
        notifyListeners();
      })
    );

    cachedPreloadPromise = Promise.all(tasks).then(() => {
      preloadCompleted = true;
      notifyListeners();
    });
  }

  return cachedPreloadPromise;
}

export function unsubscribeAssetPreload(
  onProgress: (progress: AssetPreloadProgress) => void
): void {
  listeners.delete(onProgress);
}
