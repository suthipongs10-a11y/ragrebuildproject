import { Container, Graphics, Sprite, type Text } from 'pixi.js';
import { t } from '../../app/i18n';
import type { SpireContent } from '../../data/spireContent';
import type { SpireState } from '../../sim/spire/types';
import { TUNING, prefersReducedMotion } from '../anim/tuning';
import type { GameAssets } from '../assets';
import { TEXT } from '../layout';
import { UI_COLOR } from '../theme';
import { label } from '../ui/widgets';

/** Order of `icons_spire_hud_*` in the atlas. */
const ICON = { heart: 0, gold: 1, momentum: 2, shield: 3, overdrive: 4, floor: 5 } as const;
const HUD = { x: 40, y: 8, height: 46, icon: 38, gap: 8, group: 30, pad: 12, barWidth: 340, backAlpha: 0.5, readyGlow: 0.55, textScale: 0.9 };
const PERCENT = 100;

/** The strip along the top: floor, zone, hearts, gold, momentum, shield as icon + number, and the overdrive meter. */
export class SpireHud extends Container {
  private readonly back = new Graphics();
  private readonly body = new Container();
  private readonly fill: Sprite;
  private readonly glow: Sprite;
  private readonly cut = new Graphics();
  private readonly percent: Text;
  private readonly ready: Text;
  private readonly values: Record<'floor' | 'zone' | 'heart' | 'gold' | 'momentum' | 'shield', Text>;
  private readonly plain: Text;
  private readonly icons: Record<keyof typeof ICON, Sprite>;
  private readonly frame: Sprite;
  private readonly fancy: boolean;
  private charged = false;
  private clock = 0;

  constructor(private readonly assets: GameAssets) {
    super();
    this.eventMode = 'none';
    this.fancy = assets.has('icons_spire_hud_0') && assets.has('ui_overdrive_bar_0') && assets.has('ui_overdrive_bar_1');
    const word = (colour: number): Text => label('', TEXT.body, colour, true);
    this.values = { floor: word(UI_COLOR.text), zone: word(UI_COLOR.gold), heart: word(UI_COLOR.warn), gold: word(UI_COLOR.gold), momentum: word(UI_COLOR.damage), shield: word(UI_COLOR.shield) };
    this.icons = {} as Record<keyof typeof ICON, Sprite>;
    for (const [name, index] of Object.entries(ICON) as Array<[keyof typeof ICON, number]>) {
      const sprite = new Sprite(assets.frame(`icons_spire_hud_${index}`));
      sprite.scale.set(HUD.icon / Math.max(sprite.texture.width, sprite.texture.height));
      this.icons[name] = sprite;
    }
    this.frame = new Sprite(assets.frame('ui_overdrive_bar_0'));
    this.fill = new Sprite(assets.frame('ui_overdrive_bar_1'));
    this.glow = new Sprite(assets.frame('ui_overdrive_bar_1'));
    this.glow.blendMode = 'add';
    this.fill.mask = this.cut;
    this.glow.mask = this.cut;
    this.percent = label('', TEXT.small, UI_COLOR.text, true);
    this.ready = label(t('spire.ui.overdrive_go'), TEXT.small, UI_COLOR.gold, true);
    this.plain = label('', TEXT.body, UI_COLOR.text, true);
    this.body.addChild(this.cut);
    this.addChild(this.back, this.body);
  }

  /** Redraws every value from the state. */
  set(state: SpireState, content: SpireContent, zone: number): void {
    const { rules } = content;
    const streak = rules.momentum[Math.min(state.momentum, rules.momentum.length - 1)] ?? 1;
    const fraction = Math.min(1, state.overdrive / rules.overdriveNeeded);
    this.charged = fraction >= 1;
    const percent = t('spire.ui.overdrive', { n: Math.floor(fraction * PERCENT) });
    this.body.removeChildren();
    if (!this.fancy) {
      this.plain.text = [t('spire.ui.floor', { floor: state.floor, max: rules.floors }), t(`spire.zone.${zone}`), t('spire.ui.hearts', { n: state.hearts }), t('spire.ui.gold', { n: state.gold }), t('spire.ui.momentum', { n: streak }), t('spire.ui.shield', { n: state.shield }), percent].join('   ');
      this.plain.position.set(HUD.x, HUD.y + 4);
      this.body.addChild(this.plain);
      this.drawBack(this.plain.width);
      return;
    }
    this.values.floor.text = `${state.floor}/${rules.floors}`;
    this.values.zone.text = t(`spire.zone.${zone}`);
    this.values.heart.text = String(state.hearts);
    this.values.gold.text = String(state.gold);
    this.values.momentum.text = `x${streak}`;
    this.values.shield.text = String(state.shield);
    let x = HUD.x + HUD.pad;
    const put = (node: Sprite | Text, gap: number): void => {
      node.position.set(x, HUD.y + (HUD.height - node.height) / 2);
      this.body.addChild(node);
      x += node.width + gap;
    };
    const pair = (icon: keyof typeof ICON, value: Text): void => {
      put(this.icons[icon], HUD.gap);
      put(value, HUD.group);
    };
    pair('floor', this.values.floor);
    put(this.values.zone, HUD.group);
    pair('heart', this.values.heart);
    pair('gold', this.values.gold);
    pair('momentum', this.values.momentum);
    pair('shield', this.values.shield);
    put(this.icons.overdrive, HUD.gap);
    const scale = HUD.barWidth / this.frame.texture.width;
    for (const part of [this.frame, this.fill, this.glow]) part.scale.set(scale);
    const barY = HUD.y + (HUD.height - this.frame.height) / 2;
    for (const part of [this.frame, this.fill, this.glow]) part.position.set(x, barY);
    this.cut.clear().rect(x, barY, this.frame.width * fraction, this.frame.height).fill(UI_COLOR.text);
    this.fill.alpha = this.charged ? 1 : 0.9;
    this.glow.visible = this.charged;
    this.body.addChild(this.frame, this.fill, this.glow);
    x += this.frame.width + HUD.gap;
    const text = this.charged ? this.ready : this.percent;
    this.percent.text = percent;
    this.percent.scale.set(HUD.textScale);
    this.ready.scale.set(HUD.textScale);
    put(text, 0);
    this.drawBack(x - HUD.x);
  }

  private drawBack(width: number): void {
    this.back.clear().roundRect(HUD.x, HUD.y, width + HUD.pad, HUD.height, HUD.height / 3).fill({ color: UI_COLOR.black, alpha: HUD.backAlpha });
  }

  /** Makes a full meter breathe so it reads as ready. */
  update(deltaMs: number): void {
    this.clock += deltaMs;
    if (!this.charged || !this.fancy) return;
    const wave = prefersReducedMotion() ? 1 : 0.5 + 0.5 * Math.sin((this.clock / TUNING.spire.hudPulse) * Math.PI * 2);
    this.glow.alpha = HUD.readyGlow * wave;
  }
}
