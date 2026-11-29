import { Container, Graphics, Sprite, Texture, type Text } from 'pixi.js';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../app/viewport';
import { t } from '../../app/i18n';
import type { InputAction } from '../../app/input';
import type { SpireContent } from '../../data/spireContent';
import { IllegalActionError } from '../../sim/apply';
import { createRng } from '../../sim/rng';
import { applySpireAction, createSpireRun } from '../../sim/spire/apply';
import { ruleAccepts } from '../../sim/spire/dice';
import { upgradable, type Ctx } from '../../sim/spire/team';
import type { SpireAction, SpireEvent, SpireState } from '../../sim/spire/types';
import type { GameAssets } from '../assets';
import { TEXT } from '../layout';
import { COLOR, UI_COLOR } from '../theme';
import { label } from '../ui/widgets';
import { Tweener } from '../anim/tween';
import { FxLayer } from '../views/FxLayer';
import { ChoiceOverlay, type ChoiceButton, type ChoiceCard } from '../views/ChoiceOverlay';
import { SpireCombatView } from './SpireCombatView';
import { doorIcon, modsText, rewardText, slotName } from './spireText';

export interface SpireHooks {
  sound(id: string): void;
  /** Called once the run is over and the player has chosen where to go. */
  exit(again: boolean): void;
}

const FLOAT = { rise: 70, ms: 900, stagger: 110 };
const TOP = { x: 40, y: 22, noteY: 60 };
const PERCENT = 100;
/** Effects are drawn at 256px; these scale them to what they decorate. */
const FX_SCALE = { slot: 0.9, dice: 1.2, combo: 2.2, overdrive: 3, death: 1.4 };
const BIG_COMBO_FROM = 2.5;
const SHOP_ICON = { potion: 'icon_potion', upgrade: 'icon_star', die: 'spire_dice_blank_0', relic: 'icons_spire_relics_7' };
const BARGAIN_ICON: Record<string, string> = { relic: 'icons_spire_relics_7', die: 'spire_dice_blank_4', gold: 'icon_gold' };
const DEATH_FX = ['fx_bone_shatter', 'fx_gear_burst', 'fx_feather_storm'];
const SOUND: Partial<Record<SpireEvent['type'], string>> = { rolled: 'dice_roll', death: 'death', heal: 'heal', heart: 'heart_lost', overdrive: 'jackpot', fightWon: 'wave_clear', gained: 'upgrade', dieBroken: 'bad' };

interface Float { text: Text; age: number; delay: number }

/** The Spire mode's whole screen. It only reads the sim's state and sends it actions. */
export class SpireScene extends Container {
  private state: SpireState;
  private readonly combat: SpireCombatView;
  private readonly overlay: ChoiceOverlay;
  private readonly top = label('', TEXT.body, UI_COLOR.text, true);
  private readonly note = label('', TEXT.small, UI_COLOR.gold, true);
  private readonly floats: Float[] = [];
  private readonly tweener = new Tweener();
  private readonly fx: FxLayer;
  private readonly intro = new Sprite();
  private selected: number[] = [];
  private focus = 0;

  constructor(
    private readonly content: SpireContent,
    private readonly assets: GameAssets,
    private readonly hooks: SpireHooks,
    seed: number,
    heroes: string[],
  ) {
    super();
    this.combat = new SpireCombatView(content, assets, {
      die: (uid) => this.pressDie(uid),
      slot: (hero, slot) => this.pressSlot(hero, slot),
      reroll: () => this.reroll(),
      flip: () => this.flip(),
      overdrive: () => this.send({ type: 'overdrive' }),
      endTurn: () => this.send({ type: 'endTurn' }),
    });
    this.fx = new FxLayer(assets, this.tweener);
    this.overlay = new ChoiceOverlay(assets.frame('btn_purple'), assets.frame('btn_purple_pressed'));
    this.top.position.set(TOP.x, TOP.y);
    this.note.position.set(TOP.x, TOP.noteY);
    const back = new Graphics().rect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT).fill(COLOR.background);
    // Stops clicks falling through to the board game underneath.
    back.eventMode = 'static';
    this.intro.anchor.set(0.5);
    this.intro.position.set(DESIGN_WIDTH / 2, DESIGN_HEIGHT / 2);
    this.addChild(back, this.combat, this.intro, this.fx, this.overlay, this.top, this.note);
    const first = createSpireRun(content, seed, { heroes });
    this.state = first.state;
    this.refresh();
  }

  private ctx(): Ctx {
    // Read-only helpers want a context; this one's dice are never rolled.
    return { content: this.content, state: this.state, rng: createRng(0), events: [] };
  }

  private send(action: SpireAction): void {
    try {
      const step = applySpireAction(this.content, this.state, action);
      // Enemies that die vanish from the redraw, so remember where they stood.
      const before = new Map(this.combat.anchors);
      this.state = step.state;
      this.selected = this.selected.filter((uid) => this.state.combat?.pool.some((die) => die.uid === uid && !die.locked && !die.slot));
      this.refresh();
      this.play(step.events, before);
    } catch (error) {
      if (!(error instanceof IllegalActionError)) throw error;
      this.hooks.sound('bad');
    }
  }

  // ---------- combat input ----------

  private pressDie(uid: number): void {
    const die = this.state.combat?.pool.find((candidate) => candidate.uid === uid);
    if (!die) return;
    if (die.slot) return this.send({ type: 'unassign', die: uid });
    this.selected = this.selected.includes(uid) ? this.selected.filter((other) => other !== uid) : [...this.selected, uid];
    this.refresh();
  }

  private pressSlot(hero: number, slot: number): void {
    const pool = this.state.combat?.pool ?? [];
    const rule = this.content.heroes[this.state.team[hero]?.id ?? '']?.slots[slot]?.rule;
    const inside = pool.filter((die) => die.slot?.hero === hero && die.slot.slot === slot);
    // The newest selected die that fits goes in; with nothing selected, a filled slot empties.
    const uid = [...this.selected].reverse().find((candidate) => {
      const die = pool.find((other) => other.uid === candidate);
      return die && rule && ruleAccepts(rule, die.value);
    });
    if (uid !== undefined) return this.send({ type: 'assign', die: uid, hero, slot });
    const last = inside[inside.length - 1];
    if (last && this.selected.length === 0) return this.send({ type: 'unassign', die: last.uid });
    this.hooks.sound('bad');
  }

  private loose(): number[] {
    return (this.state.combat?.pool ?? []).filter((die) => !die.locked && die.value > 0 && !die.slot).map((die) => die.uid);
  }

  private reroll(): void {
    const dice = this.selected.length > 0 ? this.selected : this.loose();
    if (dice.length > 0) this.send({ type: 'reroll', dice });
  }

  private flip(): void {
    const die = this.selected[this.selected.length - 1] ?? this.loose()[0];
    if (die !== undefined) this.send({ type: 'flip', die });
  }

  // ---------- drawing ----------

  private icon(id: string): Texture {
    return this.assets.has(id) ? this.assets.frame(id) : Texture.EMPTY;
  }

  private card(tag: string, title: string, body: string, footer: string, icon: string, enabled: boolean, action: SpireAction): ChoiceCard {
    return { icon: this.icon(icon), tag, title, body, footer, enabled, onPick: () => this.send(action) };
  }

  private refresh(): void {
    const { state, content } = this;
    const { rules } = content;
    const zone = Math.floor((state.floor - 1) / rules.zoneLength) + 1;
    const streak = rules.momentum[Math.min(state.momentum, rules.momentum.length - 1)] ?? 1;
    this.top.text = [
      t('spire.ui.floor', { floor: state.floor, max: rules.floors }), t(`spire.zone.${zone}`), t('spire.ui.hearts', { n: state.hearts }), t('spire.ui.gold', { n: state.gold }),
      t('spire.ui.momentum', { n: streak }), t('spire.ui.shield', { n: state.shield }), t('spire.ui.overdrive', { n: Math.floor((state.overdrive / rules.overdriveNeeded) * PERCENT) }),
    ].join('   ');
    this.combat.visible = state.combat !== null;
    const portrait = `${content.enemies[content.zones[zone - 1]?.boss[0] ?? '']?.sprite ?? ''}_intro`;
    this.intro.visible = state.phase === 'bargain' && this.assets.hasImage(portrait);
    if (this.intro.visible) {
      this.intro.texture = this.assets.image(portrait);
      this.intro.scale.set(Math.max(DESIGN_WIDTH / this.intro.texture.width, DESIGN_HEIGHT / this.intro.texture.height));
    }
    if (state.combat) {
      this.combat.draw(state, this.ctx(), this.selected, zone);
      this.focus = Math.min(this.focus, Math.max(0, this.combat.targets.length - 1));
      this.combat.focus(this.focus);
    }
    this.overlay.hide();
    const button = (text: string, action: SpireAction, enabled = true): ChoiceButton => ({ label: text, enabled, onPress: () => this.send(action) });
    switch (state.phase) {
      case 'door':
        this.overlay.show(t('spire.ui.choose_door'), state.doors.map((door, index) => this.card('', t(`spire.door.${door}.name`), t(`spire.door.${door}.desc`), '', doorIcon(door), true, { type: 'chooseDoor', index })));
        break;
      case 'reward':
        this.overlay.show(t('spire.ui.choose_reward'), state.rewards.map((option, index) => {
          const text = rewardText(content, state, option);
          return this.card('', text.title, text.body, '', text.icon, true, { type: 'chooseReward', index });
        }), [button(t('spire.ui.skip'), { type: 'skipReward' })]);
        break;
      case 'shop': {
        const slot = upgradable(this.ctx())[0];
        this.overlay.show(t('spire.ui.shop_title', { gold: state.gold }), state.shop.map((item, index) => {
          const blocked = item.sold || item.cost > state.gold || (item.id === 'die' && state.dice.length >= rules.maxDice) || (item.id === 'upgrade' && !slot);
          const body = item.id === 'upgrade' && slot ? t('spire.reward.upgrade', slotName(content, state, slot.hero, slot.slot)) : '';
          return this.card('', t(`spire.shop.${item.id}`), body, item.sold ? t('spire.ui.sold') : t('spire.ui.cost', { n: item.cost }), SHOP_ICON[item.id], !blocked, { type: 'buy', index, ...(slot ?? {}) });
        }), [button(t('spire.ui.leave'), { type: 'leaveShop' })]);
        break;
      }
      case 'shrine':
        this.overlay.show(t('spire.ui.shrine_title'), [
          this.card('', t('spire.ui.shrine_heal'), '', '', 'icon_heart', true, { type: 'shrineHeal' }),
          ...upgradable(this.ctx()).slice(0, 3).map((ref) => this.card('', t('spire.ui.shrine_upgrade', slotName(content, state, ref.hero, ref.slot)), '', '', 'icon_star', true, { type: 'shrineUpgrade', ...ref })),
        ]);
        break;
      case 'bargain': {
        const boss = content.zones[zone - 1]?.boss[0] ?? '';
        const rule = content.enemies[boss]?.rule;
        this.note.text = rule ? t(`spire.house.${rule}`) : '';
        this.overlay.show(t('spire.ui.bargain_title', { boss: t(`spire.enemy.${boss}`) }), content.bargains.map((bargain) => {
          const on = state.bargains.includes(bargain.id);
          return this.card('', t(`spire.bargain.${bargain.id}.name`), t(`spire.bargain.${bargain.id}.desc`), on ? t('spire.ui.bargain_on') : t('spire.ui.bargain_off'), BARGAIN_ICON[bargain.reward] ?? '', on || state.bargains.length < rules.maxBargains, { type: 'toggleBargain', id: bargain.id });
        }), [button(t('spire.ui.enter_boss'), { type: 'enterBoss' })]);
        break;
      }
      case 'gamble':
        this.overlay.show(t('spire.ui.gamble_title', { n: state.pot }), [
          this.card('', t('spire.ui.gamble_yes'), '', '', 'icon_double_dice', true, { type: 'gamble', accept: true }),
          this.card('', t('spire.ui.gamble_no', { n: state.pot }), '', '', 'icon_gold', true, { type: 'gamble', accept: false }),
        ]);
        break;
      case 'ended':
        this.overlay.show(state.won ? t('spire.ui.won') : t('spire.ui.lost', { floor: state.floor }), [], [
          { label: t('spire.ui.again'), enabled: true, onPress: () => this.hooks.exit(true) },
          { label: t('spire.ui.to_menu'), enabled: true, onPress: () => this.hooks.exit(false) },
        ]);
        break;
      case 'combat':
    }
  }

  private pop(text: string, key: string, color: number, order: number): void {
    const at = this.combat.anchors.get(key);
    if (!at) return;
    const view = label(text, TEXT.damage, color, true);
    view.anchor.set(0.5);
    view.position.set(at.x, at.y);
    view.visible = false;
    this.addChildAt(view, this.getChildIndex(this.overlay));
    this.floats.push({ text: view, age: 0, delay: order * FLOAT.stagger });
  }

  /** Numbers and sounds for what just happened; the picture itself already shows the new state. */
  private play(events: SpireEvent[], before: Map<string, { x: number; y: number }>): void {
    const notes: string[] = [];
    let order = 0;
    const at = (key: string): { x: number; y: number } => this.combat.anchors.get(key) ?? before.get(key) ?? { x: DESIGN_WIDTH / 2, y: DESIGN_HEIGHT / 2 };
    const zone = Math.floor((this.state.floor - 1) / this.content.rules.zoneLength);
    for (const event of events) {
      if (event.type === 'slot') void this.fx.play('fx_dice_slot', at(`h${event.hero}`).x, at(`h${event.hero}`).y + 200, FX_SCALE.slot);
      else if (event.type === 'combo' && event.id) void this.fx.play(event.mult >= BIG_COMBO_FROM ? 'fx_combo_big' : 'fx_combo_small', DESIGN_WIDTH / 2, DESIGN_HEIGHT / 2, FX_SCALE.combo);
      else if (event.type === 'diceHit') void this.fx.play(event.kind === 'steal' ? 'fx_dice_steal' : 'fx_dice_lock', at('tray').x, at('tray').y, FX_SCALE.dice);
      else if (event.type === 'overdrive') void this.fx.play('fx_overdrive', DESIGN_WIDTH / 2, DESIGN_HEIGHT / 2, FX_SCALE.overdrive);
      else if (event.type === 'death' && event.side === 'enemy') void this.fx.play(DEATH_FX[zone] ?? 'fx_bone_shatter', at(String(event.target)).x, at(String(event.target)).y, FX_SCALE.death);
      else if (event.type === 'enemyActs' && event.kind === 'attack_all') void this.fx.play('fx_card_flurry', at('h1').x, at('h1').y + 100, FX_SCALE.combo);
      const sound = SOUND[event.type];
      if (sound) this.hooks.sound(sound);
      if (event.type === 'damage' && event.amount + event.blocked > 0) {
        this.hooks.sound(event.side === 'hero' ? 'hurt' : 'hit');
        this.pop(event.amount > 0 ? `-${event.amount}` : t('spire.fx.shield', { n: event.blocked }), event.side === 'hero' ? `h${event.target}` : String(event.target), event.side === 'hero' ? UI_COLOR.warn : UI_COLOR.damage, order++);
      } else if (event.type === 'heal') this.pop(`+${event.amount}`, event.side === 'hero' ? `h${event.target}` : String(event.target), UI_COLOR.heal, order++);
      else if (event.type === 'combo' && event.id) { notes.push(t('spire.ui.combo_now', { name: t(`spire.combo.${event.id}`), mult: event.mult })); this.hooks.sound('six'); }
      else if (event.type === 'mystery') notes.push(t(`spire.event.${event.id}`));
      else if (event.type === 'gamble') notes.push(t(event.won ? 'spire.ui.gamble_won' : 'spire.ui.gamble_lost', { roll: event.roll }));
      else if (event.type === 'heart') notes.push(t('spire.ui.heart_lost', { n: event.left }));
      else if (event.type === 'dieBroken') notes.push(t('spire.ui.broken'));
      else if (event.type === 'gold' && event.amount > 0) this.hooks.sound('coin');
      else if (event.type === 'gained' && event.what === 'relic') notes.push(`${t(`spire.relic.${event.id}`)}: ${modsText(this.content.relics[event.id]?.mods ?? {}).replace(/\n/g, ', ')}`);
      else if (event.type === 'ended') this.hooks.sound(event.won ? 'victory' : 'defeat');
    }
    if (notes.length > 0) this.note.text = notes.join('   ');
  }

  update(deltaMs: number): void {
    this.tweener.tick(deltaMs);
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

  handle(action: InputAction): void {
    if (this.state.phase !== 'combat') return this.overlay.handle(action);
    const targets = this.combat.targets;
    if (action === 'confirm') return targets[this.focus]?.press();
    if (action === 'alt') return this.send({ type: 'endTurn' });
    const step = action === 'left' || action === 'up' ? -1 : action === 'right' || action === 'down' ? 1 : 0;
    if (step === 0 || targets.length === 0) return;
    this.focus = (this.focus + step + targets.length) % targets.length;
    this.combat.focus(this.focus);
  }
}
