// Procedural Web Audio API Synthesizer Engine for Spirit Tiles: Thai Horror
// Zero external audio files — 100% synthesized dark Thai horror ambience, jumpscares & tactile SFX

const MUSIC_KEY = 'spirit_tiles_music';
const SFX_KEY = 'spirit_tiles_sfx';

// D minor Thai-inspired eerie pentatonic frequencies (D4, F4, G4, A4, C5, D5, F5, G5, A5)
const EERIE_SCALE = [293.66, 349.23, 392.0, 440.0, 523.25, 587.33, 698.46, 783.99, 880.0];
const COMBO_SCALE = [440.0, 493.88, 523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5];

export function triggerHaptic(type: 'tap' | 'match' | 'danger' | 'unlock' | 'jumpscare'): void {
  try {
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
  private ambientRunning: boolean = false;
  private ambientNodes: AudioNode[] = [];
  private chimeTimer: number | null = null;
  private windTimer: number | null = null;

  constructor() {
    try {
      const m = localStorage.getItem(MUSIC_KEY);
      const s = localStorage.getItem(SFX_KEY);
      if (m !== null) this.musicEnabled = m === 'true';
      if (s !== null) this.sfxEnabled = s === 'true';
    } catch {
      // Ignore storage errors
    }
  }

  public isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  public isSfxEnabled(): boolean {
    return this.sfxEnabled;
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
      this.musicGain.gain.setTargetAtTime(enabled ? 0.34 : 0.0001, now, 0.25);
    }
    if (enabled && this.ctx && this.ctx.state === 'running' && !this.ambientRunning) {
      this.startAmbientLoop();
    } else if (!enabled && this.ambientRunning) {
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
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.85;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicEnabled ? 0.34 : 0.0001;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxEnabled ? 0.68 : 0.0001;
      this.sfxGain.connect(this.masterGain);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    if (this.musicEnabled && !this.ambientRunning) {
      this.startAmbientLoop();
    }
  }

  private createNoiseBuffer(durationSec: number, whiteMode = false): AudioBuffer | null {
    if (!this.ctx) return null;
    const sampleRate = this.ctx.sampleRate;
    const length = Math.floor(sampleRate * durationSec);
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
    return buffer;
  }

  private startAmbientLoop(): void {
    if (!this.ctx || !this.musicGain || this.ambientRunning) return;
    this.ambientRunning = true;

    const now = this.ctx.currentTime;

    // 1. Deep Obsidian Drone (detuned low oscillators through slow breathing lowpass)
    const droneFilter = this.ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = 140;
    droneFilter.Q.value = 2.4;

    const droneGain = this.ctx.createGain();
    droneGain.gain.setValueAtTime(0.001, now);
    droneGain.gain.linearRampToValueAtTime(0.24, now + 2.5);

    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.value = 55.0;

    const osc2 = this.ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = 55.45;

    const osc3 = this.ctx.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.value = 82.41;

    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.value = 0.09;
    lfoGain.gain.value = 55;
    lfo.connect(lfoGain);
    lfoGain.connect(droneFilter.frequency);

    osc1.connect(droneFilter);
    osc2.connect(droneFilter);
    osc3.connect(droneFilter);
    droneFilter.connect(droneGain);
    droneGain.connect(this.musicGain);

    osc1.start(now);
    osc2.start(now);
    osc3.start(now);
    lfo.start(now);

    this.ambientNodes.push(osc1, osc2, osc3, lfo, lfoGain, droneFilter, droneGain);

    // 2. Haunting Ranat / Saw-inspired minor pentatonic chimes loop
    const scheduleNextChime = () => {
      if (!this.ambientRunning || !this.musicEnabled) return;
      const delay = 2200 + Math.random() * 3400;
      this.chimeTimer = window.setTimeout(() => {
        if (this.ambientRunning && this.musicEnabled && this.ctx && this.ctx.state === 'running') {
          this.playAmbientChime();
        }
        scheduleNextChime();
      }, delay);
    };
    scheduleNextChime();

    // 3. Occasional distant temple wind gust
    const scheduleNextWind = () => {
      if (!this.ambientRunning || !this.musicEnabled) return;
      const delay = 5500 + Math.random() * 6500;
      this.windTimer = window.setTimeout(() => {
        if (this.ambientRunning && this.musicEnabled && this.ctx && this.ctx.state === 'running') {
          this.playWindGust();
        }
        scheduleNextWind();
      }, delay);
    };
    scheduleNextWind();
  }

  private stopAmbientLoop(): void {
    this.ambientRunning = false;
    if (this.chimeTimer !== null) {
      clearTimeout(this.chimeTimer);
      this.chimeTimer = null;
    }
    if (this.windTimer !== null) {
      clearTimeout(this.windTimer);
      this.windTimer = null;
    }
    for (const node of this.ambientNodes) {
      try {
        if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {
        // ignore already stopped
      }
    }
    this.ambientNodes = [];
  }

  private playAmbientChime(): void {
    if (!this.ctx || !this.musicGain) return;
    const now = this.ctx.currentTime;
    const freq = EERIE_SCALE[Math.floor(Math.random() * EERIE_SCALE.length)];

    const carrier = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    carrier.type = 'triangle';
    carrier.frequency.setValueAtTime(freq, now);
    carrier.frequency.exponentialRampToValueAtTime(
      freq * (Math.random() > 0.5 ? 1.006 : 0.994),
      now + 1.4
    );

    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2.756, now);

    filter.type = 'bandpass';
    filter.frequency.value = freq * 1.6;
    filter.Q.value = 1.8;

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.11, now + 0.04);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.value = 0.22;

    carrier.connect(filter);
    overtone.connect(overtoneGain);
    overtoneGain.connect(filter);
    filter.connect(env);
    env.connect(this.musicGain);

    carrier.start(now);
    overtone.start(now);
    carrier.stop(now + 2.9);
    overtone.stop(now + 2.9);
  }

  private playWindGust(): void {
    if (!this.ctx || !this.musicGain) return;
    const buf = this.createNoiseBuffer(3.8);
    if (!buf) return;
    const now = this.ctx.currentTime;

    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(220, now);
    filter.frequency.exponentialRampToValueAtTime(520, now + 1.6);
    filter.frequency.exponentialRampToValueAtTime(190, now + 3.6);
    filter.Q.value = 3.2;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 1.4);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.7);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);

    src.start(now);
    src.stop(now + 3.8);
  }

  // === TACTILE & HORROR SFX ===

  /** Crisp hollow wooden / bone clack when tapping a free tile */
  public playTileTap(): void {
    this.unlock();
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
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
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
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
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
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

  /** Pitch-escalating ghostly temple bell/chime + combo chord flourish on 3-match */
  public playMatchCombo(comboLevel: number): void {
    this.unlock();
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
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
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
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
    const buf = this.createNoiseBuffer(0.65, true);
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
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    const buf = this.createNoiseBuffer(0.55, false);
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
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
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

    const buf = this.createNoiseBuffer(0.18, true);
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
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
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
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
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
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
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
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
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
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain || this.ctx.state !== 'running') return;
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
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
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
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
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
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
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
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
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
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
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
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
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
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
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
      const buf = this.createNoiseBuffer(0.45);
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
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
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
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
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
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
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
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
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

    const buf = this.createNoiseBuffer(0.32);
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
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain || this.ctx.state !== 'running') return;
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

  /** Heavy cursed slam when failing a Boss stage throws the player back 5 levels */
  public playBossPenalty(): void {
    this.unlock();
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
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
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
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
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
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
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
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
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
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
