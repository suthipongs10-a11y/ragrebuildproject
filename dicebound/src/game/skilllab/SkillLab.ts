import type { Content } from '../../data/content';
import type { RunState } from '../../sim/types';
import { SKILL_LAB, type LabCue } from '../anim/skillLabTuning';
import { labCueEvents } from './labCues';
import { labDress, labPose, labRunIn, type LabGear, type LabPose } from './handGearLab';
import { labArena, labCast, labFight, labFresh, labLevel, labUltimate } from './labSim';
import type { LabStage } from './LabStage';

/**
 * What the lab's buttons do: one path under test, its lab field, and one thing playing at a time. A press while
 * something plays interrupts it (a Reset, then the new action); a watchdog frees the lab if an action never ends.
 */
export class SkillLab {
  pathId: string = SKILL_LAB.order[0];
  busy = false;
  /** Which kind of button was pressed: the page switches the view (gear = close-up, play = battle only). */
  onKind: (kind: 'play' | 'gear') => void = () => undefined;
  /** Something went wrong (a thrown error or a cut-off action): the page shows a banner. */
  onProblem: (title: string, error: unknown) => void = () => undefined;
  stage: LabStage;
  private gen = 0;
  private state: RunState;
  private empowered = false;
  /** Hand-gear section: what the heroes wear (null = the lab's plain arena, no items). */
  private gear: LabGear | null = null;

  constructor(
    private readonly content: Content,
    private readonly makeStage: (old: LabStage | null) => LabStage,
    private readonly report: (text: string, bad?: boolean) => void,
  ) {
    this.stage = makeStage(null);
    this.state = this.arena(false);
    this.stage.reset(this.state);
  }

  /** A new path: a fresh field with its class walking it. */
  select(pathId: string): void {
    this.pathId = pathId;
    this.reset();
  }

  reset(): void {
    // A running action is cut off by building a whole new stage: the old one's half-played effects (a cut-in, a veil)
    // go with it, and nothing of it ever ticks again.
    if (this.busy) this.stage = this.makeStage(this.stage);
    this.gen++;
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
    this.onKind('gear');
    this.gear = gear;
    this.state = labDress(this.content, this.state, gear);
    this.stage.sync(this.state);
    this.report(`Gear: tier ${gear.tier}, weapon ${gear.weapon}, armour ${gear.armour}.`);
  }

  /** The hero of class `unitId` plays or holds a pose. */
  pose(unitId: string, pose: LabPose): Promise<void> {
    return this.run(`Pose ${pose}`, () => labPose(this.stage, this.uidOf(unitId), pose), false, 'gear');
  }

  /** The hero of class `unitId` runs in to the first monster, swings and runs back (the duel style's move). */
  runIn(unitId: string): Promise<void> {
    return this.run('Run-in', () => labRunIn(this.stage, this.state, this.uidOf(unitId)), false, 'gear');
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

  private async run(name: string, body: () => Promise<void>, freshFirst = name !== 'Real fight', kind: 'play' | 'gear' = 'play'): Promise<void> {
    const interrupted = this.busy;
    if (interrupted) this.reset();
    this.onKind(kind);
    const mine = ++this.gen;
    this.busy = true;
    this.report(interrupted ? `${name}… (interrupted the last one)` : `${name}…`);
    // Watchdog: wall-clock limit, longer at slow speeds, in case the clock stops or a step never finishes.
    const limit = (name === 'Real fight' ? SKILL_LAB.fightWatchdogMs : SKILL_LAB.watchdogMs) / Math.min(1, this.stage.tweener.speed);
    const timer = setTimeout(() => {
      if (mine !== this.gen) return;
      this.gen++;
      this.stage.tweener.cancelAll();
      this.busy = false;
      const text = `${name} did not finish in ${Math.round(limit / 1000)} s and was stopped.`;
      this.report(text, true);
      this.onProblem(text, new Error('watchdog'));
    }, limit);
    try {
      if (interrupted) await this.stage.tweener.wait(SKILL_LAB.enterWait);
      if (freshFirst) await this.fresh(false);
      await body();
      if (mine === this.gen) this.report(`${name}: done.`);
    } catch (error) {
      if (mine === this.gen) {
        this.report(`${name} failed: ${String(error)}`, true);
        this.onProblem(`${name} failed`, error);
      }
      console.error(error);
    } finally {
      clearTimeout(timer);
      if (mine === this.gen) this.busy = false;
    }
  }
}
