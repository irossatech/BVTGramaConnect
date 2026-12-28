// Website pages: start the app's scripts only after the browser has painted the page, which the build already holds
// in full. Next.js's own <script defer> tags run straight after the HTML is read, and React's start-up then holds
// the first paint for about a second on budget phones. scripts/defer-hydration.mjs publishes this file as
// /_next/static/boot-<hash>.js (where every server already serves scripts, cached for good), replaces those tags with
// it and lists them in data-load (in order); <link rel=preload> already downloads them while the page paints.
//
// Until React has started (Site.tsx adds "gc-ready" to <html>), the page's buttons have no handlers yet: on 2G that is
// several seconds (audit WEB-PERF-001). So a button tapped before then is remembered and tapped again once React is
// ready; text typed into the Contact form before then (which React empties when it starts) is put back; and a script
// that fails to download is fetched again. Nothing on screen changes.
(function () {
  var me = document.currentScript;
  var list = me.getAttribute("data-load").split(" ");
  var legacy = me.getAttribute("data-nomodule");
  if (legacy && !("noModule" in HTMLScriptElement.prototype)) list.unshift(legacy);
  var root = document.documentElement;

  // ---- a button tapped, or text typed, before React is ready ----
  var READY = "gc-ready";
  var KEEP_MS = 15000; // a tap older than this when React gets ready is dropped: the visitor has moved on
  var GIVE_UP_MS = 10000; // all scripts here but still not ready (a page without the site, or an error): stop waiting
  var waiting = true;
  var tapped = null;
  var tappedAt = 0;
  var typed = {}; // field name -> what was typed there before React was ready
  function ready() {
    return root.classList.contains(READY);
  }
  function stopWaiting() {
    waiting = false;
    tapped = null;
    typed = {};
    window.removeEventListener("click", onEarlyClick, true);
    window.removeEventListener("input", onEarlyInput, true);
    if (watch) watch.disconnect();
  }
  // Typing before React is ready: let it through (the letters show as usual) and remember the field's text.
  function onEarlyInput(e) {
    var el = e.target;
    if (!waiting || ready() || !el || !el.name || (el.tagName !== "INPUT" && el.tagName !== "TEXTAREA")) return;
    typed[el.name] = el.value;
  }
  window.addEventListener("input", onEarlyInput, true);
  // React empties its fields as it starts. Give each one its text back the way typing does (the browser's own value
  // setter, then an input event), so the form's own onChange keeps it, with its usual rules (digits only for the mobile).
  function restoreTyped(fields) {
    for (var name in fields) {
      if (!Object.prototype.hasOwnProperty.call(fields, name)) continue;
      var text = fields[name];
      var el = document.querySelector('input[name="' + name + '"], textarea[name="' + name + '"]');
      // Only an emptied field (or one still showing the same text); never over what was typed after React started.
      if (!el || el.disabled || (el.value !== "" && el.value !== text)) continue;
      var proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      var setter = Object.getOwnPropertyDescriptor(proto, "value").set;
      try {
        el.value = ""; // React remembers the field's last value and ignores an input event that brings the same one
        setter.call(el, text);
        el.dispatchEvent(new Event("input", { bubbles: true }));
      } catch (err) {
        /* very old browsers: the field stays as React left it */
      }
    }
  }
  // Capture phase on window, before React's own listener on the page: React never sees this tap, so the replay below
  // is the only time it runs (no double toggle). Links are left alone: they work without scripts.
  function onEarlyClick(e) {
    if (!waiting || ready()) return;
    var el = e.target && e.target.closest ? e.target.closest("button") : null;
    if (!el || el.disabled) return;
    e.stopPropagation();
    tapped = el; // only the last tap: tapping the menu twice still means "open the menu"
    tappedAt = Date.now();
  }
  window.addEventListener("click", onEarlyClick, true);
  function replay() {
    var el = tapped;
    var fresh = el && Date.now() - tappedAt <= KEEP_MS;
    var fields = typed;
    stopWaiting();
    restoreTyped(fields); // first, so a Send tapped early sends what was typed
    // A task later, once React has taken the text in; then the same button, still on the page (React reuses the
    // page's own elements when it starts).
    if (fresh)
      setTimeout(function () {
        if (el.isConnected && !el.disabled) el.click();
      }, 0);
  }
  var watch = window.MutationObserver
    ? new MutationObserver(function () {
        // A task later, so React has finished the updates it makes as it starts (the page from the address, the width).
        if (ready() && waiting) setTimeout(replay, 0);
      })
    : null;
  if (watch) watch.observe(root, { attributes: true, attributeFilter: ["class"] });
  else stopWaiting(); // very old browsers: no replay, as before

  // ---- the scripts, in order; one that fails is fetched again ----
  var RETRY_MS = [2000, 6000]; // two more tries, a little apart: on a weak signal the next one often gets through
  var pending = list.length;
  function settled() {
    pending -= 1;
    if (pending === 0)
      setTimeout(function () {
        if (waiting && !ready()) stopWaiting();
      }, GIVE_UP_MS);
  }
  // One after another, each in a task of its own: added all at once, the downloaded scripts ran back to back in one
  // long block (about 300 ms on a slow phone) during which a tap could not be answered (audit WEB-PERF-102,
  // 2026-11-23). They are already downloading (<link rel=preload>), so waiting for each costs next to nothing.
  var nextIdx = 0;
  function next() {
    if (nextIdx < list.length) add(list[nextIdx++], 0);
  }
  function done() {
    settled();
    setTimeout(next, 0);
  }
  function add(src, attempt) {
    var s = document.createElement("script");
    s.src = src;
    s.async = false; // run in the listed order, like the defer tags did
    s.onload = done;
    s.onerror = function () {
      if (s.parentNode) s.parentNode.removeChild(s);
      // Next.js's chunks wait for the ones they need, so a chunk that arrives late still starts the page.
      if (attempt < RETRY_MS.length)
        setTimeout(function () {
          add(src, attempt + 1);
        }, RETRY_MS[attempt]);
      else done();
    };
    document.head.appendChild(s);
  }
  function load() {
    next();
  }
  // Right after the browser reports its first contentful paint; after 3 s anyway (a background tab never paints,
  // and very old browsers have no paint timing).
  var started = false;
  function start() {
    if (started) return;
    started = true;
    load();
  }
  try {
    new PerformanceObserver(function (l) {
      if (l.getEntries().some(function (e) { return e.name === "first-contentful-paint"; })) setTimeout(start, 0);
    }).observe({ type: "paint", buffered: true });
  } catch (e) {
    requestAnimationFrame(function () { setTimeout(start, 0); });
  }
  setTimeout(start, 3000);
})();
