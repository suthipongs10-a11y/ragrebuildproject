import { describe, expect, it } from 'vitest';
import { resolveLocale, setLocale, t, PSEUDO_LOCALE } from '../../src/app/i18n';
import { tipFor } from '../../src/app/menus';
import { defaultProfile } from '../../src/app/profile';

describe('tutorial tips', () => {
  it('shows each tip once, at the moment it applies', () => {
    const profile = defaultProfile();
    expect(tipFor('roll', false, false, 1, profile)).toBe('roll');
    profile.tips.push('roll');
    expect(tipFor('roll', false, false, 1, profile)).toBeNull();
    expect(tipFor('roll', false, false, 2, profile)).toBe('battle');
    expect(tipFor('decide', true, false, 3, profile)).toBe('gate');
    expect(tipFor('decide', false, false, 3, profile)).toBe('decide');
    profile.tips.push('battle');
    expect(tipFor('roll', false, true, 9, profile)).toBe('hazard');
    expect(tipFor('roll', false, false, 9, profile, false, false, true)).toBe('elite');
    profile.tips.push('elite');
    expect(tipFor('roll', false, false, 9, profile, false, false, true)).toBeNull();
  });
});

describe('languages', () => {
  it('picks a shipped language from a browser tag or a Steam code, and falls back to English', () => {
    expect(resolveLocale('th-TH')).toBe('th');
    expect(resolveLocale('thai')).toBe('th');
    expect(resolveLocale('english')).toBe('en');
    expect(resolveLocale('xx-YY')).toBe('en');
  });

  it('maps Chinese by script or region and any Portuguese to the shipped files', () => {
    expect(resolveLocale('zh-CN')).toBe('zh-hans');
    expect(resolveLocale('zh-Hans-SG')).toBe('zh-hans');
    expect(resolveLocale('zh-TW')).toBe('zh-hant');
    expect(resolveLocale('zh-Hant-HK')).toBe('zh-hant');
    expect(resolveLocale('schinese')).toBe('zh-hans');
    expect(resolveLocale('tchinese')).toBe('zh-hant');
    expect(resolveLocale('pt-PT')).toBe('pt-br');
    expect(resolveLocale('de-AT')).toBe('de');
    expect(resolveLocale('koreana')).toBe('ko');
  });

  it('falls back to English for a missing key and keeps placeholders in the test language', () => {
    setLocale('th');
    expect(t('no.such.key')).toBe('no.such.key');
    setLocale(PSEUDO_LOCALE);
    const text = t('ui.lap', { lap: 2, total: 10 });
    expect(text).toContain('2/10');
    expect(text.length).toBeGreaterThan('LAP 2/10'.length);
    setLocale('en');
  });
});
