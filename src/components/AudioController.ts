const AUDIO_MUTE_STORAGE_KEY = 'blood_lumenflower_muted_v1';
const AUDIO_BGM_VOL_STORAGE_KEY = 'blood_lumenflower_bgm_vol_v1';

export type MusicTheme = 'cell_yharnam' | 'cathedral' | 'cainhurst' | 'tension';

class AudioController {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmMasterGain: GainNode | null = null;
  private bgmInput: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private isCityPopRunning = false;
  private activeTheme: MusicTheme = 'cell_yharnam';
  private hallucinationRequested = false;
  private cityPopTimer: number | null = null;
  private cityPopStep = 0;
  private bgmVolumePercent = 25;
  private volume = 1.0;
  private muted = false;
  private insightMurmurActive = false;
  private insightMurmurGain: GainNode | null = null;
  private insightMurmurNodes: Array<AudioScheduledSourceNode> = [];
  private corruptionDroneActive = false;
  private corruptionDroneGain: GainNode | null = null;
  private corruptionDroneNodes: Array<AudioScheduledSourceNode> = [];

  constructor() {
    try {
      const savedMute = localStorage.getItem(AUDIO_MUTE_STORAGE_KEY);
      if (savedMute === 'true') {
        this.muted = true;
      }
      const savedVol = localStorage.getItem(AUDIO_BGM_VOL_STORAGE_KEY);
      if (savedVol !== null) {
        const parsed = Number(savedVol);
        if (Number.isFinite(parsed)) {
          this.bgmVolumePercent = Math.max(0, Math.min(100, Math.round(parsed)));
        }
      }
    } catch {
      // Ignore storage access errors
    }
  }

  private getTargetBgmGain(): number {
    // 25% default -> 0.15 background gain, 100% -> 0.60, 0% -> 0
    return (Math.max(0, Math.min(100, this.bgmVolumePercent)) / 100) * 0.6;
  }

  private getTargetSfxGain(): number {
    // Sync UI & atmosphere SFX cleanly with the volume slider (gentle at default 25%)
    const pct = Math.max(0, Math.min(100, this.bgmVolumePercent));
    if (pct <= 0) return 0;
    return 0.24 + (pct / 100) * 0.66;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
      this.masterGain.connect(this.ctx.destination);

      this.bgmMasterGain = this.ctx.createGain();
      this.bgmMasterGain.gain.value = 0.0001;
      this.bgmMasterGain.connect(this.masterGain);

      this.initBgmChain(this.ctx);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.getTargetSfxGain();
      this.sfxGain.connect(this.masterGain);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /** Warm 80s Japanese City Pop Ballad / AOR signal chain with strict 500Hz low-pass */
  private initBgmChain(ctx: AudioContext) {
    if (!this.bgmMasterGain || this.bgmInput) return;

    const input = ctx.createGain();
    input.gain.value = 1.0;
    this.bgmInput = input;

    // 640Hz Low-pass filter preserves warm Rhodes bell shimmer while keeping highs velvety
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 640;
    lowpass.Q.value = 0.65;

    // Subtle dry + warm room reverb blend, routed through the low-pass into bgmMasterGain
    const dryGain = ctx.createGain();
    dryGain.gain.value = 0.66;

    const reverbLen = Math.floor(ctx.sampleRate * 2.6);
    const irBuffer = ctx.createBuffer(2, reverbLen, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const chData = irBuffer.getChannelData(ch);
      let smooth = 0;
      for (let i = 0; i < reverbLen; i++) {
        const t = i / reverbLen;
        const env = Math.pow(1 - t, 2.6);
        const white = (Math.random() * 2 - 1) * env;
        smooth = smooth * 0.8 + white * 0.2;
        chData[i] = smooth * 0.7;
      }
    }
    const convolver = ctx.createConvolver();
    convolver.buffer = irBuffer;

    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.36;

    input.connect(dryGain);
    dryGain.connect(lowpass);

    input.connect(convolver);
    convolver.connect(wetGain);
    wetGain.connect(lowpass);

    lowpass.connect(this.bgmMasterGain);
  }

  public isMutedState(): boolean {
    return this.muted;
  }

  public isHallucinationActive(): boolean {
    return this.hallucinationRequested;
  }

  public getActiveTheme(): MusicTheme {
    return this.activeTheme;
  }

  public getBgmVolumePercent(): number {
    return this.bgmVolumePercent;
  }

  public setBgmVolumePercent(pct: number): number {
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    this.bgmVolumePercent = clamped;
    try {
      localStorage.setItem(AUDIO_BGM_VOL_STORAGE_KEY, String(clamped));
    } catch {
      // Ignore storage access errors
    }

    if (this.ctx) {
      const now = this.ctx.currentTime;
      if (this.bgmMasterGain) {
        const target = this.muted ? 0 : this.getTargetBgmGain();
        this.bgmMasterGain.gain.cancelScheduledValues(now);
        this.bgmMasterGain.gain.setTargetAtTime(target, now, 0.04);
      }
      if (this.sfxGain) {
        const targetSfx = this.muted ? 0 : this.getTargetSfxGain();
        this.sfxGain.gain.cancelScheduledValues(now);
        this.sfxGain.gain.setTargetAtTime(targetSfx, now, 0.04);
      }
    }

    if (!this.muted && clamped > 0 && !this.isCityPopRunning && this.ctx) {
      this.startCityPopBgmLoop(false);
    }

    return clamped;
  }

  public setMusicTheme(theme: MusicTheme) {
    this.activeTheme = theme;
  }

  public setVolume(val: number) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.muted ? 0 : this.volume,
        this.ctx.currentTime,
        0.04
      );
    }
  }

  public getVolume(): number {
    return this.volume;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    try {
      localStorage.setItem(AUDIO_MUTE_STORAGE_KEY, String(this.muted));
    } catch {
      // Ignore storage errors
    }
    const ctx = this.ensureContext();
    if (this.masterGain && ctx) {
      const now = ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, now, 0.04);
    }
    if (!this.muted) {
      this.startCityPopBgmLoop(true);
      this.playClick();
    } else if (this.bgmMasterGain && ctx) {
      const now = ctx.currentTime;
      this.bgmMasterGain.gain.cancelScheduledValues(now);
      this.bgmMasterGain.gain.setTargetAtTime(0, now, 0.05);
    }
    return this.muted;
  }

  public unlockAndStartAmbience() {
    if (this.muted) return;
    this.startCityPopBgmLoop(true);
  }

  public setHallucinationMode(active: boolean) {
    this.hallucinationRequested = active;
  }

  /** Smoothly starts the 80s Japanese City Pop Ballad / AOR Rhodes loop with a 2s fade-in */
  private startCityPopBgmLoop(withTwoSecondFadeIn = true) {
    const ctx = this.ensureContext();
    if (!ctx || !this.bgmInput || !this.bgmMasterGain) return;

    const now = ctx.currentTime;
    const targetGain = this.muted ? 0 : this.getTargetBgmGain();

    if (withTwoSecondFadeIn) {
      this.bgmMasterGain.gain.cancelScheduledValues(now);
      this.bgmMasterGain.gain.setValueAtTime(0.0001, now);
      this.bgmMasterGain.gain.linearRampToValueAtTime(Math.max(0.0001, targetGain), now + 2.0);
    } else {
      this.bgmMasterGain.gain.cancelScheduledValues(now);
      this.bgmMasterGain.gain.setTargetAtTime(targetGain, now, 0.04);
    }

    if (this.isCityPopRunning) return;
    this.isCityPopRunning = true;
    this.cityPopStep = 0;

    // ~70 BPM (1 beat = 857ms, 1 eighth note = 428ms)
    const stepMs = 428;

    // 16-bar 80s Japanese City Pop / Gothic AOR Ballad Chord Progressions (Section A + Section B)
    const chords: Array<{
      bass: number;
      passBass?: number;
      tones: number[];
      mel: Record<number, number>;
      chime?: number;
    }> = [
      // === SECTION A ===
      // Bar 0: Fmaj7
      {
        bass: 87.31, // F2
        passBass: 130.81, // C3
        tones: [174.61, 220.0, 261.63, 329.63],
        mel: { 0: 523.25, 3: 493.88, 6: 440.0 },
        chime: 659.25,
      },
      // Bar 1: Em7
      {
        bass: 82.41, // E2
        passBass: 123.47, // B2
        tones: [164.81, 196.0, 246.94, 293.66],
        mel: { 0: 392.0, 4: 440.0, 6: 392.0 },
      },
      // Bar 2: Dm7
      {
        bass: 73.42, // D2
        passBass: 110.0, // A2
        tones: [146.83, 174.61, 220.0, 261.63],
        mel: { 0: 349.23, 3: 392.0, 5: 440.0 },
        chime: 523.25,
      },
      // Bar 3: Cmaj7
      {
        bass: 65.41, // C2
        passBass: 98.0, // G2
        tones: [130.81, 164.81, 196.0, 246.94],
        mel: { 0: 329.63, 4: 392.0, 7: 440.0 },
      },
      // Bar 4: Am7
      {
        bass: 110.0, // A2
        passBass: 164.81, // E3
        tones: [220.0, 261.63, 329.63, 392.0],
        mel: { 0: 523.25, 3: 493.88, 6: 440.0 },
        chime: 659.25,
      },
      // Bar 5: Dm9
      {
        bass: 73.42, // D2
        passBass: 110.0, // A2
        tones: [146.83, 174.61, 220.0, 329.63],
        mel: { 0: 440.0, 3: 392.0, 6: 349.23 },
      },
      // Bar 6: G13sus4 -> G7
      {
        bass: 98.0, // G2
        passBass: 146.83, // D3
        tones: [196.0, 246.94, 293.66, 349.23],
        mel: { 0: 392.0, 3: 440.0, 6: 493.88 },
      },
      // Bar 7: Cmaj9
      {
        bass: 65.41, // C2
        passBass: 98.0, // G2
        tones: [130.81, 164.81, 196.0, 293.66],
        mel: { 0: 493.88, 3: 440.0, 5: 392.0 },
        chime: 587.33,
      },
      // === SECTION B (Rich melancholic bridge) ===
      // Bar 8: Fmaj7
      {
        bass: 87.31,
        passBass: 130.81,
        tones: [174.61, 220.0, 261.63, 329.63],
        mel: { 0: 587.33, 3: 523.25, 6: 493.88 },
      },
      // Bar 9: E7/G# (gothic longing dominant)
      {
        bass: 103.83, // G#2
        passBass: 123.47, // B2
        tones: [164.81, 207.65, 246.94, 293.66],
        mel: { 0: 493.88, 3: 440.0, 6: 415.3 },
        chime: 659.25,
      },
      // Bar 10: Am7
      {
        bass: 110.0, // A2
        passBass: 164.81,
        tones: [220.0, 261.63, 329.63, 392.0],
        mel: { 0: 440.0, 3: 493.88, 5: 523.25 },
      },
      // Bar 11: Gm7 -> C9 feel
      {
        bass: 98.0, // G2
        passBass: 130.81, // C3
        tones: [196.0, 233.08, 293.66, 349.23],
        mel: { 0: 466.16, 4: 440.0, 6: 392.0 },
      },
      // Bar 12: Fmaj9
      {
        bass: 87.31, // F2
        passBass: 130.81,
        tones: [174.61, 220.0, 261.63, 392.0],
        mel: { 0: 440.0, 3: 523.25, 6: 493.88 },
        chime: 698.46,
      },
      // Bar 13: Fm6 (classic 80s Japanese minor-IV nostalgic color)
      {
        bass: 87.31, // F2
        passBass: 123.47,
        tones: [174.61, 207.65, 261.63, 293.66],
        mel: { 0: 415.3, 3: 392.0, 6: 349.23 },
      },
      // Bar 14: Em7 -> Am7
      {
        bass: 82.41, // E2
        passBass: 110.0, // A2
        tones: [164.81, 196.0, 246.94, 329.63],
        mel: { 0: 392.0, 3: 440.0, 6: 493.88 },
      },
      // Bar 15: Dm7 -> G9sus4 resolve
      {
        bass: 73.42, // D2
        passBass: 98.0, // G2
        tones: [146.83, 196.0, 246.94, 329.63],
        mel: { 0: 440.0, 3: 392.0, 6: 329.63 },
        chime: 587.33,
      },
    ];

    const triggerTick = () => {
      if (!this.isCityPopRunning || !this.ctx || !this.bgmInput) return;
      const tickNow = this.ctx.currentTime;
      const barIdx = Math.floor(this.cityPopStep / 8) % chords.length;
      const stepInBar = this.cityPopStep % 8;
      const chord = chords[barIdx];

      if (!this.muted && this.bgmVolumePercent > 0) {
        // 1. Lush warm pad + rolled Rhodes chord on downbeat
        if (stepInBar === 0) {
          this.playBalladPadChord(chord.tones, tickNow, 3.65);
          this.playRhodesChord(chord.tones, tickNow, 2.75, 0.22);
        }
        // Subtle AOR Rhodes comping chord on the "and" of beat 2
        if (stepInBar === 3) {
          this.playRhodesChord(chord.tones, tickNow, 1.85, 0.13);
        }
        // Delicate upper-register Rhodes bell harmonic accent for nocturnal warmth
        if (stepInBar === 5 && chord.chime) {
          const chimeFreq =
            this.activeTheme === 'tension' ? chord.chime * 0.94387 : chord.chime;
          this.playRhodesNote(chimeFreq, tickNow, 1.9, 0.085);
        }

        // 2. Melancholic Rhodes ballad lead line (Sine + Triangle only)
        const melFreq = chord.mel[stepInBar];
        if (melFreq) {
          this.playRhodesNote(melFreq, tickNow, 2.05, 0.17);
        }

        // 3. Smooth round 80s AOR bassline with gentle fifth/passing motion
        if (stepInBar === 0) {
          this.playBalladBass(chord.bass, tickNow, 1.65, 0.27);
        } else if (stepInBar === 4) {
          this.playBalladBass(chord.bass, tickNow, 1.3, 0.21);
        } else if (stepInBar === 6) {
          this.playBalladBass(chord.passBass || chord.bass * 1.5, tickNow, 0.95, 0.15);
        }
      }

      this.cityPopStep = (this.cityPopStep + 1) % (chords.length * 8);
      this.cityPopTimer = window.setTimeout(triggerTick, stepMs);
    };

    triggerTick();
  }

  private stopCityPopLoop() {
    this.isCityPopRunning = false;
    if (this.cityPopTimer !== null) {
      window.clearTimeout(this.cityPopTimer);
      this.cityPopTimer = null;
    }
  }

  /** Soft Triangle + Sine lush pad chord with ~0.35s Attack and ~0.8s Release (no clicks) */
  private playBalladPadChord(freqs: number[], start: number, dur: number) {
    if (!this.ctx || !this.bgmInput) return;
    const ctx = this.ctx;
    const attack = 0.35;
    const release = 0.8;
    const sustainEnd = Math.max(start + attack + 0.2, start + dur - release);
    const stopAt = start + dur + 0.06;
    const perNotePeak = 0.085 / Math.max(1, freqs.length);

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, start);
      osc.detune.setValueAtTime(idx % 2 === 0 ? -4 : 4, start);

      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(perNotePeak, start + attack);
      g.gain.setValueAtTime(perNotePeak * 0.88, sustainEnd);
      g.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      osc.connect(g);
      g.connect(this.bgmInput!);
      osc.start(start);
      osc.stop(stopAt);
    });
  }

  private playRhodesChord(freqs: number[], start: number, dur: number, peakGain: number) {
    if (!this.ctx || !this.bgmInput) return;
    const perNote = peakGain / Math.max(1, freqs.length);
    freqs.forEach((f, idx) => {
      this.playRhodesNote(f, start + idx * 0.035, dur, perNote);
    });
  }

  /** Warm 80s Rhodes electric piano tone (pure Sine + gentle Triangle, 0.3s Attack, 0.7s Release) */
  private playRhodesNote(freq: number, start: number, dur: number, peakGain: number) {
    if (!this.ctx || !this.bgmInput) return;
    const ctx = this.ctx;

    const oscSine = ctx.createOscillator();
    const oscTri = ctx.createOscillator();
    const triGain = ctx.createGain();
    const g = ctx.createGain();

    oscSine.type = 'sine';
    oscSine.frequency.setValueAtTime(freq, start);
    oscSine.detune.setValueAtTime(-2.5, start);

    oscTri.type = 'triangle';
    oscTri.frequency.setValueAtTime(freq, start);
    oscTri.detune.setValueAtTime(2.5, start);

    triGain.gain.value = 0.28;

    // Gentle Attack (~0.28s) and smooth Release (~0.65-0.8s) to prevent pops on chord switches
    const attack = 0.28;
    const release = 0.7;
    const sustainEnd = Math.max(start + attack + 0.05, start + dur - release);
    const stopAt = start + dur + 0.06;

    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(peakGain, start + attack);
    g.gain.setValueAtTime(peakGain * 0.82, sustainEnd);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    oscSine.connect(g);
    oscTri.connect(triGain);
    triGain.connect(g);
    g.connect(this.bgmInput);

    oscSine.start(start);
    oscTri.start(start);
    oscSine.stop(stopAt);
    oscTri.stop(stopAt);
  }

  /** Round AOR ballad bass (Sine + soft Triangle only, soft attack & smooth release) */
  private playBalladBass(freq: number, start: number, dur: number, peakGain: number) {
    if (!this.ctx || !this.bgmInput) return;
    const ctx = this.ctx;

    const sub = ctx.createOscillator();
    const body = ctx.createOscillator();
    const bodyG = ctx.createGain();
    const g = ctx.createGain();

    sub.type = 'sine';
    sub.frequency.setValueAtTime(freq, start);

    body.type = 'triangle';
    body.frequency.setValueAtTime(freq, start);
    bodyG.gain.value = 0.24;

    const attack = 0.22;
    const release = 0.6;
    const sustainEnd = Math.max(start + attack + 0.05, start + dur - release);
    const stopAt = start + dur + 0.06;

    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(peakGain, start + attack);
    g.gain.setValueAtTime(peakGain * 0.85, sustainEnd);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    sub.connect(g);
    body.connect(bodyG);
    bodyG.connect(g);
    g.connect(this.bgmInput);

    sub.start(start);
    body.start(start);
    sub.stop(stopAt);
    body.stop(stopAt);
  }

  public startMusic() {
    if (this.muted) return;
    this.startCityPopBgmLoop(true);
  }

  private playDistantCathedralBell(peakGain = 0.065) {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;

    const partials = [
      { freq: 220, amp: 0.55, decay: 4.6 },
      { freq: 440, amp: 0.25, decay: 3.4 },
      { freq: 523.25, amp: 0.16, decay: 2.8 },
      { freq: 659.25, amp: 0.1, decay: 2.1 },
    ];

    partials.forEach((p) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(p.freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(peakGain * p.amp, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);
      osc.connect(g);
      g.connect(this.sfxGain!);
      osc.start(now);
      osc.stop(now + p.decay + 0.05);
    });
  }

  public stopMusicBox() {
    this.stopCityPopLoop();
  }
  public startMusicBox() {
    this.unlockAndStartAmbience();
  }

  /** Subtle antique metal click/chime for general UI buttons (never shrill) */
  public playClick() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted || this.bgmVolumePercent <= 0) return;
    const now = ctx.currentTime;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1450, now);
    filter.Q.value = 0.7;
    filter.connect(this.sfxGain);

    // Warm antique brass body
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.048);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.065, now + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);

    osc.connect(g);
    g.connect(filter);
    osc.start(now);
    osc.stop(now + 0.072);

    // Faint antique metal overtone shimmer
    const chime = ctx.createOscillator();
    const cg = ctx.createGain();
    chime.type = 'triangle';
    chime.frequency.setValueAtTime(1180, now);
    chime.frequency.exponentialRampToValueAtTime(980, now + 0.055);

    cg.gain.setValueAtTime(0.0001, now);
    cg.gain.linearRampToValueAtTime(0.022, now + 0.004);
    cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);

    chime.connect(cg);
    cg.connect(filter);
    chime.start(now);
    chime.stop(now + 0.068);
  }

  /** Soft low-pass parchment thud / stone tap for selecting dialogue choices */
  public playChoiceSelect() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted || this.bgmVolumePercent <= 0) return;
    const now = ctx.currentTime;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(620, now);
    lp.Q.value = 0.8;
    lp.connect(this.sfxGain);

    // 1. Soft warm low thud (like turning parchment or tapping ancient stone)
    const thud = ctx.createOscillator();
    const tg = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(185, now);
    thud.frequency.exponentialRampToValueAtTime(96, now + 0.072);

    tg.gain.setValueAtTime(0.0001, now);
    tg.gain.linearRampToValueAtTime(0.085, now + 0.008);
    tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.088);

    thud.connect(tg);
    tg.connect(lp);
    thud.start(now);
    thud.stop(now + 0.095);

    // 2. Very quiet parchment brush noise
    const brushLen = Math.floor(ctx.sampleRate * 0.055);
    const buf = ctx.createBuffer(1, brushLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let smooth = 0;
    for (let i = 0; i < brushLen; i++) {
      const env = Math.sin((i / brushLen) * Math.PI);
      const white = (Math.random() * 2 - 1) * env;
      smooth = smooth * 0.72 + white * 0.28;
      data[i] = smooth;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(480, now);
    bp.Q.value = 1.2;

    const ng = ctx.createGain();
    ng.gain.value = 0.055;

    noise.connect(bp);
    bp.connect(ng);
    ng.connect(lp);
    noise.start(now);
  }

  public playBell() {
    if (this.muted) return;
    this.playDistantCathedralBell(0.14);
  }

  public playSuccessChime() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;

    [440, 587.33].forEach((freq, idx) => {
      const start = now + idx * 0.08;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(0.09, start + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, start + 0.45);
      osc.connect(g);
      g.connect(this.sfxGain!);
      osc.start(start);
      osc.stop(start + 0.5);
    });
  }

  public playSwordClash() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;

    const freqs = [1180, 1740, 2490, 3310];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.88, now + 0.32);

      g.gain.setValueAtTime(0.09 / (idx + 1), now);
      g.gain.exponentialRampToValueAtTime(0.0005, now + 0.34);

      osc.connect(g);
      g.connect(this.sfxGain!);
      osc.start(now);
      osc.stop(now + 0.36);
    });

    const len = Math.floor(ctx.sampleRate * 0.16);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const chData = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      chData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.05));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1800;

    const ng = ctx.createGain();
    ng.gain.value = 0.18;

    noise.connect(filter);
    filter.connect(ng);
    ng.connect(this.sfxGain);
    noise.start(now);
  }

  public playHeartbeat() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;

    const beats = [0, 0.22];
    beats.forEach((offset, idx) => {
      const t = now + offset;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(idx === 0 ? 64 : 54, t);
      osc.frequency.exponentialRampToValueAtTime(34, t + 0.16);

      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(idx === 0 ? 0.34 : 0.24, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.19);

      osc.connect(g);
      g.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.22);
    });
  }

  public playGunshot() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;

    const thump = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thump.type = 'triangle';
    thump.frequency.setValueAtTime(160, now);
    thump.frequency.exponentialRampToValueAtTime(38, now + 0.18);
    thumpGain.gain.setValueAtTime(0.32, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    thump.connect(thumpGain);
    thumpGain.connect(this.sfxGain);
    thump.start(now);
    thump.stop(now + 0.21);

    const len = Math.floor(ctx.sampleRate * 0.26);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.065));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, now);
    filter.frequency.exponentialRampToValueAtTime(420, now + 0.24);

    const ng = ctx.createGain();
    ng.gain.value = 0.28;

    noise.connect(filter);
    filter.connect(ng);
    ng.connect(this.sfxGain);
    noise.start(now);
  }

  public playInsightWhisper(intensity = 0.7) {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const clamped = Math.max(0.2, Math.min(1, intensity));

    // Brief ~0.8s whisper at half volume for subtle Insight 30–69 atmosphere
    const dur = 0.8;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      const flutter = 0.7 + 0.3 * Math.sin(i / (ctx.sampleRate * 0.04));
      data[i] = (Math.random() * 2 - 1) * env * flutter;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter1 = ctx.createBiquadFilter();
    filter1.type = 'bandpass';
    filter1.Q.value = 5.2;
    filter1.frequency.setValueAtTime(540, now);
    filter1.frequency.exponentialRampToValueAtTime(920, now + dur * 0.45);
    filter1.frequency.exponentialRampToValueAtTime(420, now + dur);

    const filter2 = ctx.createBiquadFilter();
    filter2.type = 'bandpass';
    filter2.Q.value = 3.2;
    filter2.frequency.setValueAtTime(1600, now);
    filter2.frequency.linearRampToValueAtTime(1180, now + dur);

    const gain1 = ctx.createGain();
    gain1.gain.value = 0.06 * clamped;

    const gain2 = ctx.createGain();
    gain2.gain.value = 0.035 * clamped;

    src.connect(filter1);
    filter1.connect(gain1);
    gain1.connect(this.sfxGain);

    src.connect(filter2);
    filter2.connect(gain2);
    gain2.connect(this.sfxGain);

    src.start(now);

    const hum = ctx.createOscillator();
    const humGain = ctx.createGain();
    hum.type = 'sine';
    hum.frequency.setValueAtTime(108, now);
    hum.frequency.exponentialRampToValueAtTime(84, now + dur);
    humGain.gain.setValueAtTime(0.0001, now);
    humGain.gain.linearRampToValueAtTime(0.024 * clamped, now + 0.16);
    humGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    hum.connect(humGain);
    humGain.connect(this.sfxGain);
    hum.start(now);
    hum.stop(now + dur + 0.04);
  }

  public playHauntedMusicBox(intensity = 0.65) {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const clamped = Math.max(0.2, Math.min(1, intensity));

    const motif = [
      { freq: 880, offset: 0, detune: -11 },
      { freq: 659.25, offset: 0.48, detune: 8 },
      { freq: 698.46, offset: 0.96, detune: -14 },
      { freq: 622.25, offset: 1.52, detune: 17 },
    ];

    motif.forEach((n) => {
      const start = now + n.offset;
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const g = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(n.freq, start);
      osc.detune.setValueAtTime(n.detune, start);

      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(n.freq * 2.01, start);
      overtone.detune.setValueAtTime(n.detune * 1.4, start);

      const og = ctx.createGain();
      og.gain.value = 0.22;

      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(0.075 * clamped, start + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 1.15);

      osc.connect(g);
      overtone.connect(og);
      og.connect(g);
      g.connect(this.sfxGain!);

      osc.start(start);
      overtone.start(start);
      osc.stop(start + 1.2);
      overtone.stop(start + 1.2);
    });
  }

  // Old Bloodborne sawtooth theme loop removed in favor of 500Hz warm 80s City Pop Ballad / AOR BGM

  /**
   * Heart of Darkness / Eldritch Flesh Ancestor (Darkest Dungeon style) whisper:
   * - Distorted sub-bass throat rumble + slow guttural pitch drift
   * - Dual sweeping resonant vowel formant bandpass filters
   * - Syllable-modulated high-frequency breathy whisper noise
   * - Stereo panner drifting between left and right ears + cavernous reverb tail
   */
  public playEldritchFleshWhisper(intensity = 0.65) {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;

    const now = ctx.currentTime;
    const dur = 3.2;
    const amp = Math.max(0.25, Math.min(1, intensity));

    // Shared output bus with stereo panner drifting left <-> right
    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.0001, now);
    bus.gain.linearRampToValueAtTime(0.88 * amp, now + 0.35);
    bus.gain.setValueAtTime(0.75 * amp, now + dur * 0.68);
    bus.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.9);

    const panner =
      typeof ctx.createStereoPanner === 'function' ? ctx.createStereoPanner() : null;
    if (panner) {
      const startPan = Math.random() < 0.5 ? -0.78 : 0.78;
      panner.pan.setValueAtTime(startPan, now);
      panner.pan.linearRampToValueAtTime(-startPan * 0.85, now + dur * 0.55);
      panner.pan.linearRampToValueAtTime(startPan * 0.4, now + dur);
      bus.connect(panner);
      panner.connect(this.sfxGain);
    } else {
      bus.connect(this.sfxGain);
    }

    // Lush dark cathedral convolver reverb send
    const revLen = Math.floor(ctx.sampleRate * 2.2);
    const revBuf = ctx.createBuffer(2, revLen, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = revBuf.getChannelData(ch);
      let s = 0;
      for (let i = 0; i < revLen; i++) {
        const env = Math.pow(1 - i / revLen, 2.4);
        const n = (Math.random() * 2 - 1) * env;
        s = s * 0.76 + n * 0.24;
        d[i] = s;
      }
    }
    const reverb = ctx.createConvolver();
    reverb.buffer = revBuf;
    const revGain = ctx.createGain();
    revGain.gain.value = 0.52 * amp;
    reverb.connect(revGain);
    revGain.connect(panner || this.sfxGain);
    bus.connect(reverb);

    // 1. Sub-bass guttural throat rumble with soft flesh distortion
    const throatA = ctx.createOscillator();
    const throatB = ctx.createOscillator();
    throatA.type = 'sawtooth';
    throatB.type = 'triangle';
    throatA.frequency.setValueAtTime(52, now);
    throatA.frequency.exponentialRampToValueAtTime(41, now + dur);
    throatB.frequency.setValueAtTime(64, now);
    throatB.frequency.exponentialRampToValueAtTime(48, now + dur);

    // Slow throat rasp wobble
    const raspLfo = ctx.createOscillator();
    const raspDepth = ctx.createGain();
    raspLfo.frequency.value = 6.5;
    raspDepth.gain.value = 4.2;
    raspLfo.connect(raspDepth);
    raspDepth.connect(throatA.frequency);

    const shaper = ctx.createWaveShaper();
    const curve = new Float32Array(256);
    for (let i = 0; i < 256; i++) {
      const x = (i * 2) / 256 - 1;
      curve[i] = Math.tanh(x * 3.4);
    }
    shaper.curve = curve;

    // Dual vowel formant filters ("oo" -> "ah" -> "oh")
    const formant1 = ctx.createBiquadFilter();
    formant1.type = 'bandpass';
    formant1.Q.value = 4.8;
    formant1.frequency.setValueAtTime(290, now);
    formant1.frequency.exponentialRampToValueAtTime(540, now + dur * 0.42);
    formant1.frequency.exponentialRampToValueAtTime(310, now + dur);

    const formant2 = ctx.createBiquadFilter();
    formant2.type = 'bandpass';
    formant2.Q.value = 5.2;
    formant2.frequency.setValueAtTime(740, now);
    formant2.frequency.exponentialRampToValueAtTime(1180, now + dur * 0.48);
    formant2.frequency.exponentialRampToValueAtTime(620, now + dur);

    const throatGain = ctx.createGain();
    throatGain.gain.value = 0.24;

    const f1Gain = ctx.createGain();
    f1Gain.gain.value = 0.72;
    const f2Gain = ctx.createGain();
    f2Gain.gain.value = 0.36;

    throatA.connect(shaper);
    throatB.connect(shaper);
    shaper.connect(formant1);
    shaper.connect(formant2);
    formant1.connect(f1Gain);
    formant2.connect(f2Gain);
    f1Gain.connect(throatGain);
    f2Gain.connect(throatGain);
    throatGain.connect(bus);

    // 2. High breathy syllable-modulated whisper noise
    const noiseLen = Math.floor(ctx.sampleRate * dur);
    const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
    const nd = noiseBuf.getChannelData(0);
    for (let i = 0; i < noiseLen; i++) {
      const t = i / ctx.sampleRate;
      const macroEnv = Math.sin((i / noiseLen) * Math.PI);
      const syllablePulse = 0.45 + 0.55 * Math.max(0, Math.sin(t * 7.4 + Math.sin(t * 2.1)));
      nd[i] = (Math.random() * 2 - 1) * macroEnv * syllablePulse;
    }
    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = noiseBuf;

    const breathFilter = ctx.createBiquadFilter();
    breathFilter.type = 'bandpass';
    breathFilter.Q.value = 2.6;
    breathFilter.frequency.setValueAtTime(1850, now);
    breathFilter.frequency.exponentialRampToValueAtTime(3250, now + dur * 0.4);
    breathFilter.frequency.exponentialRampToValueAtTime(1550, now + dur);

    const breathGain = ctx.createGain();
    breathGain.gain.value = 0.14;

    noiseSrc.connect(breathFilter);
    breathFilter.connect(breathGain);
    breathGain.connect(bus);

    throatA.start(now);
    throatB.start(now);
    raspLfo.start(now);
    noiseSrc.start(now);

    const stopAt = now + dur + 0.1;
    throatA.stop(stopAt);
    throatB.stop(stopAt);
    raspLfo.stop(stopAt);
    noiseSrc.stop(stopAt);
  }

  /** Continuous soft low murmur bed inside the head when Insight >= 70 */
  public setInsightMurmurActive(active: boolean) {
    if (this.muted) active = false;
    if (active === this.insightMurmurActive) return;
    this.insightMurmurActive = active;

    if (!active) {
      const ctx = this.ctx;
      const g = this.insightMurmurGain;
      const nodes = this.insightMurmurNodes;
      this.insightMurmurGain = null;
      this.insightMurmurNodes = [];
      if (ctx && g) {
        const now = ctx.currentTime;
        g.gain.cancelScheduledValues(now);
        g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);
        window.setTimeout(() => {
          nodes.forEach((n) => {
            try {
              n.stop();
            } catch {
              // ignore already stopped node
            }
          });
          try {
            g.disconnect();
          } catch {
            // ignore disconnect error
          }
        }, 900);
      }
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.0001, now);
    bus.gain.linearRampToValueAtTime(0.045, now + 1.4);
    bus.connect(this.sfxGain);
    this.insightMurmurGain = bus;

    // 1. Soft beating low drone (voices inside the skull, never overwhelms BGM)
    const droneA = ctx.createOscillator();
    const droneB = ctx.createOscillator();
    droneA.type = 'sine';
    droneB.type = 'triangle';
    droneA.frequency.setValueAtTime(49, now);
    droneB.frequency.setValueAtTime(53.5, now);

    const droneLp = ctx.createBiquadFilter();
    droneLp.type = 'lowpass';
    droneLp.frequency.setValueAtTime(160, now);

    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.55;

    droneA.connect(droneLp);
    droneB.connect(droneLp);
    droneLp.connect(droneGain);
    droneGain.connect(bus);

    // 2. Looping soft breathy murmur noise with gentle formant sweep
    const loopLen = Math.floor(ctx.sampleRate * 3.0);
    const noiseBuf = ctx.createBuffer(1, loopLen, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < loopLen; i++) {
      const white = Math.random() * 2 - 1;
      last = last * 0.72 + white * 0.28;
      const syllable = 0.55 + 0.45 * Math.sin((i / ctx.sampleRate) * Math.PI * 1.35);
      data[i] = last * syllable;
    }
    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = noiseBuf;
    noiseSrc.loop = true;

    const murmurBp = ctx.createBiquadFilter();
    murmurBp.type = 'bandpass';
    murmurBp.Q.value = 3.8;
    murmurBp.frequency.setValueAtTime(480, now);

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.22;
    lfoGain.gain.value = 180;
    lfo.connect(lfoGain);
    lfoGain.connect(murmurBp.frequency);

    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.65;

    noiseSrc.connect(murmurBp);
    murmurBp.connect(noiseGain);
    noiseGain.connect(bus);

    droneA.start(now);
    droneB.start(now);
    noiseSrc.start(now);
    lfo.start(now);

    this.insightMurmurNodes = [droneA, droneB, noiseSrc, lfo];
  }

  /** Legacy alias routed to Darkest Dungeon Flesh-Ancestor whisper */
  public playWhisperWind(intensity = 0.45) {
    this.playEldritchFleshWhisper(intensity);
  }

  /** Heavy glitch static burst, glass crack, and sub-bass impact for Ending #30 ("เจอแล้ว") */
  public playFoundYouGlitch() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Sub-bass slam
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sawtooth';
    sub.frequency.setValueAtTime(110, now);
    sub.frequency.exponentialRampToValueAtTime(24, now + 0.9);
    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.linearRampToValueAtTime(0.32, now + 0.03);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
    const subLp = ctx.createBiquadFilter();
    subLp.type = 'lowpass';
    subLp.frequency.setValueAtTime(240, now);
    sub.connect(subLp);
    subLp.connect(subGain);
    subGain.connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 1.2);

    // 2. Cracked glass + TV static burst
    const len = Math.floor(ctx.sampleRate * 1.35);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const stutter = Math.sin(i * 0.015) > 0.35 ? 1.0 : 0.28;
      data[i] = (Math.random() * 2 - 1) * stutter * (1 - i / len);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2400, now);
    bp.Q.value = 1.4;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.28, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 1.35);
    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);

    // 3. Sharp high-pitched glass ping fragments
    [2850, 3420, 4180, 2190].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.045;
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.65, t + 0.22);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.09, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }

  /** Continuous low distorted crimson static drone for Save / DevTools Tamper Detection */
  public setCorruptionDroneActive(active: boolean) {
    if (active === this.corruptionDroneActive) return;
    this.corruptionDroneActive = active;

    if (!active) {
      const ctx = this.ctx;
      const g = this.corruptionDroneGain;
      const nodes = this.corruptionDroneNodes;
      this.corruptionDroneGain = null;
      this.corruptionDroneNodes = [];
      if (ctx && g) {
        const now = ctx.currentTime;
        g.gain.cancelScheduledValues(now);
        g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
        window.setTimeout(() => {
          nodes.forEach((n) => {
            try {
              n.stop();
            } catch {
              // ignore stopped nodes
            }
          });
          try {
            g.disconnect();
          } catch {
            // ignore disconnect errors
          }
        }, 600);
      }
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.0001, now);
    bus.gain.linearRampToValueAtTime(0.065, now + 0.9);
    bus.connect(ctx.destination);
    this.corruptionDroneGain = bus;

    // 1. Sub-bass dissonant rumble
    const subA = ctx.createOscillator();
    const subB = ctx.createOscillator();
    subA.type = 'sawtooth';
    subB.type = 'triangle';
    subA.frequency.setValueAtTime(42, now);
    subB.frequency.setValueAtTime(44.8, now);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(160, now);
    const subGain = ctx.createGain();
    subGain.gain.value = 0.45;
    subA.connect(lp);
    subB.connect(lp);
    lp.connect(subGain);
    subGain.connect(bus);
    subA.start(now);
    subB.start(now);

    // 2. Looping soft radio static interference
    const len = Math.floor(ctx.sampleRate * 2);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * (Math.sin(i * 0.002) > 0.2 ? 0.55 : 0.2);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    noise.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(980, now);
    bp.Q.value = 2.2;
    const nGain = ctx.createGain();
    nGain.gain.value = 0.16;
    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(bus);
    noise.start(now);

    this.corruptionDroneNodes = [subA, subB, noise];
  }
}

export const audioManager = new AudioController();
