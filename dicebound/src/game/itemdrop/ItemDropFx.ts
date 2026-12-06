import { Container, Graphics, type Text } from 'pixi.js';
import { t } from '../../app/i18n';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../app/viewport';
import type { Content } from '../../data/content';
import type { Rarity } from '../../data/gameSchema';
import type { DropSource, ItemInstance } from '../../sim/types';
import { AwakeningFx } from '../AwakeningFx';
import { prefersReducedMotion, TUNING } from '../anim/tuning';
import { arc, backOut, easeIn, easeOut, type Tweener } from '../anim/tween';
import { ParticlePool } from '../skillfx/particles';
import { RARITY_COLOR, UI_COLOR } from '../theme';
import { label } from '../ui/widgets';
import type { BoardView } from '../views/BoardView';
import type { BattleView } from '../views/BattleView';
import { Wings } from '../views/Wings';
import { DropIcon, type Anchor } from './dropAnchors';
import { DropArt } from './DropArt';
import { ItemCard } from './ItemCard';
import { dropSource } from './dropSource';

const D = TUNING.drop;
type Profile = (typeof D.tiers)[Rarity];
const TAU = Math.PI * 2;
const WHITE = 0xffffff;
const DARK = 0x120818;
const WING_COLOR = 0xffe08a;
const FLASH_STEPS = 2;

function mix(a: number, b: number, k: number): number {
  const channel = (shift: number): number => Math.round(((a >> shift) & 0xff) * (1 - k) + ((b >> shift) & 0xff) * k);
  return (channel(16) << 16) | (channel(8) << 8) | channel(0);
}

/** A ring drawn once: a dark rim under a bright line, tinted and scaled per use. */
function ringShape(): Graphics {
  const { radius, line } = D.ring;
  return new Graphics().circle(0, 0, radius).stroke({ width: line + 6, color: DARK, alpha: 0.6 }).circle(0, 0, radius).stroke({ width: line, color: WHITE });
}

/** Rays: wedges of light from one point, two interleaved sets (8 each) so a mythic drop is twice as dense. */
function raySet(offset: number, shortEnd: boolean): Graphics {
  const { length, wedge } = D.rays;
  const g = new Graphics();
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * TAU + offset;
    const reach = length * (shortEnd ? 0.72 : 1);
    g.poly([0, 0, Math.cos(angle - wedge) * reach, Math.sin(angle - wedge) * reach, Math.cos(angle + wedge) * reach, Math.sin(angle + wedge) * reach]).fill({ color: WHITE, alpha: D.rays.alpha });
  }
  return g;
}

/**
 * The item drop moment: an orb pops out of its source with a burst and a column of light, becomes a card
 * in the middle of the board, is held for as long as its rarity deserves, then flies to whoever got it.
 * Drops are played one after the other by the event player, so they never overlap.
 */
export class ItemDropFx {
  private readonly layer = new Container();
  private readonly wash = new Graphics();
  private readonly flash = new Graphics();
  private readonly rays = new Container();
  private readonly raysA = raySet(0, false);
  private readonly raysB = raySet(TAU / 16, true);
  private readonly card = new ItemCard();
  private readonly orb = new Container();
  private readonly orbDisc = new Graphics();
  private readonly orbIcon = new DropIcon();
  private readonly title: Text = label('', D.tiers.legendary.title, UI_COLOR.text, true);
  private readonly rings = [ringShape(), ringShape()];
  private readonly parts: ParticlePool;
  private readonly light: AwakeningFx;
  private readonly wings: Wings;
  private readonly art: DropArt;

  constructor(
    private readonly content: Content,
    private readonly tweener: Tweener,
    private readonly board: BoardView,
    private readonly battle: BattleView,
    private readonly cue: (id: string) => void,
  ) {
    this.layer.eventMode = 'none';
    this.wash.rect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT).fill(DARK);
    this.flash.rect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT).fill(WHITE);
    this.rays.addChild(this.raysA, this.raysB);
    this.rays.position.set(D.stage.x, D.stage.y);
    this.orb.addChild(this.orbDisc, this.orbIcon);
    this.title.anchor.set(0.5);
    this.title.position.set(D.stage.x, D.stage.y - D.stage.titleLift);
    this.card.position.set(D.stage.x, D.stage.y);
    this.parts = new ParticlePool(this.layer, tweener);
    this.light = new AwakeningFx(tweener);
    this.wings = new Wings(tweener);
    this.art = new DropArt(tweener);
    this.hideAll();
    this.layer.addChild(this.wash, this.rays, this.card, this.title, this.orb, ...this.rings, this.art, this.flash);
  }

  private hideAll(): void {
    for (const node of [this.wash, this.flash, this.rays, this.card, this.title, this.orb, ...this.rings]) node.visible = false;
    this.wash.alpha = 0;
    this.flash.alpha = 0;
    this.card.rotation = 0;
    this.card.alpha = 1;
  }

  /** Plays one drop from its source to `dest`; resolves when the card has arrived. */
  async play(item: ItemInstance, source: DropSource, tileIndex: number | undefined, dest: Anchor): Promise<void> {
    const parent = this.board.parent;
    if (!parent) return;
    // Added last: on top of the board, the battle, the HUD and any open overlay.
    parent.addChild(this.layer);
    const p = D.tiers[item.rarity];
    const color = RARITY_COLOR[item.rarity];
    const calm = prefersReducedMotion();
    const from = dropSource(this.board, source, tileIndex);
    const stage = D.stage;
    this.card.set(this.content, item);
    this.setupOrb(item, color);
    if (p.popSound) this.cue(p.popSound);
    if (calm) {
      await this.reveal(item, p, color, calm);
    } else {
      if (this.art.has(item.rarity)) await this.art.openChest(item.rarity, from, color, p.hold > 0 ? 1 : D.art.quick);
      this.burstAt(from, color, p.ring, p.burst);
      if (p.beam) void this.light.play(this.layer, from.x, from.y, color, p.beam, p.ring >= D.tiers.legendary.ring);
      await this.flyOrb(from, p.pop);
      await this.reveal(item, p, color, calm);
    }
    if (p.hold > 0) await this.hold(p, calm);
    await this.send(stage, dest, p, color, calm);
    this.hideAll();
  }

  private setupOrb(item: ItemInstance, color: number): void {
    const { radius, icon } = D.orb;
    this.orbDisc.clear().circle(0, 0, radius + 6).fill(DARK).circle(0, 0, radius).fill(color).circle(0, 0, radius * 0.8).fill({ color: DARK, alpha: 0.82 });
    this.orbIcon.showItem(item.rarity, item.baseId, icon);
  }

  /** Ring and sparks at a point, in the rarity's colour. */
  private burstAt(at: Anchor, color: number, ringScale: number, count: number): void {
    const ring = this.rings[0];
    if (ring) void this.pulse(ring, at, color, D.ring.from, ringScale * 2.2, D.ring.time);
    const { speed, gravity, life, size, endSize } = D.particles;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * TAU + (i % 2) * 0.2;
      const fast = speed * (0.55 + 0.45 * ((i * 7) % 5) / 4);
      this.parts.emit({ x: at.x, y: at.y, vx: Math.cos(angle) * fast, vy: Math.sin(angle) * fast - speed * 0.3, gravity, life, size, endSize, color: i % 3 === 0 ? WHITE : color, shape: i % 2 === 0 ? 'spark' : 'dot', add: true });
    }
  }

  private async pulse(ring: Graphics, at: Anchor, color: number, from: number, to: number, time: number): Promise<void> {
    ring.tint = color;
    ring.position.set(at.x, at.y);
    ring.visible = true;
    await this.tweener.run(time, (v) => {
      ring.scale.set(from + (to - from) * v);
      ring.alpha = 1 - v * v;
    }, easeOut);
    ring.visible = false;
  }

  private async flyOrb(from: Anchor, time: number): Promise<void> {
    this.orb.visible = true;
    this.orb.alpha = 1;
    await this.tweener.run(time, (v) => {
      this.orb.x = from.x + (D.stage.x - from.x) * v;
      this.orb.y = from.y + (D.stage.y - from.y) * v - D.orb.arc * arc(v);
      this.orb.scale.set(0.4 + 0.8 * easeOut(v));
      this.orb.rotation = Math.sin(v * Math.PI * 2) * 0.25;
    }, easeIn);
    this.orb.visible = false;
  }

  /** The orb becomes the card; the big moments add the wash, rays, flash, rarity word, wings and shake. */
  private async reveal(item: ItemInstance, p: Profile, color: number, calm: boolean): Promise<void> {
    const big = p.dim > 0;
    this.card.visible = true;
    this.card.position.set(D.stage.x, D.stage.y);
    if (p.revealSound) this.cue(p.revealSound);
    if (calm) {
      // Reduced motion: a plain card and one soft wash, no shaking, spinning or particles.
      this.card.scale.set(p.scale);
      this.card.alpha = 1;
      if (big) void this.washFlash(color, D.calm.flash, D.calm.flashTime);
      return;
    }
    const tasks: Array<Promise<void>> = [
      this.tweener.run(p.open, (v) => {
        this.card.scale.set(p.scale * (0.45 + 0.55 * v));
        this.card.alpha = Math.min(1, v * 3);
      }, backOut),
    ];
    if (p.shake) {
      this.board.shake(p.shake);
      if (p.shake === 'heavy' || p.shake === 'huge') this.battle.shake(p.shake === 'huge' ? TUNING.shake.heavy * 1.5 : TUNING.shake.heavy);
    }
    if (p.dim > 0) tasks.push(this.dimTo(p.dim, p.open));
    if (p.flash > 0) void this.screenFlash(p.flash, p.dim >= D.tiers.mythic.dim);
    if (p.rays !== 0) this.showRays(p.rays, color);
    if (p.title > 0) this.showTitle(item, p.title, color);
    if (p.wings) {
      this.wings.position.set(0, TUNING.wings.shoulderY * D.wings.scale + D.wings.lift);
      void this.wings.play(this.card, WING_COLOR, D.wings.scale);
    }
    if (item.rarity === 'mythic') this.art.reveal({ x: D.stage.x, y: D.stage.y });
    this.burstAt({ x: D.stage.x, y: D.stage.y }, color, p.ring * 0.7, Math.round(p.burst * 0.6));
    await Promise.all(tasks);
  }

  private showRays(count: 8 | 16, color: number): void {
    this.rays.visible = true;
    this.rays.alpha = 1;
    this.raysA.tint = color;
    this.raysB.tint = color;
    this.raysB.visible = count === 16;
  }

  private showTitle(item: ItemInstance, size: number, color: number): void {
    this.title.text = t(`rarity.${item.rarity}`).toUpperCase();
    this.title.style.fontSize = size;
    this.title.style.fill = color;
    this.title.style.stroke = { color: DARK, width: D.title.stroke };
    this.title.visible = true;
    this.title.alpha = 1;
    void this.tweener.run(D.title.in, (v) => this.title.scale.set(D.title.startScale + (1 - D.title.startScale) * v), backOut);
  }

  private async dimTo(alpha: number, time: number): Promise<void> {
    this.wash.visible = true;
    const from = this.wash.alpha;
    await this.tweener.run(time, (v) => {
      this.wash.alpha = from + (alpha - from) * v;
    }, easeOut);
  }

  /** A full-scene flash; the mythic one starts gold-white and ends blood red. */
  private async screenFlash(alpha: number, mythic: boolean): Promise<void> {
    this.layer.addChild(this.flash);
    this.flash.visible = true;
    this.flash.tint = D.flash.warm;
    await this.tweener.run(D.flash.in, (v) => {
      this.flash.alpha = alpha * v;
    });
    await this.tweener.run(D.flash.out, (v) => {
      this.flash.alpha = alpha * (1 - v);
      if (mythic) this.flash.tint = mix(D.flash.warm, D.flash.red, Math.min(1, v * FLASH_STEPS));
    }, easeOut);
    this.flash.visible = false;
  }

  private async washFlash(color: number, alpha: number, time: number): Promise<void> {
    this.flash.visible = true;
    this.flash.tint = color;
    await this.tweener.run(time, (v) => {
      this.flash.alpha = alpha * (1 - v);
    });
    this.flash.visible = false;
  }

  /** Holds the card; a slow swell stands in for slow motion, so the speed setting still scales the wait. */
  private async hold(p: Profile, calm: boolean): Promise<void> {
    if (calm) return this.tweener.wait(Math.min(p.hold, D.calm.hold));
    const { grow, wobble } = D.drift;
    await this.tweener.run(p.hold, (v) => {
      this.card.scale.set(p.scale * (1 + grow * easeOut(v)));
      this.card.rotation = Math.sin(v * TAU * 1.5) * wobble;
      this.rays.rotation = v * TAU * D.rays.spin * (p.hold / 1000);
    });
    this.card.rotation = 0;
  }

  /** The card shrinks along a curve to its owner; the wash and rays let go as it leaves. */
  private async send(from: Anchor, to: Anchor, p: Profile, color: number, calm: boolean): Promise<void> {
    const time = calm ? D.calm.fly : p.fly;
    const startAlpha = this.wash.alpha;
    const { arc: lift, endScale, fadeFrom } = D.fly;
    const ctrl = { x: (from.x + to.x) / 2, y: Math.min(from.y, to.y) - lift };
    const wings = this.wings;
    if (this.title.visible) void this.tweener.run(D.title.out, (v) => {
      this.title.alpha = 1 - v;
    });
    await this.tweener.run(time, (v) => {
      const u = 1 - v;
      this.card.x = u * u * from.x + 2 * u * v * ctrl.x + v * v * to.x;
      this.card.y = u * u * from.y + 2 * u * v * ctrl.y + v * v * to.y;
      this.card.scale.set(p.scale + (endScale - p.scale) * easeIn(v));
      this.card.alpha = v < fadeFrom ? 1 : 1 - (v - fadeFrom) / (1 - fadeFrom);
      this.wash.alpha = startAlpha * u;
      this.rays.alpha = u;
    }, easeIn);
    wings.visible = false;
    if (!calm) {
      const ring = this.rings[1];
      if (ring) void this.pulse(ring, to, color, D.ring.from, D.ring.arriveTo, D.ring.time / 2);
      const { arriveSpeed, arriveLife, size, endSize } = D.particles;
      for (let i = 0; i < D.fly.arrive; i++) {
        const angle = (i / D.fly.arrive) * TAU;
        this.parts.emit({ x: to.x, y: to.y, vx: Math.cos(angle) * arriveSpeed, vy: Math.sin(angle) * arriveSpeed, life: arriveLife, size: size * 0.7, endSize, color: i % 2 === 0 ? WHITE : color, shape: 'spark', add: true });
      }
    }
  }
}
