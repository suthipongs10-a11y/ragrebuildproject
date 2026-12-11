// Skill Lab only: the game's own sound effects on the lab page (dev-tool English labels, like the rest of the lab).
import { AudioService, type SfxLogEntry } from '../../app/audio';
import { SKILL_LAB } from '../anim/skillLabTuning';
import { setSfxSink } from '../sfx/sfx';
import { button } from './labDom';

const PERCENT = 100;

/**
 * Plays the lab's fight through the same AudioService (gate, variants, cooldowns) the game uses, so what is heard
 * here is what the game plays. Browsers keep audio locked until a gesture: the first press anywhere unlocks it. The
 * log line shows the last sounds and when each started, in ms after the last button press.
 */
export function wireLabSound(controls: HTMLElement, logLine: HTMLElement, base: string): AudioService {
  const audio = new AudioService(base);
  let volume = SKILL_LAB.sound.volume;
  let muted = false;
  let pressedAt = performance.now();
  const shown: SfxLogEntry[] = [];
  const apply = (): void => audio.setVolume(muted ? 0 : volume);
  apply();
  setSfxSink((id, opts) => audio.play(id, opts));
  void audio.load();

  const unlock = (): void => audio.unlock();
  window.addEventListener('pointerdown', unlock, { once: true });
  window.addEventListener('keydown', unlock, { once: true });
  // Capture phase: the log restarts before the button's own handler plays anything.
  document.addEventListener(
    'click',
    (event) => {
      if (!(event.target as Element | null)?.closest('#side button')) return;
      pressedAt = performance.now();
      shown.length = 0;
      logLine.textContent = 'Sound log: …';
    },
    true,
  );

  const slider = document.createElement('input');
  slider.type = 'range';
  slider.min = '0';
  slider.max = String(PERCENT);
  slider.value = String(Math.round(volume * PERCENT));
  slider.setAttribute('aria-label', 'Effects volume');
  slider.addEventListener('input', () => {
    volume = Number(slider.value) / PERCENT;
    apply();
  });
  const mute = button('Mute', () => {
    muted = !muted;
    mute.setAttribute('aria-pressed', String(muted));
    apply();
  });
  mute.setAttribute('aria-pressed', 'false');
  controls.replaceChildren(slider, mute);

  audio.onPlay = (entry) => {
    shown.push(entry);
    if (shown.length > SKILL_LAB.sound.logShown) shown.shift();
    logLine.textContent = `Sound log: ${shown.map((e) => `${e.id} ${Math.round(e.at - pressedAt)}`).join(' · ')}`;
  };
  return audio;
}
