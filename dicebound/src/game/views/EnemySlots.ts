import type { Content } from '../../data/content';
import type { SpawnedEnemy } from '../../sim/types';
import { duelKindOf } from '../duelMode';
import { monsterTarget } from '../sizeFit';
import type { Spot } from './formation';
import { bossSpot, enemyRowSpot } from './formationRows';

/**
 * Who stands where on the enemy side. A wave is lined up when it spawns: melee fighters and flyers take the nearest
 * places, shooters and casters the ones behind, and inside each group the smaller stand nearer the viewer so a big brute
 * never hides the creature beside it. A boss keeps the clear central spot; later arrivals (summons) take the next place.
 */
export class EnemySlots {
  private readonly places = new Map<number, number>();
  private count = 0;

  constructor(private readonly content: Content) {}

  clear(): void {
    this.places.clear();
    this.count = 0;
  }

  private isRanged(monsterId: string): boolean {
    return duelKindOf(this.content, undefined, monsterId) === 'ranged';
  }

  /** Lines a new wave up. */
  plan(enemies: SpawnedEnemy[]): void {
    this.clear();
    const line = enemies.filter((e) => !this.content.monsters[e.monsterId]?.traits.includes('boss'));
    const order = (list: SpawnedEnemy[]): SpawnedEnemy[] => list.sort((a, b) => monsterTarget(a.monsterId, false) - monsterTarget(b.monsterId, false));
    const melee = order(line.filter((e) => !this.isRanged(e.monsterId)));
    const ranged = order(line.filter((e) => this.isRanged(e.monsterId)));
    for (const e of [...melee, ...ranged]) this.places.set(e.uid, this.count++);
  }

  /** The spot of an enemy; `helpers` is true in a boss fight (the rest stand between the team and the boss). */
  spotOf(uid: number, monsterId: string, helpers: boolean): Spot {
    const def = this.content.monsters[monsterId];
    if (def?.traits.includes('boss')) return bossSpot();
    const index = this.places.get(uid) ?? this.count++;
    this.places.set(uid, index);
    return enemyRowSpot(index, helpers, def?.traits.includes('flying') ?? false);
  }
}
