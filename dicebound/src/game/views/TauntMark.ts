import { Container, Graphics, Text } from 'pixi.js';
import { prefersReducedMotion, TUNING } from '../anim/tuning';
import { easeOut, type Tweener } from '../anim/tween';
import { FONT_FAMILY, SKILL_COLOR } from '../theme';

/** Shown on a unit that is drawing enemy attacks: a ring on the ground and a shield badge with the attacks left. */
export class TauntMark extends Container {
  readonly ring = new Graphics();
  private readonly badge = new Container();
  private readonly count: Text;
  private shown = 0;

  constructor(private readonly tweener: Tweener) {
    super();
    const { ringRx, ringRy, line, color, badgeX, badgeY, badgeRadius, font } = TUNING.skill.taunt;
    this.ring.ellipse(0, -ringRy / 2, ringRx, ringRy).stroke({ width: line + 5, color: SKILL_COLOR.dark, alpha: 0.7 });
    this.ring.ellipse(0, -ringRy / 2, ringRx, ringRy).stroke({ width: line, color });
    const r = badgeRadius;
    const back = new Graphics();
    back.poly([-r, -r * 0.8, r, -r * 0.8, r, r * 0.1, 0, r * 1.2, -r, r * 0.1]).fill(color).stroke({ width: 5, color: SKILL_COLOR.dark, join: 'round' });
    this.count = new Text({ text: '', style: { fontFamily: FONT_FAMILY, fontWeight: '900', fontSize: font, fill: 0xffffff, stroke: { color: SKILL_COLOR.dark, width: 5 } } });
    this.count.anchor.set(0.5);
    this.count.position.set(0, -r * 0.25);
    this.badge.addChild(back, this.count);
    this.badge.position.set(badgeX, badgeY);
    this.addChild(this.ring, this.badge);
    this.visible = false;
    this.eventMode = 'none';
  }

  set(attacks: number): void {
    const was = this.shown;
    this.shown = attacks;
    this.visible = attacks > 0;
    if (attacks <= 0) return;
    this.count.text = String(attacks);
    if (attacks > was) {
      void this.tweener.run(TUNING.skill.taunt.pop, (t) => {
        this.badge.scale.set(1 + 0.6 * Math.sin(t * Math.PI));
      }, easeOut);
    }
  }

  update(timeMs: number): void {
    if (!this.visible) return;
    const wave = 0.5 + 0.5 * Math.sin((timeMs / TUNING.skill.taunt.pulsePeriod) * Math.PI * 2);
    this.ring.alpha = prefersReducedMotion() ? 1 : 0.55 + 0.45 * wave;
  }
}
