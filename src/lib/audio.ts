// Procedural Web Audio API synthesizer for FROST winter ambience & chimes

type AmbientTrack = "fireplace" | "wind" | "bells" | "musicbox";

class FrostAudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private muted = false;
  private activeTracks = new Map<AmbientTrack, () => void>();
  private listeners = new Set<() => void>();

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.65;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  subscribe(cb: () => void) {
    this.listeners.add(cb);
    return () => {
      this.listeners.delete(cb);
    };
  }

  private notify() {
    this.listeners.forEach((cb) => cb());
  }

  isMuted() {
    return this.muted;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.65, this.ctx.currentTime, 0.05);
    }
    this.notify();
    return this.muted;
  }

  isTrackActive(track: AmbientTrack) {
    return this.activeTracks.has(track);
  }

  getActiveTracks(): AmbientTrack[] {
    return Array.from(this.activeTracks.keys());
  }

  stopAllAmbient() {
    this.activeTracks.forEach((stop) => stop());
    this.activeTracks.clear();
    this.notify();
  }

  toggleAmbient(track: AmbientTrack) {
    if (this.activeTracks.has(track)) {
      const stop = this.activeTracks.get(track);
      stop?.();
      this.activeTracks.delete(track);
      this.notify();
      return false;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.master) return false;

    let stopFn: () => void = () => {};
    if (track === "fireplace") stopFn = this.startFireplace(ctx, this.master);
    if (track === "wind") stopFn = this.startWind(ctx, this.master);
    if (track === "bells") stopFn = this.startBells(ctx, this.master);
    if (track === "musicbox") stopFn = this.startMusicBoxLoop(ctx, this.master);

    this.activeTracks.set(track, stopFn);
    this.notify();
    return true;
  }

  private createNoiseBuffer(ctx: AudioContext, type: "white" | "brown", seconds: number) {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      if (type === "brown") {
        last = (last + 0.02 * white) / 1.02;
        data[i] = last * 3.5;
      } else {
        data[i] = white;
      }
    }
    return buffer;
  }

  private startFireplace(ctx: AudioContext, dest: AudioNode) {
    const src = ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(ctx, "brown", 4);
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 340;

    const gain = ctx.createGain();
    gain.gain.value = 0.35;

    src.connect(filter).connect(gain).connect(dest);
    src.start();

    const timer = window.setInterval(() => {
      if (Math.random() < 0.55) {
        const now = ctx.currentTime + Math.random() * 0.15;
        const crackle = ctx.createBufferSource();
        crackle.buffer = this.createNoiseBuffer(ctx, "white", 0.05);
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.value = 1600 + Math.random() * 2800;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.22 * Math.random(), now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
        crackle.connect(bp).connect(g).connect(dest);
        crackle.start(now);
      }
    }, 140);

    return () => {
      window.clearInterval(timer);
      try {
        src.stop();
      } catch {
        // ignore
      }
    };
  }

  private startWind(ctx: AudioContext, dest: AudioNode) {
    const src = ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(ctx, "white", 5);
    src.loop = true;

    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 460;
    bp.Q.value = 1.1;

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.14;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 260;
    lfo.connect(lfoGain).connect(bp.frequency);

    const gain = ctx.createGain();
    gain.gain.value = 0.12;

    src.connect(bp).connect(gain).connect(dest);
    src.start();
    lfo.start();

    return () => {
      try {
        src.stop();
        lfo.stop();
      } catch {
        // ignore
      }
    };
  }

  private startBells(ctx: AudioContext, dest: AudioNode) {
    const notes = [84, 88, 91, 96, 91, 88];
    let step = 0;
    const playBell = () => {
      const midi = notes[step % notes.length];
      step++;
      const freq = 440 * Math.pow(2, (midi - 69) / 12);
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.07, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);
      osc.connect(g).connect(dest);
      osc.start(now);
      osc.stop(now + 1.9);
    };
    playBell();
    const timer = window.setInterval(playBell, 1100);
    return () => window.clearInterval(timer);
  }

  private startMusicBoxLoop(ctx: AudioContext, dest: AudioNode) {
    // Gentle Silent Night / Winter Waltz motif
    const melody = [
      79, 81, 79, 76, 79, 81, 79, 76,
      86, 86, 83, 84, 84, 79,
      81, 81, 84, 83, 81, 79, 81, 79, 76,
    ];
    let idx = 0;
    const tick = () => {
      const midi = melody[idx % melody.length];
      idx++;
      const freq = 440 * Math.pow(2, (midi - 69) / 12);
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.08, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.75);
      osc.connect(g).connect(dest);
      osc.start(now);
      osc.stop(now + 0.8);
    };
    tick();
    const timer = window.setInterval(tick, 440);
    return () => window.clearInterval(timer);
  }

  playTone(kind: "sparkle" | "open" | "chime" | "pop" | "shake") {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.master) return;
    const now = ctx.currentTime;

    const note = (midi: number, offset: number, dur = 0.35, vol = 0.08, type: OscillatorType = "sine") => {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now + offset);
      g.gain.linearRampToValueAtTime(vol, now + offset + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + offset + dur);
      osc.connect(g).connect(this.master!);
      osc.start(now + offset);
      osc.stop(now + offset + dur + 0.04);
    };

    if (kind === "pop") {
      note(76, 0, 0.14, 0.07, "triangle");
    } else if (kind === "chime") {
      note(79, 0, 0.45, 0.08, "sine");
      note(84, 0.08, 0.55, 0.08, "sine");
    } else if (kind === "sparkle") {
      [79, 83, 86, 91].forEach((m, i) => note(m, i * 0.06, 0.45, 0.07, "sine"));
    } else if (kind === "open") {
      [72, 76, 79, 84, 88].forEach((m, i) => note(m, i * 0.075, 0.7, 0.08, "triangle"));
    } else if (kind === "shake") {
      [84, 88, 91, 96, 91].forEach((m, i) => note(m, i * 0.055, 0.3, 0.055, "sine"));
    }
  }

  playCarol(carolId: string) {
    if (this.muted) return () => {};
    const ctx = this.ensureContext();
    if (!ctx || !this.master) return () => {};

    const carols: Record<string, number[]> = {
      jingle: [76, 76, 76, 0, 76, 76, 76, 0, 76, 79, 72, 74, 76, 0, 77, 77, 77, 77, 77, 76, 76, 76, 76, 74, 74, 76, 74, 79],
      silent: [79, 81, 79, 76, 0, 79, 81, 79, 76, 0, 86, 86, 83, 0, 84, 84, 79],
      wish: [72, 77, 77, 79, 77, 76, 74, 74, 74, 79, 79, 81, 79, 77, 76, 72],
      frost: [84, 83, 81, 79, 76, 79, 81, 84, 88, 86, 84, 83],
    };
    const notes = carols[carolId] || carols.jingle;
    let i = 0;
    const playStep = () => {
      if (i >= notes.length) {
        window.clearInterval(id);
        return;
      }
      const midi = notes[i++];
      if (midi > 0) {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.09, now + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
        osc.connect(g).connect(this.master!);
        osc.start(now);
        osc.stop(now + 0.45);
      }
    };
    playStep();
    const id = window.setInterval(playStep, 260);
    return () => window.clearInterval(id);
  }
}

export const frostAudio = new FrostAudioEngine();
