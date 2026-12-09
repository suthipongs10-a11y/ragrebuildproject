import type { Content } from '../../data/content';
import type { RunState } from '../../sim/types';
import { SKILL_LAB, type LabCue } from '../anim/skillLabTuning';
import { labCueEvents } from './labCues';
import { labDress, labPose, labRunIn, type LabGear, type LabPose } from './handGearLab';
import { labArena, labCast, labFight, labFresh, labLevel, labUltimate } from './labSim';
import type { LabStage } from './LabStage';

/**
 * What the lab's buttons do: one path under test, its lab field, and one thing playing at a time. A press while
 * something plays is dropped (the status line says so); Reset always works.
 */
export class SkillLab {
  pathId: string = SKILL_LAB.order[0];
  busy = false;
  private state: RunState;
  private empowered = false;
  /** Hand-gear section: what the heroes wear (null = the lab's plain arena, no items). */
  private gear: LabGear | null = null;

  constructor(
    private readonly content: Content,
    private readonly stage: LabStage,
    private readonly report: (text: string) => void,
  ) {
    this.state = this.arena(false);
    stage.reset(this.state);
  }

  /** A new path: a fresh field with its class walking it. */
  select(pathId: string): void {
    this.pathId = pathId;
    this.reset();
  }

  reset(): void {
    this.empowered = false;
    this.state = this.arena(false);
    this.stage.reset(this.state);
    this.busy = false;
    this.report('Fresh field.');
  }

  skill(empowered: boolean): Promise<void> {
    return this.run(empowered ? 'Empowered skill' : 'Path skill', async () => {
      if (empowered !== this.empowered) this.state = labLevel(this.content, this.state, this.pathId, empowered);
      this.empowered = empowered;
      await this.step(labCast(this.content, this.state, this.pathId));
    });
  }

  ultimate(): Promise<void> {
    return this.run('Ultimate', async () => {
      // Each press is the first ultimate of a fight, so it gets the full cut-in.
      this.stage.player.paths.ultimate.newFight();
      await this.step(labUltimate(this.content, this.state, this.pathId));
    });
  }

  cue(cue: LabCue): Promise<void> {
    return this.run(`Cue ${cue}`, async () => {
      await this.stage.play(labCueEvents(this.content, this.state, this.pathId, cue), this.state, true);
    });
  }

  /** The sim's own rounds from a fresh field, one round's events after another. */
  fight(): Promise<void> {
    return this.run('Real fight', async () => {
      await this.fresh(true);
      const steps = labFight(this.content, this.state, this.pathId);
      for (const [i, step] of steps.entries()) {
        this.report(i === 0 ? 'Real fight: gauge' : `Real fight: round ${i} of ${steps.length - 1}`);
        if (!(await this.stage.play(step.events, step.state))) return;
        this.state = step.state;
        await this.stage.tweener.wait(SKILL_LAB.fight.pause);
      }
    });
  }

  /** Hand gear: every hero takes this tier and gear now (a sync: the field stays) and in every fresh field after. */
  dress(gear: LabGear): void {
    this.gear = gear;
    this.state = labDress(this.content, this.state, gear);
    this.stage.sync(this.state);
    this.report(`Gear: tier ${gear.tier}, weapon ${gear.weapon}, armour ${gear.armour}.`);
  }

  /** The hero of class `unitId` plays or holds a pose. */
  pose(unitId: string, pose: LabPose): Promise<void> {
    return this.run(`Pose ${pose}`, () => labPose(this.stage, this.uidOf(unitId), pose), false);
  }

  /** The hero of class `unitId` runs in to the first monster, swings and runs back (the duel style's move). */
  runIn(unitId: string): Promise<void> {
    return this.run('Run-in', () => labRunIn(this.stage, this.state, this.uidOf(unitId)), false);
  }

  uidOf(unitId: string): number {
    return this.state.team.find((u) => u.unitId === unitId)?.uid ?? -1;
  }

  private arena(empowered: boolean): RunState {
    const state = labArena(this.content, this.pathId, empowered);
    return this.gear ? labDress(this.content, state, this.gear) : state;
  }

  /** A fresh field when someone fell (or always, for a fight), then the monsters' walk-in. */
  private async fresh(always: boolean): Promise<void> {
    if (!always && labFresh(this.state)) return;
    this.state = this.arena(this.empowered);
    this.stage.reset(this.state);
    await this.stage.tweener.wait(SKILL_LAB.enterWait);
  }

  private async step(step: { state: RunState; events: Parameters<LabStage['play']>[0] }): Promise<void> {
    if (await this.stage.play(step.events, step.state)) this.state = step.state;
  }

  private async run(name: string, body: () => Promise<void>, freshFirst = name !== 'Real fight'): Promise<void> {
    if (this.busy) {
      this.report(`Still playing; ${name} skipped (Reset stops it).`);
      return;
    }
    this.busy = true;
    this.report(`${name}…`);
    try {
      if (freshFirst) await this.fresh(false);
      await body();
      this.report(`${name}: done.`);
    } catch (error) {
      this.report(`${name} failed: ${String(error)}`);
      console.error(error);
    } finally {
      this.busy = false;
    }
  }
}
