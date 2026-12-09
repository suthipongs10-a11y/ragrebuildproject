// Skill Lab only: shows any failure on the page itself (a red banner), so a broken lab is never just a quiet console.
import { el } from './labDom';

const KEEP = 4;
const STACK_LINES = 4;

/** Adds one entry to the banner: a title, the error's message and its first stack lines. */
export function showProblem(title: string, error: unknown): void {
  const banner = document.getElementById('banner');
  if (!banner) return;
  const entry = document.createElement('div');
  entry.className = 'entry';
  const head = document.createElement('strong');
  head.textContent = title;
  const detail = document.createElement('pre');
  const err = error instanceof Error ? error : null;
  const message = err ? err.message : String(error);
  const stack = (err?.stack ?? '').split('\n').filter((line) => line && !line.startsWith(message)).slice(0, STACK_LINES).join('\n');
  detail.textContent = [message, stack].filter(Boolean).join('\n');
  entry.append(head, detail);
  const list = banner.querySelector('.entries');
  list?.append(entry);
  while (list && list.children.length > KEEP) list.firstElementChild?.remove();
  banner.hidden = false;
}

/** Page-wide handlers; call first thing, before anything can throw. */
export function installErrorBanner(): void {
  const close = document.querySelector('#banner button');
  close?.addEventListener('click', () => {
    el('banner').hidden = true;
    el('banner').querySelector('.entries')?.replaceChildren();
  });
  window.addEventListener('error', (event) => showProblem('Page error', event.error ?? event.message));
  window.addEventListener('unhandledrejection', (event) => showProblem('Unhandled promise error', event.reason));
}
