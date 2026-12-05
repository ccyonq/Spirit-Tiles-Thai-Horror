// Audio Engine for Spirit Tiles: Thai Horror
// Real composed Thai horror soundtrack (Saw Duang, Ranat Ek, Ching, Khlui, Temple Gong) + tactile horror SFX
import thaiHorrorBgmUrl from './assets/audio/thai-horror-bgm.mp3';

const MUSIC_KEY = 'spirit_tiles_music';
const SFX_KEY = 'spirit_tiles_sfx';

const COMBO_SCALE = [440.0, 493.88, 523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5];

export function triggerHaptic(type: 'tap' | 'match' | 'danger' | 'unlock' | 'jumpscare'): void {
  try {
    if (typeof document !== 'undefined') {
      if (document.hidden || document.visibilityState !== 'visible') return;
      if (typeof document.hasFocus === 'function' && !document.hasFocus()) return;
    }
    if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
    if (type === 'tap') navigator.vibrate(12);
    else if (type === 'match') navigator.vibrate([15, 30, 20]);
    else if (type === 'danger') navigator.vibrate([40, 30, 60]);
    else if (type === 'unlock') navigator.vibrate([10, 20, 10]);
    else if (type === 'jumpscare') navigator.vibrate([70, 25, 90, 25, 50]);
  } catch {
    // Safely ignore unsupported devices
  }
}

class SpiritAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;

  private musicEnabled: boolean = true;
  private sfxEnabled: boolean = true;
  private bgmRunning: boolean = false;
  private bgmBuffer: AudioBuffer | null = null;
  private bgmLoadPromise: Promise<AudioBuffer | null> | null = null;
  private bgmSource: AudioBufferSourceNode | null = null;
  private bgmFadeGain: GainNode | null = null;
  private fallbackAudioEl: HTMLAudioElement | null = null;
  private whiteNoiseBuffer: AudioBuffer | null = null;
  private softNoiseBuffer: AudioBuffer | null = null;

  private appInFocus: boolean = true;
  private pausedByFocus: boolean = false;
  private focusListenersAttached: boolean = false;

  constructor() {
    try {
      const m = localStorage.getItem(MUSIC_KEY);
      const s = localStorage.getItem(SFX_KEY);
      if (m !== null) this.musicEnabled = m === 'true';
      if (s !== null) this.sfxEnabled = s === 'true';
    } catch {
      // Ignore storage errors
    }
    this.initFocusListeners();
  }

  private checkAppInFocus(): boolean {
    if (typeof document === 'undefined') return true;
    if (document.hidden || document.visibilityState !== 'visible') return false;
    if (typeof document.hasFocus === 'function' && !document.hasFocus()) return false;
    return true;
  }

  private initFocusListeners(): void {
    if (
      this.focusListenersAttached ||
      typeof window === 'undefined' ||
      typeof document === 'undefined'
    ) {
      return;
    }
    this.focusListenersAttached = true;
    this.appInFocus = this.checkAppInFocus();
    this.pausedByFocus = !this.appInFocus;

    const onBlur = () => {
      this.handleFocusLoss();
    };

    const onFocus = () => {
      if (!document.hidden && document.visibilityState === 'visible') {
        this.handleFocusGain();
      }
    };

    const onVisibilityChange = () => {
      if (this.checkAppInFocus()) {
        this.handleFocusGain();
      } else {
        this.handleFocusLoss();
      }
    };

    const onPageHide = () => {
      this.handleFocusLoss();
    };

    const onPageShow = () => {
      if (this.checkAppInFocus()) {
        this.handleFocusGain();
      }
    };

    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', onFocus);
    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('pageshow', onPageShow);
    document.addEventListener('visibilitychange', onVisibilityChange);
    document.addEventListener('freeze', onBlur);
  }

  private handleFocusLoss(): void {
    this.appInFocus = false;
    this.pausedByFocus = true;

    if (this.ctx && this.ctx.state !== 'closed') {
      try {
        if (this.masterGain) {
          const now = this.ctx.currentTime;
          this.masterGain.gain.cancelScheduledValues(now);
          this.masterGain.gain.setValueAtTime(0.0001, now);
        }
        if (this.ctx.state === 'running') {
          this.ctx.suspend().catch(() => {});
        }
      } catch {
        // ignore
      }
    }

    if (this.fallbackAudioEl) {
      try {
        if (!this.fallbackAudioEl.paused) {
          this.fallbackAudioEl.pause();
        }
      } catch {
        // ignore
      }
    }
  }

  private handleFocusGain(): void {
    if (typeof document !== 'undefined' && (document.hidden || document.visibilityState !== 'visible')) {
      return;
    }
    const wasOutOfFocus = !this.appInFocus || this.pausedByFocus;
    this.appInFocus = true;
    this.pausedByFocus = false;

    if (!wasOutOfFocus) return;

    if (this.ctx && this.ctx.state !== 'closed') {
      try {
        if (this.masterGain) {
          const now = this.ctx.currentTime;
          this.masterGain.gain.cancelScheduledValues(now);
          this.masterGain.gain.setValueAtTime(0.0001, now);
          this.masterGain.gain.setTargetAtTime(0.88, now, 0.04);
        }
        this.ctx.resume().catch(() => {});
      } catch {
        // ignore
      }
    }

    if (this.musicEnabled && this.bgmRunning) {
      if (this.fallbackAudioEl && !this.bgmSource) {
        this.fallbackAudioEl.play().catch(() => {});
      } else if (this.ctx && !this.bgmSource && !this.fallbackAudioEl) {
        this.bgmRunning = false;
        this.startAmbientLoop();
      }
    } else if (this.musicEnabled && this.ctx && !this.bgmRunning) {
      this.startAmbientLoop();
    }
  }

  private isSfxActive(): boolean {
    return (
      this.appInFocus &&
      !this.pausedByFocus &&
      this.sfxEnabled &&
      !!this.ctx &&
      !!this.sfxGain
    );
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    try {
      localStorage.setItem(MUSIC_KEY, String(enabled));
    } catch {
      // ignore
    }
    if (this.musicGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.musicGain.gain.cancelScheduledValues(now);
      this.musicGain.gain.setTargetAtTime(enabled ? 0.52 : 0.0001, now, 0.22);
    }
    if (enabled && this.ctx && !this.bgmRunning && this.appInFocus && !this.pausedByFocus) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      this.startAmbientLoop();
    } else if (!enabled && this.bgmRunning) {
      this.stopAmbientLoop();
    }
  }

  public setSfxEnabled(enabled: boolean): void {
    this.sfxEnabled = enabled;
    try {
      localStorage.setItem(SFX_KEY, String(enabled));
    } catch {
      // ignore
    }
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(enabled ? 0.68 : 0.0001, this.ctx.currentTime, 0.05);
    }
  }

  public unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.appInFocus || this.pausedByFocus) {
      if (this.checkAppInFocus()) {
        this.handleFocusGain();
      } else {
        return;
      }
    }
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.88;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicEnabled ? 0.52 : 0.0001;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxEnabled ? 0.68 : 0.0001;
      this.sfxGain.connect(this.masterGain);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    if (this.musicEnabled && !this.bgmRunning) {
      this.startAmbientLoop();
    }
  }

  private getNoiseBuffer(whiteMode = false): AudioBuffer | null {
    if (!this.ctx) return null;
    if (whiteMode && this.whiteNoiseBuffer) return this.whiteNoiseBuffer;
    if (!whiteMode && this.softNoiseBuffer) return this.softNoiseBuffer;

    const sampleRate = this.ctx.sampleRate;
    const length = Math.floor(sampleRate * 1.0);
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      if (whiteMode) {
        data[i] = white * 0.85;
      } else {
        data[i] = (lastOut + 0.03 * white) / 1.03;
        lastOut = data[i];
        data[i] *= 2.8;
      }
    }
    if (whiteMode) {
      this.whiteNoiseBuffer = buffer;
    } else {
      this.softNoiseBuffer = buffer;
    }
    return buffer;
  }

  private async loadBgmBuffer(): Promise<AudioBuffer | null> {
    if (this.bgmBuffer) return this.bgmBuffer;
    if (!this.ctx) return null;
    if (this.bgmLoadPromise) return this.bgmLoadPromise;

    const ctx = this.ctx;
    this.bgmLoadPromise = fetch(thaiHorrorBgmUrl)
      .then((res) => {
        if (!res.ok) throw new Error(`BGM fetch failed: ${res.status}`);
        return res.arrayBuffer();
      })
      .then((arrayBuf) => ctx.decodeAudioData(arrayBuf))
      .then((decoded) => {
        this.bgmBuffer = decoded;
        return decoded;
      })
      .catch(() => {
        this.bgmLoadPromise = null;
        return null;
      });

    return this.bgmLoadPromise;
  }

  private startFallbackAudioElement(): void {
    if (
      typeof window === 'undefined' ||
      !this.musicEnabled ||
      !this.bgmRunning ||
      !this.appInFocus ||
      this.pausedByFocus
    ) {
      return;
    }
    try {
      if (!this.fallbackAudioEl) {
        const el = new Audio(thaiHorrorBgmUrl);
        el.loop = true;
        el.volume = 0.44;
        el.preload = 'auto';
        this.fallbackAudioEl = el;
      }
      this.fallbackAudioEl.volume = 0.44;
      this.fallbackAudioEl.play().catch(() => {});
    } catch {
      // Ignore autoplay restrictions until next user gesture
    }
  }

  private startAmbientLoop(): void {
    if (!this.ctx || !this.musicGain || this.bgmRunning || !this.appInFocus || this.pausedByFocus) {
      return;
    }
    this.bgmRunning = true;

    this.loadBgmBuffer().then((buffer) => {
      // Re-check state in case user muted or unfocused while track was decoding
      if (!this.bgmRunning || !this.musicEnabled || !this.ctx || !this.musicGain) return;
      if (!this.appInFocus || this.pausedByFocus) {
        this.bgmRunning = false;
        return;
      }

      if (!buffer) {
        this.startFallbackAudioElement();
        return;
      }

      if (this.bgmSource) {
        try {
          this.bgmSource.stop();
          this.bgmSource.disconnect();
        } catch {
          // ignore
        }
      }
      if (this.bgmFadeGain) {
        try {
          this.bgmFadeGain.disconnect();
        } catch {
          // ignore
        }
      }

      const now = this.ctx.currentTime;
      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      // Trim tiny MP3 codec padding (~26ms) so the 64s circular score loops seamlessly with zero gap
      if (buffer.duration > 2) {
        source.loopStart = 0.03;
        source.loopEnd = Math.max(1.5, buffer.duration - 0.035);
      }

      const fadeGain = this.ctx.createGain();
      fadeGain.gain.setValueAtTime(0.001, now);
      fadeGain.gain.linearRampToValueAtTime(1.0, now + 1.4);

      source.connect(fadeGain);
      fadeGain.connect(this.musicGain);
      source.start(now, source.loopStart);

      this.bgmSource = source;
      this.bgmFadeGain = fadeGain;
    });
  }

  private stopAmbientLoop(): void {
    this.bgmRunning = false;
    if (this.bgmSource) {
      const src = this.bgmSource;
      const fade = this.bgmFadeGain;
      this.bgmSource = null;
      this.bgmFadeGain = null;
      try {
        if (this.ctx && fade) {
          const now = this.ctx.currentTime;
          fade.gain.cancelScheduledValues(now);
          fade.gain.setTargetAtTime(0.0001, now, 0.14);
          window.setTimeout(() => {
            try {
              src.stop();
              src.disconnect();
              fade.disconnect();
            } catch {
              // ignore already stopped
            }
          }, 350);
        } else {
          src.stop();
          src.disconnect();
          fade?.disconnect();
        }
      } catch {
        // ignore already stopped
      }
    }
    if (this.fallbackAudioEl) {
      try {
        this.fallbackAudioEl.pause();
      } catch {
        // ignore
      }
    }
  }

  // === TACTILE & HORROR SFX ===

  /** Crisp hollow wooden / bone clack when tapping a free tile */
  public playTileTap(): void {
    this.unlock();
    if (!this.isSfxActive() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'triangle';
    const base = 360 + Math.random() * 45;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(145, now + 0.065);

    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.45, now + 0.005);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.08);

    const clickOsc = this.ctx.createOscillator();
    const clickEnv = this.ctx.createGain();
    clickOsc.type = 'sine';
    clickOsc.frequency.setValueAtTime(1450, now);
    clickOsc.frequency.exponentialRampToValueAtTime(520, now + 0.02);
    clickEnv.gain.setValueAtTime(0.22, now);
    clickEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);

    clickOsc.connect(clickEnv);
    clickEnv.connect(this.sfxGain);
    clickOsc.start(now);
    clickOsc.stop(now + 0.025);
  }

  /** Dull thud when tapping a locked or bound tile */
  public playBlockedTap(): void {
    this.unlock();
    if (!this.isSfxActive() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(62, now + 0.09);

    env.gain.setValueAtTime(0.3, now);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);

    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  /** Soft wooden settle when a flying tile snaps into the altar tray */
  public playTrayLand(): void {
    if (!this.isSfxActive() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(98, now + 0.045);

    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.24, now + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  /** Crisp wooden tile-slide + delicate temple chime when switching mode cards */
  public playCardSwitch(direction: 'left' | 'right' = 'right'): void {
    this.unlock();
    if (!this.isSfxActive() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    // 1. Subtle directional wood-tile tick
    const tick = this.ctx.createOscillator();
    const tickEnv = this.ctx.createGain();
    tick.type = 'triangle';
    const startFreq = direction === 'right' ? 460 : 390;
    const endFreq = direction === 'right' ? 250 : 210;
    tick.frequency.setValueAtTime(startFreq, now);
    tick.frequency.exponentialRampToValueAtTime(endFreq, now + 0.048);

    tickEnv.gain.setValueAtTime(0.001, now);
    tickEnv.gain.linearRampToValueAtTime(0.26, now + 0.005);
    tickEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

    tick.connect(tickEnv);
    tickEnv.connect(this.sfxGain);
    tick.start(now);
    tick.stop(now + 0.06);

    // 2. Delicate Thai chime overtone shimmer
    const chime = this.ctx.createOscillator();
    const chimeEnv = this.ctx.createGain();
    chime.type = 'sine';
    const chimeFreq = direction === 'right' ? 880 : 784;
    chime.frequency.setValueAtTime(chimeFreq, now + 0.01);
    chime.frequency.exponentialRampToValueAtTime(chimeFreq * 1.04, now + 0.075);

    chimeEnv.gain.setValueAtTime(0.0001, now);
    chimeEnv.gain.linearRampToValueAtTime(0.095, now + 0.015);
    chimeEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);

    chime.connect(chimeEnv);
    chimeEnv.connect(this.sfxGain);
    chime.start(now);
    chime.stop(now + 0.09);
  }

  /** Pitch-escalating ghostly temple bell/chime + combo chord flourish on 3-match */
  public playMatchCombo(comboLevel: number): void {
    this.unlock();
    if (!this.isSfxActive() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const idx = Math.min(Math.max(0, comboLevel - 1), COMBO_SCALE.length - 1);
    const freq = COMBO_SCALE[idx];

    const sub = this.ctx.createOscillator();
    const subEnv = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(140 + Math.min(comboLevel, 6) * 10, now);
    sub.frequency.exponentialRampToValueAtTime(52, now + 0.14);
    subEnv.gain.setValueAtTime(0.001, now);
    subEnv.gain.linearRampToValueAtTime(0.36, now + 0.008);
    subEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    sub.connect(subEnv);
    subEnv.connect(this.sfxGain);
    sub.start(now);
    sub.stop(now + 0.17);

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const osc3 = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2.0, now);

    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(freq * 2.99, now);

    const g2 = this.ctx.createGain();
    g2.gain.value = 0.28;
    const g3 = this.ctx.createGain();
    g3.gain.value = 0.16;

    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.46, now + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);

    osc1.connect(env);
    osc2.connect(g2);
    g2.connect(env);
    osc3.connect(g3);
    g3.connect(env);
    env.connect(this.sfxGain);

    osc1.start(now);
    osc2.start(now);
    osc3.start(now);
    osc1.stop(now + 0.9);
    osc2.stop(now + 0.9);
    osc3.stop(now + 0.9);

    if (comboLevel >= 2) {
      const extraNotes =
        comboLevel >= 5
          ? [freq * 1.25, freq * 1.5, freq * 2.0, freq * 2.5]
          : comboLevel >= 3
            ? [freq * 1.25, freq * 1.5, freq * 2.0]
            : [freq * 1.5];

      extraNotes.forEach((nFreq, nIdx) => {
        if (!this.ctx || !this.sfxGain) return;
        const startAt = now + 0.045 * (nIdx + 1);
        const chime = this.ctx.createOscillator();
        const cEnv = this.ctx.createGain();
        chime.type = nIdx % 2 === 0 ? 'triangle' : 'sine';
        chime.frequency.setValueAtTime(nFreq, startAt);

        cEnv.gain.setValueAtTime(0.001, startAt);
        cEnv.gain.linearRampToValueAtTime(0.22, startAt + 0.01);
        cEnv.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.45);

        chime.connect(cEnv);
        cEnv.connect(this.sfxGain);
        chime.start(startAt);
        chime.stop(startAt + 0.48);
      });
    }
  }

  /** Spine-tingling Thai Horror Jumpscare Screech + Chest-Thumping Sub Impact */
  public playJumpscare(intensity: 'medium' | 'high' = 'high'): void {
    this.unlock();
    if (!this.isSfxActive() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const vol = intensity === 'high' ? 1.0 : 0.72;

    // 1. Sudden 110Hz -> 32Hz sub-bass shock slam
    const sub = this.ctx.createOscillator();
    const subEnv = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(125, now);
    sub.frequency.exponentialRampToValueAtTime(32, now + 0.42);
    subEnv.gain.setValueAtTime(0.001, now);
    subEnv.gain.linearRampToValueAtTime(0.58 * vol, now + 0.008);
    subEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);
    sub.connect(subEnv);
    subEnv.connect(this.sfxGain);
    sub.start(now);
    sub.stop(now + 0.55);

    // 2. Dissonant bowed-saw shriek cluster (tritone + minor second sting)
    const shriekFreqs = intensity === 'high' ? [622.25, 659.25, 880.0, 1318.5] : [587.33, 622.25, 830.61];
    shriekFreqs.forEach((f, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const env = this.ctx.createGain();

      osc.type = idx % 2 === 0 ? 'sawtooth' : 'square';
      osc.frequency.setValueAtTime(f * 1.08, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.74, now + 0.46);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2200, now);
      filter.frequency.exponentialRampToValueAtTime(680, now + 0.46);
      filter.Q.value = 3.6;

      env.gain.setValueAtTime(0.001, now);
      env.gain.linearRampToValueAtTime((idx === 0 ? 0.22 : 0.14) * vol, now + 0.012);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);

      osc.connect(filter);
      filter.connect(env);
      env.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.54);
    });

    // 3. Piercing spectral hiss / banshee breath burst
    const buf = this.getNoiseBuffer(true);
    if (buf) {
      const src = this.ctx.createBufferSource();
      src.buffer = buf;

      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2800, now);
      bp.frequency.exponentialRampToValueAtTime(950, now + 0.58);
      bp.Q.value = 2.4;

      const nEnv = this.ctx.createGain();
      nEnv.gain.setValueAtTime(0.001, now);
      nEnv.gain.linearRampToValueAtTime(0.42 * vol, now + 0.01);
      nEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.62);

      src.connect(bp);
      bp.connect(nEnv);
      nEnv.connect(this.sfxGain);
      src.start(now);
      src.stop(now + 0.65);
    }
  }

  /** Eerie spectral whisper breath when Krasue roams or Phi Ta Khon swaps tiles */
  public playSpiritWhisper(): void {
    this.unlock();
    if (!this.isSfxActive() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    const buf = this.getNoiseBuffer(false);
    if (buf) {
      const src = this.ctx.createBufferSource();
      src.buffer = buf;

      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1400, now);
      bp.frequency.exponentialRampToValueAtTime(620, now + 0.45);
      bp.Q.value = 5.5;

      const env = this.ctx.createGain();
      env.gain.setValueAtTime(0.001, now);
      env.gain.linearRampToValueAtTime(0.26, now + 0.06);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);

      src.connect(bp);
      bp.connect(env);
      env.connect(this.sfxGain);
      src.start(now);
      src.stop(now + 0.52);
    }

    // Hollow ghostly sigh tone
    const osc = this.ctx.createOscillator();
    const oEnv = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.36);
    oEnv.gain.setValueAtTime(0.001, now);
    oEnv.gain.linearRampToValueAtTime(0.11, now + 0.05);
    oEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
    osc.connect(oEnv);
    oEnv.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  /** Sharp mirror-shatter burst when tapping a Cursed Mirror Mirage tile */
  public playMirageShatter(): void {
    this.unlock();
    if (!this.isSfxActive() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    [1950, 2480, 3120, 3980].forEach((freq, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = now + i * 0.018;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.65, t + 0.14);
      env.gain.setValueAtTime(0.18, t);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      osc.connect(env);
      env.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.17);
    });

    const buf = this.getNoiseBuffer(true);
    if (buf) {
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(3200, now);
      const env = this.ctx.createGain();
      env.gain.setValueAtTime(0.28, now);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      src.connect(hp);
      hp.connect(env);
      env.connect(this.sfxGain);
      src.start(now);
      src.stop(now + 0.18);
    }
  }

  /** Sacred water splash + singing bowl chime on Lotus / Yant Holy Seal wave */
  public playHolyBlessing(): void {
    this.unlock();
    if (!this.isSfxActive() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    [587.33, 880.0, 1174.66, 1760.0].forEach((freq, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = now + i * 0.04;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      env.gain.setValueAtTime(0.001, t);
      env.gain.linearRampToValueAtTime(0.2, t + 0.015);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.65);
      osc.connect(env);
      env.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.68);
    });
  }

  /** Molten gold fanfare when entering Combo Overdrive Fever (x5+) */
  public playFeverStart(): void {
    this.unlock();
    if (!this.isSfxActive() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    [440, 587.33, 659.25, 880, 1174.66].forEach((freq, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = now + i * 0.038;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      env.gain.setValueAtTime(0.001, t);
      env.gain.linearRampToValueAtTime(0.24, t + 0.012);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
      osc.connect(env);
      env.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.48);
    });
  }

  /** Tactile talisman pocket store & recall */
  public playPocketStore(): void {
    this.unlock();
    if (!this.isSfxActive() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(480, now);
    osc.frequency.exponentialRampToValueAtTime(290, now + 0.12);
    env.gain.setValueAtTime(0.26, now);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  public playPocketRecall(): void {
    this.unlock();
    if (!this.isSfxActive() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.13);
    env.gain.setValueAtTime(0.26, now);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  /** Deep rhythmic horror lub-dub heartbeat during danger tray or final seconds */
  public playHeartbeatPulse(urgent: boolean = false): void {
    if (!this.isSfxActive() || !this.ctx || !this.sfxGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const vol = urgent ? 0.34 : 0.22;

    [0, 0.16].forEach((offset, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = now + offset;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(idx === 0 ? 74 : 62, t);
      osc.frequency.exponentialRampToValueAtTime(36, t + 0.12);

      env.gain.setValueAtTime(0.001, t);
      env.gain.linearRampToValueAtTime(idx === 0 ? vol : vol * 0.78, t + 0.012);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);

      osc.connect(env);
      env.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.15);
    });
  }

  /** Ascending golden star chime on Victory modal & chest claims */
  public playStarChime(starIndex: number): void {
    this.unlock();
    if (!this.isSfxActive() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const freqs = [587.33, 783.99, 1046.5];
    const freq = freqs[Math.min(2, Math.max(0, starIndex - 1))];
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.28, now + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.52);
  }

  public playChestClaim(): void {
    this.unlock();
    if (!this.isSfxActive() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = now + i * 0.055;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      env.gain.setValueAtTime(0.001, t);
      env.gain.linearRampToValueAtTime(0.28, t + 0.015);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      osc.connect(env);
      env.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.74);
    });
  }

  /** Crystalline snap when a Sai Sin sacred thread releases */
  public playSaiSinBreak(): void {
    this.unlock();
    if (!this.isSfxActive() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1180, now);
    osc.frequency.exponentialRampToValueAtTime(1760, now + 0.14);
    env.gain.setValueAtTime(0.18, now);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  /** Airy mist shimmer when a shadowed tile is unveiled */
  public playShadowReveal(): void {
    if (!this.isSfxActive() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.16);
    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.14, now + 0.02);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  /** Crisp ritual clock tick in final 10 seconds */
  public playTimerTick(secondsLeft: number): void {
    if (!this.isSfxActive() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const isFinalThree = secondsLeft <= 3;

    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isFinalThree ? 1120 : 860, now);
    osc.frequency.exponentialRampToValueAtTime(isFinalThree ? 620 : 480, now + 0.045);

    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(isFinalThree ? 0.34 : 0.22, now + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.06);

    if (isFinalThree) {
      this.playHeartbeatPulse(true);
    }
  }

  /** Eerie ritual bell alert when entering low-time warning zone */
  public playTimerWarning(): void {
    if (!this.isSfxActive() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    [392.0, 415.3].forEach((freq, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = now + i * 0.12;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      env.gain.setValueAtTime(0.001, t);
      env.gain.linearRampToValueAtTime(0.22, t + 0.015);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
      osc.connect(env);
      env.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.48);
    });
  }

  /** Power-up SFX */
  public playPowerUp(kind: 'rewind' | 'shuffle' | 'thirdEye'): void {
    this.unlock();
    if (!this.isSfxActive() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    if (kind === 'rewind') {
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(620, now + 0.18);
      env.gain.setValueAtTime(0.32, now);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      osc.connect(env);
      env.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.24);
    } else if (kind === 'shuffle') {
      const buf = this.getNoiseBuffer(false);
      if (buf) {
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(300, now);
        filter.frequency.exponentialRampToValueAtTime(1400, now + 0.2);
        filter.frequency.exponentialRampToValueAtTime(280, now + 0.42);
        filter.Q.value = 2.5;
        const env = this.ctx.createGain();
        env.gain.setValueAtTime(0.01, now);
        env.gain.linearRampToValueAtTime(0.4, now + 0.12);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 0.44);
        src.connect(filter);
        filter.connect(env);
        env.connect(this.sfxGain);
        src.start(now);
        src.stop(now + 0.45);
      }
    } else {
      [392.0, 587.33, 783.99].forEach((freq, i) => {
        if (!this.ctx || !this.sfxGain) return;
        const osc = this.ctx.createOscillator();
        const env = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.045);
        env.gain.setValueAtTime(0.001, now + i * 0.045);
        env.gain.linearRampToValueAtTime(0.24, now + i * 0.045 + 0.02);
        env.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.045 + 0.65);
        osc.connect(env);
        env.connect(this.sfxGain);
        osc.start(now + i * 0.045);
        osc.stop(now + i * 0.045 + 0.7);
      });
    }
  }

  /** Victory eerie golden temple chime arpeggio (extra grand on Boss clears) */
  public playVictory(isBoss: boolean = false): void {
    this.unlock();
    if (!this.isSfxActive() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const notes = isBoss
      ? [293.66, 440, 523.25, 659.25, 880, 1046.5]
      : [440, 523.25, 659.25, 880];
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = now + idx * 0.095;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      env.gain.setValueAtTime(0.001, t);
      env.gain.linearRampToValueAtTime(isBoss ? 0.36 : 0.32, t + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 1.25);
      osc.connect(env);
      env.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 1.3);
    });

    if (isBoss) {
      const gong = this.ctx.createOscillator();
      const gEnv = this.ctx.createGain();
      gong.type = 'sine';
      gong.frequency.setValueAtTime(146.83, now);
      gong.frequency.exponentialRampToValueAtTime(144.0, now + 1.8);
      gEnv.gain.setValueAtTime(0.001, now);
      gEnv.gain.linearRampToValueAtTime(0.4, now + 0.02);
      gEnv.gain.exponentialRampToValueAtTime(0.0001, now + 1.85);
      gong.connect(gEnv);
      gEnv.connect(this.sfxGain);
      gong.start(now);
      gong.stop(now + 1.9);
    }
  }

  /** Dramatic ominous temple gong & spectral rise on entering a Boss stage */
  public playBossIntro(): void {
    this.unlock();
    if (!this.isSfxActive() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    const sub = this.ctx.createOscillator();
    const subEnv = this.ctx.createGain();
    sub.type = 'sawtooth';
    sub.frequency.setValueAtTime(110, now);
    sub.frequency.exponentialRampToValueAtTime(48, now + 0.85);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, now);
    filter.frequency.exponentialRampToValueAtTime(130, now + 0.85);

    subEnv.gain.setValueAtTime(0.001, now);
    subEnv.gain.linearRampToValueAtTime(0.45, now + 0.02);
    subEnv.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);

    sub.connect(filter);
    filter.connect(subEnv);
    subEnv.connect(this.sfxGain);
    sub.start(now);
    sub.stop(now + 1.15);

    [293.66, 440.0, 466.16].forEach((freq, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = now + i * 0.12;
      const bell = this.ctx.createOscillator();
      const bEnv = this.ctx.createGain();
      bell.type = 'triangle';
      bell.frequency.setValueAtTime(freq, t);
      bEnv.gain.setValueAtTime(0.001, t);
      bEnv.gain.linearRampToValueAtTime(0.24, t + 0.015);
      bEnv.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      bell.connect(bEnv);
      bEnv.connect(this.sfxGain);
      bell.start(t);
      bell.stop(t + 0.95);
    });
  }

  /** Uplifting golden crystal chime when matching 3 tiles restores time */
  public playTimeGain(): void {
    this.unlock();
    if (!this.isSfxActive() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    [659.25, 880.0, 1174.66].forEach((freq, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = now + i * 0.045;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      env.gain.setValueAtTime(0.001, t);
      env.gain.linearRampToValueAtTime(0.22, t + 0.01);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      osc.connect(env);
      env.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }

  /** Crystalline frost barrier lock sound when fast combo freezes Boss timer reduction */
  public playBossFreeze(): void {
    this.unlock();
    if (!this.isSfxActive() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    [1318.5, 1760.0, 2093.0, 2637.0].forEach((freq, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = now + i * 0.032;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.03, t + 0.24);
      env.gain.setValueAtTime(0.001, t);
      env.gain.linearRampToValueAtTime(0.2, t + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
      osc.connect(env);
      env.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.45);
    });

    const buf = this.getNoiseBuffer(false);
    if (buf) {
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(2400, now);
      const env = this.ctx.createGain();
      env.gain.setValueAtTime(0.001, now);
      env.gain.linearRampToValueAtTime(0.24, now + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
      src.connect(hp);
      hp.connect(env);
      env.connect(this.sfxGain);
      src.start(now);
      src.stop(now + 0.32);
    }
  }

  /** Eerie rhythmic soul-siphon pulse when a Boss stage actively drains the timer */
  public playBossDrainPulse(drainMultiplier: number = 1.5): void {
    if (!this.isSfxActive() || !this.ctx || !this.sfxGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const intensity = Math.min(1.25, Math.max(0.85, drainMultiplier / 1.45));

    const siphon = this.ctx.createOscillator();
    const siphonFilter = this.ctx.createBiquadFilter();
    const siphonEnv = this.ctx.createGain();

    siphon.type = 'triangle';
    siphon.frequency.setValueAtTime(175 * intensity, now);
    siphon.frequency.exponentialRampToValueAtTime(66, now + 0.24);

    siphonFilter.type = 'bandpass';
    siphonFilter.frequency.setValueAtTime(220, now);
    siphonFilter.frequency.exponentialRampToValueAtTime(110, now + 0.24);
    siphonFilter.Q.value = 2.0;

    siphonEnv.gain.setValueAtTime(0.0001, now);
    siphonEnv.gain.linearRampToValueAtTime(0.16, now + 0.025);
    siphonEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);

    siphon.connect(siphonFilter);
    siphonFilter.connect(siphonEnv);
    siphonEnv.connect(this.sfxGain);
    siphon.start(now);
    siphon.stop(now + 0.27);

    const sub = this.ctx.createOscillator();
    const subEnv = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(72, now);
    sub.frequency.exponentialRampToValueAtTime(38, now + 0.18);

    subEnv.gain.setValueAtTime(0.0001, now);
    subEnv.gain.linearRampToValueAtTime(0.18, now + 0.015);
    subEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);

    sub.connect(subEnv);
    subEnv.connect(this.sfxGain);
    sub.start(now);
    sub.stop(now + 0.21);
  }

  /** Heavy cursed slam when failing a Boss stage */
  public playBossPenalty(): void {
    this.unlock();
    if (!this.isSfxActive() || !this.ctx || !this.sfxGain) return;
    this.playJumpscare('high');
    const now = this.ctx.currentTime;
    [220.0, 164.81, 110.0, 73.42].forEach((freq, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = now + i * 0.1;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.78, t + 0.35);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 380;

      env.gain.setValueAtTime(0.001, t);
      env.gain.linearRampToValueAtTime(0.22, t + 0.015);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);

      osc.connect(filter);
      filter.connect(env);
      env.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.48);
    });
  }

  /** Game Over deep temple gong toll + sudden scare sting */
  public playGameOver(): void {
    this.unlock();
    if (!this.isSfxActive() || !this.ctx || !this.sfxGain) return;
    this.playJumpscare('medium');
    const now = this.ctx.currentTime;
    [98.0, 146.83, 155.56].forEach((freq, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = i === 0 ? 'sawtooth' : 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.94, now + 1.6);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 340;

      env.gain.setValueAtTime(0.001, now);
      env.gain.linearRampToValueAtTime(i === 0 ? 0.25 : 0.2, now + 0.03);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 1.7);

      osc.connect(filter);
      filter.connect(env);
      env.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 1.75);
    });
  }

  /** Timeout Game Over: midnight candle snuff + jumpscare shriek */
  public playTimeout(): void {
    this.unlock();
    if (!this.isSfxActive() || !this.ctx || !this.sfxGain) return;
    this.playJumpscare('high');
    const now = this.ctx.currentTime;

    [196.0, 185.0, 92.5].forEach((freq, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = now + i * 0.14;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = i === 2 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.72, t + 1.4);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 460;

      env.gain.setValueAtTime(0.001, t);
      env.gain.linearRampToValueAtTime(0.24, t + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 1.45);

      osc.connect(filter);
      filter.connect(env);
      env.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 1.5);
    });
  }

  /** Warm soothing herbal/elixir chime when drinking a Potion or High Potion */
  public playHealPotion(isHigh: boolean = false): void {
    this.unlock();
    if (!this.isSfxActive() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const freqs = isHigh
      ? [523.25, 659.25, 783.99, 1046.5, 1318.5]
      : [440.0, 554.37, 659.25, 880.0];

    freqs.forEach((freq, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = now + i * 0.055;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      env.gain.setValueAtTime(0.001, t);
      env.gain.linearRampToValueAtTime(0.24, t + 0.015);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
      osc.connect(env);
      env.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.58);
    });
  }

  /** Crisp metallic coin clink when buying, listing, or claiming Spirit Market trades */
  public playMarketTrade(): void {
    this.unlock();
    if (!this.isSfxActive() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    [1318.5, 1760.0, 2349.3].forEach((freq, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = now + i * 0.04;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      env.gain.setValueAtTime(0.001, t);
      env.gain.linearRampToValueAtTime(0.22, t + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      osc.connect(env);
      env.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }
}

export const audioEngine = new SpiritAudioEngine();
