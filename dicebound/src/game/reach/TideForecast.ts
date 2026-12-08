import { Container, Graphics, Sprite } from 'pixi.js';
import { t } from '../../app/i18n';
import type { Tide } from '../../sim/types';
import { TUNING } from '../anim/tuning';
import { easeOut, type Tweener } from '../anim/tween';
import type { GameAssets } from '../assets';
import { label } from '../ui/widgets';

const F = TUNING.reach.forecast;
const C = TUNING.reach.colors;
const HALF = 0.5;

/** One forecast slot: the token's socket and the token itself. */
interface Slot {
  socket: Sprite;
  token: Sprite;
}

/** A slot's look: the coming roll's tide, or held by a Lantern Buoy. */
export type ForecastToken = Tide | 'frozen';

/** The coming roll's tide, then the next ones; rolls a Lantern Buoy holds (after the first) show its lantern. */
export function forecastTokens(tides: Tide[], held: number): ForecastToken[] {
  return tides.map((tide, i) => (i > 0 && i <= held ? 'frozen' : tide));
}

/**
 * The tide strip: "TIDE" and the next rolls' tides as tokens in sockets, the coming roll first and bigger.
 * Rolls a Lantern Buoy holds show the lantern token. Sits where the wind indicator would (no map has both).
 */
export class TideForecast extends Container {
  private readonly plate = new Graphics();
  private readonly title = label('', F.font, C.foam, true);
  private readonly slots: Slot[] = [];
  private shown: string | null = null;

  constructor(
    private readonly assets: GameAssets,
    private readonly tweener: Tweener,
  ) {
    super();
    this.title.anchor.set(0, HALF);
    this.addChild(this.plate, this.title);
    this.position.set(F.x, F.y);
    this.eventMode = 'none';
    this.visible = false;
  }

  hide(): void {
    this.visible = false;
    this.shown = null;
  }

  /** Redraws for these tokens (the coming roll first); pops when they differ from what was on show. */
  show(tokens: ForecastToken[]): void {
    const key = tokens.join(',');
    if (key === this.shown) return;
    const changed = this.shown !== null;
    this.shown = key;
    this.title.text = t('tide.label');
    const height = F.first;
    this.title.position.set(0, height / 2);
    let x = this.title.width + F.labelGap;
    tokens.forEach((token, i) => {
      const slot = this.slot(i);
      const size = i === 0 ? F.first : F.token;
      slot.socket.visible = slot.token.visible = true;
      slot.token.texture = this.assets.frame(`ui_tide_${token}`);
      for (const sprite of [slot.socket, slot.token]) {
        sprite.width = sprite.height = size;
        sprite.position.set(x + size / 2, height / 2);
      }
      x += size + F.gap;
    });
    for (let i = tokens.length; i < this.slots.length; i++) {
      const slot = this.slots[i];
      if (slot) slot.socket.visible = slot.token.visible = false;
    }
    const width = x - F.gap;
    const first = tokens[0] ?? 'ebb';
    this.plate
      .clear()
      .roundRect(-F.padX, -F.padY, width + F.padX * 2, height + F.padY * 2, F.radius)
      .fill({ color: F.plate, alpha: F.plateAlpha })
      .stroke({ color: first === 'flood' ? C.deep : C.sea, width: F.line });
    this.visible = true;
    if (changed) void this.pop();
  }

  private slot(i: number): Slot {
    let slot = this.slots[i];
    if (!slot) {
      const socket = new Sprite(this.assets.frame('ui_tide_socket'));
      const token = new Sprite();
      socket.anchor.set(HALF);
      token.anchor.set(HALF);
      this.addChild(socket, token);
      slot = { socket, token };
      this.slots.push(slot);
    }
    return slot;
  }

  private async pop(): Promise<void> {
    const first = this.slots[0];
    if (!first) return;
    const { time, scale } = F.pop;
    const base = first.token.scale.x;
    await this.tweener.run(time, (v) => first.token.scale.set(base * (scale - (scale - 1) * v)), easeOut);
  }
}
