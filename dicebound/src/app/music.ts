import { sound, type webaudio } from '@pixi/sound';
import type { AudioManifest } from './audioManifest';
import { MUSIC_TUNING as M } from './audioTuning';

interface Playing {
  id: string;
  source: AudioBufferSourceNode;
  gain: GainNode;
  /** Context time at which the buffer would have been at 0 s. */
  zero: number;
  loopStart: number;
  loopEnd: number;
  duration: number;
}

/**
 * The soundtrack: one looping track at a time with crossfades, on the same WebAudio context as @pixi/sound
 * (so it pauses with it when the window loses focus). Tracks loop sample-exactly between the loop points the
 * audio build measured, so MP3 padding never makes a gap. Files are fetched only when first wanted.
 */
export class MusicPlayer {
  private readonly buffers = new Map<string, Promise<AudioBuffer | null>>();
  /** Least recently used first. */
  private readonly order: string[] = [];
  private readonly left = new Map<string, { position: number; at: number }>();
  private playing: Playing | null = null;
  private wanted: string | null = null;
  private volume = 0;
  private nodes: { master: GainNode; duck: GainNode } | null = null;

  constructor(
    private readonly base: string,
    private readonly manifest: () => AudioManifest,
  ) {}

  /** The id of the track playing (or fading in) now; null when silent. For tools and tests. */
  get current(): string | null {
    return this.playing?.id ?? null;
  }

  get target(): string | null {
    return this.wanted;
  }

  private get ctx(): AudioContext | null {
    return sound.useLegacy ? null : (sound.context as webaudio.WebAudioContext).audioContext;
  }

  private output(ctx: AudioContext): { master: GainNode; duck: GainNode } {
    if (!this.nodes) {
      const master = ctx.createGain();
      const duck = ctx.createGain();
      master.gain.value = this.volume;
      duck.connect(master);
      master.connect(ctx.destination);
      this.nodes = { master, duck };
    }
    return this.nodes;
  }

  /** Master × BGM; zero stops the music and loads nothing until it is raised again. */
  setVolume(volume: number): void {
    const was = this.volume;
    this.volume = volume * M.level;
    const ctx = this.ctx;
    if (ctx && this.nodes) this.nodes.master.gain.setTargetAtTime(this.volume, ctx.currentTime, M.smoothingS);
    if (this.volume <= 0 && was > 0) this.stop(0);
    if (this.volume > 0 && was <= 0 && this.wanted) this.start(this.wanted, M.crossfadeS);
  }

  /** Crossfades to a track (null = fade to silence). Asking for the track already wanted does nothing. */
  play(id: string | null, fadeS: number = M.crossfadeS, delayS = 0): void {
    if (id === this.wanted) return;
    this.wanted = id;
    if (id === null || this.volume <= 0) return this.stop(fadeS);
    this.start(id, fadeS, delayS);
  }

  /** Pushes the music down for a jingle of this length, then brings it back. */
  duck(seconds: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.nodes) return;
    const gain = this.nodes.duck.gain;
    const now = ctx.currentTime;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(gain.value, now);
    gain.linearRampToValueAtTime(M.duck.level, now + M.duck.inS);
    gain.setValueAtTime(M.duck.level, now + seconds);
    gain.linearRampToValueAtTime(1, now + seconds + M.duck.outS);
  }

  private start(id: string, fadeS: number, delayS = 0): void {
    const ctx = this.ctx;
    if (!ctx || !this.manifest().music[id]) return this.stop(fadeS);
    void this.buffer(ctx, id).then((buffer) => {
      if (!buffer || this.wanted !== id || this.volume <= 0 || this.playing?.id === id) return;
      this.stop(fadeS);
      this.begin(ctx, id, buffer, fadeS, delayS);
    });
  }

  private begin(ctx: AudioContext, id: string, buffer: AudioBuffer, fadeS: number, delayS: number): void {
    const entry = this.manifest().music[id];
    if (!entry) return;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const loopStart = entry.loopStart ?? 0;
    const loopEnd = entry.loopEnd ?? buffer.duration;
    if (entry.loopStart !== undefined && entry.loopEnd !== undefined) {
      source.loop = true;
      source.loopStart = loopStart;
      source.loopEnd = loopEnd;
    }
    const gain = ctx.createGain();
    const at = ctx.currentTime + delayS;
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(1, at + Math.max(fadeS, M.minFadeS));
    source.connect(gain);
    gain.connect(this.output(ctx).duck);
    const back = this.left.get(id);
    const offset = back && ctx.currentTime - back.at < M.resumeWithinS ? back.position : 0;
    source.start(at, offset);
    this.playing = { id, source, gain, zero: at - offset, loopStart, loopEnd, duration: buffer.duration };
  }

  /** Fades the playing track out, remembering where it was so a quick return can pick it up. */
  private stop(fadeS: number): void {
    const ctx = this.ctx;
    const playing = this.playing;
    if (!ctx || !playing) return;
    this.playing = null;
    this.left.set(playing.id, { position: this.position(playing, ctx.currentTime), at: ctx.currentTime });
    const now = ctx.currentTime;
    playing.gain.gain.cancelScheduledValues(now);
    playing.gain.gain.setValueAtTime(playing.gain.gain.value, now);
    playing.gain.gain.linearRampToValueAtTime(0, now + Math.max(fadeS, M.minFadeS));
    playing.source.stop(now + Math.max(fadeS, M.minFadeS) + M.smoothingS);
  }

  /** Where in the file the track is at context time `now`, following its loop. */
  private position(p: Playing, now: number): number {
    const t = Math.max(0, now - p.zero);
    if (!p.source.loop || t < p.loopEnd) return Math.min(t, p.duration);
    return p.loopStart + ((t - p.loopStart) % (p.loopEnd - p.loopStart));
  }

  private buffer(ctx: AudioContext, id: string): Promise<AudioBuffer | null> {
    this.touch(id);
    let pending = this.buffers.get(id);
    if (!pending) {
      const file = this.manifest().music[id]?.file;
      pending = fetch(`${this.base}audio/${file}`)
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`${r.status}`))))
        // The callback form: Safari before 14.1 has no promise-returning decodeAudioData.
        .then((data) => new Promise<AudioBuffer>((resolve, reject) => void ctx.decodeAudioData(data, resolve, reject)))
        .catch(() => null);
      this.buffers.set(id, pending);
      this.evict();
    }
    return pending;
  }

  private touch(id: string): void {
    const at = this.order.indexOf(id);
    if (at >= 0) this.order.splice(at, 1);
    this.order.push(id);
  }

  private evict(): void {
    for (const id of [...this.order]) {
      if (this.buffers.size <= M.maxBuffers) return;
      if (id === this.wanted || id === this.playing?.id) continue;
      this.buffers.delete(id);
      this.order.splice(this.order.indexOf(id), 1);
    }
  }
}
