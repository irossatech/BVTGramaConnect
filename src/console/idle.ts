// The console's idle clock, shared by this browser's tabs. They share one server session, so a tab nobody is looking
// at must not sign out the tab being worked in: the last key press, click, scroll or pointer move in any tab counts.
// Only a time is kept, in localStorage. Where that is blocked, each tab counts for itself, as before.
const KEY = "gc_console_active";
/** Pointer moves come many a second; the shared time is written at most this often. */
const WRITE_EVERY_MS = 5000;
let here = Date.now(), written = 0; // opening the page counts as using it

/** The user did something in this tab. */
export function noteActivity(now = Date.now()): void {
  here = now;
  if (now >= written && now - written < WRITE_EVERY_MS) return;
  written = now;
  try {
    window.localStorage.setItem(KEY, String(now));
  } catch {
    /* storage blocked: this tab counts for itself */
  }
}

/** How long nobody has used the console in any tab, in ms. */
export function idleFor(now = Date.now()): number {
  let shared = 0;
  try {
    shared = Number(window.localStorage.getItem(KEY)) || 0;
  } catch {
    /* storage blocked */
  }
  // A time ahead of the clock (the clock was set back) would keep an unattended console signed in: not counted.
  return now - Math.max(here, shared <= now ? shared : 0);
}
