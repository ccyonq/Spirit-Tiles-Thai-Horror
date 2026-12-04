import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Flame,
  Shield,
  Sparkles,
  Swords,
  Wand2,
  X,
  CheckCircle2,
  Heart,
} from 'lucide-react';
import { audioEngine } from '../audio';
import { i18n, type Lang } from '../i18n';
import { TileIcon, type TileType } from '../tileArt';

interface TutorialOverlayProps {
  lang: Lang;
  onComplete: () => void;
}

interface MiniTile {
  id: string;
  type: TileType;
  target: boolean;
}

const INITIAL_MINI_TILES: MiniTile[] = [
  { id: 'm1', type: 'lotus', target: true },
  { id: 'm2', type: 'krasue', target: false },
  { id: 'm3', type: 'lotus', target: true },
  { id: 'm4', type: 'crow', target: false },
  { id: 'm5', type: 'lotus', target: true },
];

const TOTAL_STEPS = 5;

export const TutorialOverlay: React.FC<TutorialOverlayProps> = ({ lang, onComplete }) => {
  const t = i18n[lang];
  const [step, setStep] = useState(0);
  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const [banished, setBanished] = useState(false);
  const [wrongShakeId, setWrongShakeId] = useState<string | null>(null);

  const handleMiniTileTap = (tile: MiniTile) => {
    if (banished) return;
    if (pickedIds.includes(tile.id)) return;

    if (!tile.target) {
      audioEngine.playBlockedTap();
      setWrongShakeId(tile.id);
      window.setTimeout(() => setWrongShakeId(null), 320);
      return;
    }

    audioEngine.playTileTap();
    const nextPicked = [...pickedIds, tile.id];
    setPickedIds(nextPicked);

    if (nextPicked.length === 3) {
      window.setTimeout(() => {
        audioEngine.playMatchCombo(2);
        audioEngine.playHolyBlessing();
        setBanished(true);
      }, 180);
    }
  };

  const resetMiniPractice = () => {
    setPickedIds([]);
    setBanished(false);
  };

  const handleNext = () => {
    audioEngine.playTileTap();
    if (step < TOTAL_STEPS - 1) {
      setStep((s) => s + 1);
    } else {
      audioEngine.playHolyBlessing();
      onComplete();
    }
  };

  const handleBack = () => {
    audioEngine.playTileTap();
    if (step > 0) setStep((s) => s - 1);
  };

  const handleSkip = () => {
    audioEngine.playTileTap();
    onComplete();
  };

  const tilePowers: Array<{ type: TileType; title: string; desc: string; accent: string }> = [
    {
      type: 'lotus',
      title: `${t.tiles.lotus} / ${t.tiles.yant}`,
      desc: t.tilePowerLotusDesc,
      accent: 'border-emerald-500/40 bg-emerald-950/30',
    },
    {
      type: 'incense',
      title: t.tiles.incense,
      desc: t.tilePowerIncenseDesc,
      accent: 'border-cyan-500/40 bg-cyan-950/30',
    },
    {
      type: 'lantern',
      title: t.tiles.lantern,
      desc: t.tilePowerLanternDesc,
      accent: 'border-sky-400/40 bg-sky-950/30',
    },
    {
      type: 'kris',
      title: t.tiles.kris,
      desc: t.tilePowerKrisDesc,
      accent: 'border-purple-400/40 bg-purple-950/30',
    },
    {
      type: 'kuman',
      title: t.tiles.kuman,
      desc: t.tilePowerKumanDesc,
      accent: 'border-amber-400/40 bg-amber-950/30',
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md px-3 py-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-[440px] max-h-[92dvh] flex flex-col rounded-2xl border border-amber-500/35 bg-[#0e0a0d] shadow-[0_24px_80px_rgba(0,0,0,0.95)] overflow-hidden">
        {/* Top bar */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-amber-500/20 bg-gradient-to-r from-[#1a0f12] via-[#120b0f] to-[#1a0f12]">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span className="text-[11px] font-bold uppercase tracking-widest text-amber-300">
              {t.tutorialStepLabel
                .replace('{cur}', String(step + 1))
                .replace('{total}', String(TOTAL_STEPS))}
            </span>
          </div>
          <button
            type="button"
            onClick={handleSkip}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold text-stone-400 hover:text-stone-100 hover:bg-stone-800/70 transition cursor-pointer"
          >
            <span>{t.tutorialSkipBtn}</span>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Step progress bar */}
        <div className="flex gap-1 px-4 pt-3">
          {Array.from({ length: TOTAL_STEPS }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                audioEngine.playTileTap();
                setStep(idx);
              }}
              aria-label={`Step ${idx + 1}`}
              className={`h-1.5 flex-1 rounded-full transition-all cursor-pointer ${
                idx === step
                  ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.7)]'
                  : idx < step
                    ? 'bg-amber-600/70'
                    : 'bg-stone-800'
              }`}
            />
          ))}
        </div>

        {/* Scrollable step content */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5">
          {step === 0 && (
            <>
              <div className="text-center space-y-1">
                <h2 className="text-xl font-black text-amber-200 tracking-tight">
                  {t.tutorialStep1Title}
                </h2>
                <p className="text-xs text-stone-300 leading-relaxed">{t.tutorialStep1Desc}</p>
              </div>

              {/* Interactive Mini-Shrine Sandbox */}
              <div className="rounded-xl border border-amber-500/25 bg-[#150e12] p-3.5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-amber-300">
                    {banished ? t.tutorialStep1Done : t.tutorialStep1Hint}
                  </span>
                  {banished && (
                    <button
                      type="button"
                      onClick={resetMiniPractice}
                      className="text-[10px] font-bold text-stone-400 hover:text-amber-300 underline cursor-pointer"
                    >
                      ↺
                    </button>
                  )}
                </div>

                {/* Mini board tiles */}
                <div className="flex items-center justify-center gap-2 py-1">
                  {INITIAL_MINI_TILES.map((tile) => {
                    const isPicked = pickedIds.includes(tile.id);
                    const isShaking = wrongShakeId === tile.id;
                    return (
                      <button
                        key={tile.id}
                        type="button"
                        disabled={isPicked || banished}
                        onClick={() => handleMiniTileTap(tile)}
                        className={`relative w-14 h-16 rounded-xl border-2 flex flex-col items-center justify-center transition-all ${
                          isPicked
                            ? 'opacity-15 scale-90 border-stone-800 bg-stone-950'
                            : tile.target
                              ? 'border-amber-300 bg-gradient-to-b from-[#2b1f22] to-[#1a1114] shadow-[0_0_16px_rgba(251,191,36,0.45)] hover:scale-105 active:scale-95 cursor-pointer animate-pulse'
                              : 'border-stone-700/80 bg-[#191418]/80 opacity-70 hover:opacity-90 cursor-pointer'
                        } ${isShaking ? 'translate-x-1 border-red-500' : ''}`}
                      >
                        <TileIcon type={tile.type} className="w-9 h-9" />
                      </button>
                    );
                  })}
                </div>

                {/* Mini Altar Tray */}
                <div className="rounded-xl border border-stone-800 bg-[#0b0709] p-2.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-stone-500 mb-1.5 text-center">
                    {t.tutorialStep1TrayLabel}
                  </div>
                  {banished ? (
                    <div className="h-12 flex items-center justify-center gap-2 rounded-lg border border-emerald-400/50 bg-emerald-950/40 text-emerald-300 font-black text-sm">
                      <CheckCircle2 className="w-5 h-5" />
                      <span>{t.holySealToast}</span>
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-2 max-w-[200px] mx-auto">
                      {[0, 1, 2].map((slotIdx) => {
                        const filled = slotIdx < pickedIds.length;
                        return (
                          <div
                            key={slotIdx}
                            className={`h-12 rounded-lg border flex items-center justify-center transition-all ${
                              filled
                                ? 'border-amber-400/70 bg-amber-950/40 scale-100'
                                : 'border-stone-800 bg-stone-950/60'
                            }`}
                          >
                            {filled && <TileIcon type="lotus" className="w-8 h-8" />}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <div className="text-center space-y-1">
                <div className="inline-flex items-center gap-1.5 text-amber-300">
                  <Wand2 className="w-4 h-4" />
                  <h2 className="text-lg font-black tracking-tight">{t.tutorialStep2Title}</h2>
                </div>
                <p className="text-xs text-stone-300 leading-relaxed">{t.tutorialStep2Desc}</p>
              </div>

              <div className="space-y-2">
                {tilePowers.map((p) => (
                  <div
                    key={p.type}
                    className={`flex items-center gap-3 rounded-xl border p-2.5 ${p.accent}`}
                  >
                    <div className="w-11 h-11 shrink-0 rounded-lg bg-black/45 border border-white/10 flex items-center justify-center">
                      <TileIcon type={p.type} className="w-8 h-8" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-amber-100 leading-tight">
                        {p.title}
                      </div>
                      <p className="text-[11px] text-stone-300 leading-snug mt-0.5">{p.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div className="text-center space-y-1">
                <div className="inline-flex items-center gap-1.5 text-red-400">
                  <Flame className="w-4 h-4" />
                  <h2 className="text-lg font-black tracking-tight">{t.tutorialStep3Title}</h2>
                </div>
                <p className="text-xs text-stone-300 leading-relaxed">{t.tutorialStep3Desc}</p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-amber-400/35 bg-[#191115] p-2.5">
                  <div className="text-xs font-extrabold text-amber-300">{t.saiSinTitle}</div>
                  <p className="text-[11px] text-stone-400 leading-snug mt-1">{t.saiSinDesc}</p>
                </div>
                <div className="rounded-xl border border-indigo-400/35 bg-[#13101d] p-2.5">
                  <div className="text-xs font-extrabold text-indigo-300">{t.shadowTitle}</div>
                  <p className="text-[11px] text-stone-400 leading-snug mt-1">{t.shadowDesc}</p>
                </div>
                <div className="rounded-xl border border-red-500/40 bg-[#1f0d12] p-2.5">
                  <div className="text-xs font-extrabold text-red-300">{t.cursedTitle}</div>
                  <p className="text-[11px] text-stone-400 leading-snug mt-1">{t.cursedDesc}</p>
                </div>
                <div className="rounded-xl border border-purple-400/40 bg-[#1a1020] p-2.5">
                  <div className="text-xs font-extrabold text-purple-300">{t.tiles.mirror}</div>
                  <p className="text-[11px] text-stone-400 leading-snug mt-1">
                    {t.bossMirrorSkill}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-red-500/35 bg-gradient-to-br from-red-950/45 to-[#160b10] p-3 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className="text-red-300 uppercase tracking-wider">
                    {t.bossCurseGaugeLabel}
                  </span>
                  <span className="text-amber-300">{t.bossCurseImminent}</span>
                </div>
                <div className="h-2 rounded-full bg-stone-900 overflow-hidden border border-red-500/30">
                  <div className="h-full w-4/5 bg-gradient-to-r from-amber-500 via-red-500 to-rose-400" />
                </div>
                <p className="text-[11px] text-stone-200 leading-relaxed">{t.tutorialStep3BossTip}</p>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div className="text-center space-y-1">
                <div className="inline-flex items-center gap-1.5 text-amber-300">
                  <Shield className="w-4 h-4" />
                  <h2 className="text-lg font-black tracking-tight">{t.tutorialStep4Title}</h2>
                </div>
                <p className="text-xs text-stone-300 leading-relaxed">{t.tutorialStep4Desc}</p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {(['takrutSpeed', 'monkRosary', 'goldenKuman', 'spiritPouch'] as const).map(
                  (id) => (
                    <div
                      key={id}
                      className="rounded-xl border border-amber-500/30 bg-[#171014] p-2.5 flex items-start gap-2"
                    >
                      <TileIcon
                        type={
                          id === 'takrutSpeed'
                            ? 'lantern'
                            : id === 'monkRosary'
                              ? 'lotus'
                              : id === 'goldenKuman'
                                ? 'kuman'
                                : 'sanphraphum'
                        }
                        className="w-7 h-7 shrink-0 mt-0.5"
                      />
                      <div className="min-w-0">
                        <div className="text-[11px] font-extrabold text-amber-200 leading-tight">
                          {t.amulets[id].name}
                        </div>
                        <p className="text-[10px] text-stone-400 leading-snug mt-0.5">
                          {t.amulets[id].desc}
                        </p>
                      </div>
                    </div>
                  )
                )}
              </div>

              <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/30 p-3 space-y-1">
                <div className="text-xs font-extrabold text-emerald-300">
                  {t.blessingModalTitle} · {t.endlessMode}
                </div>
                <p className="text-[11px] text-stone-200 leading-relaxed">
                  {t.tutorialStep4EndlessTip}
                </p>
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <div className="text-center space-y-1">
                <div className="inline-flex items-center gap-1.5 text-rose-300">
                  <Swords className="w-4 h-4" />
                  <h2 className="text-lg font-black tracking-tight">{t.tutorialStep5Title}</h2>
                </div>
                <p className="text-xs text-stone-300 leading-relaxed">{t.tutorialStep5Desc}</p>
              </div>

              <div className="rounded-xl border border-rose-500/40 bg-rose-950/30 p-3 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-extrabold text-rose-200">
                  <span>{t.pvpIncomingTelegraphHint}</span>
                  <span className="text-amber-300">1.8s</span>
                </div>
                <div className="h-2 rounded-full bg-stone-900 overflow-hidden">
                  <div className="h-full w-2/3 bg-gradient-to-r from-amber-400 to-rose-500" />
                </div>
                <div className="flex flex-wrap gap-1.5 text-[10px] font-bold">
                  <span className="px-2 py-0.5 rounded bg-purple-950/70 border border-purple-400/40 text-purple-200">
                    x3+ → {t.pvpCurseMirageTag}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-red-950/70 border border-red-400/40 text-red-200">
                    x5+ → {t.pvpCurseCountdownTag}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-cyan-950/70 border border-cyan-400/40 text-cyan-200">
                    {t.pvpBotTag} · 0 ♥
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-amber-500/35 bg-amber-950/25 p-3 flex items-start gap-2.5">
                <Heart className="w-5 h-5 text-rose-400 fill-rose-500 shrink-0 mt-0.5" />
                <p className="text-[11px] text-amber-100/90 leading-relaxed">
                  {t.tutorialStep5DailyTip}
                </p>
              </div>
            </>
          )}
        </div>

        {/* Footer nav */}
        <div className="flex items-center justify-between gap-2 px-4 py-3 border-t border-amber-500/20 bg-[#120b0f]">
          <button
            type="button"
            disabled={step === 0}
            onClick={handleBack}
            className="flex items-center gap-1 px-3 py-2.5 rounded-xl text-xs font-bold border border-stone-700 bg-stone-900/80 text-stone-300 hover:bg-stone-800 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>{t.tutorialBackBtn}</span>
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl text-sm font-black bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-400 text-stone-950 shadow-[0_6px_22px_rgba(245,158,11,0.35)] hover:brightness-110 active:scale-[0.98] transition cursor-pointer"
          >
            <span>{step === TOTAL_STEPS - 1 ? t.tutorialFinishBtn : t.tutorialNextBtn}</span>
            {step < TOTAL_STEPS - 1 && <ChevronRight className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
};
