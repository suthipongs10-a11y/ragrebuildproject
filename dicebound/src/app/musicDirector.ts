import type { Content } from '../data/content';
import { runLaps } from '../sim/difficulty';
import type { GameEvent } from '../sim/events';
import type { RunState } from '../sim/types';
import { MUSIC_TUNING as M } from './audioTuning';
import type { MusicPlayer } from './music';

/** The board track for where a run is: its map and the current lap's act (MUSIC_TUNING.maps). */
export function boardTrack(content: Content, state: RunState): string {
  const laps = runLaps(content, state);
  const theme = laps[Math.min(state.lap, laps.length) - 1]?.theme ?? '';
  if (theme === M.finalTheme) return M.tracks.final;
  const byTheme = M.maps[state.map] ?? {};
  return byTheme[theme] ?? byTheme.default ?? M.tracks.board;
}

/** The track a run wants once the screen is still (no fight playing): the bazaar's or the board's. */
export function settledTrack(content: Content, state: RunState): string {
  return M.shopMusic && state.phase === 'shop' ? M.tracks.shop : boardTrack(content, state);
}

/** The gate fight's track: elites get the battle theme, the last lap's guardian the final boss theme. */
export function fightTrack(content: Content, state: RunState, kind: 'elite' | 'boss'): string {
  if (kind === 'elite') return M.tracks.elite;
  return state.lap >= runLaps(content, state).length ? M.tracks.finalBoss : M.tracks.boss;
}

/**
 * Chooses the music from what is on screen. Fights switch the moment they are shown (EventPlayer.onShown),
 * the board track comes back once the batch has played out (onStable), so a fight and its result never
 * get ahead of the animation.
 */
export class MusicDirector {
  constructor(
    private readonly content: Content,
    private readonly music: MusicPlayer,
    /** Plays a jingle (sound id) and returns its length in seconds, or 0 when there is none. */
    private readonly jingle: (id: string) => number,
  ) {}

  title(): void {
    this.music.play(M.tracks.title);
  }

  spire(): void {
    this.music.play(M.tracks.spire);
  }

  settle(state: RunState): void {
    if (state.phase !== 'ended') this.music.play(settledTrack(this.content, state));
  }

  shown(event: GameEvent, state: RunState): void {
    if (event.type === 'GateFightStarted') this.music.play(fightTrack(this.content, state, event.kind), M.fightFadeS);
    else if (event.type === 'RunEnded') {
      const won = event.result === 'won';
      const length = this.jingle(won ? 'victory' : 'defeat');
      // The jingle plays over silence, then the results theme fades in.
      this.music.play(won ? M.tracks.won : M.tracks.lost, M.fightFadeS, length > 0 ? length + M.resultGapS : 0);
    }
  }
}
