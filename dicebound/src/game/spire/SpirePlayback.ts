import { Container, type Text } from 'pixi.js';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../app/viewport';
import { t } from '../../app/i18n';
import type { SpireContent } from '../../data/spireContent';
import type { SpireEvent, SpireState } from '../../sim/spire/types';
import { TUNING } from '../anim/tuning';
import type { Tweener } from '../anim/tween';
import type { GameAssets } from '../assets';
import { TEXT } from '../layout';
import { UI_COLOR } from '../theme';
import { label } from '../ui/widgets';
import { FxLayer } from '../views/FxLayer';
import type { SpireActors } from './SpireActors';
import type { SpireCombatView } from './SpireCombatView';
import { popPicture } from './SpireArt';
import { playDrop } from './SpireDrop';
import { itemFrame } from './SpireItemBadge';
import { itemName, modsText, RARITY_COLOR } from './spireText';

const FLOAT = { rise: 70, ms: 900, stagger: 110 };
/** Effects are drawn at 256px; these scale them to what they decorate. */
const FX_SCALE = { slot: 0.9, dice: 1.2, combo: 2.2, overdrive: 3, death: 1.4, drop: 1.3, equip: 2.2 };
/** Edge of the item frame handed to the drop effect, which scales it to size. */
const DROP_ICON = 64;
const BIG_COMBO_FROM = 2.5;
const DEATH_FX = ['fx_bone_shatter', 'fx_gear_burst', 'fx_feather_storm'];
const SOUND: Partial<Record<SpireEvent['type'], string>> = { rolled: 'dice_roll', death: 'death', heal: 'heal', heart: 'heart_lost', overdrive: 'jackpot', fightWon: 'wave_clear', gained: 'upgrade', equipped: 'upgrade', dieBroken: 'bad' };
/** Which pose an enemy strikes for each kind of move; anything else uses its attack pose. */
const ENEMY_POSE: Record<string, string> = { attack_all: 'special', explode: 'special', windup: 'windup', charge: 'windup', buff: 'enraged' };

interface Float { text: Text; age: number; delay: number }
type Lead = Extract<SpireEvent, { type: 'slot' | 'enemyActs' }>;
interface Beat { lead: Lead | null; events: SpireEvent[] }

const heroKey = (index: number): string => `h${index}`;
const keyOf = (event: { side: 'enemy' | 'hero'; target: number }): string => (event.side === 'hero' ? heroKey(event.target) : String(event.target));

/** Turns the sim's events into what the player sees and hears: moves, numbers, effects, sounds. */
export class SpirePlayback extends Container {
  /** Lines for the note under the top bar, gathered since the last `takeNotes`. */
  private notes: string[] = [];
  private readonly floats: Float[] = [];
  private readonly fx: FxLayer;
  private readonly hp = new Map<string, number>();
  private zone = 0;
  private order = 0;

  constructor(
    private readonly content: SpireContent,
    private readonly assets: GameAssets,
    private readonly combat: SpireCombatView,
    private readonly actors: SpireActors,
    private readonly tweener: Tweener,
    private readonly sound: (id: string) => void,
  ) {
    super();
    this.eventMode = 'none';
    this.fx = new FxLayer(assets, tweener);
    this.addChild(this.fx);
  }

  /** Remembers the health now on screen, so bars can move hit by hit. */
  track(state: SpireState): void {
    this.hp.clear();
    this.zone = Math.floor((state.floor - 1) / this.content.rules.zoneLength);
    state.team.forEach((hero, h) => this.hp.set(heroKey(h), hero.hp));
    for (const enemy of state.combat?.enemies ?? []) this.hp.set(String(enemy.uid), enemy.hp);
  }

  takeNotes(): string[] {
    const out = this.notes;
    this.notes = [];
    return out;
  }

  private at(key: string): { x: number; y: number } {
    return this.actors.point(key) ?? this.combat.anchors.get(key) ?? { x: DESIGN_WIDTH / 2, y: DESIGN_HEIGHT / 2 };
  }

  private pop(text: string, key: string, color: number): void {
    const at = this.at(key);
    const view = label(text, TEXT.damage, color, true);
    view.anchor.set(0.5);
    view.position.set(at.x, at.y);
    view.visible = false;
    this.addChild(view);
    this.floats.push({ text: view, age: 0, delay: this.order++ * FLOAT.stagger });
  }

  private change(key: string, by: number): void {
    const next = (this.hp.get(key) ?? 0) + by;
    this.hp.set(key, next);
    this.combat.setHp(key, next);
  }

  /** Shows a batch of events at once. */
  show(events: SpireEvent[]): void {
    const centre = { x: DESIGN_WIDTH / 2, y: DESIGN_HEIGHT / 2 };
    this.order = 0;
    for (const event of events) {
      const sound = SOUND[event.type];
      if (sound) this.sound(sound);
      switch (event.type) {
        case 'slot': void this.fx.play('fx_dice_slot', this.at(`p${event.hero}`).x, this.at(`p${event.hero}`).y, FX_SCALE.slot); break;
        case 'combo':
          if (!event.id) break;
          void this.fx.play(event.mult >= BIG_COMBO_FROM ? 'fx_combo_big' : 'fx_combo_small', centre.x, centre.y, FX_SCALE.combo);
          this.notes.push(t('spire.ui.combo_now', { name: t(`spire.combo.${event.id}`), mult: event.mult }));
          this.sound('six');
          break;
        case 'diceHit': void this.fx.play(event.kind === 'steal' ? 'fx_dice_steal' : 'fx_dice_lock', this.at('tray').x, this.at('tray').y, FX_SCALE.dice); break;
        case 'overdrive': void this.fx.play('fx_overdrive', centre.x, centre.y, FX_SCALE.overdrive); break;
        case 'enemyActs':
          if (event.kind === 'attack_all') void this.fx.play('fx_card_flurry', this.at(heroKey(1)).x, this.at(heroKey(1)).y, FX_SCALE.combo);
          break;
        case 'damage': {
          if (event.amount + event.blocked <= 0) break;
          const key = keyOf(event);
          this.sound(event.side === 'hero' ? 'hurt' : 'hit');
          this.pop(event.amount > 0 ? `-${event.amount}` : t('spire.fx.shield', { n: event.blocked }), key, event.side === 'hero' ? UI_COLOR.warn : UI_COLOR.damage);
          if (event.amount > 0) { this.actors.hurt(key); this.change(key, -event.amount); }
          break;
        }
        case 'heal': this.pop(`+${event.amount}`, keyOf(event), UI_COLOR.heal); this.change(keyOf(event), event.amount); break;
        case 'death': {
          const key = keyOf(event);
          if (event.side === 'enemy') void this.fx.play(DEATH_FX[this.zone] ?? 'fx_bone_shatter', this.at(key).x, this.at(key).y, FX_SCALE.death);
          this.actors.fall(key);
          break;
        }
        case 'drop': {
          this.sound(event.rarity === 'legendary' ? 'jackpot' : 'upgrade');
          this.notes.push(t('spire.ui.dropped', { item: itemName(event.item) }));
          void this.fx.play('fx_loot_drop', this.at(String(event.enemy)).x, this.at(String(event.enemy)).y, FX_SCALE.drop, RARITY_COLOR[event.rarity]);
          void playDrop(this, this.tweener, itemFrame(this.content, this.assets, event.item, DROP_ICON), this.at(String(event.enemy)), event.rarity);
          break;
        }
        case 'sold': this.notes.push(t('spire.ui.sold_for', { item: itemName(event.item), n: event.gold })); break;
        case 'fightWon': this.actors.cheer(); break;
        case 'equipped': void this.fx.play('fx_item_equip', this.at(`p${event.hero}`).x, this.at(`p${event.hero}`).y, FX_SCALE.equip); break;
        case 'mystery': {
          this.notes.push(t(`spire.event.${event.id}`));
          const icon = `icons_spire_events_${this.content.events.findIndex((candidate) => candidate.id === event.id)}`;
          if (this.assets.has(icon)) void popPicture(this, this.tweener, this.assets.frame(icon), centre);
          break;
        }
        case 'gamble': this.notes.push(t(event.won ? 'spire.ui.gamble_won' : 'spire.ui.gamble_lost', { roll: event.roll })); break;
        case 'heart': this.notes.push(t('spire.ui.heart_lost', { n: event.left })); break;
        case 'dieBroken': this.notes.push(t('spire.ui.broken')); break;
        case 'gold': if (event.amount > 0) this.sound('coin'); break;
        case 'gained':
          if (event.what === 'relic') this.notes.push(`${t(`spire.relic.${event.id}`)}: ${modsText(this.content.relics[event.id]?.mods ?? {}).replace(/\n/g, ', ')}`);
          break;
        case 'ended': this.sound(event.won ? 'victory' : 'defeat'); break;
        default:
      }
    }
  }

  /** True when the events hold moves worth acting out one after another. */
  static staged(events: SpireEvent[]): boolean {
    return events.some((event) => event.type === 'slot' || event.type === 'enemyActs');
  }

  /** Acts a turn out move by move: each fighter goes to its targets, and the numbers land on the hit. */
  async turn(events: SpireEvent[]): Promise<void> {
    const beats: Beat[] = [{ lead: null, events: [] }];
    for (const event of events) {
      if (event.type === 'slot' || event.type === 'enemyActs') beats.push({ lead: event, events: [event] });
      else beats[beats.length - 1]?.events.push(event);
    }
    for (const beat of beats) {
      const { lead } = beat;
      const land = (): void => this.show(beat.events);
      if (!lead) {
        land();
        if (beat.events.some((event) => event.type === 'combo' && event.id)) await this.tweener.wait(TUNING.spire.comboHold);
        continue;
      }
      const mine = lead.type === 'slot' ? 'enemy' : 'hero';
      const targets = beat.events.flatMap((event) => (event.type === 'damage' && event.side === mine ? [keyOf(event)] : []));
      const key = lead.type === 'slot' ? heroKey(lead.hero) : String(lead.enemy);
      const pose = lead.type === 'enemyActs' ? ENEMY_POSE[lead.kind] ?? 'attack' : 'attack';
      if (targets.length > 0) await this.actors.lunge(key, targets, land, pose);
      else await this.actors.cast(key, land, pose);
    }
    if (events.some((event) => event.type === 'fightWon')) await this.tweener.wait(TUNING.spire.cheer);
  }

  update(deltaMs: number): void {
    for (let i = this.floats.length - 1; i >= 0; i -= 1) {
      const float = this.floats[i];
      if (!float) continue;
      float.delay -= deltaMs;
      if (float.delay > 0) continue;
      float.age += deltaMs;
      const progress = Math.min(1, float.age / FLOAT.ms);
      float.text.visible = true;
      float.text.pivot.y = progress * FLOAT.rise;
      float.text.alpha = 1 - progress * progress;
      if (progress < 1) continue;
      float.text.destroy();
      this.floats.splice(i, 1);
    }
  }
}
