/* Grama Connect console: small fetch wrapper around the REST API.
 *
 * - Base URL and error reading from shared/http.ts (GC_API_BASE at build time).
 * - The console signs in with a Django session: the server sets the HttpOnly
 *   `sessionid` cookie at login. The page never sees a token.
 * - Every call is same-origin with cookies. Writes (POST, PATCH, PUT, DELETE)
 *   send the CSRF token from the readable `csrftoken` cookie as X-CSRFToken.
 *   The cookie is read on every request because Django rotates it at login.
 * - Errors are thrown as ApiError objects with .status, .code and .body (the
 *   contract's {"error": {...}} object).
 */
import { apiBase, errorBody, type ErrorBody } from "../shared/http";

type Method = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
/** Query string values; empty, null and undefined values are left out. */
export type Query = Record<string, string | number | boolean | null | undefined>;

/** The contract's error object: {"error": {code, message, fields?, ...}}. */
export type ApiErrorBody = ErrorBody;

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string | undefined,
    readonly body: ApiErrorBody,
    /** The address that answered; empty when nothing did. */
    readonly url = "",
  ) {
    super(message);
  }
}

const SAFE: ReadonlySet<Method> = new Set<Method>(["GET"]);
// How long a call may take, to the last byte of the answer, so a page never stays on "Loading…". A save gets longer
// than the server's own 60 s, so its real answer comes first. Uploads and file downloads have no limit: a 60 MB video
// on a slow line takes many minutes.
const READ_MS = 60_000;
const WRITE_MS = 90_000;
let csrfReady: Promise<null> | null = null;

function cookie(name: string): string {
  for (const part of document.cookie ? document.cookie.split("; ") : []) {
    const eq = part.indexOf("=");
    if (part.slice(0, eq) === name) return decodeURIComponent(part.slice(eq + 1));
  }
  return "";
}

function headers(method: Method, extra: Record<string, string> = {}): Record<string, string> {
  const h: Record<string, string> = { "Accept-Language": "en", "X-GC-Client": "console" };
  if (!SAFE.has(method)) h["X-CSRFToken"] = cookie("csrftoken");
  return { ...h, ...extra };
}

async function toError(response: Response): Promise<ApiError> {
  const err = await errorBody(response);
  // No words from the API (an Nginx page): say what it means, not the number.
  const words = response.status === 429 ? "The server is busy right now. Wait a minute and try again."
    : response.status >= 500 ? "The server had a problem. Try again in a minute."
      : "Request failed (" + response.status + ")";
  return new ApiError(err.message || words, response.status, err.code, err, response.url);
}

/** No (whole) answer: offline, the server down, or the time limit. Plain words instead of the browser's own. */
function noAnswer(e: unknown, method: Method): ApiError {
  if (!(e instanceof DOMException && e.name === "TimeoutError")) return new ApiError("The server could not be reached. Check the connection and try again.", 0, "network", {});
  return new ApiError(SAFE.has(method) ? "The server took too long to answer. Try again in a minute."
    : "The server took too long to answer. It may still have saved this: check before you try again.", 0, "timeout", {});
}

function buildUrl(path: string, query?: Query): string {
  let url = apiBase + path;
  if (query) {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(query)) if (v !== undefined && v !== null && v !== "") q.set(k, String(v));
    const s = q.toString();
    if (s) url += (url.includes("?") ? "&" : "?") + s;
  }
  return url;
}

// Makes sure the CSRF cookie exists before the first write.
function csrf(force = false): Promise<null> {
  if (force || !csrfReady || !cookie("csrftoken")) {
    csrfReady = fetch(apiBase + "/auth/csrf/", { method: "GET", credentials: "same-origin", headers: headers("GET"), signal: AbortSignal.timeout(READ_MS) }).then(
      (r) => {
        if (!r.ok) csrfReady = null;
        return null;
      },
      () => {
        csrfReady = null;
        return null;
      },
    );
  }
  return csrfReady;
}

interface RequestOptions {
  query?: Query;
  body?: unknown;
  form?: FormData;
  /** An automatic check the user did not ask for (the bell's and the requests' once-a-minute refresh): sent with
   *  X-Background-Request: 1, so the server does not count it as activity for the idle sign-out (Jira BVTGC-72). */
  background?: boolean;
  /** A file to save (an export): no time limit. */
  file?: boolean;
}

async function send(method: Method, path: string, opts: RequestOptions = {}): Promise<Response> {
  if (!SAFE.has(method)) await csrf();
  const extra: Record<string, string> = opts.background ? {'X-Background-Request': '1'} : {};
  let payload: BodyInit | undefined;
  if (opts.form) payload = opts.form;
  else if (opts.body !== undefined) {
    extra["Content-Type"] = "application/json";
    payload = JSON.stringify(opts.body);
  }
  const signal = opts.form || opts.file ? undefined : AbortSignal.timeout(SAFE.has(method) ? READ_MS : WRITE_MS);
  let response: Response;
  try {
    // cache "no-cache": the console always asks the server, never a copy the browser kept. The public category list,
    // for one, is sent cacheable for an hour (for the app), and a newly switched-on category must show at once.
    response = await fetch(buildUrl(path, opts.query), { method, headers: headers(method, extra), body: payload, credentials: "same-origin", cache: "no-cache", signal });
  } catch (e) {
    throw noAnswer(e, method);
  }
  if (!response.ok) throw await toError(response);
  return response;
}

async function exchange<T>(method: Method, path: string, opts?: RequestOptions): Promise<T> {
  const response = await send(method, path, opts);
  if (response.status === 204) return null as T;
  try {
    return (await response.json()) as T;
  } catch (e) {
    if (e instanceof SyntaxError) throw e; // an answer that is not JSON
    throw noAnswer(e, method); // cut off, or out of time, half way through the answer
  }
}

/** Saves on their way, by what they send. */
const saving = new Map<string, Promise<unknown>>();

/** The same save asked for again while the first is still on its way (a double click on Save, on any page) is the
 *  first one: it gets that answer, and the server is asked once. */
function request<T>(method: Method, path: string, opts: RequestOptions = {}): Promise<T> {
  if (SAFE.has(method)) return exchange<T>(method, path, opts);
  const sent = opts.form
    ? [...opts.form].map(([k, v]) => (typeof v === "string" ? [k, v] : [k, v.name, v.size, v.lastModified]))
    : opts.body;
  const key = method + " " + buildUrl(path, opts.query) + " " + JSON.stringify(sent);
  const going = saving.get(key);
  if (going) return going as Promise<T>;
  const now = exchange<T>(method, path, opts).finally(() => saving.delete(key));
  saving.set(key, now);
  return now;
}

/** Hands a file to the browser's download, under `filename`. */
export function saveFile(blob: Blob, filename: string): void {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

async function download(path: string, query: Query, filename: string): Promise<void> {
  saveFile(await (await send("GET", path, { query, file: true })).blob(), filename);
}

const GC_API = {
  get: <T>(path: string, query?: Query) => request<T>("GET", path, { query }),
  /** The same GET as an automatic check (see RequestOptions.background). */
  getBackground: <T>(path: string, query?: Query) => request<T>("GET", path, { query, background: true }),
  post: <T>(path: string, body?: unknown, query?: Query) => request<T>("POST", path, { body: body || {}, query }),
  patch: <T>(path: string, body?: unknown) => request<T>("PATCH", path, { body: body || {} }),
  del: (path: string) => request<null>("DELETE", path),
  upload: <T>(path: string, form: FormData, query?: Query, method: Method = "POST") => request<T>(method, path, { form, query }),
  download,
  // Page load: get the CSRF cookie, then ask who is signed in (401 when nobody is).
  start: <T>() => csrf(true).then(() => request<T>("GET", "/me/")),
  login: <T>(username: string, password: string) =>
    csrf(true).then(() => request<T>("POST", "/auth/session/login/", { body: { username, password } })),
  // False unless the server confirmed it: no answer, a 429, a 5xx or a refused CSRF token all leave the session alive
  // in this browser. (401: there was no session left to end.) The CSRF cookie is asked for again on the next try.
  logout: async (): Promise<boolean> => {
    try {
      await request<null>("POST", "/auth/session/logout/", { body: {} });
    } catch (e) {
      csrfReady = null;
      return e instanceof ApiError && e.status === 401;
    }
    csrfReady = null;
    return true;
  },
};

export default GC_API;
