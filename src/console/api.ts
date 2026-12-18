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
  ) {
    super(message);
  }
}

const SAFE: ReadonlySet<Method> = new Set<Method>(["GET"]);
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
  return new ApiError(err.message || "Request failed (" + response.status + ")", response.status, err.code, err);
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
    csrfReady = fetch(apiBase + "/auth/csrf/", { method: "GET", credentials: "same-origin", headers: headers("GET") }).then(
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
  let response: Response;
  try {
    // cache "no-cache": the console always asks the server, never a copy the browser kept. The public category list,
    // for one, is sent cacheable for an hour (for the app), and a newly switched-on category must show at once.
    response = await fetch(buildUrl(path, opts.query), { method, headers: headers(method, extra), body: payload, credentials: "same-origin", cache: "no-cache" });
  } catch {
    // No answer at all (offline, server down): a plain message instead of the browser's "Failed to fetch".
    throw new ApiError("The server could not be reached. Check the connection and try again.", 0, "network", {});
  }
  if (!response.ok) throw await toError(response);
  return response;
}

async function request<T>(method: Method, path: string, opts?: RequestOptions): Promise<T> {
  const response = await send(method, path, opts);
  return (response.status === 204 ? null : await response.json()) as T;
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
  saveFile(await (await send("GET", path, { query })).blob(), filename);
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
  // False only when the server could not be reached: then the session may still be alive in this browser.
  logout: async (): Promise<boolean> => {
    try {
      await request<null>("POST", "/auth/session/logout/", { body: {} });
    } catch (e) {
      if (e instanceof ApiError && e.status === 0) return false;
      /* already gone */
    }
    csrfReady = null;
    return true;
  },
};

export default GC_API;
