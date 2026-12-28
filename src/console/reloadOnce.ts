// A tab left open during a release asks for a script file the new release has replaced: the page reloads itself, once,
// and gets the new files. Once only: if the file is still missing after the reload, the error shows instead of a loop.
const KEY = "gc_console_reloaded";

export function reloadOnce<T>(load: () => Promise<T>): Promise<T> {
  return load().then(
    (m) => {
      try {
        window.sessionStorage.removeItem(KEY);
      } catch {
        /* storage blocked */
      }
      return m;
    },
    (e: unknown) => {
      // No internet: a reload would only swap the page for the browser's own error page.
      if (!window.navigator.onLine) throw e;
      try {
        if (window.sessionStorage.getItem(KEY)) throw e;
        window.sessionStorage.setItem(KEY, "1");
      } catch {
        throw e; // reloaded already, or no way to remember it (storage blocked): never loop
      }
      window.location.reload();
      return new Promise<never>(() => {}); // the page is going away
    },
  );
}
