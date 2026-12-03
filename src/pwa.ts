import { useCallback, useEffect, useRef, useState } from 'react';

const VERSION_STORAGE_KEY = 'spirit_tiles_cached_version';
const RELOAD_GUARD_KEY = 'spirit_tiles_reloaded_build';
const SW_UPDATE_EVENT = 'spirit-tiles-sw-update';
const UPDATE_POLL_INTERVAL_MS = 5 * 60 * 1000;
const VERSION_CHECK_TIMEOUT_MS = 2500;

export const CURRENT_APP_VERSION =
  typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.0.0';
export const CURRENT_BUILD_ID =
  typeof __APP_BUILD_ID__ !== 'undefined' ? __APP_BUILD_ID__ : 'dev';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

function notifySwUpdateAvailable(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SW_UPDATE_EVENT));
  }
}

/** Register relative-path Service Worker with updateViaCache: 'none' and automatic update checks */
export function registerServiceWorker(): void {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js', { scope: './', updateViaCache: 'none' })
      .then((registration) => {
        if (registration.waiting) {
          registration.waiting.postMessage({ type: 'SKIP_WAITING' });
        }

        registration.addEventListener('updatefound', () => {
          const installing = registration.installing;
          if (!installing) return;
          installing.addEventListener('statechange', () => {
            if (
              installing.state === 'installed' &&
              navigator.serviceWorker.controller
            ) {
              installing.postMessage({ type: 'SKIP_WAITING' });
              notifySwUpdateAvailable();
            }
          });
        });

        const checkSwUpdate = () => {
          if (navigator.onLine) {
            void registration.update().catch(() => {});
          }
        };

        checkSwUpdate();
        window.addEventListener('online', checkSwUpdate);
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') {
            checkSwUpdate();
          }
        });
        window.setInterval(checkSwUpdate, UPDATE_POLL_INTERVAL_MS);
      })
      .catch((err) => {
        console.warn('Service worker registration skipped:', err);
      });

    let controllerHandled = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (controllerHandled) return;
      controllerHandled = true;
      notifySwUpdateAvailable();
    });
  });
}

/** Listen for beforeinstallprompt and detect iOS Safari / standalone mode */
export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const ua = window.navigator.userAgent.toLowerCase();
    const iosDevice = /iphone|ipad|ipod/.test(ua);
    setIsIOS(iosDevice);

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const onAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const install = useCallback(async (): Promise<boolean> => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  }, [deferredPrompt]);

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    isIOS,
    install,
  };
}

/** Reactive online/offline state hook */
export function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}

interface UseAutoUpdaterOptions {
  /** When true (e.g. idle on Menu), detected updates apply and reload automatically. */
  canAutoReload?: boolean;
}

/**
 * Mandatory auto-updater:
 * - Compares embedded __APP_BUILD_ID__ against fresh ./version.json?t=Date.now()
 * - Listens to Service Worker controllerchange / updatefound events
 * - Exposes checkForUpdate() for post-level and pre-level update verification
 * - Auto-applies on idle Menu launch (with loop guard) and enables blocking ForceUpdateModal otherwise
 */
export function useAutoUpdater(options: UseAutoUpdaterOptions = {}) {
  const { canAutoReload = false } = options;
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [isCheckingUpdate, setIsCheckingUpdate] = useState(false);
  const [isApplyingUpdate, setIsApplyingUpdate] = useState(false);
  const [remoteVersion, setRemoteVersion] = useState<string | null>(null);
  const reloadingRef = useRef(false);
  const updateAvailableRef = useRef(false);
  const inFlightCheckRef = useRef<Promise<boolean> | null>(null);
  const canAutoReloadRef = useRef(canAutoReload);
  canAutoReloadRef.current = canAutoReload;

  const applyUpdate = useCallback(
    async (targetVersion?: string) => {
      if (reloadingRef.current) return;
      reloadingRef.current = true;
      setIsApplyingUpdate(true);

      const versionToRecord = targetVersion ?? remoteVersion;
      try {
        if (versionToRecord) {
          localStorage.setItem(VERSION_STORAGE_KEY, versionToRecord);
          sessionStorage.setItem(RELOAD_GUARD_KEY, versionToRecord);
        }
        if ('caches' in window) {
          const keys = await caches.keys();
          await Promise.all(keys.map((k) => caches.delete(k)));
        }
        if ('serviceWorker' in navigator) {
          const regs = await navigator.serviceWorker.getRegistrations();
          await Promise.all(
            regs.map(async (reg) => {
              if (reg.waiting) {
                reg.waiting.postMessage({ type: 'SKIP_WAITING' });
              }
              await reg.update().catch(() => {});
            })
          );
        }
      } catch {
        // ignore cleanup failures
      }
      window.location.reload();
    },
    [remoteVersion]
  );

  const checkForUpdate = useCallback(async (): Promise<boolean> => {
    if (updateAvailableRef.current) return true;
    if (typeof navigator !== 'undefined' && !navigator.onLine) return false;
    if (reloadingRef.current) return true;
    if (inFlightCheckRef.current) return inFlightCheckRef.current;

    const runCheck = async (): Promise<boolean> => {
      setIsCheckingUpdate(true);
      const controller =
        typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timeoutId =
        controller !== null
          ? window.setTimeout(() => controller.abort(), VERSION_CHECK_TIMEOUT_MS)
          : null;

      try {
        const res = await fetch(`./version.json?t=${Date.now()}`, {
          cache: 'no-store',
          signal: controller?.signal,
        });
        if (!res.ok) return false;
        const data = (await res.json()) as { version?: string; buildId?: string };
        const remoteBuild = data.buildId || data.version;
        if (!remoteBuild) return false;

        // Sync latest version marker when running up-to-date build
        if (CURRENT_BUILD_ID === 'dev' || remoteBuild === CURRENT_BUILD_ID) {
          try {
            localStorage.setItem(VERSION_STORAGE_KEY, remoteBuild);
          } catch {
            // ignore
          }
          return false;
        }

        // Trigger SW update check in parallel
        if ('serviceWorker' in navigator) {
          navigator.serviceWorker
            .getRegistrations()
            .then((regs) => Promise.all(regs.map((r) => r.update().catch(() => {}))))
            .catch(() => {});
        }

        setRemoteVersion(remoteBuild);
        updateAvailableRef.current = true;
        setUpdateAvailable(true);

        let alreadyReloadedForBuild = false;
        try {
          alreadyReloadedForBuild =
            sessionStorage.getItem(RELOAD_GUARD_KEY) === remoteBuild;
        } catch {
          // ignore
        }

        if (canAutoReloadRef.current && !alreadyReloadedForBuild) {
          void applyUpdate(remoteBuild);
        }

        return true;
      } catch {
        // Offline, timeout, or unavailable; allow local play
        return updateAvailableRef.current;
      } finally {
        if (timeoutId !== null) {
          window.clearTimeout(timeoutId);
        }
        setIsCheckingUpdate(false);
        inFlightCheckRef.current = null;
      }
    };

    inFlightCheckRef.current = runCheck();
    return inFlightCheckRef.current;
  }, [applyUpdate]);

  useEffect(() => {
    void checkForUpdate();

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void checkForUpdate();
      }
    };
    const handleOnline = () => {
      void checkForUpdate();
    };
    const handleSwUpdate = () => {
      if (CURRENT_BUILD_ID === 'dev') return;
      void checkForUpdate().then((foundRemote) => {
        if (foundRemote) return;
        updateAvailableRef.current = true;
        setUpdateAvailable(true);
        if (canAutoReloadRef.current && !reloadingRef.current) {
          let guard: string | null = null;
          try {
            guard = sessionStorage.getItem(RELOAD_GUARD_KEY);
          } catch {
            // ignore
          }
          if (guard !== 'sw-controller') {
            try {
              sessionStorage.setItem(RELOAD_GUARD_KEY, 'sw-controller');
            } catch {
              // ignore
            }
            void applyUpdate();
          }
        }
      });
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('online', handleOnline);
    window.addEventListener(SW_UPDATE_EVENT, handleSwUpdate);
    const intervalId = window.setInterval(() => {
      void checkForUpdate();
    }, UPDATE_POLL_INTERVAL_MS);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener(SW_UPDATE_EVENT, handleSwUpdate);
      window.clearInterval(intervalId);
    };
  }, [applyUpdate, checkForUpdate]);

  // If an update was detected mid-game and the player returns to the idle Menu, auto-apply it
  useEffect(() => {
    if (!canAutoReload || !updateAvailable || reloadingRef.current) return;
    let alreadyReloaded = false;
    try {
      const guard = sessionStorage.getItem(RELOAD_GUARD_KEY);
      alreadyReloaded = Boolean(
        guard && (guard === remoteVersion || guard === 'sw-controller')
      );
    } catch {
      // ignore
    }
    if (!alreadyReloaded) {
      void applyUpdate(remoteVersion ?? undefined);
    }
  }, [applyUpdate, canAutoReload, remoteVersion, updateAvailable]);

  return {
    updateAvailable,
    isCheckingUpdate,
    isApplyingUpdate,
    checkForUpdate,
    applyUpdate,
  };
}
