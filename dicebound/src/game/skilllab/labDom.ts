// Skill Lab only: the page's big buttons (dev-tool English labels, like the Pixel Lab).

export const el = (id: string): HTMLElement => {
  const node = document.getElementById(id);
  if (!node) throw new Error(`#${id} missing`);
  return node;
};

export function button(label: string, onClick: () => void, icon: string | null = null, cls = ''): HTMLButtonElement {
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
export function press(host: HTMLElement, chosen: HTMLButtonElement): void {
  for (const b of Array.from(host.querySelectorAll('button'))) b.setAttribute('aria-pressed', String(b === chosen));
}

/** A row of choice buttons: pressing one marks it and calls `pick`; `start` is pressed at first. */
export function choices<T extends string | number>(host: HTMLElement, options: readonly T[], start: T, label: (value: T) => string, pick: (value: T) => void): void {
  host.replaceChildren(
    ...options.map((value) => {
      const b = button(label(value), () => {
        press(host, b);
        pick(value);
      });
      b.dataset.value = String(value);
      b.setAttribute('aria-pressed', String(value === start));
      return b;
    }),
  );
}

/** Marks the button of `value` in a `choices` row (when the value was set from code, not by a press). */
export function mark(host: HTMLElement, value: string | number): void {
  for (const b of Array.from(host.querySelectorAll('button'))) b.setAttribute('aria-pressed', String(b.dataset.value === String(value)));
}
