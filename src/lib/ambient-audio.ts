"use client";

import { AmbientTrack } from "@/types/chant";

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private stopNodes: (() => void)[] = [];
  private melodyTimer: ReturnType<typeof setInterval> | null = null;
  private isPlaying = false;
  private currentTrack: AmbientTrack = "tanpura";

  private ensureContext() {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.35;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
    return this.ctx;
  }

  public setVolume(volume: number) {
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        Math.max(0, Math.min(1, volume)) * 0.45,
        this.ctx.currentTime,
        0.08
      );
    }
  }

  public start(track: AmbientTrack, volume: number) {
    this.stop();
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    this.currentTrack = track;
    this.setVolume(volume);
    this.isPlaying = true;

    if (track === "tanpura") {
      this.startTanpura(ctx);
    } else if (track === "bowl") {
      this.startSingingBowl(ctx);
    } else {
      this.startRaga(ctx);
    }
  }

  private createWarmOsc(
    ctx: AudioContext,
    freq: number,
    type: OscillatorType,
    gainVal: number,
    detune = 0
  ) {
    if (!this.masterGain) return;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.value = freq;
    osc.detune.value = detune;

    filter.type = "lowpass";
    filter.frequency.value = 650;
    filter.Q.value = 0.7;

    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(gainVal, ctx.currentTime + 1.5);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start();

    this.stopNodes.push(() => {
      try {
        gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.25);
        setTimeout(() => {
          try {
            osc.stop();
            osc.disconnect();
          } catch {
            // ignore
          }
        }, 400);
      } catch {
        // ignore
      }
    });
  }

  private startTanpura(ctx: AudioContext) {
    // D3 (Sa), A3 (Pa), D4 (Sa) warm tanpura drone
    this.createWarmOsc(ctx, 146.83, "triangle", 0.28, 0);
    this.createWarmOsc(ctx, 146.83, "sine", 0.18, 4);
    this.createWarmOsc(ctx, 220.0, "sine", 0.14, -3);
    this.createWarmOsc(ctx, 293.66, "sine", 0.1, 2);
  }

  private startSingingBowl(ctx: AudioContext) {
    // Solfeggio / Singing bowl harmonic partials
    this.createWarmOsc(ctx, 174.0, "sine", 0.26, 0);
    this.createWarmOsc(ctx, 348.0, "sine", 0.1, 2);
    this.createWarmOsc(ctx, 522.0, "sine", 0.05, -2);

    this.melodyTimer = setInterval(() => {
      if (!this.isPlaying || !this.masterGain) return;
      this.triggerSoftNote(ctx, 522.0, 3.5, 0.06);
    }, 6500);
  }

  private startRaga(ctx: AudioContext) {
    // Soft drone + gentle Indian Raga Yaman pentatonic-like tones
    this.createWarmOsc(ctx, 130.81, "triangle", 0.22, 0); // C3 Sa
    this.createWarmOsc(ctx, 196.0, "sine", 0.12, -2); // G3 Pa

    // Yaman notes: C4, E4, F#4, G4, A4, B4, C5
    const ragaNotes = [261.63, 329.63, 369.99, 392.0, 440.0, 493.88, 523.25];
    let step = 0;

    this.melodyTimer = setInterval(() => {
      if (!this.isPlaying || !this.masterGain) return;
      const freq = ragaNotes[step % ragaNotes.length];
      step = (step + 2) % ragaNotes.length;
      this.triggerSoftNote(ctx, freq, 2.8, 0.09);
    }, 3400);
  }

  private triggerSoftNote(
    ctx: AudioContext,
    freq: number,
    durationSec: number,
    peakGain: number
  ) {
    if (!this.masterGain) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;

    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.6);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + durationSec + 0.1);
  }

  public stop() {
    this.isPlaying = false;
    if (this.melodyTimer) {
      clearInterval(this.melodyTimer);
      this.melodyTimer = null;
    }
    this.stopNodes.forEach((fn) => fn());
    this.stopNodes = [];
  }

  public playKeystrokeTap() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(520, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(280, ctx.currentTime + 0.04);

    gain.gain.setValueAtTime(0.035, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.045);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.05);
  }
}

export const ambientAudio = new AmbientAudioEngine();
