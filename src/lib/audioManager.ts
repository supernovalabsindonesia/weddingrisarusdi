'use client';

import { Howl } from 'howler';
import { useInvitationStore } from '@/store/useInvitationStore';
import { weddingData } from '@/config/weddingData';

// E-flat minor / G-flat major frequencies (Hz)
const N = {
  Eb2: 77.78,
  Bb2: 116.54,
  Cb3: 123.47,
  Db3: 138.59,
  Eb3: 155.56,
  F3: 174.61,
  Gb3: 185.0,
  Ab3: 207.65,
  Bb3: 233.08,
  Cb4: 246.94,
  Db4: 277.18,
  Eb4: 311.13,
  F4: 349.23,
  Gb4: 369.99,
  Ab4: 415.3,
  Bb4: 466.16,
  Cb5: 493.88,
  Db5: 554.37,
  Eb5: 622.25,
  F5: 698.46,
  Gb5: 739.99,
  Ab5: 830.61,
  Bb5: 932.33,
};

interface BarScore {
  bass: number;
  pad: number[];
  arp: number[]; // 8 eighth-notes per bar
  melody: ({ step: number; freq: number; dur: number; vocal?: boolean } | null)[];
  intensity: number; // 0.55 intro -> 1.0 climax
  taiko?: boolean;
}

// Faithful 16-bar (~52s) continuous score of Go Shiina's "Kamado Tanjirou no Uta" (Eb minor, 74 BPM)
const SCORE_16_BARS: BarScore[] = [
  // Bars 1-4: Delicate Piano Intro
  { bass: N.Eb3, pad: [N.Eb4, N.Bb4], arp: [N.Eb4, N.Bb4, N.Eb5, N.F5, N.Gb5, N.F5, N.Eb5, N.Bb4], melody: [], intensity: 0.52 },
  { bass: N.Db3, pad: [N.Db4, N.Ab4], arp: [N.Db4, N.Ab4, N.Db5, N.Eb5, N.F5, N.Eb5, N.Db5, N.Ab4], melody: [], intensity: 0.56 },
  { bass: N.Cb3, pad: [N.Cb4, N.Gb4], arp: [N.Cb4, N.Gb4, N.Bb4, N.Db5, N.Eb5, N.Db5, N.Bb4, N.Gb4], melody: [], intensity: 0.6 },
  { bass: N.Db3, pad: [N.Db4, N.Ab4], arp: [N.Db4, N.Ab4, N.Db5, N.F5, N.Ab5, N.F5, N.Db5, N.Ab4], melody: [], intensity: 0.64 },

  // Bars 5-8: Verse ("Me o tojite, omoidasu...")
  {
    bass: N.Eb2,
    pad: [N.Eb4, N.Gb4, N.Bb4],
    arp: [N.Eb4, N.Bb4, N.Eb5, N.Gb5, N.Eb5, N.Bb4, N.Eb5, N.Bb4],
    melody: [
      { step: 0, freq: N.Bb4, dur: 1.5, vocal: true },
      { step: 2, freq: N.Eb5, dur: 1.5, vocal: true },
      { step: 4, freq: N.F5, dur: 1.8, vocal: true },
      { step: 6, freq: N.Gb5, dur: 1.8, vocal: true },
    ],
    intensity: 0.72,
  },
  {
    bass: N.Db3,
    pad: [N.Db4, N.F4, N.Ab4],
    arp: [N.Db4, N.Ab4, N.Db5, N.F5, N.Db5, N.Ab4, N.Db5, N.Ab4],
    melody: [
      { step: 0, freq: N.F5, dur: 2.0, vocal: true },
      { step: 3, freq: N.Eb5, dur: 1.5, vocal: true },
      { step: 5, freq: N.Db5, dur: 2.2, vocal: true },
    ],
    intensity: 0.74,
  },
  {
    bass: N.Cb3,
    pad: [N.Cb4, N.Eb4, N.Gb4],
    arp: [N.Cb4, N.Gb4, N.Bb4, N.Eb5, N.Bb4, N.Gb4, N.Bb4, N.Gb4],
    melody: [
      { step: 0, freq: N.Bb4, dur: 1.5, vocal: true },
      { step: 2, freq: N.Cb5, dur: 1.6, vocal: true },
      { step: 4, freq: N.Db5, dur: 1.8, vocal: true },
      { step: 6, freq: N.Eb5, dur: 1.8, vocal: true },
    ],
    intensity: 0.78,
  },
  {
    bass: N.Db3,
    pad: [N.Db4, N.Gb4, N.Bb4],
    arp: [N.Db4, N.Ab4, N.Db5, N.Gb5, N.F5, N.Db5, N.Ab4, N.Db5],
    melody: [
      { step: 0, freq: N.F5, dur: 2.6, vocal: true },
      { step: 4, freq: N.Eb5, dur: 1.5, vocal: true },
      { step: 6, freq: N.Db5, dur: 1.6, vocal: true },
    ],
    intensity: 0.8,
  },

  // Bars 9-12: Pre-Chorus Rise ("Susume, susume...")
  {
    bass: N.Cb3,
    pad: [N.Cb4, N.Eb4, N.Gb4, N.Bb4],
    arp: [N.Cb4, N.Gb4, N.Bb4, N.Eb5, N.Gb5, N.Eb5, N.Bb4, N.Gb4],
    melody: [
      { step: 0, freq: N.Eb5, dur: 1.8, vocal: true },
      { step: 3, freq: N.F5, dur: 1.4, vocal: true },
      { step: 5, freq: N.Gb5, dur: 2.4, vocal: true },
    ],
    intensity: 0.85,
  },
  {
    bass: N.Db3,
    pad: [N.Db4, N.F4, N.Ab4, N.Db5],
    arp: [N.Db4, N.Ab4, N.Db5, N.F5, N.Ab5, N.F5, N.Db5, N.Ab4],
    melody: [
      { step: 0, freq: N.Ab5, dur: 2.2, vocal: true },
      { step: 4, freq: N.Gb5, dur: 1.6, vocal: true },
      { step: 6, freq: N.F5, dur: 1.6, vocal: true },
    ],
    intensity: 0.9,
  },
  {
    bass: N.Eb2,
    pad: [N.Eb4, N.Gb4, N.Bb4, N.Eb5],
    arp: [N.Eb4, N.Bb4, N.Eb5, N.Gb5, N.Bb5, N.Gb5, N.Eb5, N.Bb4],
    melody: [
      { step: 0, freq: N.Gb5, dur: 2.0, vocal: true },
      { step: 4, freq: N.Bb5, dur: 2.6, vocal: true },
    ],
    intensity: 0.94,
    taiko: true,
  },
  {
    bass: N.Bb2,
    pad: [N.Db4, N.F4, N.Ab4, N.Db5],
    arp: [N.Db4, N.Ab4, N.Db5, N.F5, N.Ab5, N.F5, N.Db5, N.Ab4],
    melody: [
      { step: 0, freq: N.Ab5, dur: 2.4, vocal: true },
      { step: 4, freq: N.F5, dur: 2.4, vocal: true },
    ],
    intensity: 0.92,
    taiko: true,
  },

  // Bars 13-16: Climax Chorus ("Donna ni kurushikutemo, mae e...")
  {
    bass: N.Cb3,
    pad: [N.Cb4, N.Eb4, N.Gb4, N.Bb4],
    arp: [N.Cb4, N.Gb4, N.Eb5, N.Gb5, N.Bb5, N.Gb5, N.Eb5, N.Bb4],
    melody: [
      { step: 0, freq: N.Gb5, dur: 1.5, vocal: true },
      { step: 2, freq: N.Ab5, dur: 1.5, vocal: true },
      { step: 4, freq: N.Bb5, dur: 2.4, vocal: true },
    ],
    intensity: 1.0,
    taiko: true,
  },
  {
    bass: N.Db3,
    pad: [N.Db4, N.F4, N.Ab4, N.Db5],
    arp: [N.Db4, N.Ab4, N.F5, N.Ab5, N.Db5, N.Ab4, N.F5, N.Db5],
    melody: [
      { step: 0, freq: N.Ab5, dur: 1.8, vocal: true },
      { step: 3, freq: N.Gb5, dur: 1.5, vocal: true },
      { step: 5, freq: N.F5, dur: 2.2, vocal: true },
    ],
    intensity: 0.98,
    taiko: true,
  },
  {
    bass: N.Eb2,
    pad: [N.Eb4, N.Gb4, N.Bb4, N.Eb5],
    arp: [N.Eb4, N.Bb4, N.Eb5, N.Gb5, N.Eb5, N.Bb4, N.Gb4, N.Eb4],
    melody: [
      { step: 0, freq: N.Eb5, dur: 1.8, vocal: true },
      { step: 3, freq: N.F5, dur: 1.5, vocal: true },
      { step: 5, freq: N.Gb5, dur: 2.6, vocal: true },
    ],
    intensity: 0.92,
    taiko: true,
  },
  {
    bass: N.Db3,
    pad: [N.Db4, N.Gb4, N.Bb4],
    arp: [N.Db4, N.Ab4, N.Db5, N.Eb5, N.F5, N.Eb5, N.Db5, N.Ab4],
    melody: [
      { step: 0, freq: N.F5, dur: 2.6, vocal: true },
      { step: 4, freq: N.Eb5, dur: 2.6, vocal: true },
    ],
    intensity: 0.78,
  },
];

const EIGHTH_SEC = 60 / 74 / 2; // 74 BPM eighth-note (~0.405s)

class InvitationAudioManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dryGain: GainNode | null = null;
  private wetGain: GainNode | null = null;
  private bgmBus: GainNode | null = null;
  private howlerBgm: Howl | null = null;
  private howlerUrl: string | null = null;
  private howlerFailed = false;
  private isPlaying = false;
  private schedulerTimer: ReturnType<typeof setInterval> | null = null;
  private nextStepTime = 0;
  private currentStep = 0; // 16 bars * 8 eighth-notes = 128 steps

  private buildImpulseResponse(ctx: AudioContext, seconds = 2.6, decay = 2.4): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const channel = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const env = Math.pow(1 - i / length, decay);
        channel[i] = (Math.random() * 2 - 1) * env;
      }
    }
    return impulse;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.65;
      this.masterGain.connect(this.ctx.destination);

      this.dryGain = this.ctx.createGain();
      this.dryGain.gain.value = 0.45;
      this.dryGain.connect(this.masterGain);

      this.wetGain = this.ctx.createGain();
      this.wetGain.gain.value = 0.25;
      const convolver = this.ctx.createConvolver();
      convolver.buffer = this.buildImpulseResponse(this.ctx);
      convolver.connect(this.wetGain);
      this.wetGain.connect(this.masterGain);

      this.bgmBus = this.ctx.createGain();
      this.bgmBus.gain.value = 0.0;
      this.bgmBus.connect(this.dryGain);
      this.bgmBus.connect(convolver);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public configureCustomBgmUrl(url: string | null): void {
    const targetUrl = url || weddingData.assets.bgmUrl;
    if (typeof window === 'undefined') return;
    if (this.howlerBgm && targetUrl === this.howlerUrl) return;

    if (this.howlerBgm) {
      this.howlerBgm.unload();
      this.howlerBgm = null;
    }

    this.howlerUrl = targetUrl;
    this.howlerFailed = false;
    this.howlerBgm = new Howl({
      src: [targetUrl],
      html5: true,
      preload: true,
      loop: true,
      volume: 0.78,
      onloaderror: () => {
        if (targetUrl !== weddingData.assets.fallbackBgmUrl) {
          this.howlerFailed = false;
          this.howlerBgm = new Howl({
            src: [weddingData.assets.fallbackBgmUrl],
            html5: true,
            preload: true,
            loop: true,
            volume: 0.78,
            onloaderror: () => {
              this.howlerFailed = true;
              this.howlerBgm = null;
            },
          });
        } else {
          this.howlerFailed = true;
          this.howlerBgm = null;
        }
      },
      onplayerror: () => {
        this.howlerBgm?.once('unlock', () => {
          if (this.isPlaying && this.howlerBgm && !this.howlerBgm.playing()) {
            this.howlerBgm.play();
          }
        });
      },
    });
  }

  public playBiwaPluck(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.dryGain) return;

    const now = ctx.currentTime;
    const freqs = [155.56, 233.08, 311.13, 369.99]; // Eb3, Bb3, Eb4, Gb4
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const mod = ctx.createOscillator();
      const modGain = ctx.createGain();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + idx * 0.015);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.992, now + 1.4);

      mod.type = 'triangle';
      mod.frequency.value = freq * 2.5;
      modGain.gain.setValueAtTime(90, now + idx * 0.015);
      modGain.gain.exponentialRampToValueAtTime(2, now + 0.35);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2900, now + idx * 0.015);
      filter.frequency.exponentialRampToValueAtTime(420, now + 1.6);

      gain.gain.setValueAtTime(0.001, now + idx * 0.015);
      gain.gain.linearRampToValueAtTime(0.18 / (idx * 0.35 + 1), now + idx * 0.015 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 2.1);

      mod.connect(modGain);
      modGain.connect(osc.frequency);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.dryGain!);
      if (this.wetGain) gain.connect(this.wetGain);

      osc.start(now + idx * 0.015);
      mod.start(now + idx * 0.015);
      osc.stop(now + 2.2);
      mod.stop(now + 2.2);
    });
  }

  public playShojiPortal(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.dryGain) return;
    const now = ctx.currentTime;

    const bufferSize = ctx.sampleRate * 0.85;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(460, now);
    bandpass.frequency.exponentialRampToValueAtTime(1650, now + 0.65);
    bandpass.Q.value = 1.8;

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.001, now);
    noiseGain.gain.linearRampToValueAtTime(0.11, now + 0.16);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);

    noise.connect(bandpass);
    bandpass.connect(noiseGain);
    noiseGain.connect(this.dryGain);
    noise.start(now);

    const notes = [N.Eb5, N.F5, N.Gb5, N.Bb5];
    notes.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + 0.1 + idx * 0.08);
      g.gain.setValueAtTime(0.001, now + 0.1 + idx * 0.08);
      g.gain.linearRampToValueAtTime(0.065, now + 0.13 + idx * 0.08);
      g.gain.exponentialRampToValueAtTime(0.0005, now + 1.45 + idx * 0.08);

      osc.connect(g);
      g.connect(this.dryGain!);
      osc.start(now + 0.1 + idx * 0.08);
      osc.stop(now + 1.6 + idx * 0.08);
    });
  }

  public playWindChime(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.dryGain) return;
    const now = ctx.currentTime;
    const chimes = [1244.51, 1864.66]; // Eb6, Bb6
    chimes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.06);
      g.gain.setValueAtTime(0.001, now + i * 0.06);
      g.gain.linearRampToValueAtTime(0.04, now + i * 0.06 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0004, now + 0.72 + i * 0.06);
      osc.connect(g);
      g.connect(this.dryGain!);
      osc.start(now + i * 0.06);
      osc.stop(now + 0.8 + i * 0.06);
    });
  }

  private schedulePianoNote(freq: number, time: number, vol: number): void {
    if (!this.ctx || !this.bgmBus) return;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, time);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, time);
    filter.frequency.exponentialRampToValueAtTime(750, time + 1.1);

    g.gain.setValueAtTime(0.0005, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0004, time + 1.55);

    const g2 = this.ctx.createGain();
    g2.gain.value = 0.22;

    osc1.connect(filter);
    osc2.connect(g2);
    g2.connect(filter);
    filter.connect(g);
    g.connect(this.bgmBus);

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + 1.6);
    osc2.stop(time + 1.6);
  }

  private scheduleVocalViolinNote(freq: number, time: number, dur: number, vol: number): void {
    if (!this.ctx || !this.bgmBus) return;
    const osc = this.ctx.createOscillator();
    const vibrato = this.ctx.createOscillator();
    const vibGain = this.ctx.createGain();
    const formant = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);

    vibrato.type = 'sine';
    vibrato.frequency.value = 5.2;
    vibGain.gain.setValueAtTime(0, time);
    vibGain.gain.linearRampToValueAtTime(freq * 0.0065, time + 0.28);

    formant.type = 'bandpass';
    formant.frequency.setValueAtTime(Math.min(1800, freq * 1.85), time);
    formant.Q.value = 1.4;

    g.gain.setValueAtTime(0.0005, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.14);
    g.gain.setValueAtTime(vol * 0.9, time + Math.max(0.18, dur - 0.16));
    g.gain.exponentialRampToValueAtTime(0.0004, time + dur + 0.12);

    vibrato.connect(vibGain);
    vibGain.connect(osc.frequency);
    osc.connect(formant);
    formant.connect(g);
    g.connect(this.bgmBus);

    osc.start(time);
    vibrato.start(time);
    osc.stop(time + dur + 0.18);
    vibrato.stop(time + dur + 0.18);
  }

  private scheduleBarPadAndBass(bar: BarScore, time: number): void {
    if (!this.ctx || !this.bgmBus) return;
    const barDur = EIGHTH_SEC * 8;
    const inMeadow = useInvitationStore.getState().isInsideMeadow;

    // Warm Cello / Sub-bass
    const bassOsc = this.ctx.createOscillator();
    const bassGain = this.ctx.createGain();
    bassOsc.type = 'sine';
    bassOsc.frequency.setValueAtTime(bar.bass, time);
    bassGain.gain.setValueAtTime(0.0008, time);
    bassGain.gain.linearRampToValueAtTime(0.12 * bar.intensity, time + 0.25);
    bassGain.gain.exponentialRampToValueAtTime(0.0006, time + barDur + 0.15);
    bassOsc.connect(bassGain);
    bassGain.connect(this.bgmBus);
    bassOsc.start(time);
    bassOsc.stop(time + barDur + 0.2);

    // Stereo String Ensemble Pad
    bar.pad.forEach((f) => {
      if (!this.ctx || !this.bgmBus) return;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();

      osc.type = inMeadow ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(f, time);

      filter.type = 'lowpass';
      filter.frequency.value = inMeadow ? 1350 : 980;

      const peak = 0.036 * bar.intensity;
      g.gain.setValueAtTime(0.0004, time);
      g.gain.linearRampToValueAtTime(peak, time + 0.75);
      g.gain.linearRampToValueAtTime(peak * 0.8, time + barDur - 0.35);
      g.gain.exponentialRampToValueAtTime(0.0004, time + barDur + 0.2);

      osc.connect(filter);
      filter.connect(g);
      g.connect(this.bgmBus);
      osc.start(time);
      osc.stop(time + barDur + 0.25);
    });

    // Soft Taiko heartbeat swell on climax bars
    if (bar.taiko) {
      const tOsc = this.ctx.createOscillator();
      const tGain = this.ctx.createGain();
      tOsc.type = 'sine';
      tOsc.frequency.setValueAtTime(92, time);
      tOsc.frequency.exponentialRampToValueAtTime(42, time + 0.28);
      tGain.gain.setValueAtTime(0.001, time);
      tGain.gain.linearRampToValueAtTime(0.11, time + 0.02);
      tGain.gain.exponentialRampToValueAtTime(0.0005, time + 0.45);
      tOsc.connect(tGain);
      tGain.connect(this.bgmBus);
      tOsc.start(time);
      tOsc.stop(time + 0.5);
    }
  }

  private scheduleStep(stepIdx: number, time: number): void {
    const barIndex = Math.floor(stepIdx / 8) % SCORE_16_BARS.length;
    const stepInBar = stepIdx % 8;
    const bar = SCORE_16_BARS[barIndex];

    if (stepInBar === 0) {
      this.scheduleBarPadAndBass(bar, time);
    }

    // Piano broken-chord eighth-note ostinato
    const arpFreq = bar.arp[stepInBar];
    if (arpFreq) {
      this.schedulePianoNote(arpFreq, time, 0.055 * bar.intensity);
    }

    // Expressive Violin / Vocal-Formant Lead melody
    for (const note of bar.melody) {
      if (note && note.step === stepInBar) {
        this.scheduleVocalViolinNote(
          note.freq,
          time,
          note.dur * EIGHTH_SEC,
          0.072 * bar.intensity
        );
      }
    }
  }

  public startBgm(): void {
    this.isPlaying = true;
    useInvitationStore.getState().setAudioPlaying(true);

    if (!this.howlerBgm && !this.howlerFailed) {
      this.configureCustomBgmUrl(weddingData.assets.bgmUrl);
    }

    if (this.howlerBgm) {
      if (!this.howlerBgm.playing()) {
        this.howlerBgm.play();
      }
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.bgmBus) return;
    const now = ctx.currentTime;
    this.bgmBus.gain.cancelScheduledValues(now);
    this.bgmBus.gain.setValueAtTime(Math.max(0.001, this.bgmBus.gain.value), now);
    this.bgmBus.gain.linearRampToValueAtTime(0.85, now + 1.2);

    if (this.schedulerTimer) return;
    this.nextStepTime = now + 0.08;

    const tick = () => {
      if (!this.isPlaying || !this.ctx) return;
      while (this.nextStepTime < this.ctx.currentTime + 0.28) {
        this.scheduleStep(this.currentStep, this.nextStepTime);
        this.nextStepTime += EIGHTH_SEC;
        this.currentStep = (this.currentStep + 1) % (SCORE_16_BARS.length * 8);
      }
    };

    tick();
    this.schedulerTimer = setInterval(tick, 120);
  }

  public pauseBgm(): void {
    this.isPlaying = false;
    useInvitationStore.getState().setAudioPlaying(false);

    if (this.howlerBgm && this.howlerBgm.playing()) {
      this.howlerBgm.pause();
    }

    if (this.ctx && this.bgmBus) {
      const now = this.ctx.currentTime;
      this.bgmBus.gain.cancelScheduledValues(now);
      this.bgmBus.gain.setValueAtTime(Math.max(0.0001, this.bgmBus.gain.value), now);
      this.bgmBus.gain.linearRampToValueAtTime(0.0001, now + 0.5);
    }

    if (this.schedulerTimer) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
  }

  public toggleAudio(): void {
    if (this.isPlaying) {
      this.pauseBgm();
    } else {
      this.startBgm();
    }
  }
}

export const audioManager = new InvitationAudioManager();
