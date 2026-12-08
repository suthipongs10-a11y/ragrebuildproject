import { Container, Graphics, Sprite, type Texture } from 'pixi.js';
import { t } from '../../app/i18n';
import { TITLE } from '../anim/titleTuning';
import { easeIn, easeOut } from '../anim/tween';
import { label } from '../ui/widgets';
import { gradientTexture, makeMarker } from './draw';
import type { TitleStop } from './realms';
import { revealPhase, type Beat } from './timeline';

const BAND_STOPS = [[0, 'rgba(10,4,16,0)'], [0.18, 'rgba(10,4,16,0.72)'], [0.82, 'rgba(10,4,16,0.72)'], [1, 'rgba(10,4,16,0)']] as const;
const BAND_PAD = 120;
const MIN_TEXT = 26;
const RULE = { width: 3, diamond: 9, alpha: 0.9 };
const ASHEN_NAME = { color: 0xff9a5a };

/** The realm name, a rule and the boss name under the portrait, with the realm's marker beside the name. */
export class Caption extends Container {
  private readonly band: Texture;
  private readonly cards: Container[] = [];

  constructor(stops: TitleStop[]) {
    super();
    this.band = gradientTexture(TITLE.caption.bandW, 2, BAND_STOPS);
    for (const stop of stops) {
      const card = this.build(stop);
      card.visible = false;
      this.cards.push(card);
      this.addChild(card);
    }
  }

  private build(stop: TitleStop): Container {
    const c = TITLE.caption;
    const card = new Container();
    const band = new Sprite(this.band);
    band.anchor.set(0.5);
    band.width = c.bandW;
    band.height = c.bandH;
    card.addChild(band);
    const realm = t(stop.nameKey);
    const teaser = stop.kind === 'abyss';
    const title = label(teaser ? `${realm} — ${t('title.unknown')}` : realm, c.realmSize, teaser ? ASHEN_NAME.color : TITLE.colors.gold, true);
    this.shrink(title, c.bandW - BAND_PAD * 2 - c.markerSize - c.markerGap, c.realmSize);
    title.anchor.set(0, 0.5);
    const total = c.markerSize + c.markerGap + title.width;
    const marker = makeMarker(stop.kind, c.markerSize);
    const rowY = teaser ? 0 : -(c.bossSize + c.lineGap) / 2;
    marker.position.set(-total / 2 + c.markerSize / 2, rowY + c.markerSize / 2);
    title.position.set(-total / 2 + c.markerSize + c.markerGap, rowY);
    card.addChild(marker, title);
    if (!teaser) {
      const rowTwo = rowY + c.realmSize / 2 + c.lineGap + c.bossSize / 2 + RULE.diamond;
      const name = label(stop.kind === 'locked' || !stop.bossNameKey ? t('title.unknown') : t(stop.bossNameKey), c.bossSize, TITLE.colors.text, true);
      this.shrink(name, c.bandW - BAND_PAD * 2, c.bossSize);
      name.anchor.set(0.5);
      name.position.set(0, rowTwo);
      const rule = new Graphics();
      const ruleY = rowY + c.realmSize / 2 + c.lineGap / 2 + RULE.diamond / 2;
      rule.moveTo(-c.ruleW / 2, ruleY).lineTo(-RULE.diamond * 2, ruleY).moveTo(RULE.diamond * 2, ruleY).lineTo(c.ruleW / 2, ruleY).stroke({ width: RULE.width, color: TITLE.colors.gold, alpha: RULE.alpha });
      rule.poly([0, ruleY - RULE.diamond, RULE.diamond, ruleY, 0, ruleY + RULE.diamond, -RULE.diamond, ruleY]).fill(TITLE.colors.gold);
      card.addChild(rule, name);
    }
    card.position.set(c.x, c.y);
    return card;
  }

  /** Smaller until it fits `room` px wide, down to a floor (long Thai names). */
  private shrink(text: ReturnType<typeof label>, room: number, start: number): void {
    let size = start;
    while (text.width > room && size > MIN_TEXT) {
      size -= 2;
      text.style.fontSize = size;
      text.style.stroke = { color: 0x000000, width: Math.ceil(size / 8) };
    }
  }

  update(beat: Beat, reduced: boolean): void {
    const { inP, outP } = revealPhase(beat.since);
    this.cards.forEach((card, i) => {
      const active = i === beat.stop && inP > 0 && outP < 1;
      card.visible = active;
      if (!active) return;
      card.alpha = easeOut(inP) * (1 - easeIn(outP));
      card.y = TITLE.caption.y + (reduced ? 0 : (1 - easeOut(inP)) * TITLE.caption.riseY);
    });
  }

  override destroy(options?: Parameters<Container['destroy']>[0]): void {
    super.destroy(options);
    this.band.destroy(true);
  }
}
