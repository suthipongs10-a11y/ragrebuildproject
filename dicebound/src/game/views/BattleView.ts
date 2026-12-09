import { Container, Graphics, Sprite } from 'pixi.js';
import type { Content } from '../../data/content';
import { formation, maxHp } from '../../sim/team';
import type { RunState, SpawnedEnemy, UnitState } from '../../sim/types';
import { TUNING, prefersReducedMotion } from '../anim/tuning';
import { arc, type Tweener } from '../anim/tween';
import type { GameAssets } from '../assets';
import { LAYOUT } from '../layout';
import { UI_COLOR } from '../theme';
import { eliteLook } from '../eliteLook';
import { monsterPrefix, monsterRestPose, unitPrefix } from '../unitLook';
import { fighterInfo, unitSkillOf } from '../skillText';
import { Actor } from './Actor';
import { teamSpot, type Spot } from './formation';
import { teamRowSpots } from './formationRows';
import { EnemySlots } from './EnemySlots';
import { SIZE_TUNING } from '../anim/sizeTuning';
import { fitScale, monsterTarget } from '../sizeFit';
import { FxLayer } from './FxLayer';
import { HelperSquad } from './HelperSquad';
import { FamiliarPerches } from './FamiliarPerches';
import { UnitInfoPanel } from './UnitInfoPanel';
import { DuelMoves } from './DuelMoves';
import { duelActive } from '../duelMode';
import { rigLookForUnit } from '../rig/rigLook';
import { rigArtReady } from '../rig/RigPuppet';
import { handLookForUnit } from '../handgear/handGearData';

const FRAME_LINE = 4;
const BOSS_Z = 5;
/** Above every fighter's depth (their zIndex is their y), so a raised actor stands out from the dimmed field. */
export const DIM_Z = 10000;
/** Below every fighter (their zIndex is their y): pools and marks on the ground. */
const GROUND_Z = -1;
const WHITE = 0xffffff;

/** The right-hand battlefield: backdrop, both lines of fighters, effects. */
export class BattleView extends Container {
  readonly fx: FxLayer;
  /** Runs of the duel style (view only). */
  readonly duel: DuelMoves;
  private readonly world = new Container();
  private readonly actorLayer = new Container();
  /** Elite badges, above every fighter so a monster in front never covers one. */
  readonly tagLayer = new Container();
  private readonly actors = new Map<number, Actor>();
  private readonly enemyIds = new Map<number, string>();
  private elapsed = 0;
  private readonly backdrop = new Sprite();
  /** Black wash over the field behind a raised actor; alpha is driven by effects such as a skill cast. */
  readonly dim = new Graphics();
  /** Who stands where on the enemy side. */
  private readonly enemySlots: EnemySlots;
  /** Heroes of a melee class: they fill the front row of the team. */
  private readonly meleeUids = new Set<number>();
  private info: UnitInfoPanel | null = null;
  /** A cue may bring an enemy on in its own way (rising out of the water); null walks it in from the right. */
  entrance: ((actor: Actor, monsterId: string) => Promise<void> | null) | null = null;
  /** Taps on a team unit go here (the character sheet) instead of the skill card. */
  onTeamTap: ((uid: number) => void) | null = null;
  private lastState: RunState | null = null;
  private bossFight = false;
  /** Summoned helpers: ground ones join the team line, flyers hover above it. */
  readonly squad: HelperSquad;
  /** Familiars on their heroes' shoulders. */
  readonly perches: FamiliarPerches;

  constructor(
    private readonly content: Content,
    /** Shared with the cues that draw over the battle (the dragon cut-in). */
    readonly assets: GameAssets,
    private readonly tweener: Tweener,
    backdropId: string,
  ) {
    super();
    const { width, height } = LAYOUT.battle;
    const backdrop = this.backdrop;
    this.setBackdrop(backdropId);
    const mask = new Graphics().rect(0, 0, width, height).fill(UI_COLOR.black);
    this.fx = new FxLayer(assets, tweener);
    this.duel = new DuelMoves(this, tweener);
    this.dim.rect(0, 0, width, height).fill(UI_COLOR.black);
    this.dim.alpha = 0;
    this.dim.visible = false;
    this.dim.zIndex = DIM_Z;
    this.actorLayer.sortableChildren = true;
    this.actorLayer.addChild(this.dim);
    this.world.addChild(backdrop, this.actorLayer, this.tagLayer, this.fx);
    this.world.mask = mask;
    const frame = new Graphics().rect(0, 0, width, height).stroke({ width: FRAME_LINE, color: UI_COLOR.panelLine });
    this.addChild(this.world, mask, frame);
    this.enemySlots = new EnemySlots(content);
    this.perches = new FamiliarPerches(content, assets, tweener);
    this.squad = new HelperSquad(content, assets, tweener, this.fx, {
      addActor: (uid, actor) => {
        this.actors.set(uid, actor);
        this.actorLayer.addChild(actor);
      },
      removeActor: (uid) => {
        const actor = this.actors.get(uid);
        if (actor) this.actorLayer.removeChild(actor);
        this.actors.delete(uid);
      },
      relayout: () => {
        if (this.lastState) this.placeTeam(this.lastState);
      },
    });
  }

  /** Each act has its own painting. */
  setBackdrop(imageId: string): void {
    const { width, height } = LAYOUT.battle;
    const backdrop = this.backdrop;
    backdrop.texture = this.assets.image(imageId);
    // Cover the viewport, keeping the ground band of the painting in view.
    const scale = Math.max(width / backdrop.texture.width, height / backdrop.texture.height);
    backdrop.scale.set(scale);
    backdrop.position.set((width - backdrop.texture.width * scale) / 2, height - backdrop.texture.height * scale);
    backdrop.tint = WHITE;
  }

  /** Washes the painting with a colour (a boss changing the mood); the next backdrop starts clean. */
  tintBackdrop(color: number): void {
    this.backdrop.tint = color;
  }

  /** Lays something on the ground under every fighter (a burning pool). */
  addGround(node: Container): void {
    node.zIndex = GROUND_Z;
    this.actorLayer.addChild(node);
  }

  /** Every fighter on the field (the team, helpers and enemies). */
  get fighters(): IterableIterator<Actor> {
    return this.actors.values();
  }

  actor(uid: number): Actor | undefined {
    return this.actors.get(uid);
  }

  monsterIdOf(uid: number): string | undefined {
    return this.enemyIds.get(uid);
  }

  /** Class id of a team member, from the last state the view was synced with. */
  unitIdOf(uid: number): string | undefined {
    return this.lastState?.team.find((unit) => unit.uid === uid)?.unitId;
  }

  /** Every frame. */
  update(deltaMs: number): void {
    this.elapsed += deltaMs;
    for (const actor of this.actors.values()) actor.breathe(this.elapsed);
    this.squad.update(this.elapsed);
    this.perches.update(this.elapsed);
  }

  /**
   * The team line, front to back: frontline helpers, the living units, the other ground helpers; each closes ranks
   * through teamSpot. Flying helpers hover over the front of it.
   */
  private placeTeam(state: RunState): void {
    for (const spot of this.lineSpots(formation(this.content, state).map((unit) => unit.uid))) {
      const actor = this.actors.get(spot.uid);
      if (actor) this.place(actor, spot);
    }
    this.squad.placeFlyers(teamSpot(0, 1).x);
  }

  /** Where everyone in the team line stands when its units (uids, front first) are `units`; helpers keep their places. */
  lineSpots(units: number[]): Array<Spot & { uid: number }> {
    const frontHelpers = this.squad.groundUids(true);
    const line = [...frontHelpers, ...units, ...this.squad.groundUids(false)];
    // Rows go by position, so a reorder moves fighters between them: as many stand in front as there are melee units and front helpers.
    const frontCount = frontHelpers.length + units.filter((uid) => this.meleeUids.has(uid)).length;
    return teamRowSpots(line.slice(0, frontCount), line.slice(frontCount));
  }

  /** True while the duel style is on (every map; Settings or reduced motion can turn it off). */
  get duelOn(): boolean {
    return duelActive();
  }

  /** Fighters are drawn a little smaller in the duel style, to leave room for the runs. */
  private get duelScale(): number {
    return this.duelOn ? TUNING.duel.scale : 1;
  }

  /** Puts a fighter on its spot: position, depth order (zIndex = y), perspective scale and rear haze. */
  place(actor: Actor, spot: Spot, shrink = this.duelScale): void {
    const scale = actor.layoutScale * spot.scale * shrink;
    // A fighter out on a duel run keeps running; only the slot it returns to changes.
    if (this.duel.rehome(actor, spot, scale)) return;
    const air = spot.air ?? 0;
    if (air > 0) {
      actor.flyer = true;
      actor.groundY = spot.y;
    }
    actor.position.set(spot.x, spot.y - air);
    actor.zIndex = spot.y;
    actor.scale.set(scale);
    actor.setDepth(spot.depth);
  }

  /** Removes every fighter: a new run starts from an empty field. */
  clear(): void {
    this.squad.clear();
    this.duel.reset();
    this.perches.clear();
    for (const actor of this.actors.values()) this.actorLayer.removeChild(actor);
    this.actors.clear();
    this.enemyIds.clear();
    this.enemySlots.clear();
    this.closeInfo();
  }

  /** A recruit walks on mid-playback: add just that fighter and close ranks, leaving everyone's HP as shown. */
  addUnit(state: RunState, uid: number, hp: number): void {
    const unit = state.team.find((u) => u.uid === uid);
    const def = unit ? this.content.units[unit.unitId] : undefined;
    if (!unit || !def || this.actors.has(uid)) return;
    const actor = this.makeHero(unitPrefix(def.sprite, 1));
    this.meleeUids[def.role === 'melee' ? 'add' : 'delete'](uid);
    // Starts at tier 1: the UnitTierUp event raises it.
    actor.setLook(def.sprite, 1);
    actor.layoutScale = fitScale(actor.prefix, SIZE_TUNING.hero);
    actor.useRig(rigLookForUnit({ ...unit, tier: 1 }, duelActive(), rigArtReady(this.assets)));
    actor.useHandGear(handLookForUnit(unit, actor.prefix, this.assets));
    actor.setHp(hp, hp, 0, false);
    this.watch(actor, uid);
    const skill = unitSkillOf(this.content, unit);
    if (skill) actor.setCharge(0, skill.charge, false);
    this.actors.set(uid, actor);
    this.actorLayer.addChild(actor);
    this.placeTeam(state);
  }

  /** A weapon or armour changed mid-playback: the hero's held gear follows at once (the next sync would, too). */
  refreshHandGear(unit: UnitState): void {
    const actor = this.actors.get(unit.uid);
    actor?.useHandGear(handLookForUnit(unit, actor.prefix, this.assets));
  }

  /** Rebuilds the team from the authoritative state (called after every action has played out). */
  syncTeam(state: RunState): void {
    for (const unit of state.team) {
      const def = this.content.units[unit.unitId];
      if (!def) continue;
      let actor = this.actors.get(unit.uid);
      if (!actor) {
        actor = this.makeHero(unitPrefix(def.sprite, unit.tier));
        this.watch(actor, unit.uid);
        this.actors.set(unit.uid, actor);
        this.actorLayer.addChild(actor);
      }
      if (unit.hp > 0 && actor.dead) actor.revive();
      actor.setHp(unit.hp, maxHp(this.content, state, unit), unit.shield, false);
      actor.setLook(def.sprite, unit.tier);
      actor.layoutScale = fitScale(actor.prefix, SIZE_TUNING.hero);
      this.meleeUids[def.role === 'melee' ? 'add' : 'delete'](unit.uid);
      actor.setWeaponGlow(unit.equipment.weapon?.rarity ?? null);
      actor.useRig(rigLookForUnit(unit, duelActive(), rigArtReady(this.assets)));
      actor.useHandGear(handLookForUnit(unit, actor.prefix, this.assets));
      const skill = unitSkillOf(this.content, unit);
      if (skill) actor.setCharge(unit.charge, skill.charge, false);
      actor.setTaunt(unit.taunt);
    }
    this.placeTeam(state);
    this.syncFamiliars(state);
    this.lastState = state;
    this.refreshInfo();
  }

  /** Familiars onto their heroes as the state has them (also mid-playback, after a craft or a move). */
  syncFamiliars(state: RunState): void {
    this.perches.sync(state, (uid) => this.actors.get(uid));
  }

  /** A hero drawn to the shared hero height; its HP bar keeps its on-screen width whatever the scale. */
  private makeHero(prefix: string): Actor {
    const scale = fitScale(prefix, SIZE_TUNING.hero);
    const actor = new Actor(this.assets, this.tweener, prefix, 1, LAYOUT.hpBar.width / scale, UI_COLOR.hpTeam);
    actor.layoutScale = scale;
    return actor;
  }

  private watch(actor: Actor, uid: number): void {
    actor.onTap(() => this.toggleInfo(uid));
  }

  /** Tap a fighter to read its skill; tap the card (or the same fighter) to put it away. */
  toggleInfo(uid: number): void {
    if (this.onTeamTap && !this.enemyIds.has(uid)) return this.onTeamTap(uid);
    const open = this.info?.fighter === uid;
    this.closeInfo();
    if (open) return;
    const panel = new UnitInfoPanel(uid, () => this.closeInfo());
    this.info = panel;
    panel.position.set(TUNING.skill.info.x, TUNING.skill.info.y);
    this.addChild(panel);
    this.refreshInfo();
  }

  closeInfo(): void {
    if (!this.info) return;
    this.removeChild(this.info);
    this.info.destroy({ children: true });
    this.info = null;
  }

  private refreshInfo(): void {
    if (!this.info || !this.lastState) return;
    const info = fighterInfo(this.content, this.lastState, this.info.fighter, this.enemyIds.get(this.info.fighter));
    if (info) this.info.show(info);
    else this.closeInfo();
  }

  /** Puts a new wave (or gate fight) on the field, walking in from the right. */
  async spawnEnemies(enemies: SpawnedEnemy[]): Promise<void> {
    for (const [uid, actor] of this.actors) {
      if (this.enemyIds.has(uid)) {
        // Not destroyed: a recover/hurt tween may still be finishing on it.
        this.actorLayer.removeChild(actor);
        this.actors.delete(uid);
      }
    }
    this.enemyIds.clear();
    this.enemySlots.plan(enemies);
    this.bossFight = enemies.some((enemy) => this.isBig(enemy.monsterId));
    await Promise.all(enemies.map((enemy, slot) => this.tweener.wait(slot * TUNING.spawn.stagger).then(() => this.addEnemy(enemy))));
  }

  private isBig(monsterId: string): boolean {
    const traits = this.content.monsters[monsterId]?.traits ?? [];
    return traits.includes('boss') || traits.includes('elite');
  }

  /** One more enemy takes the next free spot and walks in (a wave member, a summon, a boss's next form). */
  async addEnemy(enemy: SpawnedEnemy): Promise<void> {
    const def = this.content.monsters[enemy.monsterId];
    if (!def || this.actors.has(enemy.uid)) return;
    const big = this.isBig(enemy.monsterId);
    const boss = def.traits.includes('boss');
    const scale = fitScale(monsterPrefix(def), monsterTarget(def.id, boss));
    const actor = new Actor(this.assets, this.tweener, monsterPrefix(def), -1, (big ? LAYOUT.hpBar.bossWidth : LAYOUT.hpBar.width) / scale, UI_COLOR.hpEnemy);
    actor.layoutScale = scale;
    actor.setBasePose(monsterRestPose(def));
    this.watch(actor, enemy.uid);
    if (def.skill) actor.setCharge(0, def.skill.charge, false);
    this.actors.set(enemy.uid, actor);
    this.enemyIds.set(enemy.uid, enemy.monsterId);
    this.actorLayer.addChild(actor);
    this.place(actor, this.enemySlots.spotOf(enemy.uid, enemy.monsterId, this.bossFight), boss ? 1 : this.duelScale);
    if (big) {
      actor.zIndex += BOSS_Z;
      actor.shadowGrow = TUNING.shadow.contact.bossGrow;
    }
    actor.setHp(enemy.hp, enemy.hp, 0, false);
    await (this.entrance?.(actor, enemy.monsterId) ?? actor.enter(LAYOUT.battle.width + 140));
  }

  /** Brings every fighter's HP bar in line with the state; puts back enemies a loaded run already had on the field. */
  syncEnemies(state: RunState): void {
    for (const enemy of state.enemies) {
      if (enemy.hp > 0 && !this.actors.has(enemy.uid)) void this.addEnemy({ uid: enemy.uid, monsterId: enemy.monsterId, hp: enemy.hp });
      const actor = this.actors.get(enemy.uid);
      actor?.setHp(enemy.hp, enemy.maxHp, enemy.shield ?? 0, false);
      if (enemy.affixes && enemy.hp > 0) actor?.markElite(eliteLook(this.content, enemy.affixes), undefined, this.tagLayer);
      const skill = this.content.monsters[enemy.monsterId]?.skill;
      if (skill) actor?.setCharge(enemy.charge, skill.charge, false);
      if (enemy.enraged) actor?.setBasePose('enraged');
      const def = this.content.monsters[enemy.monsterId];
      if (def && enemy.phase2 && actor && actor.prefix !== monsterPrefix(def, true)) this.changeArt(actor, def, monsterPrefix(def, true));
    }
    this.lastState = state;
    this.refreshInfo();
  }

  /** A boss's next form: new art, drawn to the same height as the first. */
  private changeArt(actor: Actor, def: Content['monsters'][string], prefix: string): void {
    const scale = fitScale(prefix, monsterTarget(def.id, def.traits.includes('boss')));
    actor.scale.set(actor.scale.x * (scale / actor.layoutScale));
    actor.layoutScale = scale;
    actor.setPrefix(prefix);
  }

  shake(amount: number): void {
    if (prefersReducedMotion()) return;
    void this.tweener.run(TUNING.shake.duration, (t) => {
      this.world.x = Math.sin(t * Math.PI * 6) * amount * (1 - t);
      this.world.y = arc(t) * amount * 0.4;
    });
  }
}
