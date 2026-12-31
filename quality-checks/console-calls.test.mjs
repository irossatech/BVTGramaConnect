// The console's calls when the server is slow or busy, Save is clicked twice, several tabs are open, or a release
// replaced the page's files (production review, 23 Dec 2026). No network: fetch, storage and the page are stand-ins.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { registerHooks, stripTypeScriptTypes } from "node:module";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

// The app's own files import each other without ".ts", and api.ts uses TypeScript Node cannot strip by itself.
registerHooks({
  resolve(spec, ctx, next) {
    if (spec.startsWith(".") && !spec.endsWith(".ts") && ctx.parentURL) {
      const url = new URL(spec + ".ts", ctx.parentURL);
      if (existsSync(fileURLToPath(url))) return { url: url.href, shortCircuit: true };
    }
    return next(spec, ctx);
  },
  load(url, ctx, next) {
    if (!url.endsWith("/console/api.ts")) return next(url, ctx);
    return { format: "module", source: stripTypeScriptTypes(readFileSync(new URL(url), "utf8"), { mode: "transform" }), shortCircuit: true };
  },
});

const storage = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) };
};
const local = storage();
let reloads = 0;
globalThis.document = { cookie: "csrftoken=x" };
globalThis.window = { localStorage: local, sessionStorage: storage(), navigator: { onLine: true }, location: { reload: () => void reloads++ } };

const { default: api } = await import("../src/console/api.ts");
const { reloadOnce } = await import("../src/console/reloadOnce.ts");

/** The server of one test; every call but the CSRF one is counted. */
function serve(answer) {
  const calls = [];
  globalThis.fetch = async (url, init) => {
    if (String(url).endsWith("/auth/csrf/")) return new Response("{}");
    calls.push(init.method + " " + url);
    return answer(init, calls.length);
  };
  return calls;
}
const json = (body, status = 200) => new Response(JSON.stringify(body), { status });
const failure = (p) => p.then(() => assert.fail("it should fail"), (e) => e);

test("a double click on Save asks the server once, and both clicks get its answer", async () => {
  let release;
  const gate = new Promise((r) => (release = r));
  const calls = serve(async (_init, n) => (await gate, json({ id: n })));
  const two = [api.post("/admin/contacts/", { name: "PHC" }), api.post("/admin/contacts/", { name: "PHC" })];
  const other = api.post("/admin/contacts/", { name: "Police" }); // something else: its own call
  release();
  const [a, b] = await Promise.all(two);
  await other;
  assert.equal(a.id, b.id);
  assert.equal(calls.length, 2);
  await api.post("/admin/contacts/", { name: "PHC" }); // after the answer it is a new save
  assert.equal(calls.length, 3);
});

test("a double click on an upload sends the file once; another file is another upload", async () => {
  const calls = serve(async () => (await new Promise((r) => setTimeout(r, 5)), json({})));
  const form = (name) => {
    const f = new FormData();
    f.append("icon", new File(["x"], name, { lastModified: 1 }));
    return f;
  };
  await Promise.all([api.upload("/admin/ads/", form("a.png")), api.upload("/admin/ads/", form("a.png")), api.upload("/admin/ads/", form("b.png"))]);
  assert.equal(calls.length, 2);
});

test("a failed save can be tried again", async () => {
  const calls = serve((_init, n) => (n === 1 ? json({ error: { code: "x", message: "No." } }, 400) : json({ ok: true })));
  assert.equal((await failure(api.patch("/admin/settings/", { a: 1 }))).message, "No.");
  assert.deepEqual(await api.patch("/admin/settings/", { a: 1 }), { ok: true });
  assert.equal(calls.length, 2);
});

test("a call the server never answers ends with plain words; uploads and downloads have no limit", async () => {
  const real = AbortSignal.timeout;
  AbortSignal.timeout = () => real.call(AbortSignal, 20);
  const limited = [];
  const alive = setTimeout(() => {}, 5000); // Node ends a test whose only timer is the signal's own
  try {
    serve((init) => {
      limited.push(!!init.signal);
      if (!init.signal) return json({});
      return new Promise((_r, reject) => init.signal.addEventListener("abort", () => reject(init.signal.reason)));
    });
    const read = await failure(api.get("/admin/dashboard/"));
    assert.deepEqual([read.status, read.code], [0, "timeout"]);
    assert.match(read.message, /too long/);
    assert.match((await failure(api.post("/admin/contacts/", {}))).message, /may still have saved/);
    await api.upload("/posts/1/media/", new FormData());
    assert.deepEqual(limited, [true, true, false]);
  } finally {
    clearTimeout(alive);
    AbortSignal.timeout = real;
  }
});

test("a busy or broken server is named in words, not as a number; the API's own words win", async () => {
  serve(() => new Response("<html>429</html>", { status: 429 }));
  assert.match((await failure(api.get("/x/"))).message, /busy/);
  serve(() => new Response("<html>502</html>", { status: 502 }));
  assert.match((await failure(api.get("/x/"))).message, /had a problem/);
  serve(() => json({ error: { code: "locked_out", message: "Locked for 15 minutes." } }, 429));
  assert.equal((await failure(api.get("/x/"))).message, "Locked for 15 minutes.");
});

test("a tab in use keeps an idle tab signed in; with every tab idle the time runs out", async () => {
  const idle = await import("../src/console/idle.ts"); // this tab
  const other = await import("../src/console/idle.ts?tab=2").catch(() => null);
  const t = Date.now(), min = 60_000;
  idle.noteActivity(t);
  assert.equal(idle.idleFor(t + 29 * min), 29 * min);
  if (other) other.noteActivity(t + 25 * min);
  else local.setItem("gc_console_active", String(t + 25 * min)); // the other tab's write
  assert.equal(idle.idleFor(t + 31 * min), 6 * min);
  assert.equal(idle.idleFor(t + 56 * min), 31 * min);
  // The clock was set back: a time in the future must not keep an unattended console signed in.
  local.setItem("gc_console_active", String(t + 999 * min));
  assert.equal(idle.idleFor(t + 31 * min), 31 * min);
});

test("a script file replaced by a release reloads the page once, never in a loop", async () => {
  const missing = () => Promise.reject(new Error("ChunkLoadError"));
  void reloadOnce(missing); // stays waiting while the page goes away
  await new Promise((r) => setTimeout(r));
  assert.equal(reloads, 1);
  assert.match((await failure(reloadOnce(missing))).message, /ChunkLoadError/); // still missing after the reload
  assert.equal(reloads, 1);
  assert.equal(await reloadOnce(async () => "page"), "page"); // loaded: the next release may reload again
  void reloadOnce(missing);
  await new Promise((r) => setTimeout(r));
  assert.equal(reloads, 2);
  window.navigator.onLine = false;
  await failure(reloadOnce(missing));
  assert.equal(reloads, 2); // no internet: no reload
});

test("the website's calls end too, name a busy server, and work in a browser without AbortSignal.timeout", async () => {
  const { default: site } = await import("../src/website/api.ts");
  const real = AbortSignal.timeout;
  const alive = setTimeout(() => {}, 5000);
  try {
    AbortSignal.timeout = () => real.call(AbortSignal, 20);
    serve((init) => new Promise((_r, reject) => init.signal.addEventListener("abort", () => reject(init.signal.reason))));
    assert.equal((await failure(site.get("/app-config/"))).status, 0);
    AbortSignal.timeout = undefined; // an older phone
    serve(() => json({ ok: true }));
    assert.deepEqual(await site.get("/app-config/"), { ok: true });
    serve(() => new Response("<html>429</html>", { status: 429 }));
    assert.equal((await failure(site.post("/public/contact-messages/"))).code, "http_429");
  } finally {
    clearTimeout(alive);
    AbortSignal.timeout = real;
  }
});

test("a page loads only once it is the page on screen: Products never fetches the service requests", () => {
  const src = readFileSync(new URL("../src/console/Console.tsx", import.meta.url), "utf8").replace(/\r/g, "");
  const start = src.indexOf("  private goPage(");
  const method = src.slice(start, src.indexOf("\n  }\n", start) + 4).replace("private goPage", "function goPage");
  const goPage = new Function(stripTypeScriptTypes(method) + "; return goPage;")();
  // React keeps a click's setState until the click is over, then runs its callback.
  let wait = [];
  const at = [];
  const c = { state: { page: "requests" }, scrollEl: null, setState(f, done) { wait.push([f, done]); }, loadPage(p) { at.push([p, this.state.page]); } };
  goPage.call(c, "products");
  for (const [f, done] of wait) { Object.assign(c.state, f(c.state)); done?.(); }
  assert.deepEqual(at, [["products", "products"]]);
});

test("a product request brings the Distributors it may go to; the users list is not asked for", async () => {
  const { openRequest } = await import("../src/console/logic/requests.ts");
  const asked = [];
  const h = {
    state: {}, setState(p) { Object.assign(this.state, typeof p === "function" ? p(this.state) : p); }, ticket: () => () => true, fail() {},
    api: { get: (path) => { asked.push(path); return Promise.resolve({ results: [] }); } },
  };
  const r = { id: 7, kind: "PRODUCT", village: { id: 1, name: "Kolakaluru" }, allowed_actions: ["assign"] };
  openRequest(h, { ...r, assignable_to: [{ id: "u2", name: "Dist Two" }] });
  assert.deepEqual([h.state.rqAssignees, asked], [[{ id: "u2", label: "Dist Two" }], []]);
  openRequest(h, r);
  assert.deepEqual(asked, ["/users/"], "a service request, or an older server");
});

test("Pending: the post just sent is on top of page 1 and escalated ones end the last page, whatever the server's order", async () => {
  const { loadPosts } = await import("../src/console/logic/posts.ts");
  // The server's order: 120 waiting posts oldest first (n1 … n120), then 3 escalated ones.
  const at = (min) => new Date(Date.UTC(2026, 11, 30, 0, min)).toISOString();
  const post = (id, min, escalated) => ({ id, status: "PENDING", title: id, body: "b", created_at: at(min), submitted_at: at(min), escalated });
  const all = [...Array.from({ length: 120 }, (_, i) => post("n" + (i + 1), i + 10, false)), ...[1, 2, 3].map((i) => post("e" + i, i, true))];
  const h = {
    state: { statusTab: "Pending", pf: { source: "", district: "", cat: "" }, gsearch: "", loadFailed: {}, blockReasons: {}, blockedPosts: [], citizensServer: [] },
    setState(p) { Object.assign(this.state, typeof p === "function" ? p(this.state) : p); },
    ticket: () => () => true, fail(e) { throw e; }, fmt: String, an: (a) => a?.name || "",
    api: { get: async (path, q) => {
      if (path !== "/posts/") return { count: 0, results: [] };
      const rows = q.escalated ? all.filter((p) => p.escalated) : all;
      return { count: rows.length, results: rows.slice((q.page - 1) * q.page_size, q.page * q.page_size), status_counts: { PENDING: rows.length } };
    } },
  };
  const seen = [];
  for (let page = 1; page <= 7; page++) {
    await loadPosts(h, page);
    seen.push(...h.state.posts.map((p) => p.id));
  }
  assert.deepEqual(seen, [...Array.from({ length: 120 }, (_, i) => "n" + (120 - i)), "e1", "e2", "e3"]);
  assert.deepEqual([h.state.postCount, h.state.postPages, h.state.statusCounts.ESCALATED], [123, 7, 3]);
  all.splice(-3); // the last page's posts were decided
  await loadPosts(h, 7);
  assert.deepEqual([h.state.postPage, h.state.posts.length], [6, 20]);
});
