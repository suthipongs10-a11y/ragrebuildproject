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
import { installErrorBanner, showProblem } from './labErrors';
import { wireLabSound } from './labSound';
import type { AudioService } from '../../app/audio';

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
  /** The game's sound player (its recent() log is what the Sound log line shows). */
  audio: AudioService;
}

async function boot(): Promise<void> {
  const params = new URLSearchParams(location.search);
  // Every screen opens on Battle only (the whole screen makes the battle, and the hand-gear weapon, tiny).
  const asked = params.get('view') ?? 'battle';
  let view: View = asked === 'hero' || asked === 'full' ? asked : 'battle';
  let focus: string = SKILL_LAB.team[1] ?? SKILL_LAB.team[0];
  setLocale(resolveLocale(params.get('lang') ?? 'en'));
  setStatus('Loading content and images…');
  const content = loadContent();
  const assets = new GameAssets(import.meta.env.BASE_URL);
  try {
    await assets.load(requiredImages(content));
  } catch (error) {
    throw new Error(`Images failed to load (${String(error)}). Reload the page; if it stays, the deploy may be incomplete.`, { cause: error });
  }
  setStatus('Starting the renderer…');
  const pixi = new Application();
  try {
    await pixi.init({ width: DESIGN_WIDTH, height: DESIGN_HEIGHT, background: COLOR.background, antialias: false });
  } catch (error) {
    throw new Error(`The graphics (WebGL) could not start: ${String(error)}. Enable hardware acceleration in the browser settings, or try another browser.`, { cause: error });
  }
  const audio = wireLabSound(el('sound'), el('soundlog'), import.meta.env.BASE_URL);
  const host = el('stage');
  host.appendChild(pixi.canvas);
  // One stage per lab; an interrupted action gets a fresh one (the old is dropped, see SkillLab.reset).
  const makeStage = (old: LabStage | null): LabStage => {
    const next = new LabStage(content, assets);
    if (old) {
      // An interrupted action takes its sounds with it.
      audio.stopAll();
      next.tweener.speed = old.tweener.speed;
      old.removeFromParent();
    }
    pixi.stage.addChild(next);
    if (old) queueMicrotask(() => setView(view));
    return next;
  };
  const lab = new SkillLab(content, makeStage, (text, bad) => setStatus(`${pathName(lab.pathId)} · ${text}`, bad));
  lab.onProblem = showProblem;
  // Every press is acknowledged: the status line flashes, whatever the button then does.
  document.addEventListener('click', (event) => {
    if ((event.target as Element | null)?.closest('#side button')) flashStatus();
  });
  const art = new ArtPanel(content, assets, pixi.renderer);

  const fit = (): void => {
    const { width, height } = pixi.renderer;
    const wide = matchMedia('(min-aspect-ratio: 5/4)').matches;
    const status = el('status');
    const room = window.innerHeight - status.offsetHeight - parseFloat(getComputedStyle(status).marginTop) - parseFloat(getComputedStyle(status).marginBottom) - SKILL_LAB.statusGap - el('soundlog').offsetHeight;
    const maxH = wide ? Math.max(200, room) : window.innerHeight * SKILL_LAB.portraitMaxH;
    const scale = Math.min(host.clientWidth / width, maxH / height);
    pixi.canvas.style.width = `${Math.floor(width * scale)}px`;
    pixi.canvas.style.height = `${Math.floor(height * scale)}px`;
  };
  const setView = (next: View): void => {
    view = next;
    for (const b of Array.from(el('view').querySelectorAll<HTMLButtonElement>('button[data-view]'))) b.setAttribute('aria-pressed', String(b.dataset.view === view));
    const pad = SKILL_LAB.cropPad;
    const b = LAYOUT.battle;
    lab.stage.scale.set(1);
    if (view === 'hero') {
      // Close-up: a box around the chosen hero, rendered larger (real texture sampling, not a stretched canvas).
      const { zoomBox: box, zoom, zoomLift } = SKILL_LAB.handGear;
      pixi.renderer.resize(box.width * zoom, box.height * zoom);
      lab.stage.position.set(0, 0);
      const actor = lab.stage.battle.actor(lab.uidOf(focus));
      const at = actor ? lab.stage.toLocal(actor.getGlobalPosition()) : { x: b.x + b.width / 2, y: b.y + b.height / 2 };
      lab.stage.scale.set(zoom);
      lab.stage.position.set((box.width / 2 - at.x) * zoom, (box.height / 2 - at.y + zoomLift) * zoom);
    } else if (view === 'battle') {
      pixi.renderer.resize(b.width + pad * 2, b.height + pad * 2);
      lab.stage.position.set(pad - b.x, pad - b.y);
    } else {
      pixi.renderer.resize(DESIGN_WIDTH, DESIGN_HEIGHT);
      lab.stage.position.set(0, 0);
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
    const b = button(viewLabel[v], () => setView(v));
    b.dataset.view = v;
    return b;
  });
  const speedButtons = SKILL_LAB.speeds.map((speed) => {
    const b = button(`x${speed}`, () => {
      lab.stage.tweener.speed = speed;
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
    setView('hero');
  });
  setView(view);
  // From here on a Hand gear press shows the close-up; a play press goes back to the battle (Whole screen is left alone).
  lab.onKind = (kind) => {
    if (kind === 'gear') {
      if (view !== 'hero') setView('hero');
    } else if (view === 'hero') setView('battle');
  };

  const pick = (pathId: string): void => choose(pathId, pathButtons[(SKILL_LAB.order as readonly string[]).indexOf(pathId)] ?? null);
  const api: LabApi = { lab, get stage() { return lab.stage; }, setView, choose: pick, manual: false, ready: true, step: (ms) => lab.stage.update(ms), handGear, audio };
  // The lab's clock does not depend on focus or visibility. If the browser stops calling the frame callback (a
  // background tab, a throttled window), a timer keeps the animations (and so the actions) moving.
  let lastFrame = performance.now();
  pixi.ticker.add((ticker) => {
    lastFrame = performance.now();
    if (!api.manual) lab.stage.update(ticker.deltaMS);
  });
  setInterval(() => {
    const now = performance.now();
    const quiet = now - lastFrame;
    if (api.manual || quiet < SKILL_LAB.stallMs) return;
    lastFrame = now;
    lab.stage.update(Math.min(quiet, SKILL_LAB.stallStepMax));
    pixi.render();
  }, SKILL_LAB.stallTickMs);
  setStatus('Ready. Press a button.');
  (window as unknown as { skillLab: LabApi }).skillLab = api;
}

function setStatus(text: string, bad = false): void {
  const out = el('status');
  out.textContent = text;
  out.classList.toggle('bad', bad);
}

function flashStatus(): void {
  const out = el('status');
  out.classList.remove('flash');
  void out.offsetWidth;
  out.classList.add('flash');
}

installErrorBanner();
boot().catch((error: unknown) => {
  console.error(error);
  setStatus('The Skill Lab could not start (details in the red banner).', true);
  showProblem('Skill Lab failed to start', error);
});
