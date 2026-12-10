import { Container, Graphics, Sprite, Text } from 'pixi.js';
import { t } from '../../app/i18n';
import type { Content } from '../../data/content';
import type { ElitePlan, RunState } from '../../sim/types';
import { TUNING } from '../anim/tuning';
import { easeIn, easeOut, type Tweener } from '../anim/tween';
import type { GameAssets } from '../assets';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../app/viewport';
import { runLaps } from '../../sim/difficulty';
import { maxHearts } from '../../sim/mods';
import { LAYOUT, TEXT } from '../layout';
import { UI_COLOR } from '../theme';
import { modsText, relicText } from '../describe';
import { label, panel } from '../ui/widgets';
import { DiePromise } from './DiePromise';
import { dieMood, DieView } from './DieView';
import { NextWavePanel } from './NextWavePanel';
import type { Rarity } from '../../data/gameSchema';

const BANNER_SCALE = 1.4;
const DIM_ALPHA = 0.6;
const HEART_MARGIN = 12;

/** Everything that is neither board nor battlefield: resources, next wave, synergies, log, banners. */
export class HudView extends Container {
  private readonly hearts: Sprite[] = [];
  private readonly gold: Text;
  private readonly lap: Text;
  private readonly waveIcons: NextWavePanel;
  private readonly statusIcons = new Container();
  private readonly counts: Text;
  private readonly logText: Text;
  private readonly logLines: string[] = [];
  /** The die in the middle of the board, resting, begging, rolling. */
  readonly die: DieView;
  private readonly promise = new DiePromise();
  private readonly dim = new Graphics();
  private readonly bannerSprite = new Sprite();
  private shownGold = 0;
  private heartMax = 0;
  /** The hint a tap pinned on screen (touch has no hover); null when nothing is pinned. */
  private pinnedHint: string | null = null;
  /** What was pinned when the current press began, so a second tap on the same icon can unpin it. */
  private pinnedAtPress: string | null = null;
  private readonly onPressAnywhere = (): void => {
    this.pinnedAtPress = this.pinnedHint;
    if (this.pinnedHint === null) return;
    this.pinnedHint = null;
    this.onHint(null);
  };

  constructor(
    private readonly content: Content,
    private readonly assets: GameAssets,
    private readonly tweener: Tweener,
    /** Shows a hint for whatever is under the pointer (null clears it). */
    private readonly onHint: (text: string | null) => void,
  ) {
    super();
    const top = LAYOUT.topBar;
    this.fitHearts(content.rules.hearts);
    // A press anywhere clears a pinned hint; a tap that lands on an icon pins it again (or toggles it off).
    window.addEventListener('pointerdown', this.onPressAnywhere, true);
    const coin = new Sprite(assets.frame('icon_gold'));
    coin.width = top.iconSize;
    coin.height = top.iconSize;
    coin.position.set(top.goldX, top.y);
    this.gold = label('0', TEXT.title, UI_COLOR.gold, true);
    this.gold.position.set(top.goldX + top.iconSize + 10, top.y);
    this.lap = label('', TEXT.label, UI_COLOR.text, true);
    this.lap.position.set(top.lapX, top.y + 6);
    this.addChild(coin, this.gold, this.lap);

    const wave = LAYOUT.nextWave;
    const wavePanel = panel(wave.width, wave.height);
    wavePanel.position.set(wave.x, wave.y);
    const waveTitle = label(t('ui.next_wave'), TEXT.small, UI_COLOR.dim, true);
    waveTitle.position.set(wave.x + LAYOUT.panelPad, wave.y + 10);
    this.waveIcons = new NextWavePanel(content, assets, (node, hint) => this.bindHint(node, hint));
    this.waveIcons.position.set(wave.x + LAYOUT.panelPad, wave.y + 44);

    const status = LAYOUT.status;
    const statusPanel = panel(status.width, status.height);
    statusPanel.position.set(status.x, status.y);
    this.counts = label('', TEXT.small, UI_COLOR.text);
    this.counts.position.set(status.x + LAYOUT.panelPad, status.y + 10);
    this.statusIcons.position.set(status.x + LAYOUT.panelPad, status.y + 46);

    const log = LAYOUT.log;
    const logPanel = panel(log.width, log.height);
    logPanel.position.set(log.x, log.y);
    this.logText = label('', TEXT.small, UI_COLOR.text);
    this.logText.style.lineHeight = log.lineHeight;
    this.logText.position.set(log.x + LAYOUT.panelPad, log.y + 12);

    this.die = new DieView(assets, tweener);
    this.die.position.set(LAYOUT.board.x + LAYOUT.board.size / 2, LAYOUT.board.y + LAYOUT.board.size / 2);
    for (const layer of [this.die.aura.back, this.die.aura.front, this.promise, this.promise.front]) layer.position.copyFrom(this.die.position);

    this.dim.rect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT).fill({ color: UI_COLOR.black, alpha: DIM_ALPHA });
    this.dim.visible = false;
    this.bannerSprite.anchor.set(0.5);
    this.bannerSprite.position.set(DESIGN_WIDTH / 2, LAYOUT.banner.y);
    this.bannerSprite.visible = false;
    this.addChild(wavePanel, waveTitle, this.waveIcons, statusPanel, this.counts, this.statusIcons, logPanel, this.logText, this.die.aura.back, this.promise, this.die, this.die.aura.front, this.promise.front, this.dim, this.bannerSprite);
  }

  /** One heart per place the run can hold (charms and ascension change it); they squeeze to stay clear of the gold. */
  private fitHearts(max: number): void {
    const top = LAYOUT.topBar;
    this.heartMax = max;
    while (this.hearts.length < max) {
      const heart = new Sprite(this.assets.frame('icon_heart'));
      heart.width = top.heartSize;
      heart.height = top.heartSize;
      this.hearts.push(heart);
      this.addChild(heart);
    }
    const gap = max <= 3 ? top.heartGap : Math.floor((top.goldX - top.x - top.heartSize - HEART_MARGIN) / (max - 1));
    this.hearts.forEach((heart, i) => {
      heart.visible = i < max;
      heart.position.set(top.x + i * Math.min(top.heartGap, gap), top.y);
    });
  }

  sync(state: RunState): void {
    const max = maxHearts(this.content, state);
    if (max !== this.heartMax) this.fitHearts(max);
    this.setHearts(state.hearts);
    this.shownGold = state.gold;
    this.gold.text = String(state.gold);
    this.lap.text = `${t('ui.lap', { lap: state.lap, total: runLaps(this.content, state).length })}   ${t('ui.turn', { turn: state.turn })}`;
    this.counts.text = `${t('ui.rerolls', { n: state.rerollsLeft })}    ${t('ui.force_dice', { n: state.forceDice })}`;
    this.setNextWave(state.nextWave, state.nextElites);
    this.statusIcons.removeChildren();
    this.pinnedHint = null;
    const { faceSize, faceGap, iconSize, iconGap, rowGap } = LAYOUT.status;
    // Row 1: the six sides of the die, special faces shown in place of their pips.
    state.dieFaces.forEach((faceId, i) => {
      const face = faceId ? this.content.faces[faceId] : undefined;
      const pips = i + this.content.rules.die.min;
      this.addStatusIcon(face ? face.icon : `die_${pips}`, i * faceGap, 0, faceSize, face ? `${t(`face.${face.id}.name`)} (${pips})\n${t(`face.${face.id}.desc`)}` : null);
    });
    // Row 2: relics, then active synergies.
    let x = 0;
    for (const relicId of state.relics) {
      const relic = this.content.relics[relicId];
      if (!relic) continue;
      this.addStatusIcon(relic.icon, x, rowGap, iconSize, `${t(`relic.${relicId}.name`)}\n${relicText(this.content, relicId)}`);
      x += iconGap;
    }
    for (const [id, tier] of Object.entries(state.synergies)) {
      const def = this.content.synergies.find((s) => s.id === id);
      const mods = def?.tiers[tier - 1];
      if (!def || !mods) continue;
      this.addStatusIcon(def.icon, x, rowGap, iconSize, `${t(`synergy.${id}.name`)} ${'★'.repeat(tier)}\n${modsText(mods).join('\n')}`);
      x += iconGap;
    }
  }

  override destroy(options?: Parameters<Container['destroy']>[0]): void {
    window.removeEventListener('pointerdown', this.onPressAnywhere, true);
    super.destroy(options);
  }

  private addStatusIcon(frameId: string, x: number, y: number, size: number, hint: string | null): void {
    const icon = new Sprite(this.assets.frame(frameId));
    icon.width = size;
    icon.height = size;
    icon.position.set(x, y);
    if (hint) this.bindHint(icon, hint);
    this.statusIcons.addChild(icon);
  }

  /** Hover shows the hint; a tap pins it (touch has no hover). */
  private bindHint(node: Container, hint: string): void {
    node.eventMode = 'static';
    node.on('pointerover', () => this.onHint(hint));
    node.on('pointerout', () => {
      if (this.pinnedHint !== hint) this.onHint(null);
    });
    node.on('pointertap', () => {
      // Same icon tapped twice: the press handler already unpinned it, so just leave it hidden.
      if (this.pinnedAtPress === hint) return this.onHint(null);
      this.pinnedHint = hint;
      this.onHint(hint);
    });
  }

  /** The NEXT WAVE icons, its elites ringed in their affix colour. */
  setNextWave(monsterIds: string[], elites?: ElitePlan[]): void {
    this.waveIcons.set(monsterIds, elites);
  }

  /** Counts the gold number up or down instead of snapping. */
  changeGold(total: number): void {
    const from = this.shownGold;
    this.shownGold = total;
    void this.tweener.run(TUNING.gold.tick, (v) => {
      this.gold.text = String(Math.round(from + (total - from) * v));
    }, easeOut);
  }

  setHearts(hearts: number): void {
    this.hearts.forEach((heart, i) => {
      heart.texture = this.assets.frame(i < hearts ? 'icon_heart' : 'icon_heart_empty');
    });
  }

  log(line: string): void {
    this.logLines.push(line);
    while (this.logLines.length > LAYOUT.log.lines) this.logLines.shift();
    this.logText.text = this.logLines.join('\n');
  }

  clearLog(): void {
    this.logLines.length = 0;
    this.logText.text = '';
  }

  /** Launch, tumble, slam: `chip` is where the number drops into the roll strip (relative to the die), `onImpact` the moment it lands. */
  rollDie(value: number, crit: boolean, chip: { x: number; y: number } | null, onImpact: () => void): Promise<void> {
    return this.die.roll(value, dieMood(value, crit, this.content.rules.die.min), chip, onImpact);
  }

  /** A nudge changed the pending roll: the new face slides in from the side the push came from. */
  nudgeDie(value: number, crit: boolean, dir: number): Promise<void> {
    return this.die.nudge(value, dieMood(value, crit, this.content.rules.die.min), dir);
  }

  /** A roll waiting for the move, shown without animation (a resumed save). */
  showDie(value: number, crit: boolean): void {
    this.die.show(value, dieMood(value, crit, this.content.rules.die.min));
  }

  /** The move is made: the die shrinks back to rest on its face, and the promise glow goes out. */
  restDie(value: number | null): void {
    this.die.rest(value);
    this.promise.clear();
  }

  /** The die announces a rare or better drop in reach (null / lower clears it); stays until the die is hidden or rolled again. */
  announceRoll(rarity: Rarity | null): void {
    this.promise.show(rarity);
  }

  /** `speed` is the game speed: the die's idle motion runs on the game clock. */
  update(deltaMs: number, speed = 1): void {
    this.promise.update(deltaMs);
    this.die.update(deltaMs * speed);
  }

  /** A big word across the screen: slams in, holds, fades. */
  async banner(id: string, hold: number = TUNING.banner.hold, at: { x: number; y: number } = { x: DESIGN_WIDTH / 2, y: LAYOUT.banner.y }): Promise<void> {
    const sprite = this.bannerSprite;
    sprite.position.set(at.x, at.y);
    // Map panels (wind, tide, bells) are added to the HUD after it: bring the banner back on top so none covers it.
    this.addChild(sprite);
    sprite.texture = this.assets.frame(id);
    sprite.visible = true;
    await this.tweener.run(TUNING.banner.in, (v) => {
      sprite.alpha = v;
      sprite.scale.set(BANNER_SCALE * (1.5 - 0.5 * v));
    }, easeOut);
    await this.tweener.wait(hold);
    await this.tweener.run(TUNING.banner.out, (v) => {
      sprite.alpha = 1 - v;
    }, easeIn);
    sprite.visible = false;
  }

  /** A full-screen picture that fades in and out (boss introductions). */
  async splash(imageIds: string[]): Promise<void> {
    // The first candidate that exists; a boss with no picture gets no splash rather than a white box.
    const imageId = imageIds.find((id) => this.assets.hasImage(id));
    if (!imageId) return;
    const sprite = new Sprite(this.assets.image(imageId));
    const scale = Math.max(DESIGN_WIDTH / sprite.texture.width, DESIGN_HEIGHT / sprite.texture.height);
    sprite.scale.set(scale);
    sprite.position.set((DESIGN_WIDTH - sprite.texture.width * scale) / 2, (DESIGN_HEIGHT - sprite.texture.height * scale) / 2);
    sprite.alpha = 0;
    this.addChild(sprite);
    await this.tweener.run(TUNING.splash.fade, (v) => {
      sprite.alpha = v;
    }, easeOut);
    await this.tweener.wait(TUNING.splash.hold);
    await this.tweener.run(TUNING.splash.fade, (v) => {
      sprite.alpha = 1 - v;
    }, easeIn);
    this.removeChild(sprite);
  }

  /** End of run: dim the scene and leave the result on screen. */
  showResult(id: string): void {
    this.dim.visible = true;
    this.addChild(this.dim, this.bannerSprite);
    this.bannerSprite.position.set(DESIGN_WIDTH / 2, LAYOUT.banner.y);
    this.bannerSprite.texture = this.assets.frame(id);
    this.bannerSprite.alpha = 1;
    this.bannerSprite.scale.set(BANNER_SCALE);
    this.bannerSprite.visible = true;
  }

  hideResult(): void {
    this.dim.visible = false;
    this.bannerSprite.visible = false;
  }
}
