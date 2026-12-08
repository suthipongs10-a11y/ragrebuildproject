import { t } from '../../app/i18n';
import type { Content } from '../../data/content';
import type { GameEvent } from '../../sim/types';
import { prefersReducedMotion, TUNING } from '../anim/tuning';
import type { Tweener } from '../anim/tween';
import { LAYOUT, TEXT } from '../layout';
import { FxKit } from '../skillfx/kit';
import { monsterPrefix } from '../unitLook';
import type { Actor } from '../views/Actor';
import type { BattleView } from '../views/BattleView';
import { ComboBanner } from '../views/ComboBanner';
import type { HudView } from '../views/HudView';

const K = TUNING.cinder;
const C = K.colors;
const KD = K.kaldrith;
const HEAD = 300;

/** Rounds a colour channel-wise from `a` to `b` (for a tint that cools over time). */
function mix(a: number, b: number, k: number): number {
  const ch = (shift: number): number => Math.round(((a >> shift) & 0xff) + ((((b >> shift) & 0xff) - ((a >> shift) & 0xff)) * k)) << shift;
  return ch(16) | ch(8) | ch(0);
}

/**
 * The two Cinderfrost bosses: Brannoch's plates and molten second phase, and Kaldrith's awakening from the ice,
 * its eruption bonus line and its slow cooling into slag. Phase-2 art comes from monsters.json `art.phase2`.
 */
export class BossCues {
  private readonly kit: FxKit;
  private readonly banner: ComboBanner;

  constructor(
    private readonly content: Content,
    private readonly tweener: Tweener,
    private readonly battle: BattleView,
    private readonly hud: HudView,
  ) {
    this.kit = new FxKit(battle, tweener);
    this.banner = new ComboBanner(tweener);
    this.banner.position.set(LAYOUT.battle.x + LAYOUT.battle.width / 2, LAYOUT.battle.y + LAYOUT.banner.y);
    hud.addChild(this.banner);
  }

  /** A plate swallowed a hit as it landed: the plate flashes up and "BLOCKED" stands where the number would. */
  blocked(uid: number): void {
    const actor = this.battle.actor(uid);
    if (!actor) return;
    void this.battle.fx.play('fx_brannoch_plate', actor.x, actor.y - K.block.lift, K.block.fxScale);
    this.battle.fx.float(t('float.blocked'), actor.x, actor.y - HEAD, C.blocked, TEXT.title, true);
  }

  /** A boss crossed into phase 2: Kaldrith gets its full awakening, anyone else a flash and its phase-2 art. */
  async phaseChanged(event: Extract<GameEvent, { type: 'BossPhaseChanged' }>): Promise<void> {
    const actor = this.battle.actor(event.uid);
    const def = this.content.monsters[event.monsterId];
    if (!actor || !def) return;
    if (def.mechanics?.shelter) return this.awaken(actor, monsterPrefix(def, true), event.monsterId);
    const b = K.brannoch;
    if (!prefersReducedMotion()) {
      this.kit.flashScreen(C.molten, b.flash.alpha, b.flash.time);
      this.battle.shake(TUNING.shake.heavy);
    }
    await this.tweener.wait(b.hitStop);
    actor.setPrefix(monsterPrefix(def, true));
    void this.battle.fx.play('fx_boss_aura', actor.x, actor.y - HEAD / 2, K.rally.auraScale, C.molten);
    await this.tweener.wait(TUNING.fx.frame * 4);
  }

  /** Hit-stop, the ice cracks, a white-gold burst and the sun breaks free; the hall warms. */
  private async awaken(actor: Actor, sunPrefix: string, monsterId: string): Promise<void> {
    const calm = prefersReducedMotion();
    await this.tweener.wait(KD.hitStop);
    actor.setPose('crack');
    await this.tweener.wait(calm ? KD.crackHoldCalm : KD.crackHold);
    void this.battle.fx.play('fx_kaldrith_awaken', actor.x, actor.y - KD.awakenLift, KD.awakenScale);
    if (!calm) {
      this.kit.flashScreen(C.awaken, KD.flash.alpha, KD.flash.time);
      this.battle.shake(KD.shake);
    }
    await this.tweener.wait(TUNING.fx.frame * 2);
    actor.setPrefix(sunPrefix);
    this.battle.tintBackdrop(C.warmBackdrop);
    await this.banner.show(t(`banner.${monsterId}_awakens`), t(`banner.${monsterId}_awakens_sub`), C.ember, true, { hold: calm ? KD.bannerHoldCalm : KD.bannerHold });
  }

  /** The eruption grows with molten tiles left unused: say by how much as the fight starts (nothing when 0). */
  eruptionBonus(monsterId: string, molten: number): Promise<void> | null {
    const blast = this.content.monsters[monsterId]?.mechanics?.periodic?.flatMap((move) => move.effects).find((e) => e.kind === 'blast');
    if (!blast || blast.kind !== 'blast' || molten <= 0) return null;
    const n = Math.min(blast.maxBonusPct, blast.perMoltenPct * molten);
    if (n <= 0) return null;
    this.hud.log(t('log.eruption_bonus', { n }));
    this.battle.fx.float(t('float.eruption_bonus', { n }), LAYOUT.battle.width / 2, KD.bonus.y, C.molten, TEXT.title, true);
    return this.tweener.wait(KD.bonus.hold);
  }

  /** Kaldrith falls: its defeated frame cools to slag, then slowly fades. */
  async defeated(actor: Actor): Promise<void> {
    actor.setPose('defeated');
    void this.battle.fx.play('fx_explosion', actor.x, actor.y - HEAD / 2, 2);
    await this.tweener.run(KD.defeat.cool, (v) => (actor.body.tint = mix(0xffffff, C.slag, v)));
    await actor.die('defeated', { duration: KD.defeat.fade });
  }
}
