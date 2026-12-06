import { Container, Graphics, Sprite, type Texture } from 'pixi.js';
import { RARITIES, type Rarity } from '../../../data/gameSchema';
import { artStore } from '../../artStore';
import { prefersReducedMotion } from '../../anim/tuning';
import { RARITY_COLOR } from '../../theme';
import { drawItemIcon, ICON_BOX, ICON_TILT } from './itemIcons';
import { INV } from './tuning';


export type AuraMode = 'none' | 'rare' | 'all';

export interface IconOpts {
  /** Draw the rarity frame around the art. */
  frame?: boolean;
  /** Which rarities get the looping aura behind the art. */
  aura?: AuraMode;
  /** `baseId` is a slot name: show the empty-slot silhouette instead of an item. */
  ghost?: boolean;
}

const RARE_INDEX = RARITIES.indexOf('rare');

/** True when the sprite for this rarity and base exists (so callers can skip their own drawn border). */
export function hasItemArt(rarity: Rarity, baseId: string): boolean {
  return artStore()?.has(`item_${rarity}_${baseId}`) ?? false;
}

export function hasRarityFrame(rarity: Rarity): boolean {
  return artStore()?.has(`ui_rarity_frames_${rarity}`) ?? false;
}

/**
 * One item picture centred on its origin: [aura] [rarity frame] [item sprite]. Falls back to the code-drawn icon
 * (itemIcons.ts) for any id the atlas does not have. `size` is the frame's side in px.
 */
export class ItemIcon extends Container {
  private readonly aura = new Sprite();
  private readonly frameSprite = new Sprite();
  private readonly art = new Sprite();
  private readonly fallback = new Graphics();
  private auraFrames: Texture[] = [];

  constructor() {
    super();
    this.eventMode = 'none';
    for (const s of [this.aura, this.frameSprite, this.art]) s.anchor.set(0.5);
    this.aura.blendMode = 'add';
    // onRender runs every frame the sprite is drawn, so a looping aura needs no ticker and costs nothing off screen.
    this.aura.onRender = () => {
      const n = this.auraFrames.length;
      if (n === 0) return;
      const step = prefersReducedMotion() ? 0 : Math.floor(performance.now() / INV.art.auraFrameMs);
      this.aura.texture = this.auraFrames[step % n] as Texture;
    };
    this.addChild(this.aura, this.frameSprite, this.art, this.fallback);
  }

  show(rarity: Rarity | null, baseId: string, size: number, opts: IconOpts = {}): void {
    const { art } = INV;
    const store = artStore();
    const color = rarity ? RARITY_COLOR[rarity] : 0;
    const wantFrame = !!opts.frame && rarity !== null && hasRarityFrame(rarity);
    this.frameSprite.visible = wantFrame;
    if (wantFrame && store && rarity) {
      this.frameSprite.texture = store.frame(`ui_rarity_frames_${rarity}`);
      this.frameSprite.width = this.frameSprite.height = size;
    }
    const auraOn = !!rarity && !opts.ghost && (opts.aura === 'all' || (opts.aura === 'rare' && RARITIES.indexOf(rarity) >= RARE_INDEX));
    this.auraFrames = auraOn && store && rarity ? store.sequence(`fx_item_aura_${rarity}`) : [];
    this.aura.visible = this.auraFrames.length > 0;
    if (this.aura.visible) {
      this.aura.texture = this.auraFrames[0] as Texture;
      this.aura.width = this.aura.height = size * art.auraScale;
    }
    const id = opts.ghost ? `item_slot_icons_${baseId}` : rarity ? `item_${rarity}_${baseId}` : '';
    const have = !!store && id !== '' && store.has(id);
    this.art.visible = have;
    this.fallback.visible = !have;
    if (have && store) {
      this.art.texture = store.frame(id);
      this.art.width = this.art.height = size * (wantFrame ? art.inFrameShare : art.bareShare);
      this.art.alpha = opts.ghost ? art.ghostAlpha : 1;
    } else {
      const slotBase = opts.ghost ? ({ weapon: 'sword', armor: 'plate', accessory: 'ring' } as Record<string, string>)[baseId] ?? '' : baseId;
      drawItemIcon(this.fallback, slotBase, color, !!opts.ghost);
      this.fallback.pivot.set(ICON_BOX / 2);
      this.fallback.scale.set((size * art.inFrameShare) / ICON_BOX);
      this.fallback.rotation = ICON_TILT[slotBase] ?? 0;
    }
  }
}
