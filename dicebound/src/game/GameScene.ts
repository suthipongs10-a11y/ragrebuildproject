import { Container, Graphics } from 'pixi.js';
import { t } from '../app/i18n';
import { GLYPHS, type InputAction, type InputDevice } from '../app/input';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../app/viewport';
import type { Content } from '../data/content';
import { applyAction, legalActions } from '../sim/apply';
import { upgradeCost } from '../sim/board';
import { omenRarity } from '../sim/rarity';
import { paidRerollCost } from '../sim/extras';
import { lapsFor } from '../sim/difficulty';
import { landingIndex, passesGate } from '../sim/wind';
import { createRun, type RunOptions } from '../sim/run';
import type { Action, GameEvent, RunState } from '../sim/types';
import { TUNING } from './anim/tuning';
import { Tweener } from './anim/tween';
import type { GameAssets } from './assets';
import { stars, tileEffectText, tileHoverText, tileName } from './describe';
import { EventPlayer } from './EventPlayer';
import { LAYOUT } from './layout';
import { phaseChoice } from './phaseChoice';
import { pathCards } from '../sim/paths';
import { classPaths } from '../sim/pathSwitch';
import { COLOR } from './theme';
import { setArtStore } from './artStore';
import { InventoryUi } from './ui/inventory/InventoryUi';
import { CharmBar } from './ui/charms/CharmBar';
import { CharmOffer } from './ui/charms/CharmOffer';
import { NudgeDock } from './ui/nudge/NudgeDock';
import { Button } from './ui/widgets';
import { BattleView } from './views/BattleView';
import { BoardView } from './views/BoardView';
import { ChoiceOverlay } from './views/ChoiceOverlay';
import { ControlsView } from './views/ControlsView';
import { PathChoiceView } from './views/PathChoiceView';
import { HudView } from './views/HudView';
import { setSfxSink, sfx, type SfxPlay } from './sfx/sfx';

const SPEED_WIDTH = 190;
const SPEED_HEIGHT = 56;

/** What the surrounding app wants to hear about: it owns saving, sound, the profile and the menus. */
export interface GameHooks {
  /** Every batch of events, as soon as the sim produced it (before the animation; sounds come from the views, not from here). */
  onEvents(events: GameEvent[], state: RunState): void;
  /** The animation finished and the game waits for the player. */
  onStable(state: RunState): void;
  onEnded(state: RunState): void;
  onSpeed(speed: number): void;
  /** A sound the animation wants at this exact moment (an audio id), optionally at a playback rate (pitch) and gain. */
  onCue(id: string, opts?: SfxPlay): void;
  /** One event of a batch is being shown now (music changes keyed to the moment a fight starts or the run ends). */
  onShown?(event: GameEvent, state: RunState): void;
}

/** The playable screen: owns the run state, sends actions to the sim and plays back what happened. */
export class GameScene extends Container {
  private readonly tweener = new Tweener();
  private readonly board: BoardView;
  private readonly battle: BattleView;
  private readonly hud: HudView;
  private readonly controls: ControlsView;
  private readonly overlay: ChoiceOverlay;
  /** The skill path choice (phase 'path'). */
  private readonly pathChoice = new PathChoiceView();
  /** Held charms along the top of the battle panel, the charm pick screen and the nudge row under the roll info. */
  private readonly charmBar: CharmBar;
  private readonly charmOffer: CharmOffer;
  private readonly nudge: NudgeDock;
  /** The BAG button and the character & equipment sheet. */
  readonly inventory: InventoryUi;
  private readonly player: EventPlayer;
  private readonly speedButton: Button;
  private state: RunState | null = null;
  private busy = false;
  private baseInfo = '';
  private device: InputDevice = 'keyboard';
  private showFocus = false;
  /** Board slot under the cursor while a new tile is being placed with keys or a pad. */
  private placeCursor = 1;

  constructor(
    private readonly content: Content,
    private readonly assets: GameAssets,
    private readonly hooks: GameHooks,
  ) {
    super();
    setArtStore(assets);
    this.addChild(new Graphics().rect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT).fill(COLOR.background));
    const firstTheme = lapsFor(content, 'normal')[0]?.theme ?? '';
    this.board = new BoardView(content, assets, this.tweener, `board_${firstTheme}`, (index) => this.hoverTile(index), (index) => void this.tryAction({ type: 'placeTile', index }));
    this.board.position.set(LAYOUT.board.x, LAYOUT.board.y);
    this.battle = new BattleView(content, assets, this.tweener, `bg_${firstTheme}`);
    this.battle.position.set(LAYOUT.battle.x, LAYOUT.battle.y);
    this.hud = new HudView(content, assets, this.tweener, (hint) => this.controls.setInfo(hint ?? this.baseInfo));
    this.controls = new ControlsView(assets, (action) => void this.tryAction(action));
    this.controls.position.set(LAYOUT.controls.x, LAYOUT.controls.y);
    this.inventory = new InventoryUi(content, assets, this.tweener, (action) => void this.tryAction(action));
    this.battle.onTeamTap = (uid) => this.inventory.open(uid);
    this.overlay = new ChoiceOverlay(assets.frame('btn_purple'), assets.frame('btn_purple_pressed'));
    this.charmBar = new CharmBar(content, assets, this.tweener);
    this.charmOffer = new CharmOffer(content, assets, this.tweener);
    this.nudge = new NudgeDock(content, assets, this.board, (action) => void this.tryAction(action));
    this.controls.addChild(this.nudge);
    // Every sound of the board and the fight is played by the views through this one sink (src/game/sfx/sfx.ts).
    setSfxSink((id, opts) => this.hooks.onCue(id, opts));
    this.player = new EventPlayer(content, this.tweener, this.board, this.battle, this.hud, (id, rate) => sfx(id, { rate }), { bar: this.charmBar, offer: this.charmOffer });
    this.player.onShown = (event, state) => this.hooks.onShown?.(event, state);
    this.hud.die.onBeg = (pulse) => this.controls.pulsePrimary(pulse);

    this.speedButton = new Button(assets.frame('btn_green'), assets.frame('btn_green_pressed'), SPEED_WIDTH, SPEED_HEIGHT, '', () => this.cycleSpeed());
    this.speedButton.position.set(LAYOUT.status.x + LAYOUT.status.width - SPEED_WIDTH - LAYOUT.panelPad, LAYOUT.status.y + LAYOUT.panelPad / 2);
    this.addChild(this.battle, this.board, this.controls, this.hud, this.charmBar, this.speedButton, this.inventory, this.overlay, this.pathChoice, this.charmOffer, this.player.spiritStage, this.player.dragonCutIn, this.player.pathCutIn);
    this.setSpeed(1);
  }

  /** Current phase, for dev tooling and tests that drive the real screen. */
  get phase(): string {
    return this.busy ? 'busy' : (this.state?.phase ?? 'menu');
  }

  get current(): RunState | null {
    return this.state;
  }

  /** Called by the app every frame. */
  update(deltaMs: number): void {
    this.tweener.tick(deltaMs);
    this.battle.update(deltaMs * this.tweener.speed);
    this.board.update(deltaMs);
    this.hud.update(deltaMs, this.tweener.speed);
    this.player.update(deltaMs, this.tweener.speed);
  }

  setSpeed(speed: number): void {
    this.tweener.speed = speed;
    this.speedButton.setText(t('ui.speed', { n: speed }));
  }

  private cycleSpeed(): void {
    const speeds = TUNING.speeds as readonly number[];
    const next = speeds[(speeds.indexOf(this.tweener.speed) + 1) % speeds.length] ?? 1;
    this.setSpeed(next);
    this.hooks.onSpeed(next);
  }

  setDevice(device: InputDevice): void {
    this.device = device;
    this.showFocus = device === 'gamepad';
    this.refreshControls();
  }

  async startRun(seed: number, options: RunOptions): Promise<void> {
    if (this.busy) return;
    this.overlay.hide();
    this.pathChoice.hide();
    this.charmOffer.hide();
    this.hud.hideResult();
    this.board.setPawn(this.content.leaders[options.leaderId ?? this.content.rules.startingLeader]?.pawn ?? '');
    const { state, events } = createRun(this.content, seed, options);
    await this.present(state, events);
  }

  /** Picks a saved run back up exactly where it was left. */
  resume(state: RunState): void {
    this.overlay.hide();
    this.pathChoice.hide();
    this.charmOffer.hide();
    this.charmBar.clear();
    this.hud.hideResult();
    this.state = state;
    this.board.setPawn(this.content.leaders[state.leaderId]?.pawn ?? '');
    this.player.enterLap(state);
    this.battle.clear();
    this.hud.clearLog();
    this.syncAll(state);
    this.player.living.reset(state);
    this.refreshControls();
    this.showPhaseOverlay();
    this.hooks.onStable(state);
  }

  handle(action: InputAction): void {
    if (action === 'speed') return this.cycleSpeed();
    if (this.inventory.handle(action)) return;
    // Nothing may start while the last action is still playing out (it would overlap two runs).
    const state = this.state;
    if (this.busy || !state || state.phase === 'ended') return;
    if (this.charmOffer.visible) return this.charmOffer.handle(action);
    if (this.pathChoice.visible) return this.pathChoice.handle(action);
    if (this.overlay.visible) return this.overlay.handle(action);
    if (state.phase === 'placeTile') return this.handlePlacement(action, state);
    const digit = /^digit(\d)$/.exec(action);
    if (digit) return void this.tryAction(this.controls.faceAction(Number(digit[1])));
    if (action === 'up' || action === 'down' || action === 'left' || action === 'right') this.showFocus = true;
    void this.tryAction(this.controls.handle(action));
  }

  /** Walks a cursor around the ring; confirm builds the pending tile there. */
  private handlePlacement(action: InputAction, state: RunState): void {
    const legal = legalActions(this.content, state).flatMap((a) => (a.type === 'placeTile' ? [a.index] : []));
    if (legal.length === 0) return;
    if (!legal.includes(this.placeCursor)) this.placeCursor = legal[0] ?? 1;
    const at = legal.indexOf(this.placeCursor);
    if (action === 'right' || action === 'down') this.placeCursor = legal[(at + 1) % legal.length] ?? this.placeCursor;
    else if (action === 'left' || action === 'up') this.placeCursor = legal[(at - 1 + legal.length) % legal.length] ?? this.placeCursor;
    else if (action === 'confirm') return void this.tryAction({ type: 'placeTile', index: this.placeCursor });
    else return;
    this.board.setTarget(this.placeCursor);
    this.controls.setInfo(`${this.baseInfo}\n→ ${tileHoverText(this.content, state, this.placeCursor).split('\n')[0] ?? ''}`);
  }

  private async tryAction(action: Action | null): Promise<void> {
    if (!action || !this.state || this.busy) return;
    if (!legalActions(this.content, this.state).some((a) => JSON.stringify(a) === JSON.stringify(action))) return;
    this.overlay.hide();
    this.pathChoice.hide();
    const { state, events } = applyAction(this.content, this.state, action);
    await this.present(state, events);
  }

  private syncAll(state: RunState): void {
    this.board.sync(state);
    this.battle.syncTeam(state);
    this.battle.syncEnemies(state);
    this.hud.sync(state);
    this.player.paths.sync(state);
    this.player.frost.sync(state);
    this.player.tide.sync(state);
  }

  private async present(state: RunState, events: GameEvent[]): Promise<void> {
    this.busy = true;
    this.state = state;
    this.hooks.onEvents(events, state);
    if (events[0]?.type === 'RunStarted') {
      this.board.sync(state);
      this.hud.sync({ ...state, nextWave: [] });
      this.battle.clear();
      this.hud.clearLog();
      this.player.living.reset(state);
    }
    this.inventory.onEvents(events);
    this.refreshControls();
    await this.player.play(events, state);
    // The state is the truth: whatever the animations showed, end on exactly what the sim says.
    this.syncAll(state);
    this.busy = false;
    this.refreshControls();
    this.showPhaseOverlay();
    if (state.phase === 'ended') {
      this.hud.showResult(state.result === 'won' ? 'banner_victory' : 'banner_defeat');
      this.hooks.onEnded(state);
    } else this.hooks.onStable(state);
  }

  /** Charm offers have their own screen; shop and camp phases are answered on a card overlay rather than with the two buttons. */
  private showPhaseOverlay(): void {
    const state = this.state;
    if (!state) return;
    const send = (action: Action): void => void this.tryAction(action);
    if (state.phase === 'path') return this.showPathChoice(state, send);
    if (state.phase !== 'charm') this.charmOffer.hide();
    else return this.charmOffer.show(state, send);
    const choice = phaseChoice(this.content, this.assets, state, send);
    if (choice) this.overlay.show(choice.title, choice.cards, choice.buttons, choice.subtitle, choice.mascot ?? null, choice.titleColor);
  }

  /** Rebuilt from the state alone (the cards are a read-only sim view), so a saved run in phase 'path' shows the choice again. */
  private showPathChoice(state: RunState, send: (action: Action) => void): void {
    const [unitId, ...queued] = state.pendingPathChoices;
    if (unitId === undefined) return;
    this.pathChoice.show({
      className: t(`unit.${unitId}.name`),
      cards: pathCards(this.content, state, unitId),
      next: queued.map((id) => t(`unit.${id}.name`)),
      second: classPaths(this.content, state, unitId).learned.length > 0,
      onPick: (pathId) => send({ type: 'choosePath', pathId }),
    });
  }

  private hoverTile(index: number | null): void {
    if (!this.state || this.overlay.visible) return;
    this.controls.setInfo(index === null ? this.baseInfo : tileHoverText(this.content, this.state, index));
  }

  private setInfo(text: string): void {
    this.baseInfo = text;
    this.controls.setInfo(text);
  }

  private refreshControls(): void {
    const { state, content } = this;
    this.inventory.sync(state, this.busy);
    if (!state) return;
    const here = state.board[state.position];
    const glyphs = GLYPHS[this.device];
    this.controls.sync({
      actions: state.phase === 'ended' ? [] : legalActions(content, state),
      rerollsLeft: state.rerollsLeft,
      rerollCost: paidRerollCost(content, state),
      forceDice: state.forceDice,
      upgradeCost: state.phase === 'upgrade' ? upgradeCost(content, state) : null,
      busy: this.busy,
      glyphs: { confirm: glyphs.confirm, alt: glyphs.alt },
      showFocus: this.showFocus,
    });
    this.charmBar.sync(state, this.busy);
    this.controls.setDock(this.nudge.sync(state, this.busy));
    this.board.setTarget(null);
    this.player.syncBoard(state, this.busy);
    this.player.wind.sync(state);
    if (!here) return;
    switch (state.phase) {
      case 'ended':
        return this.setInfo(t(state.result === 'won' ? 'info.won' : 'info.lost'));
      case 'roll':
        return this.setInfo(t('info.roll', { tile: tileName(here) }));
      case 'shop':
        return this.setInfo(t('info.shop'));
      case 'charm':
        return this.setInfo(t('info.charm'));
      case 'gift':
        // Blank while the move plays, so the line never gives away a spirit before its cut-in.
        return this.setInfo(this.busy ? '' : state.giftSource && state.giftSource !== 'hare' ? t('info.gift_spirit', { name: t(`spirit.${state.giftSource}.name`) }) : t('info.gift'));
      case 'reward':
        return this.setInfo(t(state.rewardsTaken === 0 ? 'info.reward' : 'info.camp_more'));
      case 'placeTile': {
        const tile = { tileId: state.pendingTile ?? '', stars: 1, hazard: null };
        if (this.showFocus && !this.busy) this.board.setTarget(this.placeCursor);
        return this.setInfo(t('info.place_tile', { tile: tileName(tile), effect: tileEffectText(content, tile) }));
      }
      case 'placeFace':
        return this.setInfo(t('info.place_face', { face: t(`face.${state.pendingFace}.name`), effect: t(`face.${state.pendingFace}.desc`) }));
      case 'upgrade':
        return this.setInfo(
          t('info.upgrade', { tile: tileName(here), stars: stars(here.stars + 1), now: tileEffectText(content, here), after: tileEffectText(content, here, here.stars + 1) }),
        );
      case 'decide': {
        const roll = state.turnState.roll ?? 0;
        const index = landingIndex(content, state, roll);
        const target = state.board[index];
        if (!target) return;
        // Hidden while the die is still tumbling; shown again once input is back.
        this.board.setTarget(this.busy ? null : index, omenRarity(content, state, index));
        return this.setInfo(
          t(passesGate(content, state, roll) ? 'info.target_gate' : 'info.target', { roll, tile: tileName(target), stars: stars(target.stars), effect: tileEffectText(content, target) }),
        );
      }
    }
  }
}
