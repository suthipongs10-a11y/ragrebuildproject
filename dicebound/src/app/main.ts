// Pixi builds shader glue with `new Function` by default; this swaps in the
// CSP-safe path so the page works without 'unsafe-eval'.
import 'pixi.js/unsafe-eval';
import { Application, Text } from 'pixi.js';
import { loadContent } from '../data/content';
import { GameAssets } from '../game/assets';
import { requiredImages } from '../game/ExtraEvents';
import { COLOR, FONT_FAMILY } from '../game/theme';
import { createPlatform } from '../platform';
import { createSaveStore } from '../platform/storage';
import { App } from './App';
import { AudioService } from './audio';
import { resolveLocale, setLocale, t } from './i18n';
import { SaveService } from './save';
import { DESIGN_HEIGHT, DESIGN_WIDTH, fitViewport } from './viewport';

const LOADING_SIZE = 44;

async function boot(): Promise<void> {
  const platform = createPlatform();
  await platform.init();
  const save = new SaveService(createSaveStore());
  const profile = await save.loadProfile();
  setLocale(resolveLocale(profile.settings.language === 'auto' ? platform.getLanguage() : profile.settings.language));

  const pixi = new Application();
  await pixi.init({ width: DESIGN_WIDTH, height: DESIGN_HEIGHT, background: COLOR.background, antialias: false });
  const host = document.getElementById('game');
  if (!host) throw new Error('#game element missing');
  const resize = (): void => {
    // The host box, not window.inner*: a phone widens its viewport to fit an oversized canvas, which would feed back into the fit.
    const fit = fitViewport(host.clientWidth, host.clientHeight);
    pixi.canvas.style.width = `${fit.cssWidth}px`;
    pixi.canvas.style.height = `${fit.cssHeight}px`;
  };
  // Sized before it enters the page, so the first layout never sees the full design-size canvas.
  resize();
  host.appendChild(pixi.canvas);
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', resize);
  window.visualViewport?.addEventListener('resize', resize);

  const loading = new Text({ text: t('ui.loading'), style: { fontFamily: FONT_FAMILY, fontSize: LOADING_SIZE, fill: COLOR.cream } });
  loading.anchor.set(0.5);
  loading.position.set(DESIGN_WIDTH / 2, DESIGN_HEIGHT / 2);
  pixi.stage.addChild(loading);

  const content = loadContent();
  const assets = new GameAssets(import.meta.env.BASE_URL);
  const audio = new AudioService(import.meta.env.BASE_URL);
  try {
    await Promise.all([assets.load(requiredImages(content)), audio.load()]);
  } catch (error) {
    loading.text = t('ui.load_failed');
    throw error;
  }
  pixi.stage.removeChild(loading);

  const app = new App(pixi, content, assets, platform, save, audio, profile);
  // Dev builds expose the app so browser automation can see what screen it is on.
  if (import.meta.env.DEV) (window as unknown as { diceboundApp: App }).diceboundApp = app;
  await app.start();
}

boot().catch((error: unknown) => {
  // Full error screen + log file come with the global handler (CLAUDE.md §6, M8).
  console.error(error);
});
