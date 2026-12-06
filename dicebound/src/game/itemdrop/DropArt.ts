import { Container, Sprite } from 'pixi.js';
import type { Rarity } from '../../data/gameSchema';
import { artStore } from '../artStore';
import { TUNING } from '../anim/tuning';
import { backOut, easeIn, type Tweener } from '../anim/tween';
import { FxLayer } from '../views/FxLayer';
import type { Anchor } from './dropAnchors';

const A = TUNING.drop.art;

/** Pack 09 treasure chest for an item drop: closed, then open with a light column and a burst, then gone as the orb leaves. */
export class DropArt extends Container {
  private readonly fx: FxLayer | null;
  private readonly chest = new Sprite();

  constructor(private readonly tweener: Tweener) {
    super();
    this.eventMode = 'none';
    const art = artStore();
    this.fx = art ? new FxLayer(art, tweener) : null;
    this.chest.anchor.set(0.5, 0.7);
    this.chest.visible = false;
    this.addChild(this.chest);
    if (this.fx) this.addChild(this.fx);
  }

  /** True when this rarity has chest art (otherwise the caller goes straight to the orb). */
  has(rarity: Rarity): boolean {
    return artStore()?.has(`item_chests_${rarity}_closed`) ?? false;
  }

  /** Plays the chest at `from`; resolves when it has faded and the orb may fly. `speed` < 1 shortens the beat for cheap drops. */
  async openChest(rarity: Rarity, from: Anchor, color: number, speed: number): Promise<void> {
    const art = artStore();
    if (!art || !this.has(rarity)) return;
    const c = this.chest;
    c.texture = art.frame(`item_chests_${rarity}_closed`);
    c.width = c.height = A.chestSize;
    const base = c.scale.x;
    c.position.set(from.x, from.y);
    c.alpha = 1;
    c.visible = true;
    await this.tweener.run(A.chestIn * speed, (v) => c.scale.set(base * (0.3 + 0.7 * v)), backOut);
    await this.tweener.wait(A.chestShut * speed);
    c.texture = art.frame(`item_chests_${rarity}_open`);
    c.scale.set(base * A.openPop);
    void this.fx?.play('fx_item_drop_beam', from.x, from.y - A.beamLift, A.beamScale, color);
    void this.fx?.play('fx_item_burst', from.x, from.y - A.burstLift, A.burstScale);
    await this.tweener.run(A.chestOpen * speed, (v) => c.scale.set(base * (A.openPop - (A.openPop - 1) * v)));
    await this.tweener.run(A.chestFade * speed, (v) => {
      c.alpha = 1 - v;
    }, easeIn);
    c.visible = false;
  }

  /** The mythic reveal bloom, centred on the card. */
  reveal(at: Anchor): void {
    void this.fx?.play('fx_mythic_reveal', at.x, at.y, A.revealScale);
  }
}
