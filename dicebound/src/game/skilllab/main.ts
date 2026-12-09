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

type View = 'full' | 'battle';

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
}

const el = (id: string): HTMLElement => {
  const node = document.getElementById(id);
  if (!node) throw new Error(`#${id} missing`);
  return node;
};

function button(label: string, onClick: () => void, icon: string | null = null, cls = ''): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  if (cls) b.className = cls;
  if (icon) {
    const img = document.createElement('img');
    img.src = icon;
    img.alt = '';
    b.append(img);
  }
  b.append(label);
  b.addEventListener('click', onClick);
  return b;
}

/** Marks the pressed button of a group. */
function press(host: HTMLElement, chosen: HTMLButtonElement): void {
  for (const b of Array.from(host.querySelectorAll('button'))) b.setAttribute('aria-pressed', String(b === chosen));
}

async function boot(): Promise<void> {
  const params = new URLSearchParams(location.search);
  // Small screens open on the battle panel alone (the whole screen is tiny there); the View buttons switch.
  // Measured before the design-size canvas goes in: on phones it would widen the layout viewport.
  const small = Math.min(window.innerWidth, window.innerHeight * SKILL_LAB.smallAspect) < SKILL_LAB.smallWidth;
  let view: View = (params.get('view') ?? (small ? 'battle' : 'full')) === 'battle' ? 'battle' : 'full';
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
    if (view === 'battle') {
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
  const viewButtons = (['full', 'battle'] as const).map((v) => {
    const b = button(v === 'full' ? 'Whole screen' : 'Battle only', () => {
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
  setView(view);

  const pick = (pathId: string): void => choose(pathId, pathButtons[(SKILL_LAB.order as readonly string[]).indexOf(pathId)] ?? null);
  const api: LabApi = { lab, stage, setView, choose: pick, manual: false, ready: true, step: (ms) => stage.update(ms) };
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
