/** What the player means, whatever they pressed. Every screen speaks only this. */
export type InputAction = 'confirm' | 'alt' | 'cancel' | 'up' | 'down' | 'left' | 'right' | 'pause' | 'speed' | `digit${1 | 2 | 3 | 4 | 5 | 6}`;

export type InputDevice = 'keyboard' | 'gamepad';

const KEYS: Record<string, InputAction> = {
  ' ': 'confirm', Enter: 'confirm', r: 'alt', R: 'alt', Backspace: 'cancel', Escape: 'pause', f: 'speed', F: 'speed',
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right',
  '1': 'digit1', '2': 'digit2', '3': 'digit3', '4': 'digit4', '5': 'digit5', '6': 'digit6',
};

/** Standard-mapping gamepad buttons (the layout Steam Deck and Xbox pads report). */
const PAD_BUTTONS: Array<[number, InputAction]> = [
  [0, 'confirm'], [2, 'alt'], [1, 'cancel'], [3, 'speed'], [9, 'pause'],
  [12, 'up'], [13, 'down'], [14, 'left'], [15, 'right'],
];
const STICK_THRESHOLD = 0.6;
/** Holding a direction repeats after this long, then at this pace. */
const REPEAT_DELAY_MS = 380;
const REPEAT_RATE_MS = 130;

/** Labels for on-screen prompts, per device. */
export const GLYPHS: Record<InputDevice, Record<'confirm' | 'alt' | 'cancel' | 'pause' | 'speed', string>> = {
  keyboard: { confirm: 'Space', alt: 'R', cancel: 'Backspace', pause: 'Esc', speed: 'F' },
  gamepad: { confirm: 'A', alt: 'X', cancel: 'B', pause: 'Start', speed: 'Y' },
};

/** Turns keyboard and gamepad activity into InputActions and remembers which device was used last. */
export class Input {
  device: InputDevice = 'keyboard';
  private readonly held = new Map<string, number>();

  constructor(
    private readonly onAction: (action: InputAction) => void,
    private readonly onDeviceChange: (device: InputDevice) => void,
  ) {}

  attach(target: Window): void {
    target.addEventListener('keydown', (event) => {
      const action = KEYS[event.key];
      if (!action) return;
      // Space and arrows would otherwise scroll the page the game is embedded in.
      event.preventDefault();
      const moves = action === 'up' || action === 'down' || action === 'left' || action === 'right';
      if (event.repeat && !moves) return;
      this.use('keyboard');
      this.onAction(action);
    });
  }

  private use(device: InputDevice): void {
    if (device === this.device) return;
    this.device = device;
    this.onDeviceChange(device);
  }

  /** Called every frame: gamepads have no events, only state to poll. */
  poll(nowMs: number): void {
    const pads = typeof navigator.getGamepads === 'function' ? navigator.getGamepads() : [];
    const pressed = new Set<InputAction>();
    for (const pad of pads) {
      if (!pad) continue;
      for (const [index, action] of PAD_BUTTONS) if (pad.buttons[index]?.pressed) pressed.add(action);
      const [x = 0, y = 0] = pad.axes;
      if (x <= -STICK_THRESHOLD) pressed.add('left');
      if (x >= STICK_THRESHOLD) pressed.add('right');
      if (y <= -STICK_THRESHOLD) pressed.add('up');
      if (y >= STICK_THRESHOLD) pressed.add('down');
    }
    for (const action of pressed) {
      const nextAt = this.held.get(action);
      if (nextAt === undefined) {
        this.held.set(action, nowMs + REPEAT_DELAY_MS);
        this.use('gamepad');
        this.onAction(action);
      } else if (nowMs >= nextAt && (action === 'up' || action === 'down' || action === 'left' || action === 'right')) {
        this.held.set(action, nowMs + REPEAT_RATE_MS);
        this.onAction(action);
      }
    }
    for (const action of [...this.held.keys()]) if (!pressed.has(action as InputAction)) this.held.delete(action);
  }
}
