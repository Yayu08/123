const AUDIO_MUTE_STORAGE_KEY = 'blood_lumenflower_muted_v1';

export type MusicTheme = 'cell_yharnam' | 'cathedral' | 'cainhurst' | 'tension';

class AudioController {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private cityPopGain: GainNode | null = null;
  private cityPopInput: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private isAmbientRunning = false;
  private isCityPopRunning = false;
  private isBgmRunning = false;
  private activeTheme: MusicTheme = 'cell_yharnam';
  private themeTimer: number | null = null;
  private themeFadeOffTimer: number | null = null;
  private themeStep = 0;
  private hallucinationRequested = false;
  private cityPopTimer: number | null = null;
  private cityPopStep = 0;
  private cityPopFadeOffTimer: number | null = null;
  private bellTimer: number | null = null;
  private vinylSource: AudioBufferSourceNode | null = null;
  private volume = 0.42;
  private muted = false;
  private insightMurmurActive = false;
  private insightMurmurGain: GainNode | null = null;
  private insightMurmurNodes: Array<AudioScheduledSourceNode> = [];

  constructor() {
    try {
      const savedMute = localStorage.getItem(AUDIO_MUTE_STORAGE_KEY);
      if (savedMute === 'true') {
        this.muted = true;
      }
    } catch {
      // Ignore storage access errors
    }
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

      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.value = this.hallucinationRequested ? 0.03 : 0.42;
      this.ambientGain.connect(this.masterGain);

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = this.hallucinationRequested ? 0.0001 : 0.36;
      this.bgmGain.connect(this.masterGain);

      this.cityPopGain = this.ctx.createGain();
      this.cityPopGain.gain.value = 0.0001;
      this.cityPopGain.connect(this.masterGain);

      this.initCityPopChain(this.ctx);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.72;
      this.sfxGain.connect(this.masterGain);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /** Build warm vintage vinyl Slowed + Reverb signal chain (no vocals) */
  private initCityPopChain(ctx: AudioContext) {
    if (!this.cityPopGain || this.cityPopInput) return;

    const input = ctx.createGain();
    input.gain.value = 1;
    this.cityPopInput = input;

    // Warm low-pass filter to emulate slowed tape / vinyl played in a cavernous hall
    const warmFilter = ctx.createBiquadFilter();
    warmFilter.type = 'lowpass';
    warmFilter.frequency.value = 1080;
    warmFilter.Q.value = 0.85;

    // Slight low-shelf warmth
    const warmShelf = ctx.createBiquadFilter();
    warmShelf.type = 'lowshelf';
    warmShelf.frequency.value = 210;
    warmShelf.gain.value = 3.2;

    // Gentle dry path
    const dryGain = ctx.createGain();
    dryGain.gain.value = 0.42;

    // Lush long cathedral convolution reverb (synthesized stereo IR, ~4.2s decay)
    const reverbLen = Math.floor(ctx.sampleRate * 4.2);
    const irBuffer = ctx.createBuffer(2, reverbLen, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const chData = irBuffer.getChannelData(ch);
      let smooth = 0;
      for (let i = 0; i < reverbLen; i++) {
        const t = i / reverbLen;
        const earlyBoost = i < ctx.sampleRate * 0.08 ? 1.25 : 1.0;
        const env = Math.pow(1 - t, 2.35) * earlyBoost;
        const white = (Math.random() * 2 - 1) * env;
        // Soften high tail inside IR for lush dark velvet hall reverb
        smooth = smooth * 0.72 + white * 0.28;
        chData[i] = smooth * 0.95;
      }
    }
    const convolver = ctx.createConvolver();
    convolver.buffer = irBuffer;

    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.72;

    input.connect(warmFilter);
    warmFilter.connect(warmShelf);

    warmShelf.connect(dryGain);
    dryGain.connect(this.cityPopGain);

    warmShelf.connect(convolver);
    convolver.connect(wetGain);
    wetGain.connect(this.cityPopGain);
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

  public setMusicTheme(theme: MusicTheme) {
    if (this.activeTheme === theme && this.isBgmRunning) return;
    this.activeTheme = theme;
    this.themeStep = 0;

    if (this.muted || this.hallucinationRequested) return;
    if (!this.ctx || this.ctx.state === 'suspended') return;

    this.restartThemeLoop();
  }

  public setVolume(val: number) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.muted ? 0 : this.volume,
        this.ctx.currentTime,
        0.08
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
      this.masterGain.gain.setTargetAtTime(
        this.muted ? 0 : this.volume,
        ctx.currentTime,
        0.08
      );
    }
    if (!this.muted) {
      this.startMusic();
      if (this.hallucinationRequested) {
        this.applyHallucinationCrossfade(true);
      } else {
        this.restartThemeLoop();
      }
      this.playClick();
    }
    return this.muted;
  }

  public unlockAndStartAmbience() {
    if (this.muted) return;
    this.startMusic();
    if (this.hallucinationRequested) {
      this.applyHallucinationCrossfade(true);
    } else {
      this.restartThemeLoop();
    }
  }

  /**
   * Automatically crossfades between Bloodborne-inspired thematic music and low-volume
   * slowed + reverb instrumental 80s City Pop (strictly mutual exclusion, zero overlap).
   */
  public setHallucinationMode(active: boolean) {
    if (this.hallucinationRequested === active) {
      if (active && !this.muted && this.ctx && !this.isCityPopRunning) {
        this.applyHallucinationCrossfade(true);
      }
      return;
    }
    this.hallucinationRequested = active;
    if (this.muted) return;
    if (!this.ctx || this.ctx.state === 'suspended') {
      // Will engage seamlessly once user interacts / unlocks AudioContext
      return;
    }
    this.applyHallucinationCrossfade(active);
  }

  private applyHallucinationCrossfade(active: boolean) {
    const ctx = this.ensureContext();
    if (!ctx || !this.ambientGain || !this.bgmGain || !this.cityPopGain) return;
    const now = ctx.currentTime;

    if (this.cityPopFadeOffTimer !== null) {
      window.clearTimeout(this.cityPopFadeOffTimer);
      this.cityPopFadeOffTimer = null;
    }
    if (this.themeFadeOffTimer !== null) {
      window.clearTimeout(this.themeFadeOffTimer);
      this.themeFadeOffTimer = null;
    }

    if (active) {
      if (!this.isCityPopRunning) {
        this.startCityPopLoop();
      }
      // Fade Bloodborne music & normal ambient down to silence BEFORE City Pop takes over
      this.ambientGain.gain.cancelScheduledValues(now);
      this.ambientGain.gain.setTargetAtTime(0.02, now, 1.15);

      this.bgmGain.gain.cancelScheduledValues(now);
      this.bgmGain.gain.setTargetAtTime(0.0001, now, 1.05);

      this.cityPopGain.gain.cancelScheduledValues(now);
      this.cityPopGain.gain.setTargetAtTime(0.16, now, 1.6);

      this.themeFadeOffTimer = window.setTimeout(() => {
        if (this.hallucinationRequested) {
          this.stopThemeLoop();
        }
      }, 4200);
    } else {
      // Fade City Pop smoothly down to silence, then bring back active Bloodborne theme
      this.cityPopGain.gain.cancelScheduledValues(now);
      this.cityPopGain.gain.setTargetAtTime(0.0001, now, 1.1);

      this.ambientGain.gain.cancelScheduledValues(now);
      this.ambientGain.gain.setTargetAtTime(0.42, now, 1.35);

      if (!this.isBgmRunning) {
        this.restartThemeLoop();
      }
      this.bgmGain.gain.cancelScheduledValues(now);
      this.bgmGain.gain.setTargetAtTime(0.36, now, 1.5);

      this.cityPopFadeOffTimer = window.setTimeout(() => {
        if (!this.hallucinationRequested) {
          this.stopCityPopLoop();
        }
      }, 4800);
    }
  }

  private startCityPopLoop() {
    const ctx = this.ensureContext();
    if (!ctx || !this.cityPopInput || this.isCityPopRunning) return;
    this.isCityPopRunning = true;
    this.cityPopStep = 0;

    // Gentle vintage vinyl warmth / dust crackle (ultra subtle)
    if (!this.vinylSource) {
      const len = ctx.sampleRate * 5;
      const vinylBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = vinylBuf.getChannelData(0);
      let hiss = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        hiss = hiss * 0.88 + white * 0.12;
        const crackle = Math.random() < 0.00045 ? (Math.random() * 2 - 1) * 0.42 : 0;
        data[i] = hiss * 0.032 + crackle * 0.14;
      }
      const vSrc = ctx.createBufferSource();
      vSrc.buffer = vinylBuf;
      vSrc.loop = true;

      const vFilter = ctx.createBiquadFilter();
      vFilter.type = 'bandpass';
      vFilter.frequency.value = 1850;
      vFilter.Q.value = 0.7;

      const vGain = ctx.createGain();
      vGain.gain.value = 0.16;

      vSrc.connect(vFilter);
      vFilter.connect(vGain);
      vGain.connect(this.cityPopInput);
      vSrc.start(ctx.currentTime);
      this.vinylSource = vSrc;
    }

    // Deeper Slowed 80s Japanese City Pop (60 BPM -> eighth note = 500ms)
    // Pitch-shifted down -5 semitones for warmer, deeper, dreamlike vinyl drift
    const pitchShift = Math.pow(2, -5 / 12);
    const stepMs = 500; // 60 BPM eighth notes

    // Classic bittersweet IVmaj7 -> III7 -> vim7 -> Vm7/I7 turnaround (8 bars of 8 eighth steps = 64 steps)
    // Stored as standard concert Hz, scaled by pitchShift inside note triggers
    const chords: Array<{ bass: number; tones: number[]; mel: Record<number, number> }> = [
      // Bar 0: Bbmaj7
      {
        bass: 116.54,
        tones: [220.0, 261.63, 293.66, 349.23],
        mel: { 0: 523.25, 3: 587.33, 5: 523.25 },
      },
      // Bar 1: Am7 (yearning)
      {
        bass: 110.0,
        tones: [196.0, 246.94, 261.63, 329.63],
        mel: { 1: 493.88, 4: 440.0, 6: 392.0 },
      },
      // Bar 2: Gm9 (nostalgic drift)
      {
        bass: 98.0,
        tones: [174.61, 220.0, 233.08, 293.66],
        mel: { 0: 440.0, 2: 466.16, 5: 392.0, 7: 349.23 },
      },
      // Bar 3: Fmaj9 (warm midnight glow)
      {
        bass: 87.31,
        tones: [164.81, 196.0, 220.0, 261.63],
        mel: { 0: 329.63, 3: 392.0, 6: 440.0 },
      },
      // Bar 4: Bbmaj7 -> bit brighter lift
      {
        bass: 116.54,
        tones: [220.0, 261.63, 329.63, 392.0],
        mel: { 0: 587.33, 3: 659.25, 6: 587.33 },
      },
      // Bar 5: A7(b13) bittersweet pull
      {
        bass: 110.0,
        tones: [196.0, 277.18, 329.63, 349.23],
        mel: { 1: 523.25, 4: 493.88, 6: 440.0 },
      },
      // Bar 6: Dm9
      {
        bass: 73.42,
        tones: [174.61, 220.0, 261.63, 329.63],
        mel: { 0: 440.0, 3: 523.25, 5: 440.0, 7: 392.0 },
      },
      // Bar 7: C9sus4 (soft floating suspension)
      {
        bass: 65.41,
        tones: [174.61, 196.0, 233.08, 293.66],
        mel: { 0: 392.0, 4: 349.23 },
      },
    ];

    const triggerTick = () => {
      if (!this.isCityPopRunning || !this.ctx || !this.cityPopInput) return;
      const now = this.ctx.currentTime;
      const barIdx = Math.floor(this.cityPopStep / 8) % chords.length;
      const stepInBar = this.cityPopStep % 8;
      const chord = chords[barIdx];

      if (!this.muted) {
        // 1. Warm dreamy synth pad chord on downbeat (longer bloom for 60 BPM)
        if (stepInBar === 0) {
          this.playCityPopPad(chord.tones, pitchShift, now, 4.35);
          // Soft Rhodes chord stab on beat 1
          this.playCityPopElectricPianoChord(chord.tones, pitchShift, now, 2.85, 0.085);
        }
        // Gentle Rhodes rhythmic comping echo on the "and" of beat 2 & beat 4
        if (stepInBar === 3) {
          this.playCityPopElectricPianoChord(chord.tones, pitchShift, now, 1.65, 0.048);
        }
        if (stepInBar === 6) {
          this.playCityPopElectricPianoChord(chord.tones, pitchShift, now, 1.35, 0.036);
        }

        // 2. Melancholic instrumental Electric Piano lead note (no vocals)
        const melFreq = chord.mel[stepInBar];
        if (melFreq) {
          this.playCityPopElectricPianoNote(melFreq * pitchShift, now, 2.25, 0.078);
        }

        // 3. Slowed 80s analog bassline groove (beats 1, 2.5, 4 with warm octave bounce)
        if (stepInBar === 0) {
          this.playCityPopBass(chord.bass * pitchShift, now, 1.05, 0.145);
        } else if (stepInBar === 3) {
          this.playCityPopBass(chord.bass * pitchShift * 1.5, now, 0.42, 0.085);
        } else if (stepInBar === 4) {
          this.playCityPopBass(chord.bass * pitchShift, now, 0.8, 0.12);
        } else if (stepInBar === 7) {
          this.playCityPopBass(chord.bass * pitchShift * 2, now, 0.36, 0.07);
        }

        // 4. Ultra-muffled distant brushed percussion (heard through stone walls)
        if (stepInBar === 0 || stepInBar === 4) {
          this.playCityPopSoftKick(now, 0.095);
        }
        if (stepInBar === 2 || stepInBar === 6) {
          this.playCityPopSoftBrush(now, 0.038);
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
    if (this.vinylSource) {
      try {
        this.vinylSource.stop();
      } catch {
        // Ignore if already stopped
      }
      this.vinylSource = null;
    }
  }

  private playCityPopPad(freqs: number[], pitchShift: number, now: number, dur: number) {
    if (!this.ctx || !this.cityPopInput) return;
    const ctx = this.ctx;

    // Shared slow Vintage Tape Wow LFO gently warping the entire pad chord
    const wowLfo = ctx.createOscillator();
    const wowDepth = ctx.createGain();
    wowLfo.type = 'sine';
    wowLfo.frequency.value = 0.34;
    wowDepth.gain.value = 11.5; // ±11.5 cents warped vinyl drift
    wowLfo.connect(wowDepth);

    // Subtle faster Flutter LFO
    const flutterLfo = ctx.createOscillator();
    const flutterDepth = ctx.createGain();
    flutterLfo.type = 'sine';
    flutterLfo.frequency.value = 3.1;
    flutterDepth.gain.value = 2.6;
    flutterLfo.connect(flutterDepth);

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f * pitchShift, now);
      // Warm vinyl chorus detune
      osc.detune.setValueAtTime((idx % 2 === 0 ? -5.5 : 5.5) + (Math.random() - 0.5) * 2, now);
      wowDepth.connect(osc.detune);
      flutterDepth.connect(osc.detune);

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.024, now + 1.05);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc.connect(g);
      g.connect(this.cityPopInput!);
      osc.start(now);
      osc.stop(now + dur + 0.08);
    });

    wowLfo.start(now);
    flutterLfo.start(now);
    wowLfo.stop(now + dur + 0.08);
    flutterLfo.stop(now + dur + 0.08);
  }

  private playCityPopElectricPianoChord(
    freqs: number[],
    pitchShift: number,
    now: number,
    dur: number,
    peakGain: number
  ) {
    if (!this.ctx || !this.cityPopInput) return;
    freqs.forEach((f, idx) => {
      // Soft slight arpeggio roll for human electric piano touch
      this.playCityPopElectricPianoNote(
        f * pitchShift,
        now + idx * 0.024,
        dur,
        peakGain / freqs.length
      );
    });
  }

  private playCityPopElectricPianoNote(
    freq: number,
    start: number,
    dur: number,
    peakGain: number
  ) {
    if (!this.ctx || !this.cityPopInput) return;
    const ctx = this.ctx;

    // Warm Rhodes-style sine fundamental + soft bell overtone + slight vintage pitch drift
    const osc = ctx.createOscillator();
    const tine = ctx.createOscillator();
    const g = ctx.createGain();
    const tineG = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);
    osc.detune.setValueAtTime((Math.random() - 0.5) * 5, start);

    tine.type = 'sine';
    tine.frequency.setValueAtTime(freq * 2, start);

    // Vintage Tape Wow & Flutter LFOs gently bending pitch like a warped dream vinyl
    const wowLfo = ctx.createOscillator();
    const wowDepth = ctx.createGain();
    wowLfo.type = 'sine';
    wowLfo.frequency.value = 0.42;
    wowDepth.gain.value = 14; // ±14 cents slow dreamy bend
    wowLfo.connect(wowDepth);
    wowDepth.connect(osc.detune);
    wowDepth.connect(tine.detune);

    const flutterLfo = ctx.createOscillator();
    const flutterDepth = ctx.createGain();
    flutterLfo.type = 'sine';
    flutterLfo.frequency.value = 4.2;
    flutterDepth.gain.value = 3.2; // subtle nervous vinyl flutter
    flutterLfo.connect(flutterDepth);
    flutterDepth.connect(osc.detune);
    flutterDepth.connect(tine.detune);

    // Subtle tremolo vibe on electric piano tail
    const trem = ctx.createOscillator();
    const tremDepth = ctx.createGain();
    trem.frequency.value = 2.1;
    tremDepth.gain.value = peakGain * 0.16;
    trem.connect(tremDepth);
    tremDepth.connect(g.gain);

    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(peakGain, start + 0.028);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    tineG.gain.setValueAtTime(peakGain * 0.28, start);
    tineG.gain.exponentialRampToValueAtTime(0.0001, start + Math.min(0.55, dur * 0.42));

    osc.connect(g);
    tine.connect(tineG);
    tineG.connect(this.cityPopInput);
    g.connect(this.cityPopInput);

    osc.start(start);
    tine.start(start);
    wowLfo.start(start);
    flutterLfo.start(start);
    trem.start(start);

    const stopAt = start + dur + 0.06;
    osc.stop(stopAt);
    tine.stop(stopAt);
    wowLfo.stop(stopAt);
    flutterLfo.stop(stopAt);
    trem.stop(stopAt);
  }

  private playCityPopBass(freq: number, start: number, dur: number, peakGain: number) {
    if (!this.ctx || !this.cityPopInput) return;
    const ctx = this.ctx;

    const osc = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const g = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);
    sub.type = 'sine';
    sub.frequency.setValueAtTime(freq * 0.5, start);

    const subG = ctx.createGain();
    subG.gain.value = 0.42;

    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(peakGain, start + 0.032);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc.connect(g);
    sub.connect(subG);
    subG.connect(g);
    g.connect(this.cityPopInput);

    osc.start(start);
    sub.start(start);
    osc.stop(start + dur + 0.05);
    sub.stop(start + dur + 0.05);
  }

  private playCityPopSoftKick(start: number, peakGain: number) {
    if (!this.ctx || !this.cityPopInput) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(88, start);
    osc.frequency.exponentialRampToValueAtTime(34, start + 0.22);

    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(peakGain, start + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, start + 0.28);

    osc.connect(g);
    g.connect(this.cityPopInput);
    osc.start(start);
    osc.stop(start + 0.3);
  }

  private playCityPopSoftBrush(start: number, peakGain: number) {
    if (!this.ctx || !this.cityPopInput) return;
    const ctx = this.ctx;
    const len = Math.floor(ctx.sampleRate * 0.14);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.045));
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.value = 720;
    filt.Q.value = 1.1;

    const g = ctx.createGain();
    g.gain.value = peakGain;

    src.connect(filt);
    filt.connect(g);
    g.connect(this.cityPopInput);
    src.start(start);
  }

  public startMusic() {
    const ctx = this.ensureContext();
    if (!ctx || !this.ambientGain || this.isAmbientRunning) return;
    this.isAmbientRunning = true;

    const now = ctx.currentTime;

    // 1. Deep Gothic Church Organ Drone (D minor chord: D2, A2, F3)
    const organFilter = ctx.createBiquadFilter();
    organFilter.type = 'lowpass';
    organFilter.frequency.value = 310;
    organFilter.Q.value = 1.2;

    const organMix = ctx.createGain();
    organMix.gain.value = 0.085;
    organMix.connect(organFilter);
    organFilter.connect(this.ambientGain);

    // Slow breathing LFO on organ filter cutoff
    const organLfo = ctx.createOscillator();
    const organLfoGain = ctx.createGain();
    organLfo.frequency.value = 0.07;
    organLfoGain.gain.value = 90;
    organLfo.connect(organLfoGain);
    organLfoGain.connect(organFilter.frequency);
    organLfo.start(now);

    const droneNotes: Array<{ freq: number; gain: number; type: OscillatorType; detune: number }> = [
      { freq: 73.42, gain: 0.42, type: 'triangle', detune: -3 }, // D2
      { freq: 73.42, gain: 0.25, type: 'sine', detune: 4 },
      { freq: 110.0, gain: 0.28, type: 'triangle', detune: 2 },  // A2
      { freq: 174.61, gain: 0.14, type: 'sine', detune: -4 },    // F3
    ];

    droneNotes.forEach((n) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = n.type;
      osc.frequency.value = n.freq;
      osc.detune.value = n.detune;
      g.gain.value = n.gain;
      osc.connect(g);
      g.connect(organMix);
      osc.start(now);
    });

    // 2. Cold Yharnam Night Wind (Filtered brown-like noise)
    const bufferSize = ctx.sampleRate * 4;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.025 * white) / 1.025;
      data[i] = lastOut * 2.8;
    }

    const windSource = ctx.createBufferSource();
    windSource.buffer = noiseBuffer;
    windSource.loop = true;

    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 340;
    windFilter.Q.value = 2.4;

    const windLfo = ctx.createOscillator();
    const windLfoGain = ctx.createGain();
    windLfo.frequency.value = 0.09;
    windLfoGain.gain.value = 140;
    windLfo.connect(windLfoGain);
    windLfoGain.connect(windFilter.frequency);
    windLfo.start(now);

    const windGain = ctx.createGain();
    windGain.gain.value = 0.075;

    windSource.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(this.ambientGain);
    windSource.start(now);

    // 3. Soft Distant Cathedral Bell chime every 19-26s
    const scheduleBell = () => {
      if (this.bellTimer !== null) {
        window.clearTimeout(this.bellTimer);
      }
      const delayMs = 18000 + Math.floor(Math.random() * 8000);
      this.bellTimer = window.setTimeout(() => {
        if (!this.muted) {
          this.playDistantCathedralBell(0.055);
        }
        scheduleBell();
      }, delayMs);
    };
    scheduleBell();
  }

  private playDistantCathedralBell(peakGain = 0.065) {
    const ctx = this.ensureContext();
    if (!ctx || !this.ambientGain || this.muted) return;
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
      g.connect(this.ambientGain!);
      osc.start(now);
      osc.stop(now + p.decay + 0.05);
    });
  }

  public stopMusicBox() {}
  public startMusicBox() {
    this.unlockAndStartAmbience();
  }

  public playClick() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.045);

    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.055);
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

  // =========================================================================
  // Bloodborne-Inspired Synthesized Thematic Music Engine (4 Distinct Themes)
  // =========================================================================

  private stopThemeLoop() {
    this.isBgmRunning = false;
    if (this.themeTimer !== null) {
      window.clearTimeout(this.themeTimer);
      this.themeTimer = null;
    }
  }

  private restartThemeLoop() {
    this.stopThemeLoop();
    const ctx = this.ensureContext();
    if (!ctx || !this.bgmGain || this.muted || this.hallucinationRequested) return;
    this.isBgmRunning = true;
    this.themeStep = 0;

    const now = ctx.currentTime;
    this.bgmGain.gain.cancelScheduledValues(now);
    this.bgmGain.gain.setTargetAtTime(0.36, now, 0.9);

    const tick = () => {
      if (!this.isBgmRunning || !this.ctx || !this.bgmGain || this.hallucinationRequested) return;
      const t = this.ctx.currentTime;
      let nextMs = 950;

      if (!this.muted) {
        switch (this.activeTheme) {
          case 'cell_yharnam':
            nextMs = this.playHuntersDreamStep(t, this.themeStep);
            break;
          case 'cathedral':
            nextMs = this.playCathedralWardStep(t, this.themeStep);
            break;
          case 'cainhurst':
            nextMs = this.playCainhurstStep(t, this.themeStep);
            break;
          case 'tension':
            nextMs = this.playTensionStep(t, this.themeStep);
            break;
        }
      } else {
        nextMs = 800;
      }

      this.themeStep += 1;
      this.themeTimer = window.setTimeout(tick, nextMs);
    };

    tick();
  }

  /** Cell & Yharnam: Mournful solo cello & weeping violin (Hunter's Dream feel) */
  private playHuntersDreamStep(now: number, step: number): number {
    const idx = step % 8;
    const bassNotes = [146.83, 146.83, 116.54, 116.54, 98.0, 98.0, 110.0, 110.0]; // Dm - Bb - Gm - A
    const violinNotes = [440.0, 523.25, 466.16, 392.0, 349.23, 392.0, 440.0, 329.63];

    if (idx % 2 === 0) {
      this.playBowedString(bassNotes[idx], now, 2.55, 0.14, 460, 'sawtooth', 0.45);
    }
    this.playBowedString(violinNotes[idx], now + 0.08, 1.45, 0.085, 1380, 'triangle', 4.6);
    return 1180;
  }

  /** Cathedral & Alfred's Altar: Deep solemn pipe organ chords (Cathedral Ward feel) */
  private playCathedralWardStep(now: number, step: number): number {
    const idx = step % 4;
    const chords = [
      [87.31, 130.81, 174.61, 207.65], // Fm
      [69.3, 138.59, 174.61, 220.0],   // Db
      [77.78, 155.56, 185.0, 233.08],  // Eb/Bb dark
      [65.41, 130.81, 164.81, 196.0],  // C
    ];
    this.playSacredOrganChord(chords[idx], now, 3.1, 0.078);
    return 2650;
  }

  /** Cainhurst Castle & Throne: Icy harpsichord arpeggios & cold strings */
  private playCainhurstStep(now: number, step: number): number {
    const idx = step % 16;
    const arp = [
      293.66, 349.23, 440.0, 587.33,
      277.18, 349.23, 440.0, 554.37,
      261.63, 329.63, 392.0, 523.25,
      246.94, 293.66, 369.99, 493.88,
    ];
    this.playHarpsichordPluck(arp[idx], now, 0.85, 0.075);
    if (idx % 4 === 0) {
      const highPad = [587.33, 554.37, 523.25, 493.88][Math.floor(idx / 4)];
      this.playBowedString(highPad * 0.5, now, 2.25, 0.055, 920, 'triangle', 3.4);
    }
    return 440;
  }

  /** Combat Clash & QTE Danger: Driving war drums & tense tremolo strings */
  private playTensionStep(now: number, step: number): number {
    const idx = step % 8;
    // Deep timpani / war drum heartbeat pattern
    if (idx === 0 || idx === 3 || idx === 6) {
      this.playWarDrumHit(now, idx === 0 ? 0.24 : 0.17, idx === 0 ? 78 : 64);
    }
    if (idx === 2 || idx === 5) {
      this.playWarDrumHit(now, 0.1, 96);
    }
    // Sharp dissonant tremolo minor-second string sting
    const stings = [146.83, 155.56, 146.83, 138.59, 146.83, 155.56, 164.81, 155.56];
    this.playBowedString(stings[idx] * 2, now, 0.28, 0.09, 1850, 'sawtooth', 7.2);
    return 290;
  }

  private playBowedString(
    freq: number,
    start: number,
    dur: number,
    peakGain: number,
    cutoff: number,
    type: OscillatorType,
    vibratoHz: number
  ) {
    if (!this.ctx || !this.bgmGain) return;
    const ctx = this.ctx;

    const osc = ctx.createOscillator();
    const vib = ctx.createOscillator();
    const vibG = ctx.createGain();
    const filt = ctx.createBiquadFilter();
    const g = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);

    vib.type = 'sine';
    vib.frequency.value = vibratoHz;
    vibG.gain.value = 6.5;
    vib.connect(vibG);
    vibG.connect(osc.detune);

    filt.type = 'lowpass';
    filt.frequency.value = cutoff;
    filt.Q.value = 1.1;

    const attack = Math.min(0.45, dur * 0.28);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(peakGain, start + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc.connect(filt);
    filt.connect(g);
    g.connect(this.bgmGain);

    osc.start(start);
    vib.start(start);
    osc.stop(start + dur + 0.06);
    vib.stop(start + dur + 0.06);
  }

  private playSacredOrganChord(freqs: number[], start: number, dur: number, peakGain: number) {
    if (!this.ctx || !this.bgmGain) return;
    const ctx = this.ctx;

    const filt = ctx.createBiquadFilter();
    filt.type = 'lowpass';
    filt.frequency.value = 720;
    filt.Q.value = 0.85;
    filt.connect(this.bgmGain);

    freqs.forEach((f, idx) => {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const g = ctx.createGain();

      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(f, start);
      osc1.detune.setValueAtTime((idx % 2 === 0 ? -4 : 4), start);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(f * 2, start);

      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(peakGain / freqs.length, start + 0.42);
      g.gain.setValueAtTime(peakGain / freqs.length, start + dur * 0.72);
      g.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      osc1.connect(g);
      osc2.connect(g);
      g.connect(filt);

      osc1.start(start);
      osc2.start(start);
      osc1.stop(start + dur + 0.08);
      osc2.stop(start + dur + 0.08);
    });
  }

  private playHarpsichordPluck(freq: number, start: number, dur: number, peakGain: number) {
    if (!this.ctx || !this.bgmGain) return;
    const ctx = this.ctx;

    const osc = ctx.createOscillator();
    const upper = ctx.createOscillator();
    const filt = ctx.createBiquadFilter();
    const g = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, start);

    upper.type = 'triangle';
    upper.frequency.setValueAtTime(freq * 2, start);

    filt.type = 'bandpass';
    filt.frequency.setValueAtTime(freq * 2.2, start);
    filt.Q.value = 1.4;

    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(peakGain, start + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc.connect(filt);
    upper.connect(filt);
    filt.connect(g);
    g.connect(this.bgmGain);

    osc.start(start);
    upper.start(start);
    osc.stop(start + dur + 0.05);
    upper.stop(start + dur + 0.05);
  }

  private playWarDrumHit(start: number, peakGain: number, startFreq: number) {
    if (!this.ctx || !this.bgmGain) return;
    const ctx = this.ctx;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(startFreq, start);
    osc.frequency.exponentialRampToValueAtTime(30, start + 0.24);

    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(peakGain, start + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, start + 0.28);

    osc.connect(g);
    g.connect(this.bgmGain);
    osc.start(start);
    osc.stop(start + 0.3);
  }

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
}

export const audioManager = new AudioController();
