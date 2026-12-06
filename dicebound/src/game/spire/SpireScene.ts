import { Container, Graphics, Sprite, Texture } from 'pixi.js';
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
import { TUNING } from '../anim/tuning';
import { Tweener } from '../anim/tween';
import { ChoiceOverlay, type ChoiceButton, type ChoiceCard } from '../views/ChoiceOverlay';
import { SpireActors } from './SpireActors';
import { fitCover } from './SpireArt';
import { SpireCombatView } from './SpireCombatView';
import { SpireHud } from './SpireHud';
import { SpirePlayback } from './SpirePlayback';
import { doorIcon, itemDesc, itemName, rarityName, RARITY_COLOR, rewardText, slotName } from './spireText';

export interface SpireHooks {
  sound(id: string): void;
  /** Called once the run is over and the player has chosen where to go. */
  exit(again: boolean): void;
  /** Once per applied action, with the state the sim returned (not while a turn is still being acted out). */
  saved(state: SpireState): void;
}

const TOP = { x: 40, noteY: 60 };
const CHEST = { x: 1400, y: 62, height: 150 };
const SHOP_ICON = { potion: 'icon_potion', upgrade: 'icon_star', die: 'spire_dice_blank_0', relic: 'icons_spire_relics_7' };
const BARGAIN_ICON: Record<string, string> = { relic: 'icons_spire_relics_7', die: 'spire_dice_blank_4', gold: 'icon_gold' };

/** The Spire mode's whole screen. It only reads the sim's state and sends it actions. */
export class SpireScene extends Container {
  private readonly combat: SpireCombatView;
  private readonly overlay: ChoiceOverlay;
  private readonly hud: SpireHud;
  private readonly chest = new Sprite();
  private readonly note = label('', TEXT.small, UI_COLOR.gold, true);
  private readonly tweener = new Tweener();
  private readonly actors: SpireActors;
  private readonly playback: SpirePlayback;
  /** True while a turn is being acted out; input only hurries it along. */
  private busy = false;
  private readonly intro = new Sprite();
  private selected: number[] = [];
  private focus = 0;

  constructor(
    private readonly content: SpireContent,
    private readonly assets: GameAssets,
    private readonly hooks: SpireHooks,
    /** Where the scene picks up: a new run's first fight, or whatever a save held. */
    private state: SpireState,
  ) {
    super();
    const idle = (run: () => void) => (): void => (this.busy ? this.hurry() : run());
    this.combat = new SpireCombatView(content, assets, {
      die: (uid) => idle(() => this.pressDie(uid))(),
      slot: (hero, slot) => idle(() => this.pressSlot(hero, slot))(),
      reroll: idle(() => this.reroll()),
      flip: idle(() => this.flip()),
      overdrive: idle(() => this.send({ type: 'overdrive' })),
      endTurn: idle(() => this.send({ type: 'endTurn' })),
    });
    this.actors = new SpireActors(content, assets, this.tweener);
    this.playback = new SpirePlayback(content, assets, this.combat, this.actors, this.tweener, (id) => hooks.sound(id));
    this.overlay = new ChoiceOverlay(assets.frame('btn_purple'), assets.frame('btn_purple_pressed'));
    this.hud = new SpireHud(assets);
    this.chest.anchor.set(0.5, 0);
    this.chest.visible = false;
    if (assets.has('ui_loot_chest_open')) {
      this.chest.texture = assets.frame('ui_loot_chest_open');
      this.chest.scale.set(CHEST.height / this.chest.texture.height);
      this.chest.position.set(CHEST.x, CHEST.y);
    }
    this.note.position.set(TOP.x, TOP.noteY);
    const back = new Graphics().rect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT).fill(COLOR.background);
    // Stops clicks falling through to the board game underneath.
    back.eventMode = 'static';
    this.intro.anchor.set(0.5);
    this.intro.position.set(DESIGN_WIDTH / 2, DESIGN_HEIGHT / 2);
    this.addChild(back, this.combat, this.actors, this.intro, this.overlay, this.chest, this.playback, this.hud, this.note);
    this.refresh();
  }

  static start(content: SpireContent, assets: GameAssets, hooks: SpireHooks, seed: number, heroes: string[]): SpireScene {
    return new SpireScene(content, assets, hooks, createSpireRun(content, seed, { heroes }).state);
  }

  get current(): SpireState {
    return this.state;
  }

  private ctx(): Ctx {
    // Read-only helpers want a context; this one's dice are never rolled.
    return { content: this.content, state: this.state, rng: createRng(0), events: [] };
  }

  private hurry(): void {
    this.tweener.speed = TUNING.spire.hurry;
  }

  private send(action: SpireAction): void {
    if (this.busy) return this.hurry();
    try {
      const step = applySpireAction(this.content, this.state, action);
      this.state = step.state;
      this.hooks.saved(this.state);
      this.selected = this.selected.filter((uid) => this.state.combat?.pool.some((die) => die.uid === uid && !die.locked && !die.slot));
      if (SpirePlayback.staged(step.events)) return void this.stage(step.events);
      this.refresh();
      this.playback.show(step.events);
      this.showNotes();
    } catch (error) {
      if (!(error instanceof IllegalActionError)) throw error;
      this.hooks.sound('bad');
    }
  }

  /** Acts the turn out on the old picture, then redraws to the state it led to. */
  private async stage(events: SpireEvent[]): Promise<void> {
    this.busy = true;
    await this.playback.turn(events);
    this.busy = false;
    this.tweener.speed = 1;
    this.refresh();
    this.showNotes();
  }

  private showNotes(): void {
    const notes = this.playback.takeNotes();
    if (notes.length > 0) this.note.text = notes.join('   ');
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
    this.hud.set(state, content, zone);
    this.chest.visible = state.phase === 'loot' && this.assets.has('ui_loot_chest_open');
    this.combat.visible = state.combat !== null;
    const portrait = `${content.enemies[content.zones[zone - 1]?.boss[0] ?? '']?.sprite ?? ''}_intro`;
    const backdrop = state.phase === 'bargain' ? portrait : state.phase === 'ended' ? (state.won ? 'ui_spire_victory' : 'ui_spire_defeat') : '';
    this.intro.visible = backdrop !== '' && this.assets.hasImage(backdrop);
    if (this.intro.visible) fitCover(this.intro, this.assets.image(backdrop));
    this.actors.visible = state.combat !== null;
    if (state.combat) {
      this.combat.draw(state, this.ctx(), this.selected, zone);
      this.actors.sync(state);
      this.playback.track(state);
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
          return this.card('', t(`spire.bargain.${bargain.id}.name`), t(`spire.bargain.${bargain.id}.desc`), on ? t('spire.ui.bargain_on') : t('spire.ui.bargain_off'), this.assets.has(`icons_spire_bargains_${bargain.id}`) ? `icons_spire_bargains_${bargain.id}` : BARGAIN_ICON[bargain.reward] ?? '', on || state.bargains.length < rules.maxBargains, { type: 'toggleBargain', id: bargain.id });
        }), [button(t('spire.ui.enter_boss'), { type: 'enterBoss' })]);
        break;
      }
      case 'loot': {
        const id = state.loot[0] ?? '';
        const item = content.items[id];
        if (!item) break;
        const tag = `${rarityName(item.rarity)} - ${itemName(id)}`;
        this.note.text = `${itemName(id)}: ${itemDesc(id)}`;
        this.overlay.show(t('spire.ui.loot_title', { left: state.loot.length }), state.team.map((hero, index) => {
          const held = hero.item ? content.items[hero.item] : undefined;
          // Giving a hero the item it already has sells the new copy.
          const footer = !hero.item || !held ? t('spire.ui.loot_empty') : hero.item === id ? t('spire.ui.loot_sell', { n: item.sell }) : t('spire.ui.loot_replaces', { item: itemName(hero.item), n: held.sell });
          return { ...this.card(tag, t('spire.ui.loot_give', { hero: t(`spire.hero.${hero.id}`) }), itemDesc(id), footer, item.icon, true, { type: 'equipLoot', hero: index }), tagColor: RARITY_COLOR[item.rarity] };
        }), [button(t('spire.ui.loot_sell', { n: item.sell }), { type: 'sellLoot' })]);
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

  update(deltaMs: number): void {
    this.tweener.tick(deltaMs);
    this.actors.update(deltaMs);
    this.playback.update(deltaMs);
    this.hud.update(deltaMs);
  }

  handle(action: InputAction): void {
    if (this.busy) return this.hurry();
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
