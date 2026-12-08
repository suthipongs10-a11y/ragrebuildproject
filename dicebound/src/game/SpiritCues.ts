import { Container, Graphics } from 'pixi.js';
import { t } from '../app/i18n';
import type { Content } from '../data/content';
import type { ComboKind, SpiritId } from '../sim/spiritTypes';
import type { GameEvent, RunState } from '../sim/types';
import { portraitOf } from './anim/spiritArt';
import { SPIRIT_TUNING } from './anim/spiritTuning';
import type { Tweener } from './anim/tween';
import type { GameAssets } from './assets';
import { LAYOUT } from './layout';
import { SlotMarquee } from './spirit/SlotMarquee';
import { drawOrb, drawPips } from './spirit/spiritOrb';
import { hostSpot, SpiritStage } from './spirit/SpiritStage';
import { COMBO_COLOR } from './theme';
import { txt } from './ui/inventory/kit';
import type { BoardView } from './views/BoardView';
import type { DragonCutIn } from './views/DragonCutIn';
import type { HudView } from './views/HudView';

const S = SPIRIT_TUNING.slam;
const D = SPIRIT_TUNING.cutIn.disc;
const PERCENT = 100;

/**
 * The fortune spirits' show (only sent while spirits are on): a triple, straight or 6-6-6 lights the whole board like a
 * slot line and slams its word over it; a jackpot throws its coins into the counter; a spirit cuts in, waits beside
 * the board, hosts its gift screen, casts the blessing and leaves. Pairs keep their usual cue.
 */
export class SpiritCues {
  private readonly marquee: SlotMarquee;
  /** Above the choice overlay (the scene adds it); the spirit, the slam word and the coins. */
  readonly stage: SpiritStage;
  private readonly discs = new Map<SpiritId, Container>();

  constructor(
    private readonly content: Content,
    private readonly tweener: Tweener,
    private readonly board: BoardView,
    private readonly hud: HudView,
    assets: GameAssets,
    private readonly cue: (id: string, rate?: number) => void,
    /** The cut-in is the helpers' (dragons and bosses share it); it exists once the event player is built. */
    private readonly cutIn: () => DragonCutIn,
  ) {
    const tileHalf = (LAYOUT.board.tileSize * (LAYOUT.board.size / LAYOUT.board.sourceSize)) / 2;
    this.marquee = new SlotMarquee(tileHalf, LAYOUT.board.size, cue);
    this.stage = new SpiritStage(assets, tweener, cue);
  }

  sync(state: RunState, busy: boolean): void {
    this.stage.sync(state, busy);
  }

  update(deltaMs: number): void {
    this.marquee.update(deltaMs);
    this.stage.update(deltaMs);
  }

  /** True when the event was the spirits' to play. */
  async play(event: GameEvent, after: RunState): Promise<boolean> {
    if (!this.content.spirits.enabled) return false;
    switch (event.type) {
      case 'RollCombo':
        // The fanfare that follows shows a triple or a straight; a pair keeps its own banner.
        if (event.kind === 'pair') return false;
        this.hud.log(t(`log.combo_${event.kind}`, { n: this.content.rules.rollCombos.pairMultiplier }));
        return true;
      case 'ComboFanfare':
        await this.fanfare(event.kind, event.intensity, after);
        return true;
      case 'JackpotPaid':
        this.hud.log(t('log.jackpot_paid', { n: event.amount }));
        this.stage.slam.extend(t('combo.jackpot_paid', { n: event.amount }));
        await this.stage.coinsHome(SPIRIT_TUNING.coins.jackpotCount);
        return true;
      case 'ComboResolved':
      case 'SpiritCheck':
        return true;
      case 'SpiritArrived':
        await this.arrived(event.spiritId);
        return true;
      case 'GiftOffered':
        if (event.source !== 'hare') await this.stage.moveTo(hostSpot(event.options.length));
        return true;
      case 'SpiritBlessingGranted': {
        const name = t(`spirit.${event.spiritId}.name`);
        this.hud.log(t('log.spirit_blessing', { name, blessing: t(`blessing.${event.grants.kind}.name`) }));
        this.cue('heal', SPIRIT_TUNING.cutIn.sound[event.spiritId][1]);
        await this.stage.cast(event.spiritId);
        return true;
      }
      case 'SpiritDeparted':
        this.cue('summon', SPIRIT_TUNING.cutIn.sound[event.spiritId][1] * SPIRIT_TUNING.figure.leaveRate);
        await this.stage.leave(event.spiritId);
        return true;
      default:
        return false;
    }
  }

  /** The slot line: chasing lights round the board, the flourish and the word slammed over it. */
  private async fanfare(kind: ComboKind, intensity: number, after: RunState): Promise<void> {
    if (kind === 'pair' || intensity < 2) return;
    this.board.addChild(this.marquee);
    this.marquee.play(intensity, after.board.length);
    const at = { x: S.x, y: S.y };
    if (kind === 'jackpot') this.stage.jackpotBurst(at);
    else this.stage.flourish(`fx_combo_${kind}`, at, S.flourishScale);
    const [sound, rate] = S.sound[kind] ?? S.sound.triple ?? ['jackpot', 1];
    this.cue(sound, rate);
    this.board.shake(S.shake[intensity] ?? 'heavy');
    const color = kind === 'jackpot' ? SPIRIT_TUNING.looks.spirit_jackpot.color : COMBO_COLOR[kind];
    await this.stage.slam.show(t(`combo.${kind}`), this.subOf(kind), color, intensity);
  }

  /** What the combo gives, as the old banner said it; the jackpot's line comes with its payout. */
  private subOf(kind: Exclude<ComboKind, 'pair'>): string {
    const rules = this.content.rules.rollCombos;
    if (kind === 'jackpot') return '';
    return t(`combo.${kind}.desc`, { n: rules.pairMultiplier, pct: Math.round(rules.straightShieldShare * PERCENT), gold: rules.tripleGold });
  }

  /** The cut-in (portrait or the stand-in orb on a band of the spirit's colour), then the spirit beside the board. */
  private async arrived(spiritId: SpiritId): Promise<void> {
    const look = SPIRIT_TUNING.looks[spiritId];
    const name = t(`spirit.${spiritId}.name`);
    this.stage.slam.dismiss();
    const [sound, rate] = SPIRIT_TUNING.cutIn.sound[spiritId];
    this.cue(sound, rate);
    this.hud.log(t('log.spirit_arrived', { name }));
    await this.cutIn().show({
      portrait: portraitOf(spiritId),
      kicker: t('spirit.kicker'),
      name,
      title: t('spirit.quote', { line: t(`spirit.${spiritId}.line`) }),
      accent: look.color,
      band: look.color,
      standIn: this.disc(spiritId),
    });
    await this.stage.arrive(spiritId);
  }

  /** The portrait's stand-in: the spirit's orb, big, with its pips and name (built once per spirit). */
  private disc(spiritId: SpiritId): Container {
    const built = this.discs.get(spiritId);
    if (built) return built;
    const look = SPIRIT_TUNING.looks[spiritId];
    const holder = new Container();
    const glow = new Graphics().circle(0, 0, D.radius * D.glow).fill({ color: look.color, alpha: D.glowAlpha });
    for (let i = 0; i < D.rays; i++) {
      const a = (i / D.rays) * Math.PI * 2;
      const tip = (side: number): number[] => [Math.cos(a + side * D.rayWidth) * D.rayLen, Math.sin(a + side * D.rayWidth) * D.rayLen];
      glow.poly([0, 0, ...tip(-1), ...tip(1)]).fill({ color: i % 2 ? look.glow : look.color, alpha: D.rayAlpha });
    }
    glow.blendMode = 'add';
    const name = txt(t(`spirit.${spiritId}.name`), D.nameSize, look.deep, { bold: true, wrap: D.radius * 2 * D.nameWrap, align: 'center' });
    name.style.stroke = { color: look.glow, width: D.nameStroke };
    name.anchor.set(0.5);
    holder.addChild(glow, drawOrb(new Graphics(), look, D.radius, D.rings), drawPips(new Graphics(), look, D.pipOrbit, D.pip, -Math.PI / 2), name);
    holder.position.set(D.x, D.y);
    this.discs.set(spiritId, holder);
    return holder;
  }
}
