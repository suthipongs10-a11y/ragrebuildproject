import { Container, Graphics, Sprite, type Text, type Texture } from 'pixi.js';
import { t } from '../../../app/i18n';
import type { Rarity } from '../../../data/gameSchema';
import type { Combo } from '../../../sim/types';
import type { GameAssets } from '../../assets';
import { COMBO_COLOR, RARITY_COLOR, CHAIN_COLOR, UI_COLOR } from '../../theme';
import { txt } from '../inventory/kit';
import { NUDGE } from '../charms/tuning';

/** What one nudge button promises: where the pawn would land and what the new die value would set off. */
export interface NudgePreview {
  value: number;
  tileName: string;
  tileIcon: Texture;
  combo: Combo | null;
  rarity: Rarity | null;
  chain: boolean;
}

const BASE = { fill: 0x3a2350, edge: 0x9a78bb };
const PAD = 12;
const GAP = 8;

function fit(text: Text, width: number): void {
  text.scale.set(1);
  if (text.width > width) text.scale.set(Math.max(0.55, width / text.width));
}

/** One of the two nudge buttons: arrow and -1 / +1, the die it would make, and a one-line preview of the landing tile. */
export class NudgeButton extends Container {
  private readonly back = new Graphics();
  private readonly arrow = new Graphics();
  private readonly delta: Text;
  private readonly die = new Sprite();
  private readonly tile = new Sprite();
  private readonly tileText: Text;
  private readonly combo: Text;
  private readonly gem = new Graphics();
  private readonly rarity: Text;
  private readonly bolt = new Graphics();
  private enabled = false;

  constructor(private readonly assets: GameAssets, readonly dir: 1 | -1, onTap: () => void) {
    super();
    const { dock, text, icon } = NUDGE;
    this.delta = txt(dir > 0 ? '+1' : '−1', text.delta, UI_COLOR.text, { bold: true });
    this.tileText = txt('', text.name, UI_COLOR.text, { bold: true });
    this.combo = txt('', text.tag, UI_COLOR.text, { bold: true });
    this.rarity = txt('', text.rarity, UI_COLOR.text, { bold: true });
    this.die.width = icon.die;
    this.die.height = icon.die;
    this.tile.width = icon.tile;
    this.tile.height = icon.tile;
    const edge = dir > 0 ? dock.w - PAD : PAD;
    const s = dir > 0 ? -1 : 1;
    this.arrow.poly([edge, 22, edge + s * 20, 8, edge + s * 20, 36]).fill(UI_COLOR.text);
    this.arrow.poly([edge, 22, edge + s * 20, 8, edge + s * 20, 36]).stroke({ width: 3, color: UI_COLOR.black, join: 'round' });
    this.bolt.poly([8, 0, 0, 14, 7, 14, 3, 28, 14, 10, 7, 10]).fill(CHAIN_COLOR.glow).stroke({ width: 2, color: CHAIN_COLOR.under, join: 'round' });
    this.addChild(this.back, this.arrow, this.delta, this.die, this.tile, this.tileText, this.combo, this.gem, this.rarity, this.bolt);
    this.eventMode = 'static';
    this.cursor = 'pointer';
    this.on('pointertap', () => this.enabled && onTap());
    this.set(null);
  }

  /** `preview` null = nothing to show (no nudge left, or the die cannot go that way): the button greys out. */
  set(preview: NudgePreview | null, live = preview !== null): void {
    const { dock, disabledAlpha, icon } = NUDGE;
    this.enabled = live && preview !== null;
    this.alpha = this.enabled ? 1 : disabledAlpha;
    this.cursor = this.enabled ? 'pointer' : 'default';
    const color = preview?.combo ? COMBO_COLOR[preview.combo] : BASE.edge;
    this.back.clear().roundRect(0, 0, dock.w, dock.h, dock.radius).fill(preview?.combo ? { color, alpha: 0.28 } : BASE.fill).stroke({ width: dock.line, color });
    const out = this.dir > 0;
    // Line 1: arrow, delta, the die it makes; the combo tag sits at the far end.
    const row1 = 22;
    this.delta.anchor.set(out ? 1 : 0, 0.5);
    this.delta.position.set(out ? dock.w - PAD - 20 - GAP : PAD + 20 + GAP, row1);
    for (const piece of [this.die, this.tile, this.tileText, this.combo, this.gem, this.rarity, this.bolt]) piece.visible = preview !== null;
    if (!preview) return;
    this.die.texture = this.assets.frame(`die_${preview.value}`);
    this.die.width = icon.die;
    this.die.height = icon.die;
    this.die.anchor.set(0, 0.5);
    this.die.position.set(out ? dock.w - PAD - 20 - GAP * 2 - this.delta.width - icon.die : PAD + 20 + GAP * 2 + this.delta.width, row1);
    this.combo.visible = preview.combo !== null;
    if (preview.combo) {
      this.combo.text = t(`combo.${preview.combo}`);
      this.combo.style.fill = COMBO_COLOR[preview.combo];
      this.combo.anchor.set(out ? 0 : 1, 0.5);
      this.combo.position.set(out ? PAD : dock.w - PAD, row1);
      fit(this.combo, dock.w - PAD * 2 - 20 - GAP * 3 - this.delta.width - icon.die);
    }
    // Line 2: the tile it lands on, then the loot it would drop and a bolt when it chains.
    const row2 = 64;
    this.tile.texture = preview.tileIcon;
    this.tile.width = icon.tile;
    this.tile.height = icon.tile;
    this.tile.anchor.set(0, 0.5);
    this.tile.position.set(PAD, row2);
    let right = dock.w - PAD;
    this.bolt.visible = preview.chain;
    if (preview.chain) {
      right -= 18;
      this.bolt.position.set(right, row2 - 14);
      right -= GAP;
    }
    this.gem.clear();
    this.rarity.visible = preview.rarity !== null;
    if (preview.rarity) {
      const tone = RARITY_COLOR[preview.rarity];
      this.rarity.text = t(`rarity.${preview.rarity}`);
      this.rarity.style.fill = tone;
      fit(this.rarity, 120);
      this.rarity.anchor.set(1, 0.5);
      this.rarity.position.set(right, row2);
      right -= this.rarity.width + GAP;
      this.gem.poly([right - 12, row2, right, row2 - 12, right + 12, row2, right, row2 + 12]).fill(tone).stroke({ width: 2, color: UI_COLOR.black, join: 'round' });
      right -= 12 + GAP;
    }
    this.tileText.text = preview.tileName;
    this.tileText.anchor.set(0, 0.5);
    this.tileText.position.set(PAD + icon.tile + GAP, row2);
    fit(this.tileText, right - (PAD + icon.tile + GAP));
  }
}
