// Skill Lab (skilllab.html): a dev page, not part of the game. Like the Pixel Lab, its own labels are plain dev-tool
// English; everything drawn on the battle screen goes through the game's own views and t(). Same CSP-safe Pixi build.
import 'pixi.js/unsafe-eval';
import { Application } from 'pixi.js';
import { resolveLocale, setLocale } from '../../app/i18n';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../app/viewport';
import { loadContent } from '../../data/content';
import { emblemArtId, keyOfPath } from '../anim/pathArt';
import { SKILL_LAB } from '../anim/skillLabTuning';
import { GameAssets } from '../assets';
import { requiredImages } from '../ExtraEvents';
import { LAYOUT } from '../layout';
import { pathName } from '../pathText';
import { COLOR } from '../theme';
import { ArtPanel } from './ArtPanel';
import { LabStage } from './LabStage';
import { SkillLab } from './SkillLab';
import { button, el, press } from './labDom';
import { wireHandGear, type HandGearApi } from './handGearPanel';

type View = 'full' | 'battle' | 'hero';

interface LabApi {
  lab: SkillLab;
  stage: LabStage;
  setView(view: View): void;
  /** Picks a path as its button does (cue buttons and art shelf too). */
  choose(pathId: string): void;
  /** Recording mode: the clock only moves through step(), so screenshots land on a chosen moment. */
  manual: boolean;
  step(ms: number): void;
  ready: boolean;
  /** The hand-gear section (pack 27): dress the team, pose one hero, run it in. */
  handGear: HandGearApi;
}

async function boot(): Promise<void> {
  const params = new URLSearchParams(location.search);
  // Small screens open on the battle panel alone (the whole screen is tiny there); the View buttons switch.
  // Measured before the design-size canvas goes in: on phones it would widen the layout viewport.
  const small = Math.min(window.innerWidth, window.innerHeight * SKILL_LAB.smallAspect) < SKILL_LAB.smallWidth;
  const asked = params.get('view') ?? (small ? 'battle' : 'full');
  let view: View = asked === 'battle' || asked === 'hero' ? asked : 'full';
  let focus: string = SKILL_LAB.team[1] ?? SKILL_LAB.team[0];
  setLocale(resolveLocale(params.get('lang') ?? 'en'));
  const content = loadContent();
  const assets = new GameAssets(import.meta.env.BASE_URL);
  await assets.load(requiredImages(content));
  const pixi = new Application();
  await pixi.init({ width: DESIGN_WIDTH, height: DESIGN_HEIGHT, background: COLOR.background, antialias: false });
  const host = el('stage');
  host.appendChild(pixi.canvas);
  const stage = new LabStage(content, assets);
  pixi.stage.addChild(stage);
  const status = el('status');
  const lab = new SkillLab(content, stage, (text) => (status.textContent = `${pathName(lab.pathId)} · ${text}`));
  const art = new ArtPanel(content, assets, pixi.renderer);

  const fit = (): void => {
    const { width, height } = pixi.renderer;
    const wide = matchMedia('(min-aspect-ratio: 5/4)').matches;
    const maxH = wide ? window.innerHeight : window.innerHeight * SKILL_LAB.portraitMaxH;
    const scale = Math.min(host.clientWidth / width, maxH / height);
    pixi.canvas.style.width = `${Math.floor(width * scale)}px`;
    pixi.canvas.style.height = `${Math.floor(height * scale)}px`;
  };
  const setView = (next: View): void => {
    view = next;
    const pad = SKILL_LAB.cropPad;
    const b = LAYOUT.battle;
    stage.scale.set(1);
    if (view === 'hero') {
      // Close-up: a box around the chosen hero, rendered larger (real texture sampling, not a stretched canvas).
      const { zoomBox: box, zoom, zoomLift } = SKILL_LAB.handGear;
      pixi.renderer.resize(box.width * zoom, box.height * zoom);
      stage.position.set(0, 0);
      const actor = stage.battle.actor(lab.uidOf(focus));
      const at = actor ? stage.toLocal(actor.getGlobalPosition()) : { x: b.x + b.width / 2, y: b.y + b.height / 2 };
      stage.scale.set(zoom);
      stage.position.set((box.width / 2 - at.x) * zoom, (box.height / 2 - at.y + zoomLift) * zoom);
    } else if (view === 'battle') {
      pixi.renderer.resize(b.width + pad * 2, b.height + pad * 2);
      stage.position.set(pad - b.x, pad - b.y);
    } else {
      pixi.renderer.resize(DESIGN_WIDTH, DESIGN_HEIGHT);
      stage.position.set(0, 0);
    }
    fit();
  };
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', fit);

  // Path picker, then the buttons that depend on the path (cues and the art shelf).
  const paths = el('paths');
  const cues = el('cues');
  const shelf = el('art');
  const choose = (pathId: string, chosen: HTMLButtonElement | null): void => {
    lab.select(pathId);
    if (chosen) press(paths, chosen);
    cues.replaceChildren(...(SKILL_LAB.cues[pathId] ?? []).map((cue) => button(cue.replace('_', ' '), () => void lab.cue(cue), art.cueIcon(cue))));
    art.fill(shelf, pathId);
    const icons = art.playIcons(pathId);
    el('actions').replaceChildren(
      button('Skill', () => void lab.skill(false), icons.skill, 'go'),
      button('Empowered', () => void lab.skill(true), icons.skill, 'go'),
      button('Ultimate', () => void lab.ultimate(), icons.ultimate, 'go'),
      button('Real fight', () => void lab.fight(), null, 'go'),
      button('Reset', () => lab.reset()),
    );
  };
  const pathButtons = SKILL_LAB.order.map((pathId) => {
    const b = button(pathName(pathId), () => choose(pathId, b), art.url(emblemArtId(keyOfPath(pathId))));
    return b;
  });
  paths.replaceChildren(...pathButtons);

  const viewRow = el('view');
  const viewLabel: Record<View, string> = { full: 'Whole screen', battle: 'Battle only', hero: 'Close-up' };
  const viewButtons = (['full', 'battle', 'hero'] as const).map((v) => {
    const b = button(viewLabel[v], () => {
      setView(v);
      press(viewRow, b);
    });
    if (v === view) b.setAttribute('aria-pressed', 'true');
    return b;
  });
  const speedButtons = SKILL_LAB.speeds.map((speed) => {
    const b = button(`x${speed}`, () => {
      stage.tweener.speed = speed;
      for (const s of speedButtons) s.setAttribute('aria-pressed', String(s === b));
    });
    b.setAttribute('aria-pressed', String(speed === 1));
    return b;
  });
  viewRow.replaceChildren(...viewButtons, ...speedButtons);

  const first = params.get('path');
  const start = (SKILL_LAB.order as readonly string[]).indexOf(first ?? '');
  choose(SKILL_LAB.order[Math.max(0, start)] ?? SKILL_LAB.order[0], pathButtons[Math.max(0, start)] ?? null);
  const handGear = wireHandGear(lab, (unitId) => {
    focus = unitId;
    if (view === 'hero') setView('hero');
  });
  setView(view);

  const pick = (pathId: string): void => choose(pathId, pathButtons[(SKILL_LAB.order as readonly string[]).indexOf(pathId)] ?? null);
  const api: LabApi = { lab, stage, setView, choose: pick, manual: false, ready: true, step: (ms) => stage.update(ms), handGear };
  pixi.ticker.add((ticker) => {
    if (!api.manual) stage.update(ticker.deltaMS);
  });
  (window as unknown as { skillLab: LabApi }).skillLab = api;
}

boot().catch((error: unknown) => {
  console.error(error);
  const out = document.getElementById('status');
  if (out) out.textContent = `Failed to load: ${String(error)}`;
});
