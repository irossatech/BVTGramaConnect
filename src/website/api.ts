// Tiny fetch wrapper for the Grama Connect API (docs/api-contract.md), used by the website.
// Errors reject with the contract's error object plus `status`:
//   { code: "validation_error", message: "...", fields: {...}, status: 400 }
import { apiBase as base, errorBody } from "../shared/http";

export interface SiteApiError {
  code: string;
  message: string;
  fields?: Record<string, string[]>;
  status: number;
}

interface Options {
  /** Accept-Language: the language the server answers in. */
  lang?: string;
}

// How long a call may take, to the last byte: then it fails like a lost network, so "Please wait…" always ends. A
// message gets longer than the server's own 60 s, so its real answer comes first. The console's api.ts does the same.
const READ_MS = 60_000;
const SEND_MS = 90_000;

function request<T>(method: "GET" | "POST", path: string, body?: unknown, options: Options = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (options.lang) headers["Accept-Language"] = options.lang;
  if (body !== undefined) headers["Content-Type"] = "application/json";
  return fetch(base + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    credentials: "same-origin",
    // Older phones' browsers have no AbortSignal.timeout: no limit there, as before.
    signal: AbortSignal.timeout?.(method === "GET" ? READ_MS : SEND_MS),
  }).then(
    async (response) => {
      if (response.status === 204 || response.status === 304) return null as T;
      if (response.ok) return (await response.json().catch(() => null)) as T;
      const e = await errorBody(response);
      const error: SiteApiError = { ...e, code: e.code || "http_" + response.status, message: e.message || response.statusText, fields: e.fields as SiteApiError["fields"], status: response.status };
      throw error;
    },
    () => {
      const error: SiteApiError = { code: "network", message: "Network error", status: 0 };
      throw error;
    },
  );
}

const GCApi = {
  base,
  get: <T>(path: string, options?: Options) => request<T>("GET", path, undefined, options),
  post: <T>(path: string, body?: unknown, options?: Options) => request<T>("POST", path, body === undefined ? {} : body, options),
};

export default GCApi;
