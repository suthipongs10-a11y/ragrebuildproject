import type { Content } from '../data/content';
import type { UnlockDef } from '../data/gameSchema';
import type { MenuRow } from '../game/ui/MenuView';
import { listLocales, PSEUDO_LOCALE, t } from './i18n';
import type { Profile, Settings } from './profile';

const VOLUME_STEP = 0.1;
const SPEEDS = [1, 2];
const WINDOW_MODES: Settings['windowMode'][] = ['windowed', 'borderless', 'fullscreen'];

const percent = (value: number): string => `${Math.round(value * 100)}%`;
const onOff = (value: boolean): string => t(value ? 'settings.on' : 'settings.off');
const cycle = <T>(list: T[], current: T, direction: -1 | 1): T => list[(list.indexOf(current) + direction + list.length) % list.length] ?? current;

export interface SettingsContext {
  settings: Settings;
  isDesktop: boolean;
  isDev: boolean;
  /** Called after any change, so it is applied and saved at once. */
  changed(what: 'audio' | 'language' | 'speed' | 'motion' | 'window'): void;
  resetSave(): void;
  back(): void;
}

/** The settings list (CLAUDE.md §6): audio, language, display, speed, comfort, reset. */
export function settingsRows(ctx: SettingsContext): MenuRow[] {
  const s = ctx.settings;
  const volume = (key: 'masterVolume' | 'musicVolume' | 'sfxVolume', labelKey: string, hint?: string): MenuRow => ({
    label: t(labelKey),
    value: () => percent(s[key]),
    adjust: (direction) => {
      s[key] = Math.round(Math.min(1, Math.max(0, s[key] + direction * VOLUME_STEP)) * 10) / 10;
      ctx.changed('audio');
    },
    ...(hint ? { hint: () => t(hint) } : {}),
  });
  const languages = ['auto', ...listLocales().map((l) => l.id), ...(ctx.isDev ? [PSEUDO_LOCALE] : [])];
  let resetArmed = false;
  const rows: MenuRow[] = [
    volume('masterVolume', 'settings.master'),
    volume('sfxVolume', 'settings.sfx'),
    volume('musicVolume', 'settings.music', 'settings.music_hint'),
    {
      label: t('settings.language'),
      value: () => (s.language === 'auto' ? t('settings.language_auto') : (listLocales().find((l) => l.id === s.language)?.name ?? s.language)),
      adjust: (direction) => {
        s.language = cycle(languages, s.language, direction);
        ctx.changed('language');
      },
    },
    {
      label: t('settings.speed'),
      value: () => `×${s.gameSpeed}`,
      adjust: (direction) => {
        s.gameSpeed = cycle(SPEEDS, s.gameSpeed, direction);
        ctx.changed('speed');
      },
    },
    {
      label: t('settings.reduce_motion'),
      value: () => onOff(s.reduceMotion),
      adjust: () => {
        s.reduceMotion = !s.reduceMotion;
        ctx.changed('motion');
      },
    },
    {
      label: t('settings.battle_style'),
      value: () => t(`settings.battle_style.${s.battleStyle}`),
      adjust: () => {
        s.battleStyle = s.battleStyle === 'duel' ? 'classic' : 'duel';
        ctx.changed('motion');
      },
    },
    {
      label: t('settings.mute_unfocused'),
      value: () => onOff(s.muteWhenUnfocused),
      adjust: () => {
        s.muteWhenUnfocused = !s.muteWhenUnfocused;
        ctx.changed('audio');
      },
    },
  ];
  if (ctx.isDesktop) {
    rows.push({
      label: t('settings.window'),
      value: () => t(`settings.window.${s.windowMode}`),
      adjust: (direction) => {
        s.windowMode = cycle(WINDOW_MODES, s.windowMode, direction);
        ctx.changed('window');
      },
    });
  }
  rows.push(
    {
      // Two presses: the first arms it, so a stray click cannot wipe a profile.
      label: t('settings.reset'),
      value: () => (resetArmed ? t('settings.reset_confirm') : ''),
      hint: () => t('settings.reset_hint'),
      tone: 'red',
      activate: () => {
        if (resetArmed) ctx.resetSave();
        resetArmed = !resetArmed;
      },
    },
    { label: t('menu.back'), back: true, activate: ctx.back },
  );
  return rows;
}

export function unlockName(unlock: UnlockDef): string {
  const key = unlock.kind === 'leader' ? `leader.${unlock.target}.name` : unlock.kind === 'tile' ? `tile.${unlock.target}.name` : unlock.kind === 'face' ? `face.${unlock.target}.name` : `board.${unlock.target}.name`;
  return t(`unlock.${unlock.kind}`, { name: t(key) });
}

/** How to earn something that is still locked, for greyed-out choices. */
export function unlockHow(content: Content, kind: UnlockDef['kind'], target: string): string {
  const unlock = content.unlocks.find((u) => u.kind === kind && u.target === target);
  if (!unlock) return '';
  return unlock.condition.type === 'reach_lap' ? t('unlock.how.reach_lap', { lap: unlock.condition.lap }) : t('unlock.how.wins');
}

/** The handicaps active at an ascension level, one per line. */
export function ascensionText(level: number): string {
  if (level === 0) return t('setup.ascension_none');
  return Array.from({ length: level }, (_, i) => t(`asc.${i + 1}`)).join('  ·  ');
}

/** Which tutorial tip, if any, fits the moment the game just stopped at. */
export function tipFor(phase: string, crossesGate: boolean, hasHazards: boolean, turn: number, profile: Profile, hasFrost = false, hasTide = false, hasElite = false): string | null {
  const candidates: string[] = [];
  if (phase === 'roll') candidates.push(turn > 1 ? 'battle' : 'roll');
  if (phase === 'roll' && hasHazards) candidates.push('hazard');
  if (phase === 'roll' && hasFrost) candidates.push('frost');
  if (phase === 'roll' && hasTide) candidates.push('tide');
  if (phase === 'roll' && hasElite) candidates.push('elite');
  if (phase === 'decide') candidates.push(crossesGate ? 'gate' : 'decide');
  if (phase === 'upgrade') candidates.push('upgrade');
  if (phase === 'reward') candidates.push('reward');
  if (phase === 'shop') candidates.push('shop');
  if (phase === 'placeTile') candidates.push('placeTile');
  if (phase === 'placeFace') candidates.push('placeFace');
  return candidates.find((id) => !profile.tips.includes(id)) ?? null;
}
