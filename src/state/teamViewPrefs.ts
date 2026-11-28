// How the Team tab is shown (gallery or list, and its sort), saved per browser.
// A large imported team is easier to scan as a list, so the choice sticks.

const TEAM_VIEW_KEY = 'raidlab_team_view_v1';

export type TeamLayout = 'gallery' | 'list';
export type TeamSort = 'dps' | 'cp' | 'recent';

export interface TeamViewPrefs {
  layout: TeamLayout;
  sortBy: TeamSort;
}

const LAYOUTS: readonly TeamLayout[] = ['gallery', 'list'];
const SORTS: readonly TeamSort[] = ['dps', 'cp', 'recent'];

export const DEFAULT_TEAM_VIEW_PREFS: TeamViewPrefs = { layout: 'gallery', sortBy: 'dps' };

/** Keep only known values from untrusted input, falling back to the defaults field by field. */
export function sanitizeTeamViewPrefs(input: unknown): TeamViewPrefs {
  if (!input || typeof input !== 'object') return DEFAULT_TEAM_VIEW_PREFS;
  const src = input as Partial<Record<keyof TeamViewPrefs, unknown>>;
  return {
    layout: LAYOUTS.includes(src.layout as TeamLayout) ? (src.layout as TeamLayout) : DEFAULT_TEAM_VIEW_PREFS.layout,
    sortBy: SORTS.includes(src.sortBy as TeamSort) ? (src.sortBy as TeamSort) : DEFAULT_TEAM_VIEW_PREFS.sortBy,
  };
}

export function loadTeamViewPrefs(): TeamViewPrefs {
  try {
    const raw = window.localStorage.getItem(TEAM_VIEW_KEY);
    return sanitizeTeamViewPrefs(raw ? JSON.parse(raw) : null);
  } catch {
    return DEFAULT_TEAM_VIEW_PREFS;
  }
}

export function saveTeamViewPrefs(prefs: TeamViewPrefs): void {
  try {
    window.localStorage.setItem(TEAM_VIEW_KEY, JSON.stringify(prefs));
  } catch {
    // Storage full or blocked: the tab still works with what's on screen.
  }
}
