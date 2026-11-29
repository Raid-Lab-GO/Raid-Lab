// Apply stored theme preference before paint to avoid light/dark flash.
(function () {
  try {
    var raw = window.localStorage.getItem('raidlab_prefs_v1');
    var parsed = raw ? JSON.parse(raw) : null;
    var dark =
      parsed && typeof parsed.darkMode === 'boolean'
        ? parsed.darkMode
        : window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (dark) document.documentElement.classList.add('dark');
  } catch {
    // Ignore blocked storage in private contexts.
  }
})();
