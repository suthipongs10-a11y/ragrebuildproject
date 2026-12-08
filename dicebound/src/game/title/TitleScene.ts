import { Container, Graphics, Sprite, type Texture } from 'pixi.js';
import type { Content } from '../../data/content';
import type { MapProgress } from '../../sim/maps';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../app/viewport';
import { prefersReducedMotion } from '../anim/tuning';
import { TITLE } from '../anim/titleTuning';
import { easeInOut } from '../anim/tween';
import { Ambient } from './Ambient';
import { Backdrop, hasWorldMap } from './Backdrop';
import { BossReveal } from './BossReveal';
import { Caption } from './Caption';
import { gradientTexture } from './draw';
import { Minimap } from './Minimap';
import { buildStops, type TitleStop } from './realms';
import { beatAt } from './timeline';

const EDGE = { top: 240, bottom: 320 };

/**
 * The animated scene behind the main menu: a camera touring the five realms, a boss stepping out at each stop,
 * clouds, dice and motes. It only reads the game data and the profile; it never touches run state.
 */
export class TitleScene extends Container {
  private readonly stops: TitleStop[];
  private readonly shaker = new Container();
  private readonly backdrop: Backdrop;
  private readonly ambient = new Ambient();
  private readonly reveal: BossReveal;
  private readonly caption: Caption;
  private readonly minimap: Minimap;
  private readonly wash = new Graphics().rect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT).fill(TITLE.vignette.ashenWash);
  private readonly textures: Texture[] = [];
  private time = 0;
  private paused = false;

  constructor(content: Content, progress: MapProgress) {
    super();
    this.stops = buildStops(content, progress);
    this.backdrop = new Backdrop(this.stops, hasWorldMap());
    this.reveal = new BossReveal(this.stops);
    this.caption = new Caption(this.stops);
    this.minimap = new Minimap(this.stops);
    this.wash.alpha = 0;
    this.shaker.addChild(this.backdrop, this.wash, this.ambient, this.reveal);
    this.addChild(this.shaker, this.edge(true), this.edge(false), this.caption, this.minimap, this.reveal.blinkLayer);
    this.update(0);
  }

  /** Dark band along the top or bottom edge, so the corner map and the caption sit on something calm. */
  private edge(top: boolean): Sprite {
    const a = TITLE.vignette.alpha;
    const height = top ? EDGE.top : EDGE.bottom;
    const texture = gradientTexture(1, height, top ? [[0, `rgba(8,3,14,${a})`], [1, 'rgba(8,3,14,0)']] : [[0, 'rgba(8,3,14,0)'], [1, `rgba(8,3,14,${a})`]], true);
    this.textures.push(texture);
    const sprite = new Sprite(texture);
    sprite.width = DESIGN_WIDTH;
    sprite.height = height;
    sprite.y = top ? 0 : DESIGN_HEIGHT - height;
    return sprite;
  }

  /** Frozen while another screen is open above the main menu. */
  setPaused(paused: boolean): void {
    this.paused = paused;
  }

  update(deltaMs: number): void {
    if (!this.paused) this.time += deltaMs;
    const reduced = prefersReducedMotion();
    const beat = beatAt(this.time, this.stops.length);
    const { dx } = this.backdrop.update(this.time, beat, reduced);
    this.ambient.update(this.time, dx, reduced);
    const shake = this.reveal.update(this.time, beat, reduced);
    this.shaker.position.set(shake.x, shake.y);
    this.caption.update(beat, reduced);
    this.minimap.update(this.time, beat, reduced);
    const last = this.stops.length - 1;
    const into = beat.next === last && beat.stop !== last ? easeInOut(beat.glide) : beat.stop === last ? (beat.glide > 0 ? 1 - easeInOut(beat.glide) : 1) : 0;
    this.wash.alpha = TITLE.vignette.ashenAlpha * into;
  }

  override destroy(options?: Parameters<Container['destroy']>[0]): void {
    super.destroy(options ?? { children: true });
    for (const texture of this.textures) texture.destroy(true);
  }
}
