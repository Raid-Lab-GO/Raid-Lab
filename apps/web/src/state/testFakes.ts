// Named fakes for browser APIs, shared by the state tests (see AGENTS.md).

/** In-memory stand-in for window.localStorage. */
export class FakeStorage {
  private items = new Map<string, string>();
  getItem(key: string): string | null {
    return this.items.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.items.set(key, value);
  }
}

/** Minimal window with storage, location and history for the save/load paths. */
export class FakeWindow {
  localStorage = new FakeStorage();
  location = { pathname: '/raid-lab/', search: '', hash: '' };
  history = {
    replaceState: (_state: unknown, _title: string, url: string) => {
      this.location.hash = url.includes('#') ? url.slice(url.indexOf('#')) : '';
    },
  };
}
