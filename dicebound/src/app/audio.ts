import { sound, type IMediaInstance } from '@pixi/sound';
import type { Content } from '../data/content';
import type { SfxPlay } from '../game/sfx/sfx';
import { EMPTY_MANIFEST, type AudioCredit, type AudioManifest } from './audioManifest';
import { SFX_TUNING as S } from './audioTuning';
import { MusicDirector } from './musicDirector';
import { MusicPlayer } from './music';
import type { Settings } from './profile';
import { SfxGate } from './sfxGate';

/** One effect that really started: what was asked, which file played, when (performance.now(), ms) and how. */
export interface SfxLogEntry {
  id: string;
  file: string;
  at: number;
  rate: number;
  volume: number;
}

async function fetchJson<T>(url: string, fallback: T): Promise<T> {
  try {
    const response = await fetch(url);
    return response.ok ? ((await response.json()) as T) : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Sound effects and, through MusicPlayer/MusicDirector, the soundtrack. Effects are asked for by the views at the
 * frame they belong to (src/game/sfx/); this only decides how they sound (SfxGate) and plays them.
 */
export class AudioService {
  private readonly loaded = new Set<string>();
  private readonly gate = new SfxGate(S);
  private readonly voices = new Map<number, IMediaInstance>();
  private readonly log: SfxLogEntry[] = [];
  private manifest: AudioManifest = EMPTY_MANIFEST;
  private volume = 1;
  private focused = true;
  private muteUnfocused = true;
  /** Told about every effect that starts (the Skill Lab's sound log). */
  onPlay: ((entry: SfxLogEntry) => void) | null = null;
  readonly music: MusicPlayer;
  director: MusicDirector | null = null;

  constructor(private readonly base: string) {
    this.music = new MusicPlayer(base, () => this.manifest);
    // Browsers keep audio locked until a gesture; @pixi/sound only listens for pointer ones, so keys and pads unlock it too.
    window.addEventListener('keydown', () => this.unlock(), { once: true });
  }

  /** Resumes the audio context (call from a user gesture). */
  unlock(): void {
    if (!sound.useLegacy) void (sound.context as { audioContext?: AudioContext }).audioContext?.resume();
  }

  /**
   * Registers every effect: the licensed files in assets/audio/audio.json, falling back to the synthesised
   * placeholders (assets/audio/*.wav) for any that are missing or fail to load. Music is fetched later, when wanted.
   */
  async load(): Promise<void> {
    const [synth, manifest] = await Promise.all([fetchJson<string[]>(`${this.base}audio/index.json`, []), fetchJson<AudioManifest>(`${this.base}audio/audio.json`, EMPTY_MANIFEST)]);
    this.manifest = manifest;
    for (const id of new Set([...synth, ...Object.keys(manifest.sfx)])) {
      const real = manifest.sfx[id];
      const placeholder = synth.includes(id) ? `${this.base}audio/${id}.wav` : null;
      const url = real ? `${this.base}audio/${real.file}` : placeholder;
      if (!url) continue;
      sound.add(id, {
        url,
        preload: true,
        loaded: (error) => {
          if (!error || !real) return;
          sound.remove(id);
          if (placeholder) sound.add(id, { url: placeholder, preload: true });
          else this.loaded.delete(id);
        },
      });
      this.loaded.add(id);
    }
  }

  /** Hooks the soundtrack to the game's content (needed to know which act a run is in). */
  attach(content: Content): MusicDirector {
    this.director = new MusicDirector(content, this.music, (id) => this.jingle(id));
    return this.director;
  }

  credits(): AudioCredit[] {
    return this.manifest.credits;
  }

  apply(settings: Settings): void {
    this.setVolume(settings.masterVolume * settings.sfxVolume);
    this.muteUnfocused = settings.muteWhenUnfocused;
    // @pixi/sound suspends the whole context on blur; with the option off, the music keeps going too.
    sound.disableAutoPause = !settings.muteWhenUnfocused;
    this.music.setVolume(settings.masterVolume * settings.musicVolume);
  }

  /** Effects volume, 0..1 (the Skill Lab's slider; the game sets it through apply). */
  setVolume(volume: number): void {
    this.volume = volume;
  }

  setFocused(focused: boolean): void {
    this.focused = focused;
  }

  /** The last effects that started, oldest first. */
  recent(): readonly SfxLogEntry[] {
    return this.log;
  }

  /** Cuts every effect that is sounding (the lab's interrupt; the music carries on). */
  stopAll(): void {
    for (const voice of this.voices.values()) voice.stop();
    this.voices.clear();
  }

  private resolve(id: string): string | null {
    if (this.loaded.has(id)) return id;
    const fallback = S.fallback[id];
    return fallback && this.loaded.has(fallback) ? fallback : null;
  }

  private duration(id: string): number {
    const real = this.resolve(id);
    if (!real) return 0;
    return this.manifest.sfx[real]?.duration ?? sound.find(real)?.duration ?? S.unknownDurationS;
  }

  /** `rate` is the playback rate (above 1 is faster and higher: the walk's rising ticks), `gain` a level under 1. */
  play(id: string, opts: SfxPlay = {}): void {
    if (this.volume <= 0 || (!this.focused && this.muteUnfocused)) return;
    const now = performance.now();
    const pick = this.gate.choose(id, now, (file) => this.resolve(file) !== null, (file) => this.duration(file), opts.rate, opts.gain);
    const real = pick ? this.resolve(pick.file) : null;
    if (!pick || !real) return;
    if (pick.evict !== null) {
      this.voices.get(pick.evict)?.stop();
      this.voices.delete(pick.evict);
    }
    const jingle = this.manifest.sfx[real]?.jingle ? this.manifest.sfx[real].duration : 0;
    if (jingle > 0) this.music.duck(jingle);
    const volume = Math.min(1, pick.volume) * this.volume;
    try {
      const started = sound.play(real, { volume, speed: pick.rate });
      const keep = (voice: IMediaInstance): void => {
        this.voices.set(pick.token, voice);
        voice.on('end', () => this.voices.delete(pick.token));
      };
      if (started instanceof Promise) void started.then(keep, () => undefined);
      else keep(started);
    } catch {
      // Browsers refuse audio before the first click or key press; the game carries on silently.
      return;
    }
    const entry = { id, file: real, at: now, rate: pick.rate, volume };
    this.log.push(entry);
    if (this.log.length > S.logSize) this.log.shift();
    this.onPlay?.(entry);
  }

  /** Plays a jingle and reports its length (0 when it cannot play), so the music can wait for it. */
  private jingle(id: string): number {
    const real = this.resolve(id);
    if (!real || this.volume <= 0) return 0;
    this.play(real);
    return this.duration(real);
  }
}
