// Pixel Lab: a view-only prototype page (pixellab.html), not part of the game. Labels are dev-tool English, like the
// asset gallery. Same CSP-safe Pixi build as the game.
import 'pixi.js/unsafe-eval';
import { Application, Container } from 'pixi.js';
import { PIXEL_LAB } from '../anim/pixelLabTuning';
import { Tweener } from '../anim/tween';
import { setArtStore } from '../artStore';
import { GameAssets } from '../assets';
import { COLOR } from '../theme';
import { Arena } from './Arena';
import { Duel } from './Duel';
import { AnimViewer, ComparePanel } from './Panels';
import type { Look, PixelFighter } from './PixelFighter';
import { PixelSheets } from './PixelSheets';
import { RigPanel, wireRigButtons } from './RigPanel';

interface LabApi {
  duel: Duel;
  /** Freezes the page `afterMs` of animation time after the duel enters `phase` (for screenshots); '' resumes. */
  pauseAt(phase: string, afterMs?: number): void;
  paused: boolean;
  /** Recording mode: the clock only moves through step(), so frame captures are evenly spaced. */
  manual: boolean;
  step(ms: number): void;
  setLook(look: Partial<Look>): void;
  setSpeed(speed: number): void;
  rig: RigPanel;
  ready: boolean;
}

async function boot(): Promise<void> {
  // `?only=skills` is the Skill Lab, a page of its own (the real battle screen, not the pixel prototype).
  if (new URLSearchParams(location.search).get('only') === 'skills') {
    location.replace(`skilllab.html${location.hash}`);
    return;
  }
  const base = import.meta.env.BASE_URL;
  const assets = new GameAssets(base);
  const [sheets] = await Promise.all([PixelSheets.load(base), assets.load([PIXEL_LAB.backdrop])]);
  setArtStore(assets);

  const { width, height: arenaH } = PIXEL_LAB.arena;
  const v = PIXEL_LAB.viewer;
  const viewerRows = Math.ceil((Object.keys(sheets.meta.knight.anims).length + Object.keys(sheets.meta.wolf.anims).length) / v.perRow);
  // `?only=arena` draws just the battle panel (lighter: used for recordings).
  const only = new URLSearchParams(location.search).get('only');
  const arenaOnly = only === 'arena';
  // `?only=rig` draws just the rig knight section.
  const rigOnly = only === 'rig';
  const below = arenaH + PIXEL_LAB.compare.height + viewerRows * v.cellH;
  const height = arenaOnly ? arenaH : rigOnly ? PIXEL_LAB.rig.height : below + PIXEL_LAB.rig.height;
  const pixi = new Application();
  await pixi.init({ width, height, background: COLOR.background, antialias: false });
  document.getElementById('lab')?.appendChild(pixi.canvas);

  const tweener = new Tweener();
  const arena = new Arena(assets, sheets, tweener);
  const compare = new ComparePanel(assets, sheets);
  compare.y = arenaH;
  const viewer = new AnimViewer(sheets);
  viewer.y = arenaH + PIXEL_LAB.compare.height;
  const rig = new RigPanel(assets);
  rig.y = rigOnly ? 0 : below;
  const root = new Container();
  root.addChild(rigOnly ? rig : arena);
  if (!arenaOnly && !rigOnly) root.addChild(compare, viewer, rig);
  pixi.stage.addChild(root);

  const knights: PixelFighter[] = [arena.knight, ...compare.fighters.filter((f) => f.char === 'knight')];
  const setLook = (look: Partial<Look>): void => {
    for (const k of knights) k.setLook(look);
    viewer.setKnightLook(look);
    syncButtons();
  };
  const setSpeed = (speed: number): void => {
    tweener.speed = speed;
    syncButtons();
  };

  const hold = { phase: '', after: 0, seen: 0 };
  const duel = new Duel(arena, tweener);
  const api: LabApi = {
    duel,
    setLook,
    setSpeed,
    rig,
    ready: true,
    paused: false,
    manual: false,
    step: (ms) => tick(ms),
    pauseAt(phase, afterMs = 0) {
      Object.assign(hold, { phase, after: afterMs, seen: 0 });
      api.paused = false;
    },
  };
  void duel.run();
  pixi.ticker.add((ticker) => {
    if (!api.manual) tick(ticker.deltaMS);
  });
  function tick(dt: number): void {
    if (api.paused) return;
    if (hold.phase && duel.phase === hold.phase) {
      hold.seen += dt * tweener.speed;
      if (hold.seen >= hold.after) {
        api.paused = true;
        return;
      }
    }
    if (arena.hitStop > 0) {
      arena.hitStop -= dt;
      return;
    }
    tweener.tick(dt);
    const scaled = dt * tweener.speed;
    rig.update(dt);
    arena.update(scaled);
    if (arenaOnly) return;
    for (const f of compare.fighters) f.update(scaled);
    viewer.update(scaled, (ms) => tweener.wait(ms));
  }

  // Controls (plain DOM buttons above the canvas).
  const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-set]'));
  function syncButtons(): void {
    const look = arena.knight.look;
    for (const b of buttons) {
      const [key, value] = (b.dataset.set ?? '').split('=');
      const now = key === 'speed' ? String(tweener.speed) : String(look[key as keyof Look]);
      b.setAttribute('aria-pressed', String(now === value));
    }
  }
  for (const b of buttons) {
    b.addEventListener('click', () => {
      const [key, value] = (b.dataset.set ?? '').split('=');
      if (key === 'speed') setSpeed(Number(value));
      else if (key === 'shield' || key === 'aura') setLook({ [key]: value === 'true' });
      else if (key === 'tier') setLook({ tier: value === 't2' ? 't2' : 't1' });
      else if (key === 'weapon' && value) setLook({ weapon: value });
    });
  }
  syncButtons();
  wireRigButtons(rig);
  (window as unknown as { pixelLab: LabApi }).pixelLab = api;
}

boot().catch((error: unknown) => {
  console.error(error);
  const out = document.getElementById('status');
  if (out) out.textContent = `Failed to load: ${String(error)}`;
});
