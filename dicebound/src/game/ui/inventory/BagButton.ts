import { Container, Graphics, Sprite, type Text } from 'pixi.js';
import { prefersReducedMotion } from '../../anim/tuning';
import { arc, type Tweener } from '../../anim/tween';
import { UI_COLOR } from '../../theme';
import { artStore } from '../../artStore';
import { txt } from './kit';
import { INV } from './tuning';

/** The always-there BAG button: a satchel, an item count, and a gold "!" while the bag holds an upgrade. */
export class BagButton extends Container {
  private readonly count: Text;
  private readonly alert = new Container();
  private pulsing = false;
  private readonly art: Sprite | null;
  private upgrade = false;

  constructor(private readonly tweener: Tweener, onPress: () => void) {
    super();
    const { size, badge, radius } = INV.bagButton;
    const back = new Graphics().roundRect(0, 0, size, size, radius).fill({ color: UI_COLOR.panel, alpha: 0.94 }).stroke({ width: 5, color: UI_COLOR.gold });
    const bag = new Graphics();
    const s = size / 100;
    const out = { width: 6, color: 0x1a0e22, join: 'round' as const };
    const shape = (x: number, y: number, w: number, h: number, r: number, color: number): void => void bag.roundRect(x * s, y * s, w * s, h * s, r * s).fill(color).stroke(out);
    shape(14, 52, 14, 28, 6, 0x8a5a32);
    shape(72, 52, 14, 28, 6, 0x8a5a32);
    shape(24, 22, 52, 64, 22, 0xb9824a);
    shape(30, 58, 40, 22, 6, 0x8a5a32);
    bag.moveTo(24 * s, 46 * s).lineTo(76 * s, 46 * s).stroke({ width: 5, color: 0x1a0e22 });
    shape(44, 40, 12, 14, 3, UI_COLOR.gold);
    bag.circle(50 * s, 14 * s, 8 * s).stroke({ width: 8, color: 0x1a0e22 });
    bag.circle(50 * s, 14 * s, 8 * s).stroke({ width: 3, color: 0xe6c08a });
    // Pack 09 art: three states of one round button. The drawn satchel stays as the fallback if a frame is missing.
    const assets = artStore();
    const useArt = !!assets?.has('ui_bag_button_normal');
    this.art = useArt && assets ? new Sprite(assets.frame('ui_bag_button_normal')) : null;
    if (this.art) {
      this.art.width = this.art.height = size;
      back.visible = false;
      bag.visible = false;
    }
    const dot = new Graphics().circle(0, 0, badge).fill(UI_COLOR.panel).stroke({ width: 4, color: UI_COLOR.gold });
    this.count = txt('0', 34, UI_COLOR.text, { bold: true });
    this.count.anchor.set(0.5);
    dot.position.set(size - badge * 0.4, size - badge * 0.4);
    this.count.position.copyFrom(dot.position);
    const bang = new Graphics().circle(0, 0, badge).fill(UI_COLOR.gold).stroke({ width: 4, color: 0x1a0e22 });
    const mark = txt('!', 42, 0x1a0e22, { bold: true });
    mark.style.stroke = { color: UI_COLOR.gold, width: 0 };
    mark.anchor.set(0.5);
    this.alert.addChild(bang, mark);
    this.alert.position.set(badge * 0.4, badge * 0.4);
    this.alert.visible = false;
    this.addChild(back, bag, ...(this.art ? [this.art] : []), dot, this.count, this.alert);
    this.eventMode = 'static';
    this.cursor = 'pointer';
    this.on('pointertap', onPress);
    this.on('pointerdown', () => this.showState(true));
    for (const name of ['pointerup', 'pointerupoutside', 'pointerout'] as const) this.on(name, () => this.showState(false));
  }

  private showState(pressed: boolean): void {
    const assets = artStore();
    if (!this.art || !assets) return;
    const id = pressed ? 'ui_bag_button_pressed' : this.upgrade ? 'ui_bag_button_new_item' : 'ui_bag_button_normal';
    this.art.texture = assets.frame(id);
  }

  set(count: number, upgrade: boolean): void {
    this.count.text = String(count);
    this.alert.visible = upgrade;
    this.upgrade = upgrade;
    this.showState(false);
    if (upgrade && !this.pulsing && !prefersReducedMotion()) void this.pulse();
  }

  /** Breathes while the alert shows; stops by itself once it is gone. */
  private async pulse(): Promise<void> {
    this.pulsing = true;
    while (this.alert.visible && this.pulsing && !prefersReducedMotion()) {
      await this.tweener.run(INV.bagButton.pulse, (v) => this.alert.scale.set(1 + INV.bagButton.pulseScale * arc(v)));
    }
    this.alert.scale.set(1);
    this.pulsing = false;
  }
}
