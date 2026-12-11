import { sound } from '@pixi/sound';
import type { Content } from '../data/content';
import { TUNING } from '../game/anim/tuning';
import type { GameEvent, RunState } from '../sim/types';
import { EMPTY_MANIFEST, type AudioCredit, type AudioManifest } from './audioManifest';
import { SFX_TUNING as S } from './audioTuning';
import { MusicDirector } from './musicDirector';
import { MusicPlayer } from './music';
import type { Settings } from './profile';

/** The swing a hero's class makes, the monster's thud, or the boom of an area attack. */
function attackSound(event: Extract<GameEvent, { type: 'UnitAttacked' }>, state: RunState | null): string {
  if (event.damage <= 0 && event.absorbed > 0) return S.blocked;
  if (event.area) return S.areaAttack;
  if (event.side !== 'team') return S.enemyAttack;
  const unitId = state?.team.find((u) => u.uid === event.source)?.unitId ?? '';
  return S.attack[unitId] ?? S.teamAttack;
}

/** Which sound a game event makes. Events not listed are silent. */
function soundFor(event: GameEvent, state: RunState | null): string | null {
  switch (event.type) {
    case 'DiceRolled':
      return event.crit ? 'six' : 'dice_land';
    case 'PawnMoved':
      return 'step';
    case 'GoldChanged':
      return event.reason === 'kill' ? null : event.delta > 0 ? 'coin' : event.reason === 'stolen' || event.reason === 'gamble' ? 'bad' : 'buy';
    case 'UnitAttacked':
      return attackSound(event, state);
    case 'UnitDied':
      return event.side === 'team' ? 'death' : 'monster_die';
    case 'UnitHealed':
    case 'TeamHealed':
    case 'TeamRevived':
    case 'UnitRevived':
      return 'heal';
    case 'TileUpgraded':
    case 'TilePlaced':
    case 'FacePlaced':
      return 'upgrade';
    case 'UnitTierUp':
    case 'SynergyActivated':
    case 'RelicGained':
    case 'HeartGained':
      return 'level_up';
    case 'BossWindup':
      return 'boss_roar';
    case 'GateFightStarted':
      return 'sword_draw';
    case 'HazardsPlaced':
      return 'warn';
    case 'BossSpecial':
    case 'MonsterExploded':
      return 'hit_heavy';
    case 'PoisonTick':
    case 'HazardTriggered':
      return 'poison';
    case 'MonsterSummoned':
    case 'UnitRecruited':
      return 'summon';
    case 'JackpotWon':
      return 'jackpot';
    case 'TeamDamaged':
    case 'TeamWiped':
      return 'bad';
    case 'HeartLost':
      return 'heart_lost';
    case 'WaveCleared':
      return 'wave_clear';
    case 'UltimateFired':
      return 'ultimate';
    case 'ItemEquipped':
      return event.auto ? null : 'equip';
    case 'RewardOffered':
      return 'reward';
    default:
      // RunEnded's jingle is played by the music director when the result is shown.
      return null;
  }
}

/** How long the screen spends on an event, so the next event's sound waits for it. */
function screenTime(event: GameEvent): number {
  const T = S.timing;
  if (event.type === 'DiceRolled') return T.diceMs;
  if (event.type === 'PawnMoved') return T.stepMs * event.steps;
  if (event.type === 'UnitAttacked' || event.type === 'UnitHealed' || event.type === 'TileLanded') return T.actionMs;
  if (event.type === 'GateFightStarted') return T.gateFightMs;
  return 0;
}

async function fetchJson<T>(url: string, fallback: T): Promise<T> {
  try {
    const response = await fetch(url);
    return response.ok ? ((await response.json()) as T) : fallback;
  } catch {
    return fallback;
  }
}

/** Sound effects and, through MusicPlayer/MusicDirector, the soundtrack. */
export class AudioService {
  private readonly loaded = new Set<string>();
  private readonly lastPlayed = new Map<string, number>();
  private manifest: AudioManifest = EMPTY_MANIFEST;
  private volume = 1;
  private focused = true;
  private muteUnfocused = true;
  private speed = 1;
  readonly music: MusicPlayer;
  director: MusicDirector | null = null;

  constructor(private readonly base: string) {
    this.music = new MusicPlayer(base, () => this.manifest);
    // Browsers keep audio locked until a gesture; @pixi/sound only listens for pointer ones, so keys and pads unlock it too.
    const unlock = (): void => {
      if (!sound.useLegacy) void (sound.context as { audioContext?: AudioContext }).audioContext?.resume();
    };
    window.addEventListener('keydown', unlock, { once: true });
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
    this.volume = settings.masterVolume * settings.sfxVolume;
    this.muteUnfocused = settings.muteWhenUnfocused;
    this.speed = settings.gameSpeed;
    // @pixi/sound suspends the whole context on blur; with the option off, the music keeps going too.
    sound.disableAutoPause = !settings.muteWhenUnfocused;
    this.music.setVolume(settings.masterVolume * settings.musicVolume);
  }

  setFocused(focused: boolean): void {
    this.focused = focused;
  }

  private resolve(id: string): string | null {
    if (this.loaded.has(id)) return id;
    const fallback = S.fallback[id];
    return fallback && this.loaded.has(fallback) ? fallback : null;
  }

  /** `rate` is the playback rate: above 1 is faster and higher (the walk's rising ticks). */
  play(id: string, rate = 1): void {
    const real = this.resolve(id);
    if (!real || this.volume <= 0 || (!this.focused && this.muteUnfocused)) return;
    const now = performance.now();
    if (now - (this.lastPlayed.get(real) ?? -Infinity) < S.minGapMs) return;
    this.lastPlayed.set(real, now);
    const jingle = this.manifest.sfx[real]?.jingle ? this.manifest.sfx[real].duration : 0;
    if (jingle > 0) this.music.duck(jingle);
    try {
      void sound.play(real, { volume: this.volume, speed: rate });
    } catch {
      // Browsers refuse audio before the first click or key press; the game carries on silently.
    }
  }

  /** Plays a jingle and reports its length (0 when it cannot play), so the music can wait for it. */
  private jingle(id: string): number {
    const real = this.resolve(id);
    if (!real || this.volume <= 0) return 0;
    this.play(real);
    return this.manifest.sfx[real]?.duration ?? sound.find(real)?.duration ?? 0;
  }

  /** Queues the sounds for a batch of events so they land near the moment each one is shown. */
  playEvents(events: GameEvent[], state: RunState | null = null): void {
    let delay = 0;
    for (const event of events) {
      const id = soundFor(event, state);
      let at = delay;
      if (event.type === 'DiceRolled') {
        if (event.source !== 'forced' && event.source !== 'warp') this.play('dice_roll');
        at += TUNING.dice.tumble;
      }
      if (id) {
        if (at === 0) this.play(id);
        else setTimeout(() => this.play(id), at / this.speed);
      }
      delay += screenTime(event);
    }
  }
}
