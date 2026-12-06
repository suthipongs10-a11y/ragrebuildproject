import { t } from '../app/i18n';
import type { Content } from '../data/content';
import type { GameEvent, RunState, Wind } from '../sim/types';
import { windRule } from '../sim/wind';
import { prefersReducedMotion, TUNING } from './anim/tuning';
import type { Tweener } from './anim/tween';
import { artStore } from './artStore';
import { DESIGN_WIDTH } from '../app/viewport';
import { LAYOUT } from './layout';
import { FxLayer } from './views/FxLayer';
import { ComboBanner } from './views/ComboBanner';
import type { HudView } from './views/HudView';
import { WindIndicator } from './views/WindIndicator';

/** Presentation for the wind board rule: the indicator on the board and a banner whenever the wind turns. */
export class WindCues {
  private readonly indicator: WindIndicator;
  private readonly banner: ComboBanner;
  private readonly gust: FxLayer | null;
  /** The wind last announced, so a lap that keeps the same wind passes quietly. */
  private announced: Wind | null = null;

  constructor(
    private readonly content: Content,
    tweener: Tweener,
    private readonly hud: HudView,
  ) {
    this.indicator = new WindIndicator(tweener);
    this.banner = new ComboBanner(tweener);
    const art = artStore();
    this.gust = art ? new FxLayer(art, tweener) : null;
    hud.addChild(this.indicator, ...(this.gust ? [this.gust] : []), this.banner);
  }

  /** Keeps the indicator in step with the state (hidden on maps without wind). */
  sync(state: RunState): void {
    if (!state.wind) {
      this.indicator.hide();
      this.announced = null;
      return;
    }
    this.indicator.show(state.wind.current, state.wind.forecast, this.steps(state, state.wind.current));
  }

  /** Plays the event if it belongs here; false means the caller should try elsewhere. */
  async play(event: GameEvent, after: RunState): Promise<boolean> {
    if (event.type !== 'WindChanged') return false;
    this.indicator.show(event.wind, event.forecast, this.steps(after, event.wind));
    const name = t(`wind.${event.wind}`);
    this.hud.log(t(`log.wind_${event.source}`, { name, next: t(`wind.${event.forecast}`) }));
    // A lap that keeps the wind passes quietly; the first lap and every vane or boss flip always get the banner.
    const first = event.source === 'lap' && after.lap === 1;
    if (event.wind === this.announced && !first && event.source === 'lap') return true;
    this.announced = event.wind;
    const b = TUNING.wind.banner;
    if (!prefersReducedMotion()) void this.gust?.play(event.wind === 'tailwind' ? 'fx_wind_tail' : 'fx_wind_head', DESIGN_WIDTH / 2, LAYOUT.banner.y, b.gustScale);
    const sub = event.source !== 'lap' ? t(`wind.banner_${event.source}`) : t(`wind.${event.wind}_desc`, { n: Math.abs(this.steps(after, event.wind)) });
    await this.banner.show(name, sub, TUNING.wind.color[event.wind], false, { subSize: b.sub, hold: prefersReducedMotion() ? b.holdCalm : b.hold });
    return true;
  }

  private steps(state: RunState, wind: Wind): number {
    const rule = windRule(this.content, state);
    if (!rule) return 0;
    return wind === 'tailwind' ? rule.tailwindSteps : rule.headwindSteps;
  }
}
