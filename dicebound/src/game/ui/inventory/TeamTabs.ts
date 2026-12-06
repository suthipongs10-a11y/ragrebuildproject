import { Container, Graphics, NineSliceSprite, Sprite, type Text } from 'pixi.js';
import type { Content } from '../../../data/content';
import type { RunState } from '../../../sim/types';
import type { GameAssets } from '../../assets';
import { realFrame } from '../../artStore';
import { UI_COLOR } from '../../theme';
import { unitPrefix } from '../../unitLook';
import { txt } from './kit';
import { INV } from './tuning';

interface Tab {
  view: Container;
  back: Graphics;
  /** `ui_tab_idle` / `ui_tab_selected`, 9-sliced to the tab; null when the art is missing. */
  art: NineSliceSprite | null;
  face: Sprite;
  stars: Text;
}

/** The unit tabs along the top of the character sheet. */
export class TeamTabs extends Container {
  private readonly tabs: Tab[] = [];

  constructor(private readonly content: Content, private readonly assets: GameAssets) {
    super();
    this.position.set(INV.tabs.x, INV.tabs.y);
  }

  set(state: RunState, openUid: number, onPick: (uid: number) => void): void {
    const { w, h, gap, portrait, radius, fallenAlpha } = INV.tabs;
    while (this.tabs.length < state.team.length) this.tabs.push(this.makeTab());
    this.tabs.forEach((tab, i) => {
      const unit = state.team[i];
      tab.view.visible = unit !== undefined;
      if (!unit) return;
      const on = unit.uid === openUid;
      tab.view.position.set(i * (w + gap), 0);
      const plate = realFrame(on ? 'ui_tab_selected' : 'ui_tab_idle');
      tab.art ??= plate ? new NineSliceSprite({ texture: plate, leftWidth: INV.tabs.slice, rightWidth: INV.tabs.slice, topHeight: INV.tabs.slice, bottomHeight: INV.tabs.slice }) : null;
      if (tab.art && plate) {
        tab.art.texture = plate;
        tab.art.width = w;
        tab.art.height = h;
        if (!tab.art.parent) tab.view.addChildAt(tab.art, 0);
      }
      tab.back.visible = !plate;
      if (!plate) tab.back.clear().roundRect(0, 0, w, h, radius).fill(on ? 0x4a2f63 : 0x2f1d3c).stroke({ width: on ? 6 : 3, color: on ? UI_COLOR.gold : UI_COLOR.panelLine });
      tab.face.texture = this.assets.frame(`${unitPrefix(this.content.units[unit.unitId]?.sprite ?? '', unit.tier)}_idle`);
      tab.face.scale.set(Math.min(portrait / tab.face.texture.width, portrait / tab.face.texture.height));
      tab.face.position.set(w / 2, portrait + 8);
      tab.stars.text = '★'.repeat(unit.tier);
      tab.stars.position.set(w / 2, portrait + 12);
      tab.view.alpha = unit.hp > 0 ? 1 : fallenAlpha + 0.2;
      tab.view.removeAllListeners('pointertap');
      tab.view.on('pointertap', () => onPick(unit.uid));
    });
  }

  private makeTab(): Tab {
    const view = new Container();
    view.eventMode = 'static';
    view.cursor = 'pointer';
    const back = new Graphics();
    const face = new Sprite();
    face.anchor.set(0.5, 1);
    const stars = txt('', INV.text.small, UI_COLOR.gold, { bold: true });
    stars.anchor.set(0.5, 0);
    view.addChild(back, face, stars);
    this.addChild(view);
    return { view, back, art: null, face, stars };
  }
}
