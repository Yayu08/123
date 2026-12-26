const AUDIO_MUTE_STORAGE_KEY = 'blood_lumenflower_muted_v1';
const AUDIO_BGM_VOL_STORAGE_KEY = 'blood_lumenflower_bgm_vol_v1';

export type MusicTheme =
  | 'cell_yharnam'
  | 'cathedral'
  | 'cainhurst'
  | 'tension'
  | 'yandere_obsession';

class AudioController {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmMasterGain: GainNode | null = null;
  private bgmWaltzBus: GainNode | null = null;
  private bgmYandereBus: GainNode | null = null;
  private bgmInput: GainNode | null = null;
  private yandereInput: GainNode | null = null;
  private bgmLowpass: BiquadFilterNode | null = null;
  private bgmDryGain: GainNode | null = null;
  private bgmWetGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private isWaltzRunning = false;
  private isYandereRunning = false;
  private yandereTimer: number | null = null;
  private yandereStep = 0;
  private yandereDroneGain: GainNode | null = null;
  private yandereDroneNodes: Array<AudioScheduledSourceNode> = [];
  private crossfadeStopTimer: number | null = null;
  private activeTheme: MusicTheme = 'cell_yharnam';
  private hallucinationRequested = false;
  private waltzTimer: number | null = null;
  private waltzStep = 0;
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
    // 25% default -> 0.16 background gain, 100% -> 0.64, 0% -> 0
    return (Math.max(0, Math.min(100, this.bgmVolumePercent)) / 100) * 0.64;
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
      this.initYandereChain(this.ctx);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.getTargetSfxGain();
      this.sfxGain.connect(this.masterGain);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /** Cavernous cathedral slowed + reverb signal chain for the dark gothic waltz music box */
  private initBgmChain(ctx: AudioContext) {
    if (!this.bgmMasterGain || this.bgmInput) return;

    const waltzBus = ctx.createGain();
    waltzBus.gain.value = this.activeTheme === 'yandere_obsession' ? 0.0001 : 1.0;
    waltzBus.connect(this.bgmMasterGain);
    this.bgmWaltzBus = waltzBus;

    const input = ctx.createGain();
    input.gain.value = 1.0;
    this.bgmInput = input;

    // Dark velvety low-pass keeps antique music box chimes haunted without harsh highs
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = this.hallucinationRequested ? 1150 : 1850;
    lowpass.Q.value = 0.55;
    this.bgmLowpass = lowpass;

    // Dry direct signal (kept softer for slowed + reverb cathedral depth)
    const dryGain = ctx.createGain();
    dryGain.gain.value = this.hallucinationRequested ? 0.34 : 0.44;
    this.bgmDryGain = dryGain;

    // Vast 4.8s cavernous cathedral stereo impulse response with darkened tail
    const reverbLen = Math.floor(ctx.sampleRate * 4.8);
    const irBuffer = ctx.createBuffer(2, reverbLen, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const chData = irBuffer.getChannelData(ch);
      let smooth1 = 0;
      let smooth2 = 0;
      const preDelay = Math.floor(ctx.sampleRate * (ch === 0 ? 0.032 : 0.044));
      for (let i = 0; i < reverbLen; i++) {
        if (i < preDelay) {
          chData[i] = 0;
          continue;
        }
        const t = (i - preDelay) / (reverbLen - preDelay);
        const attack = Math.min(1, (i - preDelay) / (ctx.sampleRate * 0.09));
        const env = Math.pow(1 - t, 2.15) * attack;
        // Subtle early cathedral reflections
        const early =
          i === preDelay + 800 || i === preDelay + 2400 || i === preDelay + 5100
            ? 0.45 * (ch === 0 ? 1 : -1)
            : 0;
        const white = (Math.random() * 2 - 1) * env;
        smooth1 = smooth1 * 0.72 + white * 0.28;
        smooth2 = smooth2 * 0.84 + smooth1 * 0.16;
        chData[i] = smooth2 * 0.82 + early * 0.12;
      }
    }
    const convolver = ctx.createConvolver();
    convolver.buffer = irBuffer;

    const wetGain = ctx.createGain();
    wetGain.gain.value = this.hallucinationRequested ? 0.76 : 0.62;
    this.bgmWetGain = wetGain;

    // Subtle hypnotic stereo tape echo feeding into the cathedral reverb
    const delayL = ctx.createDelay(1.2);
    delayL.delayTime.value = 0.44;
    const delayR = ctx.createDelay(1.2);
    delayR.delayTime.value = 0.62;
    const delayFilter = ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.value = 1280;
    const delayFeedbackL = ctx.createGain();
    delayFeedbackL.gain.value = 0.34;
    const delayFeedbackR = ctx.createGain();
    delayFeedbackR.gain.value = 0.3;
    const delaySend = ctx.createGain();
    delaySend.gain.value = 0.22;

    // Gentle stereo widening on the echoes if StereoPannerNode is available
    const panL = typeof ctx.createStereoPanner === 'function' ? ctx.createStereoPanner() : null;
    const panR = typeof ctx.createStereoPanner === 'function' ? ctx.createStereoPanner() : null;
    if (panL && panR) {
      panL.pan.value = -0.62;
      panR.pan.value = 0.62;
    }

    // Soft master glue compressor so sub-bass + accordion + choir never clip
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -16;
    compressor.knee.value = 18;
    compressor.ratio.value = 3.2;
    compressor.attack.value = 0.025;
    compressor.release.value = 0.35;

    // Signal routing
    input.connect(dryGain);
    dryGain.connect(lowpass);

    input.connect(convolver);
    convolver.connect(wetGain);
    wetGain.connect(lowpass);

    input.connect(delaySend);
    delaySend.connect(delayFilter);
    delayFilter.connect(delayL);
    delayFilter.connect(delayR);
    delayL.connect(delayFeedbackL);
    delayFeedbackL.connect(delayR);
    delayR.connect(delayFeedbackR);
    delayFeedbackR.connect(delayL);

    if (panL && panR) {
      delayL.connect(panL);
      delayR.connect(panR);
      panL.connect(convolver);
      panR.connect(convolver);
      panL.connect(lowpass);
      panR.connect(lowpass);
    } else {
      delayL.connect(convolver);
      delayR.connect(convolver);
    }

    lowpass.connect(compressor);
    compressor.connect(waltzBus);
  }

  /** Heavy cavernous reverb + eerie stereo echo chain for Theme 2: Dark Yandere Obsession */
  private initYandereChain(ctx: AudioContext) {
    if (!this.bgmMasterGain || this.yandereInput) return;

    const yandereBus = ctx.createGain();
    yandereBus.gain.value = this.activeTheme === 'yandere_obsession' ? 1.0 : 0.0001;
    yandereBus.connect(this.bgmMasterGain);
    this.bgmYandereBus = yandereBus;

    const input = ctx.createGain();
    input.gain.value = 1.0;
    this.yandereInput = input;

    // 5.5s deep metallic dark hall stereo impulse response for suffocating heavy reverb
    const reverbLen = Math.floor(ctx.sampleRate * 5.5);
    const irBuffer = ctx.createBuffer(2, reverbLen, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const chData = irBuffer.getChannelData(ch);
      let s1 = 0;
      let s2 = 0;
      const preDelay = Math.floor(ctx.sampleRate * (ch === 0 ? 0.042 : 0.058));
      for (let i = 0; i < reverbLen; i++) {
        if (i < preDelay) {
          chData[i] = 0;
          continue;
        }
        const t = (i - preDelay) / (reverbLen - preDelay);
        const attack = Math.min(1, (i - preDelay) / (ctx.sampleRate * 0.11));
        const env = Math.pow(1 - t, 1.85) * attack;
        // Faint eerie metallic reflections
        const shimmer =
          i === preDelay + 1150 || i === preDelay + 3400 || i === preDelay + 6900
            ? 0.42 * (ch === 0 ? -1 : 1)
            : 0;
        const white = (Math.random() * 2 - 1) * env;
        s1 = s1 * 0.64 + white * 0.36;
        s2 = s2 * 0.78 + s1 * 0.22;
        chData[i] = s2 * 0.85 + shimmer * 0.14;
      }
    }
    const convolver = ctx.createConvolver();
    convolver.buffer = irBuffer;

    const dryGain = ctx.createGain();
    dryGain.gain.value = 0.42;
    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.82;

    // Eerie ping-pong delay feeding back into heavy reverb
    const delayL = ctx.createDelay(1.2);
    delayL.delayTime.value = 0.37;
    const delayR = ctx.createDelay(1.2);
    delayR.delayTime.value = 0.56;
    const fbL = ctx.createGain();
    fbL.gain.value = 0.38;
    const fbR = ctx.createGain();
    fbR.gain.value = 0.34;
    const delayLp = ctx.createBiquadFilter();
    delayLp.type = 'lowpass';
    delayLp.frequency.value = 1750;
    const delaySend = ctx.createGain();
    delaySend.gain.value = 0.28;

    const panL = typeof ctx.createStereoPanner === 'function' ? ctx.createStereoPanner() : null;
    const panR = typeof ctx.createStereoPanner === 'function' ? ctx.createStereoPanner() : null;
    if (panL && panR) {
      panL.pan.value = -0.7;
      panR.pan.value = 0.7;
    }

    // Velvety dark ceiling filter so eerie high drone stays haunting, never piercing
    const outLp = ctx.createBiquadFilter();
    outLp.type = 'lowpass';
    outLp.frequency.value = 2350;
    outLp.Q.value = 0.6;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -15;
    comp.knee.value = 16;
    comp.ratio.value = 3.5;
    comp.attack.value = 0.02;
    comp.release.value = 0.32;

    input.connect(dryGain);
    dryGain.connect(outLp);

    input.connect(convolver);
    convolver.connect(wetGain);
    wetGain.connect(outLp);

    input.connect(delaySend);
    delaySend.connect(delayLp);
    delayLp.connect(delayL);
    delayLp.connect(delayR);
    delayL.connect(fbL);
    fbL.connect(delayR);
    delayR.connect(fbR);
    fbR.connect(delayL);

    if (panL && panR) {
      delayL.connect(panL);
      delayR.connect(panR);
      panL.connect(convolver);
      panR.connect(convolver);
      panL.connect(outLp);
      panR.connect(outLp);
    } else {
      delayL.connect(convolver);
      delayR.connect(convolver);
    }

    outLp.connect(comp);
    comp.connect(yandereBus);
  }

  private updateBgmAcoustics() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const isHallucinating = this.hallucinationRequested;
    const isTension = this.activeTheme === 'tension';
    const isCainhurst = this.activeTheme === 'cainhurst';

    if (this.bgmLowpass) {
      const targetCutoff = isHallucinating
        ? 1100
        : isTension
        ? 1420
        : isCainhurst
        ? 2150
        : 1850;
      this.bgmLowpass.frequency.setTargetAtTime(targetCutoff, now, 0.45);
    }
    if (this.bgmDryGain && this.bgmWetGain) {
      this.bgmDryGain.gain.setTargetAtTime(isHallucinating ? 0.32 : 0.44, now, 0.45);
      this.bgmWetGain.gain.setTargetAtTime(isHallucinating ? 0.78 : 0.62, now, 0.45);
    }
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

    if (!this.muted && clamped > 0 && this.ctx) {
      if (this.activeTheme === 'yandere_obsession') {
        if (!this.isYandereRunning) this.startYandereThemeLoop(false);
      } else if (!this.isWaltzRunning) {
        this.startGothicWaltzLoop(false);
      }
    }

    return clamped;
  }

  public setMusicTheme(theme: MusicTheme) {
    const prevTheme = this.activeTheme;
    const wasYandere = prevTheme === 'yandere_obsession';
    const nextIsYandere = theme === 'yandere_obsession';
    this.activeTheme = theme;
    this.updateBgmAcoustics();

    if (wasYandere !== nextIsYandere && this.ctx && !this.muted && this.bgmVolumePercent > 0) {
      this.crossfadeToActiveTheme();
    }
  }

  /** Smoothly crossfades (~1.4s) between Dark Gothic Waltz and Dark Yandere Obsession */
  private crossfadeToActiveTheme() {
    const ctx = this.ctx;
    if (!ctx || !this.bgmWaltzBus || !this.bgmYandereBus || !this.bgmMasterGain) return;

    const now = ctx.currentTime;
    const fadeSec = 1.4;
    const toYandere = this.activeTheme === 'yandere_obsession';

    if (this.crossfadeStopTimer !== null) {
      window.clearTimeout(this.crossfadeStopTimer);
      this.crossfadeStopTimer = null;
    }

    // Ensure bgmMasterGain stays at user target volume during theme transitions
    const targetBgm = this.muted ? 0 : this.getTargetBgmGain();
    this.bgmMasterGain.gain.cancelScheduledValues(now);
    this.bgmMasterGain.gain.setTargetAtTime(targetBgm, now, 0.15);

    if (toYandere) {
      this.startYandereThemeLoop(false);
      this.bgmWaltzBus.gain.cancelScheduledValues(now);
      this.bgmWaltzBus.gain.setValueAtTime(Math.max(0.0001, this.bgmWaltzBus.gain.value), now);
      this.bgmWaltzBus.gain.linearRampToValueAtTime(0.0001, now + fadeSec);

      this.bgmYandereBus.gain.cancelScheduledValues(now);
      this.bgmYandereBus.gain.setValueAtTime(Math.max(0.0001, this.bgmYandereBus.gain.value), now);
      this.bgmYandereBus.gain.linearRampToValueAtTime(1.0, now + fadeSec);

      this.crossfadeStopTimer = window.setTimeout(() => {
        if (this.activeTheme === 'yandere_obsession') {
          this.stopWaltzLoop();
        }
        this.crossfadeStopTimer = null;
      }, fadeSec * 1000 + 250);
    } else {
      this.startGothicWaltzLoop(false);
      this.bgmYandereBus.gain.cancelScheduledValues(now);
      this.bgmYandereBus.gain.setValueAtTime(Math.max(0.0001, this.bgmYandereBus.gain.value), now);
      this.bgmYandereBus.gain.linearRampToValueAtTime(0.0001, now + fadeSec);

      this.bgmWaltzBus.gain.cancelScheduledValues(now);
      this.bgmWaltzBus.gain.setValueAtTime(Math.max(0.0001, this.bgmWaltzBus.gain.value), now);
      this.bgmWaltzBus.gain.linearRampToValueAtTime(1.0, now + fadeSec);

      this.crossfadeStopTimer = window.setTimeout(() => {
        if (this.activeTheme !== 'yandere_obsession') {
          this.stopYandereLoop();
        }
        this.crossfadeStopTimer = null;
      }, fadeSec * 1000 + 250);
    }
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
      this.startActiveThemeWithFade(true);
      this.playClick();
    } else if (this.bgmMasterGain && ctx) {
      const now = ctx.currentTime;
      this.bgmMasterGain.gain.cancelScheduledValues(now);
      this.bgmMasterGain.gain.setTargetAtTime(0, now, 0.05);
    }
    return this.muted;
  }

  private startActiveThemeWithFade(withFadeIn: boolean) {
    const ctx = this.ensureContext();
    if (!ctx || !this.bgmWaltzBus || !this.bgmYandereBus) return;
    const now = ctx.currentTime;
    if (this.activeTheme === 'yandere_obsession') {
      this.bgmWaltzBus.gain.cancelScheduledValues(now);
      this.bgmWaltzBus.gain.setValueAtTime(0.0001, now);
      this.bgmYandereBus.gain.cancelScheduledValues(now);
      this.bgmYandereBus.gain.setValueAtTime(1.0, now);
      this.startYandereThemeLoop(withFadeIn);
    } else {
      this.bgmYandereBus.gain.cancelScheduledValues(now);
      this.bgmYandereBus.gain.setValueAtTime(0.0001, now);
      this.bgmWaltzBus.gain.cancelScheduledValues(now);
      this.bgmWaltzBus.gain.setValueAtTime(1.0, now);
      this.startGothicWaltzLoop(withFadeIn);
    }
  }

  public unlockAndStartAmbience() {
    if (this.muted) return;
    this.startActiveThemeWithFade(true);
  }

  public setHallucinationMode(active: boolean) {
    this.hallucinationRequested = active;
    this.updateBgmAcoustics();
  }

  /**
   * Starts the original Dark Gothic Waltz Music Box (Slowed + Reverb) 3/4 loop:
   * - Detuned antique music box lullaby melody
   * - Haunting musette accordion waltz swells
   * - Deep resonant cathedral sub-bass pedal
   * - Ghostly ethereal formant choir whispers drifting in stereo
   */
  private startGothicWaltzLoop(withTwoSecondFadeIn = true) {
    const ctx = this.ensureContext();
    if (!ctx || !this.bgmInput || !this.bgmMasterGain) return;

    const now = ctx.currentTime;
    const targetGain = this.muted ? 0 : this.getTargetBgmGain();

    if (withTwoSecondFadeIn) {
      this.bgmMasterGain.gain.cancelScheduledValues(now);
      this.bgmMasterGain.gain.setValueAtTime(0.0001, now);
      this.bgmMasterGain.gain.linearRampToValueAtTime(Math.max(0.0001, targetGain), now + 2.4);
    } else {
      this.bgmMasterGain.gain.cancelScheduledValues(now);
      this.bgmMasterGain.gain.setTargetAtTime(targetGain, now, 0.05);
    }

    this.updateBgmAcoustics();
    if (this.isWaltzRunning) return;
    this.isWaltzRunning = true;
    this.waltzStep = 0;

    // 16-bar original dark harmonic-minor 3/4 waltz (6 eighth-note subdivisions per bar)
    // Key center: C harmonic minor (C4=261.63, D4=293.66, Eb4=311.13, F4=349.23, G4=392.00, Ab4=415.30, B4=493.88)
    const bars: Array<{
      bass: number;
      accordion: number[];
      choir?: number[];
      vowel?: 'oo' | 'ah' | 'eh';
      mel: Record<number, number>;
      ghostHigh?: Record<number, number>;
    }> = [
      // === SECTION A: Obsessive Antique Music Box Lullaby ===
      // Bar 0: Cm
      {
        bass: 65.41, // C2
        accordion: [196.0, 233.08, 261.63, 311.13], // G3, Bb3(soft shadow) -> actually Cm7 color
        choir: [261.63, 311.13, 392.0],
        vowel: 'oo',
        mel: { 0: 523.25, 2: 622.25, 4: 587.33, 5: 523.25 },
        ghostHigh: { 0: 1046.5 },
      },
      // Bar 1: Cm / B (creeping chromatic descent)
      {
        bass: 61.74, // B1
        accordion: [196.0, 246.94, 311.13],
        mel: { 0: 493.88, 2: 523.25, 4: 622.25 },
      },
      // Bar 2: Eb / Bb (melancholic sigh)
      {
        bass: 58.27, // Bb1
        accordion: [174.61, 233.08, 311.13],
        choir: [233.08, 311.13, 392.0],
        vowel: 'ah',
        mel: { 0: 587.33, 2: 523.25, 3: 466.16, 4: 392.0 },
      },
      // Bar 3: F#dim7 / A (warped clockwork tritone unease)
      {
        bass: 55.0, // A1
        accordion: [185.0, 220.0, 261.63, 311.13],
        mel: { 0: 466.16, 2: 523.25, 4: 493.88 },
        ghostHigh: { 4: 987.77 },
      },
      // Bar 4: Abmaj7 (phantom lullaby tenderness)
      {
        bass: 51.91, // Ab1
        accordion: [155.56, 207.65, 261.63, 311.13],
        choir: [207.65, 311.13, 392.0],
        vowel: 'oo',
        mel: { 0: 622.25, 2: 587.33, 4: 523.25, 5: 415.3 },
      },
      // Bar 5: Fm6 (tragic minor subdominant weeping)
      {
        bass: 43.65, // F1
        accordion: [174.61, 207.65, 261.63, 293.66],
        mel: { 0: 523.25, 2: 415.3, 4: 349.23 },
        ghostHigh: { 2: 830.61 },
      },
      // Bar 6: G7b9 (obsessive dissonant craving)
      {
        bass: 49.0, // G1
        accordion: [146.83, 196.0, 246.94, 293.66, 311.13],
        choir: [196.0, 246.94, 415.3],
        vowel: 'eh',
        mel: { 0: 493.88, 1: 415.3, 2: 392.0, 4: 493.88 },
      },
      // Bar 7: Cm (lingering lonely echo)
      {
        bass: 65.41, // C2
        accordion: [155.56, 196.0, 261.63],
        mel: { 0: 523.25, 3: 392.0, 5: 523.25 },
        ghostHigh: { 0: 1046.5 },
      },

      // === SECTION B: Spiraling Cathedral Tragedy ===
      // Bar 8: Fm
      {
        bass: 87.31, // F2
        accordion: [174.61, 207.65, 261.63, 349.23],
        choir: [261.63, 349.23, 415.3],
        vowel: 'ah',
        mel: { 0: 698.46, 2: 622.25, 4: 523.25, 5: 622.25 },
        ghostHigh: { 0: 1396.91 },
      },
      // Bar 9: Fm/E (chromatic uncanny slip)
      {
        bass: 82.41, // E2
        accordion: [164.81, 207.65, 261.63, 329.63],
        mel: { 0: 659.25, 2: 523.25, 4: 622.25 },
      },
      // Bar 10: Eb augmented shadow
      {
        bass: 77.78, // Eb2
        accordion: [155.56, 196.0, 246.94, 311.13],
        choir: [233.08, 311.13, 392.0],
        vowel: 'oo',
        mel: { 0: 622.25, 2: 587.33, 4: 493.88 },
      },
      // Bar 11: Ddim7 (spinning broken music box)
      {
        bass: 73.42, // D2
        accordion: [146.83, 174.61, 207.65, 246.94],
        mel: { 0: 587.33, 1: 523.25, 2: 493.88, 4: 415.3 },
        ghostHigh: { 2: 987.77 },
      },
      // Bar 12: Abmaj7 (cavernous soaring lament)
      {
        bass: 51.91, // Ab1
        accordion: [155.56, 207.65, 261.63, 392.0],
        choir: [261.63, 311.13, 415.3],
        vowel: 'ah',
        mel: { 0: 830.61, 2: 783.99, 4: 622.25 },
        ghostHigh: { 0: 1244.51 },
      },
      // Bar 13: Dm7b5 (weeping descent)
      {
        bass: 73.42, // D2
        accordion: [146.83, 174.61, 207.65, 261.63],
        mel: { 0: 622.25, 2: 587.33, 4: 523.25 },
      },
      // Bar 14: G7b9 (shivering obsessive climax)
      {
        bass: 49.0, // G1
        accordion: [146.83, 196.0, 246.94, 311.13, 349.23],
        choir: [196.0, 246.94, 311.13, 415.3],
        vowel: 'eh',
        mel: { 0: 587.33, 1: 493.88, 2: 415.3, 4: 392.0, 5: 493.88 },
      },
      // Bar 15: G7 -> Cm turnaround
      {
        bass: 49.0, // G1
        accordion: [146.83, 196.0, 246.94, 293.66],
        mel: { 0: 523.25, 2: 493.88, 4: 392.0 },
        ghostHigh: { 4: 783.99 },
      },
    ];

    const triggerTick = () => {
      if (!this.isWaltzRunning || !this.ctx || !this.bgmInput) return;

      const tickNow = this.ctx.currentTime;
      const barIdx = Math.floor(this.waltzStep / 6) % bars.length;
      const stepInBar = this.waltzStep % 6;
      const bar = bars[barIdx];

      const isHallucinating = this.hallucinationRequested;
      const isCainhurst = this.activeTheme === 'cainhurst';
      const isCathedral = this.activeTheme === 'cathedral';
      const isTension = this.activeTheme === 'tension';

      // Global pitch multiplier for authentic Slowed + Reverb + Location Color
      const pitchMult = isHallucinating
        ? 0.917 // ~ -1.5 semitones slowed tape drift
        : isCainhurst
        ? 1.1225 // +2 semitones aristocratic D minor sparkle
        : isTension
        ? 0.9439 // -1 semitone brooding darkness
        : 1.0;

      // Slow hypnotic 3/4 waltz pulse (slowed even further in hallucination mode)
      const baseStepMs = isHallucinating ? 565 : isCathedral ? 505 : isTension ? 435 : 475;
      // Gentle mechanical clockwork rubato sway on beats 2 & 3
      const rubatoOffset = stepInBar === 2 ? 14 : stepInBar === 4 ? 8 : stepInBar === 5 ? -10 : 0;
      const nextDelayMs = baseStepMs + rubatoOffset;
      const beatSec = baseStepMs / 1000;

      if (!this.muted && this.bgmVolumePercent > 0) {
        // 1. Deep resonant sub-bass pedal anchoring beat 1 of each 3/4 bar
        if (stepInBar === 0) {
          this.playGothicSubBass(
            bar.bass * pitchMult,
            tickNow,
            beatSec * 5.6,
            isTension ? 0.34 : 0.28
          );
          // Optional very low distant bell toll every 4 bars in Cathedral mode
          if (isCathedral && barIdx % 4 === 0) {
            this.playMusicBoxNote(
              bar.bass * 4 * pitchMult,
              tickNow + 0.04,
              beatSec * 6.5,
              0.085,
              -0.25
            );
          }
        }

        // 2. Haunting eerie accordion swaying on the 3/4 waltz ("oom - pah - pah")
        if (stepInBar === 2 || stepInBar === 4) {
          const isSecondPah = stepInBar === 4;
          const accDur = isSecondPah ? beatSec * 2.55 : beatSec * 2.15;
          const accGain = isSecondPah ? 0.105 : 0.135;
          this.playAccordionChord(
            bar.accordion.map((f) => f * pitchMult),
            tickNow,
            accDur,
            isTension ? accGain * 1.15 : accGain,
            isHallucinating
          );
        }

        // 3. Ghostly ethereal choir whispers drifting through the cavernous cathedral
        if (stepInBar === 0 && (bar.choir || (isCathedral && barIdx % 2 === 0))) {
          const choirNotes = bar.choir || bar.accordion.slice(1, 4);
          this.playChoirSwell(
            choirNotes.map((f) => f * pitchMult),
            tickNow,
            beatSec * 10.5,
            isCathedral ? 0.13 : isHallucinating ? 0.145 : 0.1,
            bar.vowel || 'oo'
          );
        }

        // 4. Detuned antique music box melody
        const melFreq = bar.mel[stepInBar];
        if (melFreq) {
          const pan = Math.sin(this.waltzStep * 0.43) * 0.42;
          const noteDur = beatSec * 4.4;
          const boxGain = isCainhurst ? 0.24 : 0.21;
          this.playMusicBoxNote(melFreq * pitchMult, tickNow, noteDur, boxGain, pan);

          // In hallucination mode, add a faint warped half-step/detuned phantom echo tine
          if (isHallucinating && stepInBar === 0) {
            this.playMusicBoxNote(
              melFreq * pitchMult * 0.992,
              tickNow + beatSec * 0.52,
              noteDur * 1.2,
              0.085,
              -pan
            );
          }
        }

        // 5. Fragile upper-octave ghost music box chime sparkle
        const highFreq = bar.ghostHigh?.[stepInBar];
        if (highFreq) {
          const pan = -Math.sin(this.waltzStep * 0.37) * 0.55;
          this.playMusicBoxNote(
            highFreq * pitchMult,
            tickNow + 0.025,
            beatSec * 5.2,
            0.095,
            pan
          );
        }
      }

      this.waltzStep = (this.waltzStep + 1) % (bars.length * 6);
      this.waltzTimer = window.setTimeout(triggerTick, nextDelayMs);
    };

    triggerTick();
  }

  private stopWaltzLoop() {
    this.isWaltzRunning = false;
    if (this.waltzTimer !== null) {
      window.clearTimeout(this.waltzTimer);
      this.waltzTimer = null;
    }
  }

  /** Detuned antique music box tine with metallic bell partial, slight pitch droop, and gentle stereo pan */
  private playMusicBoxNote(
    freq: number,
    start: number,
    dur: number,
    peakGain: number,
    panValue = 0
  ) {
    if (!this.ctx || !this.bgmInput) return;
    const ctx = this.ctx;

    const driftCents = (Math.random() * 2 - 1) * (this.hallucinationRequested ? 22 : 11);

    const fund = ctx.createOscillator();
    const bell = ctx.createOscillator();
    const sparkle = ctx.createOscillator();

    const bellGain = ctx.createGain();
    const sparkleGain = ctx.createGain();
    const env = ctx.createGain();

    // Fundamental pure music box bell tone with slight antique downward droop
    fund.type = 'sine';
    fund.frequency.setValueAtTime(freq, start);
    fund.detune.setValueAtTime(driftCents, start);
    fund.detune.linearRampToValueAtTime(driftCents - (this.hallucinationRequested ? 16 : 6), start + dur);

    // Classic slightly inharmonic steel-comb overtone
    bell.type = 'sine';
    bell.frequency.setValueAtTime(freq * 2.996, start);
    bell.detune.setValueAtTime(-driftCents * 0.9, start);
    bellGain.gain.setValueAtTime(0.0001, start);
    bellGain.gain.linearRampToValueAtTime(0.24, start + 0.008);
    bellGain.gain.exponentialRampToValueAtTime(0.0001, start + Math.min(dur * 0.48, 1.35));

    // Delicate metallic tine pluck transient
    sparkle.type = 'triangle';
    sparkle.frequency.setValueAtTime(freq * 4.02, start);
    sparkleGain.gain.setValueAtTime(0.0001, start);
    sparkleGain.gain.linearRampToValueAtTime(0.11, start + 0.004);
    sparkleGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.14);

    // Crisp mechanical pluck into long haunting bloom
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(peakGain, start + 0.012);
    env.gain.exponentialRampToValueAtTime(peakGain * 0.42, start + 0.24);
    env.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    fund.connect(env);
    bell.connect(bellGain);
    bellGain.connect(env);
    sparkle.connect(sparkleGain);
    sparkleGain.connect(env);

    const panner =
      typeof ctx.createStereoPanner === 'function' ? ctx.createStereoPanner() : null;
    if (panner) {
      panner.pan.value = Math.max(-0.85, Math.min(0.85, panValue));
      env.connect(panner);
      panner.connect(this.bgmInput);
    } else {
      env.connect(this.bgmInput);
    }

    const stopAt = start + dur + 0.08;
    fund.start(start);
    bell.start(start);
    sparkle.start(start);
    fund.stop(stopAt);
    bell.stop(stopAt);
    sparkle.stop(stopAt);
  }

  /** Haunting eerie French-gothic musette accordion waltz chord with bellows swell and detuned reeds */
  private playAccordionChord(
    freqs: number[],
    start: number,
    dur: number,
    peakGain: number,
    extraWobble = false
  ) {
    if (!this.ctx || !this.bgmInput) return;
    const ctx = this.ctx;

    const bus = ctx.createGain();
    const attack = Math.min(0.28, dur * 0.24);
    const release = Math.min(0.85, dur * 0.45);
    const sustainEnd = Math.max(start + attack + 0.05, start + dur - release);

    bus.gain.setValueAtTime(0.0001, start);
    bus.gain.linearRampToValueAtTime(peakGain, start + attack);
    bus.gain.setValueAtTime(peakGain * 0.78, sustainEnd);
    bus.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    // Woody reed filter
    const reedFilter = ctx.createBiquadFilter();
    reedFilter.type = 'bandpass';
    reedFilter.frequency.setValueAtTime(580, start);
    reedFilter.frequency.linearRampToValueAtTime(760, start + attack);
    reedFilter.frequency.linearRampToValueAtTime(490, start + dur);
    reedFilter.Q.value = 0.9;

    // Gentle bellows tremolo / eerie warble
    const lfo = ctx.createOscillator();
    const lfoDepth = ctx.createGain();
    lfo.frequency.value = extraWobble ? 3.2 : 4.4;
    lfoDepth.gain.value = extraWobble ? 14 : 6.5;
    lfo.connect(lfoDepth);

    const perVoice = 1 / Math.max(1, freqs.length * 2);
    const oscs: OscillatorNode[] = [];
    freqs.forEach((f, idx) => {
      const reedA = ctx.createOscillator();
      const reedB = ctx.createOscillator();
      const vg = ctx.createGain();
      vg.gain.value = perVoice;

      reedA.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
      reedB.type = 'triangle';
      reedA.frequency.setValueAtTime(f, start);
      reedB.frequency.setValueAtTime(f, start);
      // Classic haunting musette double-reed detune beating
      reedA.detune.setValueAtTime(extraWobble ? -15 : -8.5, start);
      reedB.detune.setValueAtTime(extraWobble ? 16 : 9.2, start);
      lfoDepth.connect(reedA.detune);
      lfoDepth.connect(reedB.detune);

      reedA.connect(vg);
      reedB.connect(vg);
      vg.connect(reedFilter);
      oscs.push(reedA, reedB);
    });

    reedFilter.connect(bus);
    bus.connect(this.bgmInput);

    const stopAt = start + dur + 0.08;
    lfo.start(start);
    lfo.stop(stopAt);
    oscs.forEach((o) => {
      o.start(start);
      o.stop(stopAt);
    });
  }

  /** Deep resonant cathedral sub-bass pedal with subtle bowed low fifth warmth */
  private playGothicSubBass(freq: number, start: number, dur: number, peakGain: number) {
    if (!this.ctx || !this.bgmInput) return;
    const ctx = this.ctx;

    const sub = ctx.createOscillator();
    const cello = ctx.createOscillator();
    const celloGain = ctx.createGain();
    const lp = ctx.createBiquadFilter();
    const g = ctx.createGain();

    sub.type = 'sine';
    sub.frequency.setValueAtTime(freq, start);

    cello.type = 'triangle';
    cello.frequency.setValueAtTime(freq * 2, start);
    cello.detune.setValueAtTime(-3, start);
    celloGain.gain.value = 0.24;

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(240, start);
    lp.Q.value = 0.7;

    const attack = 0.16;
    const release = 0.95;
    const sustainEnd = Math.max(start + attack + 0.1, start + dur - release);

    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(peakGain, start + attack);
    g.gain.setValueAtTime(peakGain * 0.78, sustainEnd);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    sub.connect(lp);
    cello.connect(celloGain);
    celloGain.connect(lp);
    lp.connect(g);
    g.connect(this.bgmInput);

    const stopAt = start + dur + 0.08;
    sub.start(start);
    cello.start(start);
    sub.stop(stopAt);
    cello.stop(stopAt);
  }

  /** Ghostly ethereal cathedral choir whispers built with sweeping vowel formant filters */
  private playChoirSwell(
    freqs: number[],
    start: number,
    dur: number,
    peakGain: number,
    vowel: 'oo' | 'ah' | 'eh'
  ) {
    if (!this.ctx || !this.bgmInput) return;
    const ctx = this.ctx;

    const bus = ctx.createGain();
    const attack = Math.min(1.6, dur * 0.34);
    const release = Math.min(2.2, dur * 0.42);
    const sustainEnd = Math.max(start + attack + 0.2, start + dur - release);

    bus.gain.setValueAtTime(0.0001, start);
    bus.gain.linearRampToValueAtTime(peakGain, start + attack);
    bus.gain.setValueAtTime(peakGain * 0.72, sustainEnd);
    bus.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    // Dual vowel formant frequencies for uncanny whispered choir sheen
    const formants =
      vowel === 'ah'
        ? { f1: 680, f2: 1180 }
        : vowel === 'eh'
        ? { f1: 520, f2: 1580 }
        : { f1: 320, f2: 780 };

    const bp1 = ctx.createBiquadFilter();
    bp1.type = 'bandpass';
    bp1.Q.value = 3.2;
    bp1.frequency.setValueAtTime(formants.f1 * 0.9, start);
    bp1.frequency.linearRampToValueAtTime(formants.f1 * 1.12, start + dur * 0.5);
    bp1.frequency.linearRampToValueAtTime(formants.f1 * 0.94, start + dur);

    const bp2 = ctx.createBiquadFilter();
    bp2.type = 'bandpass';
    bp2.Q.value = 3.8;
    bp2.frequency.setValueAtTime(formants.f2 * 1.05, start);
    bp2.frequency.linearRampToValueAtTime(formants.f2 * 0.92, start + dur);

    const mix = ctx.createGain();
    const f1g = ctx.createGain();
    const f2g = ctx.createGain();
    f1g.gain.value = 0.72;
    f2g.gain.value = 0.34;

    const oscs: OscillatorNode[] = [];
    const perNote = 0.55 / Math.max(1, freqs.length);
    freqs.forEach((f, idx) => {
      const o = ctx.createOscillator();
      const og = ctx.createGain();
      o.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
      o.frequency.setValueAtTime(f, start);
      o.detune.setValueAtTime((idx - 1) * 7.5 + (this.hallucinationRequested ? 6 : 0), start);
      og.gain.value = perNote;
      o.connect(og);
      og.connect(mix);
      oscs.push(o);
    });

    // Breathy airy whisper texture blended subtly into the choir
    const noiseLen = Math.floor(ctx.sampleRate * Math.min(dur, 4.5));
    const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
    const nd = noiseBuf.getChannelData(0);
    let smooth = 0;
    for (let i = 0; i < noiseLen; i++) {
      const white = Math.random() * 2 - 1;
      smooth = smooth * 0.65 + white * 0.35;
      nd[i] = smooth;
    }
    const whisperSrc = ctx.createBufferSource();
    whisperSrc.buffer = noiseBuf;
    whisperSrc.loop = true;
    const wg = ctx.createGain();
    wg.gain.value = 0.14;
    whisperSrc.connect(wg);
    wg.connect(mix);

    mix.connect(bp1);
    mix.connect(bp2);
    bp1.connect(f1g);
    bp2.connect(f2g);
    f1g.connect(bus);
    f2g.connect(bus);

    const panner =
      typeof ctx.createStereoPanner === 'function' ? ctx.createStereoPanner() : null;
    if (panner) {
      const drift = Math.random() < 0.5 ? -0.45 : 0.45;
      panner.pan.setValueAtTime(drift, start);
      panner.pan.linearRampToValueAtTime(-drift, start + dur);
      bus.connect(panner);
      panner.connect(this.bgmInput);
    } else {
      bus.connect(this.bgmInput);
    }

    const stopAt = start + dur + 0.1;
    oscs.forEach((o) => {
      o.start(start);
      o.stop(stopAt);
    });
    whisperSrc.start(start);
    whisperSrc.stop(stopAt);
  }

  /**
   * Theme 2 — "Dark Yandere Obsession (หลอนคลั่งรักดาร์กๆ)":
   * - Detuned antique music box playing a hypnotic dissonant minor / tritone loop
   * - Deep sub-bass heartbeat pulse ("lub-dub")
   * - Eerie high-pitched bowed-glass / tritone drone shrouded in heavy reverb
   */
  private startYandereThemeLoop(withFadeIn = true) {
    const ctx = this.ensureContext();
    if (!ctx || !this.yandereInput || !this.bgmMasterGain) return;

    const now = ctx.currentTime;
    const targetGain = this.muted ? 0 : this.getTargetBgmGain();

    if (withFadeIn) {
      this.bgmMasterGain.gain.cancelScheduledValues(now);
      this.bgmMasterGain.gain.setValueAtTime(0.0001, now);
      this.bgmMasterGain.gain.linearRampToValueAtTime(Math.max(0.0001, targetGain), now + 1.8);
    } else {
      this.bgmMasterGain.gain.cancelScheduledValues(now);
      this.bgmMasterGain.gain.setTargetAtTime(targetGain, now, 0.08);
    }

    this.startYandereEerieDrone();

    if (this.isYandereRunning) return;
    this.isYandereRunning = true;
    this.yandereStep = 0;

    // 8-bar twisted obsessive loop (4 quarter-pulse subdivisions per bar, ~64 BPM dread pulse)
    // Key: D minor twisted with tritones (G#/Ab) and minor-second rubs (Eb vs D, C# vs D)
    const bars: Array<{
      heartFreq: number;
      intensity: number;
      mel: Record<number, number>;
      dissonance?: Record<number, number>;
      stutter?: number;
    }> = [
      // Bar 0: D -> Ab (cold creeping tritone awakening)
      {
        heartFreq: 51.91,
        intensity: 0.78,
        mel: { 0: 587.33, 2: 622.25, 3: 830.61 }, // D5, Eb5, Ab5 (tritone!)
        dissonance: { 2: 587.33 }, // Eb5 grinding on D5
      },
      // Bar 1: F -> E -> C# (sickly sweet broken lullaby)
      {
        heartFreq: 49.0,
        intensity: 0.82,
        mel: { 0: 698.46, 1: 659.25, 2: 554.37, 3: 587.33 }, // F5, E5, C#5, D5
        stutter: 2,
      },
      // Bar 2: Bb -> Ab (spiraling paranoia)
      {
        heartFreq: 46.25,
        intensity: 0.86,
        mel: { 0: 932.33, 2: 830.61, 3: 622.25 }, // Bb5, Ab5, Eb5
        dissonance: { 0: 830.61 },
      },
      // Bar 3: A -> Eb (sharp obsessive tritone catch)
      {
        heartFreq: 43.65,
        intensity: 0.9,
        mel: { 0: 880.0, 2: 622.25, 3: 554.37 }, // A5, Eb5 (tritone!), C#5
        stutter: 0,
      },
      // Bar 4: D -> F# -> G# (uncanny smile / yandere break)
      {
        heartFreq: 51.91,
        intensity: 0.95,
        mel: { 0: 587.33, 1: 739.99, 2: 830.61, 3: 880.0 },
        dissonance: { 2: 587.33 },
      },
      // Bar 5: Eb -> D -> C# (suffocating whisper chase)
      {
        heartFreq: 55.0,
        intensity: 1.0,
        mel: { 0: 1244.51, 1: 1174.66, 2: 1108.73, 3: 830.61 }, // Eb6, D6, C#6, Ab5
        stutter: 1,
      },
      // Bar 6: G# -> A -> Eb (unhinged climax music box spin)
      {
        heartFreq: 49.0,
        intensity: 1.0,
        mel: { 0: 830.61, 1: 880.0, 2: 622.25, 3: 587.33 },
        dissonance: { 0: 622.25, 2: 587.33 },
      },
      // Bar 7: C# -> D (eerie hollow smile before repeating forever)
      {
        heartFreq: 43.65,
        intensity: 0.85,
        mel: { 0: 554.37, 2: 587.33 },
        dissonance: { 2: 830.61 }, // haunting tritone tail
        stutter: 2,
      },
    ];

    const triggerYandereTick = () => {
      if (!this.isYandereRunning || !this.ctx || !this.yandereInput) return;

      const tickNow = this.ctx.currentTime;
      const barIdx = Math.floor(this.yandereStep / 4) % bars.length;
      const beat = this.yandereStep % 4;
      const bar = bars[barIdx];

      const baseStepMs = 465; // Hypnotic slow creeping tempo (~64 BPM heartbeat)
      // Subtle unsettling mechanical drag on beats 2 & 3
      const unevenDrag = beat === 2 ? 26 : beat === 3 ? -14 : 0;
      const nextDelayMs = baseStepMs + unevenDrag;

      if (!this.muted && this.bgmVolumePercent > 0) {
        // 1. Deep sub-bass Heartbeat Pulse ("lub - dub")
        if (beat === 0) {
          this.playYandereHeartbeatPulse(bar.heartFreq, tickNow, bar.intensity);
        } else if (beat === 2 && bar.intensity >= 0.9) {
          // Faint anxious double-thump during climax bars
          this.playYandereHeartbeatPulse(bar.heartFreq * 0.94, tickNow, bar.intensity * 0.62);
        }

        // 2. Detuned antique music box dissonant melody
        const melFreq = bar.mel[beat];
        if (melFreq) {
          const pan = Math.sin(this.yandereStep * 0.72) * 0.62;
          this.playYandereMusicBoxNote(
            melFreq,
            tickNow,
            2.6,
            0.22 * (0.85 + bar.intensity * 0.2),
            pan,
            true
          );

          // Broken clockwork stutter echo (like a warped gear slipping back a half-turn)
          if (bar.stutter === beat) {
            this.playYandereMusicBoxNote(
              melFreq * 0.985, // noticeably flat sour repeat
              tickNow + 0.23,
              2.1,
              0.115,
              -pan,
              true
            );
          }
        }

        // 3. Grinding tritone / minor-second shadow chime underneath
        const dissFreq = bar.dissonance?.[beat];
        if (dissFreq) {
          this.playYandereMusicBoxNote(
            dissFreq,
            tickNow + 0.045,
            3.1,
            0.115,
            -Math.sin(this.yandereStep * 0.55) * 0.55,
            true
          );
        }
      }

      this.yandereStep = (this.yandereStep + 1) % (bars.length * 4);
      this.yandereTimer = window.setTimeout(triggerYandereTick, nextDelayMs);
    };

    triggerYandereTick();
  }

  private stopYandereLoop() {
    this.isYandereRunning = false;
    if (this.yandereTimer !== null) {
      window.clearTimeout(this.yandereTimer);
      this.yandereTimer = null;
    }
    this.stopYandereEerieDrone();
  }

  /** Deep ominous sub-bass heartbeat ("lub-dub") pulsing in the dark */
  private playYandereHeartbeatPulse(baseFreq: number, start: number, intensity = 0.85) {
    if (!this.ctx || !this.yandereInput) return;
    const ctx = this.ctx;

    const beats = [
      { offset: 0, startF: baseFreq * 1.48, endF: Math.max(28, baseFreq * 0.68), peak: 0.44 * intensity, dur: 0.28 },
      { offset: 0.255, startF: baseFreq * 1.24, endF: Math.max(26, baseFreq * 0.6), peak: 0.31 * intensity, dur: 0.24 },
    ];

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(145, start);
    lp.Q.value = 0.85;
    lp.connect(this.yandereInput);

    beats.forEach((b) => {
      const t = start + b.offset;
      const osc = ctx.createOscillator();
      const body = ctx.createOscillator();
      const bg = ctx.createGain();
      const g = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(b.startF, t);
      osc.frequency.exponentialRampToValueAtTime(b.endF, t + b.dur * 0.85);

      body.type = 'triangle';
      body.frequency.setValueAtTime(b.startF * 1.5, t);
      body.frequency.exponentialRampToValueAtTime(b.endF * 1.2, t + b.dur * 0.7);
      bg.gain.value = 0.22;

      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(b.peak, t + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, t + b.dur);

      osc.connect(g);
      body.connect(bg);
      bg.connect(g);
      g.connect(lp);

      osc.start(t);
      body.start(t);
      osc.stop(t + b.dur + 0.04);
      body.stop(t + b.dur + 0.04);
    });
  }

  /** Heavily detuned broken music box chime for Dark Yandere Obsession */
  private playYandereMusicBoxNote(
    freq: number,
    start: number,
    dur: number,
    peakGain: number,
    panValue = 0,
    extraDrift = false
  ) {
    if (!this.ctx || !this.yandereInput) return;
    const ctx = this.ctx;

    const drift = (Math.random() * 2 - 1) * (extraDrift ? 28 : 14);
    const fund = ctx.createOscillator();
    const bell = ctx.createOscillator();
    const tine = ctx.createOscillator();

    const bellG = ctx.createGain();
    const tineG = ctx.createGain();
    const env = ctx.createGain();

    // Sour antique winding-down pitch droop
    fund.type = 'sine';
    fund.frequency.setValueAtTime(freq, start);
    fund.detune.setValueAtTime(drift, start);
    fund.detune.linearRampToValueAtTime(drift - 24, start + dur);

    // Unsettling slightly off-harmonic metallic bell partial
    bell.type = 'sine';
    bell.frequency.setValueAtTime(freq * 2.756, start);
    bell.detune.setValueAtTime(-drift * 1.15, start);
    bellG.gain.setValueAtTime(0.0001, start);
    bellG.gain.linearRampToValueAtTime(0.28, start + 0.007);
    bellG.gain.exponentialRampToValueAtTime(0.0001, start + Math.min(dur * 0.55, 1.5));

    // Tiny glassy attack tick
    tine.type = 'triangle';
    tine.frequency.setValueAtTime(freq * 3.98, start);
    tineG.gain.setValueAtTime(0.0001, start);
    tineG.gain.linearRampToValueAtTime(0.14, start + 0.003);
    tineG.gain.exponentialRampToValueAtTime(0.0001, start + 0.16);

    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(peakGain, start + 0.01);
    env.gain.exponentialRampToValueAtTime(peakGain * 0.36, start + 0.28);
    env.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    fund.connect(env);
    bell.connect(bellG);
    bellG.connect(env);
    tine.connect(tineG);
    tineG.connect(env);

    const panner =
      typeof ctx.createStereoPanner === 'function' ? ctx.createStereoPanner() : null;
    if (panner) {
      panner.pan.value = Math.max(-0.9, Math.min(0.9, panValue));
      env.connect(panner);
      panner.connect(this.yandereInput);
    } else {
      env.connect(this.yandereInput);
    }

    const stopAt = start + dur + 0.08;
    fund.start(start);
    bell.start(start);
    tine.start(start);
    fund.stop(stopAt);
    bell.stop(stopAt);
    tine.stop(stopAt);
  }

  /** Continuous eerie high-pitched tritone bowed-glass drone haunting the background */
  private startYandereEerieDrone() {
    const ctx = this.ctx;
    if (!ctx || !this.yandereInput || this.yandereDroneGain) return;
    const now = ctx.currentTime;

    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.0001, now);
    bus.gain.linearRampToValueAtTime(0.085, now + 2.2);
    bus.connect(this.yandereInput);
    this.yandereDroneGain = bus;

    // Bowed glass / horror violin high tritone pair (D5 + beating D5 + ghostly Ab5)
    const freqs = [
      { f: 587.33, detune: -6, gain: 0.38, type: 'sine' as OscillatorType },
      { f: 587.33, detune: 8, gain: 0.32, type: 'triangle' as OscillatorType },
      { f: 830.61, detune: -4, gain: 0.24, type: 'sine' as OscillatorType }, // tritone Ab5!
      { f: 1174.66, detune: 11, gain: 0.14, type: 'sine' as OscillatorType }, // fragile ghostly D6
    ];

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 1.6;
    bp.frequency.setValueAtTime(920, now);

    // Slow haunting pitch/filter breathe LFO
    const filterLfo = ctx.createOscillator();
    const filterLfoGain = ctx.createGain();
    filterLfo.frequency.value = 0.16;
    filterLfoGain.gain.value = 380;
    filterLfo.connect(filterLfoGain);
    filterLfoGain.connect(bp.frequency);

    const driftLfo = ctx.createOscillator();
    const driftLfoGain = ctx.createGain();
    driftLfo.frequency.value = 0.23;
    driftLfoGain.gain.value = 9.5;
    driftLfo.connect(driftLfoGain);

    const nodes: AudioScheduledSourceNode[] = [filterLfo, driftLfo];

    freqs.forEach((cfg) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = cfg.type;
      o.frequency.setValueAtTime(cfg.f, now);
      o.detune.setValueAtTime(cfg.detune, now);
      driftLfoGain.connect(o.detune);
      g.gain.value = cfg.gain;
      o.connect(g);
      g.connect(bp);
      o.start(now);
      nodes.push(o);
    });

    // Subtle cold wind/bow scrape air whisper woven into the high drone
    const len = Math.floor(ctx.sampleRate * 3.5);
    const nBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const nd = nBuf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      last = last * 0.6 + w * 0.4;
      nd[i] = last;
    }
    const air = ctx.createBufferSource();
    air.buffer = nBuf;
    air.loop = true;
    const airHp = ctx.createBiquadFilter();
    airHp.type = 'bandpass';
    airHp.frequency.setValueAtTime(1480, now);
    airHp.Q.value = 2.8;
    const airG = ctx.createGain();
    airG.gain.value = 0.16;
    air.connect(airHp);
    airHp.connect(airG);
    airG.connect(bus);
    air.start(now);
    nodes.push(air);

    bp.connect(bus);
    filterLfo.start(now);
    driftLfo.start(now);

    this.yandereDroneNodes = nodes;
  }

  private stopYandereEerieDrone() {
    const ctx = this.ctx;
    const g = this.yandereDroneGain;
    const nodes = this.yandereDroneNodes;
    this.yandereDroneGain = null;
    this.yandereDroneNodes = [];
    if (ctx && g) {
      const now = ctx.currentTime;
      g.gain.cancelScheduledValues(now);
      g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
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
      }, 1000);
    }
  }

  public startMusic() {
    if (this.muted) return;
    this.startActiveThemeWithFade(true);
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
    this.stopWaltzLoop();
    this.stopYandereLoop();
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

  // Main BGM uses the cavernous slowed+reverb 3/4 Dark Gothic Waltz Music Box loop above.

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
