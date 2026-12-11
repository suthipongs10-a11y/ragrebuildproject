import { t } from '../app/i18n';
import type { Content } from '../data/content';
import type { PathEvent } from '../sim/pathTypes';
import type { RunState } from '../sim/types';
import { keyOfPath, pathColor, pickUltArt, portraitArtId, ultArtLook } from './anim/pathArt';
import { PATH_FX } from './anim/pathFxTuning';
import { PATH_TUNING } from './anim/pathTuning';
import { prefersReducedMotion } from './anim/tuning';
import { PATH_FX_DRAW } from './pathfx';
import type { PathFxCtx, Spot } from './pathfx/types';
import { pathName } from './pathText';
import { FxKit } from './skillfx/kit';
import { playUltArt, UltVeil } from './ultimateStage';
import { unitPrefix } from './unitLook';
import type { BattleView } from './views/BattleView';
import type { HudView } from './views/HudView';
import { PathCutIn } from './views/PathCutIn';
import type { Tweener } from './anim/tween';
import { ultimateSound } from './sfx/combatSounds';
import { sfx } from './sfx/sfx';

const C = PATH_TUNING.cutIn;
const WHITE = 0xffffff;
const SEED_MUL = 7919;
const LCG = [1664525, 1013904223, 4294967296] as const;
/** Poses to try for the enlarged hero on the cut-in, best first. */
const CUT_POSES = ['cast', 'special', 'attack', 'idle'];
/** How far up an actor its middle is (where hits and bolts land). */
const MID = 80;

/** An ultimate going off: the cut-in, then the effect over its side (a drawn sheet, else the procedural one). */
export class UltimateCues {
  /** The scene puts it above everything. */
  readonly cutIn: PathCutIn;
  private readonly kit: FxKit;
  private readonly veil: UltVeil;
  private count = 0;

  constructor(
    private readonly content: Content,
    private readonly tweener: Tweener,
    private readonly battle: BattleView,
    private readonly hud: HudView,
  ) {
    this.cutIn = new PathCutIn(tweener);
    this.kit = new FxKit(battle, tweener);
    this.veil = new UltVeil(battle, tweener);
  }

  /** A new fight: the first two ultimates get the full cut-in again. */
  newFight(): void {
    this.count = 0;
  }

  async fire(event: Extract<PathEvent, { type: 'UltimateFired' }>, after: RunState): Promise<void> {
    const { content, battle } = this;
    const path = content.paths.byId[event.pathId];
    const hero = after.team.find((u) => u.uid === event.uid);
    const unitDef = path ? content.units[path.class] : undefined;
    if (!path || !hero || !unitDef) return;
    const color = pathColor(content, event.pathId);
    const key = keyOfPath(event.pathId);
    const ultimate = t(`ultimate.${event.ultimateId}.name`);
    this.hud.log(t('log.skill_cast', { name: t(`unit.${hero.unitId}.name`), skill: ultimate }));
    const portrait = battle.assets.hasImage(portraitArtId(path.class)) ? battle.assets.image(portraitArtId(path.class)) : null;
    const prefix = unitPrefix(unitDef.sprite, hero.tier);
    const pose = CUT_POSES.find((p) => battle.assets.has(`${prefix}_${p}`));
    const sound = ultimateSound(event.pathId);
    sfx(sound.cutIn);
    await this.cutIn.show({
      color, key, kicker: pathName(event.pathId), name: ultimate, sub: `${t(`unit.${hero.unitId}.name`)} · ${t('path.tier.ultimate')}`,
      portrait, sprite: pose ? battle.assets.frame(`${prefix}_${pose}`) : null, short: ++this.count > C.shortAfter,
      onOut: () => void this.veil.fadeIn(),
    });
    await this.play(event, color, key, sound.peak);
  }

  private spotsOf(uids: number[]): { spots: Spot[]; enemy: boolean } {
    const spots: Spot[] = [];
    let enemy = false;
    for (const uid of uids) {
      const actor = this.battle.actor(uid);
      if (!actor || actor.dead) continue;
      enemy ||= this.battle.monsterIdOf(uid) !== undefined;
      spots.push({ x: actor.x, y: actor.y - MID });
    }
    return { spots, enemy };
  }

  /** Starts the effect and returns when it lands (its tail keeps playing under the hits that follow). */
  private async play(event: Extract<PathEvent, { type: 'UltimateFired' }>, color: number, key: ReturnType<typeof keyOfPath>, peak: string): Promise<void> {
    const { spots, enemy } = this.spotsOf(event.targets);
    const area = PATH_FX.area[enemy || spots.length === 0 ? 'enemy' : 'team'];
    const mid = { x: (area.x0 + area.x1) / 2, y: PATH_FX.ground - MID };
    let seed = event.uid * SEED_MUL + event.level;
    let landed = false;
    let land: () => void = () => undefined;
    const impacted = new Promise<void>((resolve) => (land = resolve));
    const impact = (): void => {
      if (landed) return;
      landed = true;
      this.battle.shake(C.shake);
      if (!prefersReducedMotion()) this.kit.flashScreen(WHITE, C.flash, C.flashMs);
      // The peak frame: the screen flash, the shake and the path's own boom together.
      sfx(peak);
      land();
    };
    const ctx: PathFxCtx = {
      kit: this.kit, targets: spots.length > 0 ? spots : [mid], area, color, calm: prefersReducedMotion(),
      rand: () => {
        seed = (seed * LCG[0] + LCG[1]) % LCG[2];
        return seed / LCG[2];
      },
      impact,
    };
    const drawn = pickUltArt(this.content, event.pathId);
    let done: Promise<void>;
    if (drawn) done = playUltArt(this.battle, this.tweener, drawn.textures, ultArtLook(key), mid.x, color, drawn.blend, impact);
    else done = PATH_FX_DRAW[key](ctx);
    void done.then(() => this.veil.fadeOut());
    await Promise.race([impacted, done]);
    impact();
  }
}
