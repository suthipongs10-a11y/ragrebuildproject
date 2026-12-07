import { sound } from '@pixi/sound';
import type { GameEvent } from '../sim/types';
import type { Settings } from './profile';

/** Which sound a game event makes. Events not listed are silent. */
function soundFor(event: GameEvent): string | null {
  switch (event.type) {
    case 'DiceRolled':
      return event.crit ? 'six' : 'dice_land';
    case 'PawnMoved':
      return 'step';
    case 'GoldChanged':
      return event.reason === 'kill' ? null : event.delta > 0 ? 'coin' : event.reason === 'stolen' || event.reason === 'gamble' ? 'bad' : 'buy';
    case 'UnitAttacked':
      return event.area ? 'hit_heavy' : 'hit';
    case 'UnitDied':
      return 'death';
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
    case 'GateFightStarted':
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
    case 'RunEnded':
      return event.result === 'won' ? 'victory' : 'defeat';
    default:
      return null;
  }
}

/** A burst of the same sound (a mage hitting five enemies) would be noise: keep them this far apart. */
const MIN_GAP_MS = 45;
/** Sounds from one action are spread out roughly in step with the animation they belong to. */
const EVENT_STEP_MS = 150;

/** Sound effects. Music has no assets yet (CLAUDE.md §9.5): the volume setting exists, the player does not. */
export class AudioService {
  private readonly loaded = new Set<string>();
  private readonly lastPlayed = new Map<string, number>();
  private volume = 1;
  private focused = true;
  private muteUnfocused = true;
  private speed = 1;

  /** Loads whatever `assets/audio/index.json` lists; a missing folder just means a silent game. */
  async load(base: string): Promise<void> {
    try {
      const ids = (await (await fetch(`${base}audio/index.json`)).json()) as string[];
      for (const id of ids) {
        sound.add(id, { url: `${base}audio/${id}.wav`, preload: true });
        this.loaded.add(id);
      }
    } catch {
      /* no audio in this build */
    }
  }

  apply(settings: Settings): void {
    this.volume = settings.masterVolume * settings.sfxVolume;
    this.muteUnfocused = settings.muteWhenUnfocused;
    this.speed = settings.gameSpeed;
  }

  setFocused(focused: boolean): void {
    this.focused = focused;
  }

  /** `rate` is the playback rate: above 1 is faster and higher (the walk's rising ticks). */
  play(id: string, rate = 1): void {
    if (!this.loaded.has(id) || this.volume <= 0 || (!this.focused && this.muteUnfocused)) return;
    const now = performance.now();
    if (now - (this.lastPlayed.get(id) ?? -Infinity) < MIN_GAP_MS) return;
    this.lastPlayed.set(id, now);
    try {
      void sound.play(id, { volume: this.volume, speed: rate });
    } catch {
      // Browsers refuse audio before the first click or key press; the game carries on silently.
    }
  }

  /** Queues the sounds for a batch of events so they land near the moment each one is shown. */
  playEvents(events: GameEvent[]): void {
    let delay = 0;
    for (const event of events) {
      const id = soundFor(event);
      if (event.type === 'DiceRolled' && event.source !== 'forced' && event.source !== 'warp') this.play('dice_roll');
      if (id) {
        const at = delay;
        if (at === 0) this.play(id);
        else setTimeout(() => this.play(id), at / this.speed);
      }
      // These are the events the screen spends real time on.
      if (event.type === 'DiceRolled') delay += 800;
      else if (event.type === 'PawnMoved') delay += EVENT_STEP_MS * event.steps;
      else if (event.type === 'UnitAttacked' || event.type === 'UnitHealed' || event.type === 'TileLanded') delay += EVENT_STEP_MS + 60;
      else if (event.type === 'GateFightStarted') delay += 1700;
    }
  }
}
