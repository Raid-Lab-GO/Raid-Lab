import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_TEAM_VIEW_PREFS, loadTeamViewPrefs, sanitizeTeamViewPrefs, saveTeamViewPrefs } from './teamViewPrefs';
import { FakeWindow } from './testFakes';

describe('sanitizeTeamViewPrefs', () => {
  it('returns the defaults for non-objects', () => {
    expect(sanitizeTeamViewPrefs(null)).toBe(DEFAULT_TEAM_VIEW_PREFS);
    expect(sanitizeTeamViewPrefs('list')).toBe(DEFAULT_TEAM_VIEW_PREFS);
  });

  it('keeps known values and repairs the rest field by field', () => {
    expect(sanitizeTeamViewPrefs({ layout: 'list', sortBy: 'speed' })).toEqual({ layout: 'list', sortBy: 'dps' });
    expect(sanitizeTeamViewPrefs({ layout: 'table', sortBy: 'cp' })).toEqual({ layout: 'gallery', sortBy: 'cp' });
  });
});

describe('load and save', () => {
  beforeEach(() => vi.stubGlobal('window', new FakeWindow()));
  afterEach(() => vi.unstubAllGlobals());

  it('round-trips through storage', () => {
    saveTeamViewPrefs({ layout: 'list', sortBy: 'recent' });
    expect(loadTeamViewPrefs()).toEqual({ layout: 'list', sortBy: 'recent' });
  });

  it('falls back to the defaults on broken JSON or blocked storage', () => {
    (window as unknown as FakeWindow).localStorage.setItem('raidlab_team_view_v1', '{oops');
    expect(loadTeamViewPrefs()).toBe(DEFAULT_TEAM_VIEW_PREFS);
    vi.stubGlobal('window', {});
    expect(loadTeamViewPrefs()).toBe(DEFAULT_TEAM_VIEW_PREFS);
    expect(() => saveTeamViewPrefs(DEFAULT_TEAM_VIEW_PREFS)).not.toThrow();
  });
});
