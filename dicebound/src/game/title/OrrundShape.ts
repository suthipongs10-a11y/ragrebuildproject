import { Container, Graphics } from 'pixi.js';
import { TITLE } from '../anim/titleTuning';

/** Points of the hulking body, head and crown, in a 600-tall box centred on the origin. */
const BODY: ReadonlyArray<number> = [-70, -140, -150, -165, -250, -150, -300, -235, -285, -110, -250, -40, -290, 60, -240, 180, -200, 300, -150, 262, -100, 300, -50, 268, 0, 300, 50, 262, 100, 300, 150, 268, 200, 300, 240, 180, 290, 60, 250, -40, 285, -110, 300, -235, 250, -150, 150, -165, 70, -140];
const HEAD: ReadonlyArray<number> = [-75, -210, -60, -135, -30, -108, 30, -108, 60, -135, 75, -210, 50, -228, -50, -228];
const CROWN: ReadonlyArray<number> = [-92, -214, -100, -300, -58, -256, -28, -352, 0, -262, 28, -352, 58, -256, 100, -300, 92, -214];
const HORN_L: ReadonlyArray<number> = [-70, -212, -124, -250, -142, -340, -96, -262, -60, -226];
const HORN_R: ReadonlyArray<number> = [70, -212, 124, -250, 142, -340, 96, -262, 60, -226];
const PARTS = [BODY, HEAD, CROWN, HORN_L, HORN_R];
const EYES: ReadonlyArray<readonly [number, number]> = [[-28, -172], [28, -172]];
const TALLY = { x: [-66, -33, 0, 33], top: 0, bottom: 96, slashFrom: [-90, 76], slashTo: [58, 16] } as const;
const LOOK = { rimWidth: 5, glowWidth: 16, glowAlpha: 0.28, eyeR: 17, haloR: 58, haloAlpha: 0.6, pulseHz: 0.9, pulseDepth: 0.3, tallyAlpha: 0.85, tallyWidth: 7 } as const;

/**
 * "Orrund, the Tallyking Below" as a drawn silhouette: a crowned, hulking shape with ember eyes and a tally scratched
 * on the chest. Stands in until `boss_orrund_portrait` exists.
 */
export class OrrundShape extends Container {
  private readonly eyes = new Graphics();

  constructor(rim: number) {
    super();
    const body = new Graphics();
    for (const pts of PARTS) body.poly([...pts]).fill(TITLE.silhouetteFill);
    // A soft wide stroke under a thin bright one reads as a rim light.
    const glow = new Graphics();
    const edge = new Graphics();
    for (const pts of PARTS) {
      glow.poly([...pts]).stroke({ width: LOOK.glowWidth, color: rim, alpha: LOOK.glowAlpha, join: 'round' });
      edge.poly([...pts]).stroke({ width: LOOK.rimWidth, color: rim, join: 'round' });
    }
    glow.blendMode = 'add';
    const tally = new Graphics();
    for (const x of TALLY.x) tally.moveTo(x, TALLY.top).lineTo(x, TALLY.bottom);
    tally.moveTo(TALLY.slashFrom[0], TALLY.slashFrom[1]).lineTo(TALLY.slashTo[0], TALLY.slashTo[1]);
    tally.stroke({ width: LOOK.tallyWidth, color: rim, alpha: LOOK.tallyAlpha, cap: 'round' });
    this.eyes.blendMode = 'add';
    this.addChild(glow, body, edge, tally, this.eyes);
    this.drawEyes(1);
  }

  private drawEyes(pulse: number): void {
    this.eyes.clear();
    for (const [x, y] of EYES) {
      this.eyes.circle(x, y, LOOK.haloR).fill({ color: TITLE.colors.ember, alpha: LOOK.haloAlpha * pulse });
      this.eyes.circle(x, y, LOOK.eyeR).fill({ color: 0xffd08a, alpha: pulse });
    }
  }

  /** Eyes breathe slowly. */
  update(timeMs: number, still: boolean): void {
    this.drawEyes(still ? 1 : 1 - LOOK.pulseDepth + LOOK.pulseDepth * Math.sin((timeMs / 1000) * Math.PI * 2 * LOOK.pulseHz));
  }
}
