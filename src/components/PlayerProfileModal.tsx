import React, { useEffect, useRef, useState } from 'react';
import { Check, Star, X } from 'lucide-react';
import { audioEngine, triggerHaptic } from '../audio';
import { i18n, type Lang } from '../i18n';
import { GHOST_BADGES, TileIcon, type GhostBadge } from '../tileArt';
import type { PlayerProgress } from '../firebase';

interface PlayerProfileModalProps {
  lang: Lang;
  progress: PlayerProgress;
  fallbackDisplayName?: string | null;
  onSaveProfile: (displayName: string, badge: GhostBadge) => Promise<void>;
  onClose: () => void;
}

export const PlayerProfileModal: React.FC<PlayerProfileModalProps> = ({
  lang,
  progress,
  fallbackDisplayName,
  onSaveProfile,
  onClose,
}) => {
  const t = i18n[lang];
  const [nameInput, setNameInput] = useState(
    progress.displayName || fallbackDisplayName || ''
  );
  const [badgeInput, setBadgeInput] = useState<GhostBadge>(progress.avatarBadge);
  const [isSaving, setIsSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setNameInput(progress.displayName || fallbackDisplayName || '');
    setBadgeInput(progress.avatarBadge);
  }, [progress.displayName, progress.avatarBadge, fallbackDisplayName]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    audioEngine.playTileTap();
    triggerHaptic('tap');
    setIsSaving(true);
    try {
      await onSaveProfile(nameInput, badgeInput);
      setSavedNotice(true);
      audioEngine.playStarChime(2);
      closeTimerRef.current = window.setTimeout(() => {
        closeTimerRef.current = null;
        onClose();
      }, 650);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#06040d]/85 backdrop-blur-sm px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="player-profile-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[380px] max-h-[88dvh] flex flex-col rounded-2xl bg-[#100c1d] border border-amber-200/35 shadow-[0_24px_70px_rgba(0,0,0,0.92),0_0_30px_rgba(251,191,36,0.12)] overflow-hidden animate-fade-in"
      >
        {/* Top Obsidian-Gold Modal Header */}
        <header className="shrink-0 px-4 py-3 border-b border-amber-200/20 bg-[#0b0815] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg overflow-hidden border border-amber-300/75 bg-[#171128] shrink-0 shadow-[0_0_10px_rgba(251,191,36,0.22)]">
              <TileIcon type={badgeInput} className="w-full h-full" />
            </div>
            <div className="min-w-0">
              <h2
                id="player-profile-title"
                className="font-display text-base font-bold text-amber-50 truncate leading-tight"
              >
                {nameInput.trim() || progress.displayName || fallbackDisplayName || 'Hunter'}
              </h2>
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-amber-200/85 tabular-nums">
                <span className="inline-flex items-center gap-0.5">
                  <Star className="w-3 h-3 text-amber-300 fill-amber-300" />
                  {progress.totalStars}
                </span>
                <span className="text-white/25">·</span>
                <span className="text-stone-300/80">
                  {t.level} {progress.highestLevel}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              audioEngine.playTileTap();
              onClose();
            }}
            aria-label={t.close}
            className="w-9 h-9 rounded-lg bg-[#171226] hover:bg-[#231b38] border border-white/15 flex items-center justify-center text-stone-300 hover:text-amber-100 transition cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* Scrollable Edit Form */}
        <form
          onSubmit={(e) => void handleSave(e)}
          className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4"
        >
          <label className="block">
            <span className="text-xs font-semibold text-amber-100/80">
              {t.displayName}
            </span>
            <input
              type="text"
              maxLength={40}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="mt-1.5 w-full h-11 px-3.5 rounded-xl bg-[#0a0714] border border-amber-200/25 focus:border-amber-300 focus:outline-none text-sm text-amber-50 placeholder:text-stone-500"
            />
          </label>

          <div>
            <span className="text-xs font-semibold text-amber-100/80 block mb-2">
              {t.ghostBadge}
            </span>
            <div className="grid grid-cols-4 gap-2">
              {GHOST_BADGES.map((badge) => {
                const selected = badgeInput === badge;
                return (
                  <button
                    key={badge}
                    type="button"
                    onClick={() => {
                      audioEngine.playTileTap();
                      setBadgeInput(badge);
                    }}
                    className={`aspect-square rounded-xl p-[3px] overflow-hidden flex items-center justify-center border-2 transition cursor-pointer ${
                      selected
                        ? 'bg-[#241936] border-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.38)] scale-[1.03]'
                        : 'bg-[#0b0815] border-white/15 hover:border-amber-200/45'
                    }`}
                    aria-label={t.tiles[badge]}
                  >
                    <TileIcon type={badge} className="w-full h-full rounded-[8px]" />
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={isSaving}
            style={{
              background:
                'linear-gradient(180deg, #fef08a 0%, #f59e0b 52%, #b45309 100%)',
              boxShadow:
                '0 8px 22px rgba(245, 158, 11, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.65)',
            }}
            className="w-full min-h-[48px] rounded-xl text-[#1b0f03] font-display font-extrabold text-sm tracking-wide uppercase flex items-center justify-center gap-2 hover:brightness-110 active:scale-[0.98] disabled:opacity-65 transition cursor-pointer whitespace-nowrap"
          >
            {savedNotice ? (
              <>
                <Check className="w-4 h-4 text-[#1b0f03]" />
                <span>{t.saved}</span>
              </>
            ) : (
              <span>{isSaving ? t.syncing : t.saveProfile}</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
