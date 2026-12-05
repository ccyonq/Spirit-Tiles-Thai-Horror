import chibiLobbyGuardianImg from './assets/images/chibi_lobby_guardian_1796465544161.jpg';
import cuteShrineMenuImg from './assets/images/cute_thai_shrine_menu_1796364563421.jpg';
import cuteBoardBgImg from './assets/images/cute_thai_board_bg_1796364565784.jpg';
import { ensureTileBitmapsRasterized } from './tileArt';

export interface AssetPreloadProgress {
  loaded: number;
  total: number;
  ratio: number;
  done: boolean;
}

// Only eagerly preload & decode the immediate first-paint Lobby and active Game Board backdrops.
// Mode Select cards and Chapter Journey biomes load lazily with async decoding on demand so
// older/mid-range Android phones do not pin 50MB+ of unused full-screen RGBA bitmaps in RAM/VRAM.
const CRITICAL_IMAGE_URLS: readonly string[] = [
  chibiLobbyGuardianImg,
  cuteShrineMenuImg,
  cuteBoardBgImg,
];

let cachedPreloadPromise: Promise<void> | null = null;
let loadedCount = 0;
let preloadCompleted = false;
const listeners = new Set<(progress: AssetPreloadProgress) => void>();

function getSnapshot(): AssetPreloadProgress {
  const total = CRITICAL_IMAGE_URLS.length;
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

function preloadAndDecodeImage(url: string, timeoutMs = 8000): Promise<void> {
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
    // Warm up pre-rasterized 128x128 PNG bitmaps for all 12 spirit tiles during initial load
    ensureTileBitmapsRasterized();

    loadedCount = 0;
    const tasks = CRITICAL_IMAGE_URLS.map((url) =>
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
