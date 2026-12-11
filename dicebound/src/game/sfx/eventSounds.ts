import type { GameEvent } from '../../sim/types';

/**
 * The sound an event makes at the moment it reaches the screen (EventPlayer, just before its animation starts), for
 * the events whose picture starts right then: board moves, gold, upgrades, banners. Everything that happens inside a
 * fight, and the die (whose slam comes later), is played by the view at its own frame instead and is null here, so
 * no sound is ever played twice.
 */
export function shownSound(event: GameEvent): string | null {
  switch (event.type) {
    case 'PawnMoved':
      return 'step';
    case 'GoldChanged':
      return event.reason === 'kill' ? null : event.delta > 0 ? 'coin' : event.reason === 'stolen' || event.reason === 'gamble' ? 'bad' : 'buy';
    case 'TileUpgraded':
    case 'TilePlaced':
    case 'FacePlaced':
      return 'upgrade';
    case 'UnitTierUp':
    case 'SynergyActivated':
    case 'RelicGained':
    case 'HeartGained':
      return 'level_up';
    case 'GateFightStarted':
      return 'sword_draw';
    case 'HazardsPlaced':
      return 'warn';
    case 'HazardTriggered':
      return 'poison';
    case 'UnitRecruited':
      return 'summon';
    case 'JackpotWon':
      return 'jackpot';
    case 'TeamDamaged':
    case 'TeamWiped':
      return 'bad';
    case 'HeartLost':
      return 'heart_lost';
    case 'WaveCleared':
      return 'wave_clear';
    case 'ItemEquipped':
      return event.auto ? null : 'equip';
    case 'RewardOffered':
      return 'reward';
    default:
      // RunEnded's jingle is played by the music director when the result is shown.
      return null;
  }
}
