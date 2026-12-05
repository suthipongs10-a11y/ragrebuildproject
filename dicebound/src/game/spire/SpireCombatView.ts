import { Container, Graphics, Sprite } from 'pixi.js';
import { t } from '../../app/i18n';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../app/viewport';
import type { SpireContent } from '../../data/spireContent';
import { combatOf, rerollCostPct, slotCapacity } from '../../sim/spire/dice';
import { activeSlots, turnCombo } from '../../sim/spire/resolve';
import type { Ctx } from '../../sim/spire/team';
import type { PoolDie, SpireState } from '../../sim/spire/types';
import type { GameAssets } from '../assets';
import { TEXT } from '../layout';
import { UI_COLOR } from '../theme';
import { Button, label, panel } from '../ui/widgets';
import { itemBadge } from './SpireItemBadge';
import { effectText, enemyNotes, intentIcon, intentText, ruleIcon, ruleText, SEALED_ICON } from './spireText';

export const SPIRE_LAYOUT = {
  enemies: { y: 92, right: 1880, width: 300, height: 352, gap: 20, art: 176, artY: 40, nameY: 220, barY: 256, numbersY: 272, notesY: 302, intentIcon: 40 },
  heroes: { x: 40, y: 452, width: 452, gap: 16, height: 356, art: 110, textX: 134, right: 12, titleY: 8, barY: 46, itemY: 72 },
  slot: { y: 136, width: 210, height: 206, gap: 8 },
  tray: { x: 40, y: 866, die: 112, gap: 16 },
  buttons: { right: 1880, y: 884, width: 250, height: 84, gap: 14 },
  bar: { width: 200, height: 14 },
  dieInSlot: 58,
} as const;

/** Die body colour by type, so a glass die never looks like a bone one. */
const DIE_COLOR: Record<string, number> = { bone: 0xf4e3c1, iron: 0x9aa7b5, glass: 0x9fe8ff, cursed: 0x8a4fc7, gold: 0xf2b134, storm: 0x6f8cff };
const ZONE_COLOR = [0x2b1a2e, 0x1d2a33, 0x1c2547];
/** How much the scene is darkened so panels and text stay readable on top of it. */
const SCENE_DIM = 0.45;
const FOCUS_LINE = 5;
const RULE_ICON_SIZE = 34;
const LOCKED_TINT = 0x555555;
const DARK_DICE = ['iron', 'cursed', 'storm'];

/** Left edge of the i-th of `count` enemy cards; the actors stand on the same spots. */
export function enemyCardX(count: number, i: number): number {
  const L = SPIRE_LAYOUT.enemies;
  return L.right - (count - i) * (L.width + L.gap) + L.gap;
}

interface Meter { view: Graphics; text: ReturnType<typeof label>; width: number; max: number; color: number; rest: string }

export interface Target { x: number; y: number; w: number; h: number; press: () => void }

export interface CombatHandlers {
  die(uid: number): void;
  slot(hero: number, slot: number): void;
  reroll(): void;
  flip(): void;
  overdrive(): void;
  endTurn(): void;
}

function bar(width: number, value: number, max: number, color: number, into = new Graphics()): Graphics {
  const { height } = SPIRE_LAYOUT.bar;
  return into.clear().roundRect(0, 0, width, height, 4).fill(UI_COLOR.hpBack).roundRect(0, 0, Math.max(0, (width * value) / Math.max(1, max)), height, 4).fill(color);
}

/** Draws one fight from the state. Rebuilt after every action: nothing here holds game state. */
export class SpireCombatView extends Container {
  readonly targets: Target[] = [];
  /** Where numbers should pop: enemy uid or `h<index>` for heroes. */
  readonly anchors = new Map<string, { x: number; y: number }>();
  private readonly ring = new Graphics();
  private readonly meters = new Map<string, Meter>();

  constructor(
    private readonly content: SpireContent,
    private readonly assets: GameAssets,
    private readonly handlers: CombatHandlers,
  ) {
    super();
  }

  private art(frame: string, size: number, name: string): Container {
    if (this.assets.has(frame)) {
      const sprite = new Sprite(this.assets.frame(frame));
      sprite.scale.set(Math.min(size / sprite.texture.width, size / sprite.texture.height));
      return sprite;
    }
    // Stand-in for art that has not been made yet.
    const box = new Container();
    if (name === '') return box;
    const initial = label(name.slice(0, 1), TEXT.big, UI_COLOR.dim, true);
    initial.anchor.set(0.5);
    initial.position.set(size / 2, size / 2);
    const note = label(t('spire.ui.placeholder'), TEXT.small, UI_COLOR.dim);
    note.scale.set(0.6);
    note.position.set(8, size - 22);
    box.addChild(new Graphics().roundRect(0, 0, size, size, 12).fill({ color: UI_COLOR.panelLine, alpha: 0.5 }), initial, note);
    return box;
  }

  private dieFace(die: PoolDie, size: number, selected: boolean): Container {
    const view = new Container();
    const blank = this.content.dice[die.type]?.blank ?? '';
    const color = DIE_COLOR[die.type] ?? DIE_COLOR.bone ?? 0;
    if (this.assets.has(blank)) {
      const face = new Sprite(this.assets.frame(blank));
      face.width = size; face.height = size;
      if (die.locked) face.tint = LOCKED_TINT;
      view.addChild(face);
      if (selected) view.addChild(new Graphics().roundRect(-3, -3, size + 6, size + 6, size / 6).stroke({ width: FOCUS_LINE, color: UI_COLOR.gold }));
    } else {
      view.addChild(new Graphics().roundRect(0, 0, size, size, size / 6).fill(die.locked ? UI_COLOR.hpBack : color).stroke({ width: selected ? FOCUS_LINE : 3, color: selected ? UI_COLOR.gold : UI_COLOR.black }));
    }
    // Dark dice need light numbers.
    const dark = DARK_DICE.includes(die.type);
    const pips = label(die.value === 0 ? 'X' : String(die.value), size * 0.6, die.locked ? UI_COLOR.dim : dark ? UI_COLOR.text : UI_COLOR.black, true);
    pips.style.stroke = { color: dark ? UI_COLOR.black : UI_COLOR.text, width: Math.ceil(size / 28) };
    pips.anchor.set(0.5);
    pips.position.set(size / 2, size / 2);
    view.addChild(pips);
    return view;
  }

  private clickable(view: Container, w: number, h: number, press: () => void): void {
    view.eventMode = 'static';
    view.cursor = 'pointer';
    view.on('pointertap', press);
    this.targets.push({ x: view.x, y: view.y, w, h, press });
  }

  draw(state: SpireState, ctx: Ctx, selected: number[], zone: number): void {
    this.removeChild(this.ring);
    this.removeChildren().forEach((child) => child.destroy({ children: true }));
    this.targets.length = 0;
    this.anchors.clear();
    this.meters.clear();
    const combat = combatOf(ctx);
    const L = SPIRE_LAYOUT;
    this.addChild(new Graphics().rect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT).fill(ZONE_COLOR[zone - 1] ?? ZONE_COLOR[0] ?? 0));
    const scene = `bg_${this.content.zones[zone - 1]?.theme ?? ''}`;
    if (this.assets.hasImage(scene)) {
      const back = new Sprite(this.assets.image(scene));
      back.anchor.set(0.5);
      back.scale.set(Math.max(DESIGN_WIDTH / back.texture.width, DESIGN_HEIGHT / back.texture.height));
      back.position.set(DESIGN_WIDTH / 2, DESIGN_HEIGHT / 2);
      this.addChild(back, new Graphics().rect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT).fill({ color: UI_COLOR.black, alpha: SCENE_DIM }));
    }

    const foes = combat.enemies.filter((enemy) => enemy.hp > 0);
    foes.forEach((enemy, i) => {
      const card = new Container();
      card.position.set(enemyCardX(foes.length, i), L.enemies.y);
      const name = t(`spire.enemy.${enemy.id}`);
      const intent = intentText(this.content, enemy);
      const plan = label(intent.text, TEXT.small, intent.hostile ? UI_COLOR.warn : UI_COLOR.shield, true);
      plan.style.wordWrap = true; plan.style.wordWrapWidth = L.enemies.width - 16 - L.enemies.intentIcon; plan.position.set(14 + L.enemies.intentIcon, 8);
      const sign = this.art(intentIcon(this.content, enemy), L.enemies.intentIcon, '');
      sign.position.set(8, 4);
      const title = label(name, TEXT.small, UI_COLOR.text, true);
      title.style.wordWrap = true; title.style.wordWrapWidth = L.enemies.width - 16; title.position.set(10, L.enemies.nameY);
      const hp = bar(L.enemies.width - 20, enemy.hp, enemy.maxHp, UI_COLOR.hpEnemy);
      hp.position.set(10, L.enemies.barY);
      const status = [enemy.shield > 0 ? t('spire.fx.shield', { n: enemy.shield }) : '', enemy.poison > 0 ? t('spire.fx.poison', { n: enemy.poison }) : ''].filter(Boolean).join('  ');
      const numbers = label(`${enemy.hp}/${enemy.maxHp}  ${status}`, TEXT.small, UI_COLOR.text);
      this.meters.set(String(enemy.uid), { view: hp, text: numbers, width: L.enemies.width - 20, max: enemy.maxHp, color: UI_COLOR.hpEnemy, rest: `  ${status}` });
      numbers.scale.set(0.85); numbers.position.set(10, L.enemies.numbersY);
      const notes = label(enemyNotes(this.content, enemy), TEXT.small, UI_COLOR.dim);
      notes.scale.set(0.7); notes.style.wordWrap = true; notes.style.wordWrapWidth = (L.enemies.width - 16) / 0.7; notes.position.set(10, L.enemies.notesY);
      card.addChild(panel(L.enemies.width, L.enemies.height), sign, plan, title, hp, numbers, notes);
      this.anchors.set(String(enemy.uid), { x: card.x + L.enemies.width / 2, y: card.y + L.enemies.artY + L.enemies.art / 2 });
      this.addChild(card);
    });

    const active = activeSlots(ctx, combat);
    state.team.forEach((hero, h) => {
      const def = this.content.heroes[hero.id];
      if (!def) return;
      const box = new Container();
      box.position.set(L.heroes.x + h * (L.heroes.width + L.heroes.gap), L.heroes.y);
      box.alpha = hero.alive ? 1 : 0.4;
      const name = t(`spire.hero.${hero.id}`);
      const art = this.art(def.portrait, L.heroes.art, name);
      art.position.set(12, 12);
      const title = label(name, TEXT.body, UI_COLOR.text, true);
      title.position.set(L.heroes.textX, L.heroes.titleY);
      const barWidth = L.heroes.width - L.heroes.textX - L.heroes.right;
      const hp = bar(barWidth, hero.hp, hero.maxHp, UI_COLOR.hpTeam);
      hp.position.set(L.heroes.textX, L.heroes.barY);
      const numbers = label(`${hero.hp}/${hero.maxHp}`, TEXT.small, UI_COLOR.text);
      numbers.anchor.set(1, 0);
      numbers.position.set(L.heroes.width - L.heroes.right, L.heroes.titleY + 4);
      this.meters.set(`h${h}`, { view: hp, text: numbers, width: barWidth, max: hero.maxHp, color: UI_COLOR.hpTeam, rest: '' });
      const gear = itemBadge(this.content, this.assets, hero.item, L.heroes.width - L.heroes.textX - L.heroes.right);
      gear.position.set(L.heroes.textX, L.heroes.itemY);
      box.addChild(panel(L.heroes.width, L.heroes.height), art, title, hp, numbers, gear);
      this.anchors.set(`p${h}`, { x: box.x + L.heroes.width / 2, y: box.y + L.slot.y + L.slot.height / 2 });
      this.addChild(box);
      def.slots.forEach((slot, s) => {
        const sealed = combat.sealed.some((ref) => ref.hero === h && ref.slot === s);
        const dice = combat.pool.filter((die) => die.slot?.hero === h && die.slot.slot === s);
        const firing = active.find((entry) => entry.ref.hero === h && entry.ref.slot === s);
        const level = hero.levels[s] ?? 1;
        const scale = 1 + this.content.rules.slotLevelBonus * (level - 1);
        const view = new Container();
        view.position.set(box.x + 12 + s * (L.slot.width + L.slot.gap), box.y + L.slot.y);
        const back = new Graphics().roundRect(0, 0, L.slot.width, L.slot.height, 10).fill({ color: UI_COLOR.black, alpha: 0.35 })
          .stroke({ width: 3, color: sealed ? UI_COLOR.warn : firing ? UI_COLOR.gold : UI_COLOR.panelLine });
        const head = label(`${t(`spire.slot.${slot.id}`)}  ${t('spire.ui.level', { n: level })}`, TEXT.small, UI_COLOR.text, true);
        head.scale.set(0.8); head.position.set(8, 6);
        const rule = label(sealed ? t('spire.ui.sealed') : ruleText(slot.rule), TEXT.small, sealed ? UI_COLOR.warn : UI_COLOR.gold, true);
        const mark = this.art(sealed ? SEALED_ICON : ruleIcon(slot.rule), RULE_ICON_SIZE, '');
        mark.position.set(6, 32);
        rule.position.set(12 + RULE_ICON_SIZE, 34);
        const text = label(slot.effects.map((effect) => effectText(effect, scale, firing ? firing.pips : null)).join('\n'), TEXT.small, UI_COLOR.text);
        text.scale.set(0.75); text.style.wordWrap = true; text.style.wordWrapWidth = (L.slot.width - 14) / 0.75; text.position.set(8, 70);
        view.addChild(back, mark, rule, head, text);
        for (let i = 0; i < slotCapacity(slot.rule); i += 1) {
          const die = dice[i];
          const holder: Container = die ? this.dieFace(die, L.dieInSlot, false) : new Graphics().roundRect(0, 0, L.dieInSlot, L.dieInSlot, 8).stroke({ width: 2, color: UI_COLOR.dim });
          holder.position.set(8 + i * (L.dieInSlot + 8), L.slot.height - L.dieInSlot - 8);
          view.addChild(holder);
        }
        this.addChild(view);
        if (hero.alive && !sealed) this.clickable(view, L.slot.width, L.slot.height, () => this.handlers.slot(h, s));
      });
    });

    combat.pool.forEach((die, i) => {
      const view = this.dieFace(die, L.tray.die, selected.includes(die.uid));
      view.position.set(L.tray.x + i * (L.tray.die + L.tray.gap), L.tray.y);
      view.alpha = die.slot ? 0.35 : 1;
      const kind = label(t(`spire.die.${die.type}.name`), TEXT.small, UI_COLOR.dim);
      kind.scale.set(0.6); kind.position.set(view.x, view.y + L.tray.die + 4);
      this.addChild(view, kind);
      if (!die.locked && die.value > 0) this.clickable(view, L.tray.die, L.tray.die, () => this.handlers.die(die.uid));
    });

    this.anchors.set('tray', { x: L.tray.x + (combat.pool.length * (L.tray.die + L.tray.gap)) / 2, y: L.tray.y + L.tray.die / 2 });
    const combo = turnCombo(ctx, active);
    const mult = Math.round(combo.mult * 100) / 100;
    const banner = label(combo.id ? t('spire.ui.combo_now', { name: t(`spire.combo.${combo.id}`), mult }) : t('spire.ui.no_combo', { mult }), TEXT.title, combo.id ? UI_COLOR.gold : UI_COLOR.dim, true);
    banner.position.set(L.tray.x, L.tray.y - 52);
    const hint = label(t('spire.ui.hint_combat'), TEXT.small, UI_COLOR.dim);
    hint.position.set(L.tray.x, 1040);
    this.addChild(banner, hint);

    const cost = rerollCostPct(ctx);
    const left = combat.freeRerolls - combat.rerollsUsed;
    const canFlip = !combat.flipped && state.team.some((hero) => hero.alive && this.content.heroes[hero.id]?.passive === 'flip');
    const charged = state.overdrive >= this.content.rules.overdriveNeeded;
    const specs: Array<{ text: string; skin: string; on: boolean; press: () => void }> = [
      { text: cost > 0 ? t('spire.ui.reroll_blood', { n: Math.round(cost) }) : t('spire.ui.reroll_free', { n: left }), skin: 'btn_green', on: true, press: this.handlers.reroll },
      { text: t('spire.ui.flip'), skin: 'btn_purple', on: canFlip, press: this.handlers.flip },
      { text: t('spire.ui.overdrive_go'), skin: 'btn_purple', on: charged, press: this.handlers.overdrive },
      { text: t('spire.ui.end_turn'), skin: 'btn_gold', on: true, press: this.handlers.endTurn },
    ];
    const shown = specs.filter((spec) => spec.on);
    shown.forEach((spec, i) => {
      const skin = this.assets.has(spec.skin) ? spec.skin : 'btn_purple';
      const button = new Button(this.assets.frame(skin), this.assets.frame(`${skin}_pressed`), L.buttons.width, L.buttons.height, spec.text, spec.press);
      button.position.set(L.buttons.right - (shown.length - i) * (L.buttons.width + L.buttons.gap) + L.buttons.gap, L.buttons.y);
      this.addChild(button);
      this.targets.push({ x: button.x, y: button.y, w: L.buttons.width, h: L.buttons.height, press: spec.press });
    });
    this.addChild(this.ring);
  }

  /** Moves one health bar during playback, before the full redraw catches up. */
  setHp(key: string, value: number): void {
    const meter = this.meters.get(key);
    if (!meter) return;
    const hp = Math.max(0, Math.min(meter.max, value));
    bar(meter.width, hp, meter.max, meter.color, meter.view);
    meter.text.text = `${hp}/${meter.max}${meter.rest}`;
  }

  focus(index: number): void {
    const target = this.targets[index];
    this.ring.clear();
    if (target) this.ring.roundRect(target.x - 6, target.y - 6, target.w + 12, target.h + 12, 12).stroke({ width: FOCUS_LINE, color: UI_COLOR.text });
  }
}
