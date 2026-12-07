import { Container, Graphics, Sprite, type Texture } from 'pixi.js';
import { TITLE } from '../anim/titleTuning';
import { TITLE_ART } from '../anim/titleArt';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../app/viewport';
import { makeMarker, titleTexture } from './draw';
import type { TitleStop } from './realms';
import { backdropLife, cameraAt, type Beat } from './timeline';

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
const EMERGENCY = 0x1c1024;

/**
 * The picture behind everything. With `title_world_map` it is a big painted map and a camera that glides realm to
 * realm; without it, each realm's battle backdrop gets a slow Ken Burns pan and the tour crossfades between them.
 */
export class Backdrop extends Container {
  readonly worldMode: boolean;
  private readonly world = new Container();
  private readonly pins: Container[] = [];
  private readonly layers: Sprite[] = [];

  constructor(private readonly stops: TitleStop[], mapTexture: Texture | null) {
    super();
    this.addChild(new Graphics().rect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT).fill(EMERGENCY));
    this.worldMode = mapTexture !== null;
    if (mapTexture) this.buildWorld(mapTexture);
    else this.buildLayers();
  }

  private buildWorld(texture: Texture): void {
    const map = new Sprite(texture);
    map.width = TITLE.mapSize.w;
    map.height = TITLE.mapSize.h;
    this.world.addChild(map);
    for (const stop of this.stops) {
      const pin = makeMarker(stop.kind, TITLE.worldPin);
      pin.position.set(stop.centre.x * TITLE.mapSize.w, stop.centre.y * TITLE.mapSize.h);
      this.world.addChild(pin);
      this.pins.push(pin);
    }
    this.addChild(this.world);
  }

  private buildLayers(): void {
    for (const stop of this.stops) {
      const texture = titleTexture(stop.backdropId);
      const sprite = new Sprite(texture ?? undefined);
      sprite.anchor.set(0.5);
      sprite.visible = texture !== null;
      sprite.tint = TITLE.tint[stop.id];
      this.layers.push(sprite);
      this.addChild(sprite);
    }
  }

  /** Screen offset the whole map moved by this frame (clouds use it for parallax). */
  update(timeMs: number, beat: Beat, reduced: boolean): { dx: number; dy: number } {
    if (this.worldMode) return this.updateWorld(beat, reduced);
    this.updateLayers(timeMs, reduced);
    return { dx: 0, dy: 0 };
  }

  private updateWorld(beat: Beat, reduced: boolean): { dx: number; dy: number } {
    const { w, h } = TITLE.mapSize;
    const cover = Math.max(DESIGN_WIDTH / w, DESIGN_HEIGHT / h);
    const cam = reduced ? { x: 0.5, y: 0.5, zoom: 1 } : cameraAt(beat, this.stops.map((s) => s.centre));
    const scale = cover * cam.zoom;
    const focusX = reduced ? DESIGN_WIDTH / 2 : TITLE.focus.x;
    const focusY = reduced ? DESIGN_HEIGHT / 2 : TITLE.focus.y;
    // Keep the map covering the screen, with room for the shake.
    const m = TITLE.shake.amp + 2;
    const x = clamp(focusX - cam.x * w * scale, DESIGN_WIDTH - w * scale + m, -m);
    const y = clamp(focusY - cam.y * h * scale, DESIGN_HEIGHT - h * scale + m, -m);
    const moved = { dx: x - this.world.x, dy: y - this.world.y };
    this.world.scale.set(scale);
    this.world.position.set(x, y);
    for (const pin of this.pins) pin.scale.set(1 / scale);
    return moved;
  }

  private updateLayers(timeMs: number, reduced: boolean): void {
    const kb = TITLE.kenBurns;
    this.stops.forEach((stop, i) => {
      const layer = this.layers[i];
      if (!layer?.visible) return;
      const { alpha, life } = backdropLife(timeMs, i, this.stops.length);
      layer.alpha = alpha;
      if (alpha <= 0) return;
      const t = reduced ? 0.5 : life;
      const cover = Math.max(DESIGN_WIDTH / layer.texture.width, DESIGN_HEIGHT / layer.texture.height);
      layer.scale.set(cover * (kb.from + (kb.to - kb.from) * t));
      const dir = kb.drifts[i % kb.drifts.length] ?? [0, 0];
      layer.position.set(DESIGN_WIDTH / 2 + dir[0] * kb.drift * (t - 0.5), DESIGN_HEIGHT / 2 + dir[1] * kb.drift * (t - 0.5));
    });
  }
}

/** True when the painted world map exists. */
export function hasWorldMap(): Texture | null {
  return titleTexture(TITLE_ART.worldMap);
}
