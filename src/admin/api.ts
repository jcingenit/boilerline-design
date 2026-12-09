import type { Content } from "../content/types";

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: "admin" | "editor";
}

export interface MediaItem {
  path: string;
  name: string;
  size: number;
  kind: "image" | "pdf";
  builtin: boolean;
  modified: number;
}

export interface HistoryItem {
  id: string;
  time: string;
  by: string;
  note: string;
  size: number;
}

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

let csrfToken = "";
export const setCsrf = (token: string) => {
  csrfToken = token;
};

async function request<T>(url: string, options: { method?: string; body?: unknown; form?: FormData } = {}): Promise<T> {
  const method = options.method ?? (options.body || options.form ? "POST" : "GET");
  const headers: Record<string, string> = { "X-CSRF-Token": csrfToken };
  let body: BodyInit | undefined;

  if (options.form) {
    body = options.form;
  } else if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(options.body);
  }

  let response: Response;
  try {
    response = await fetch(url, { method, headers, body, credentials: "same-origin", cache: "no-store" });
  } catch {
    throw new ApiError(0, "Could not reach the server. Check your internet connection and try again.");
  }

  const text = await response.text();
  let data: any = null;
  try {
    data = JSON.parse(text);
  } catch {
    // The admin server (PHP) is not running here, so the response is not JSON.
    throw new ApiError(
      response.status,
      "The admin server is not available. The dashboard only works on the live website (or a PHP server).",
    );
  }
  if (!response.ok) throw new ApiError(response.status, data?.error ?? "Something went wrong.");
  return data as T;
}

const auth = (action: string) => `/api/auth.php?action=${action}`;
const admin = (action: string) => `/api/admin.php?action=${action}`;

export const api = {
  status: () => request<{ user: AdminUser | null; csrf: string; needsSetup: boolean; setupHint: string | null }>(auth("status")),
  login: (email: string, password: string) =>
    request<{ user: AdminUser; csrf: string }>(auth("login"), { body: { email, password } }),
  setup: (body: { code: string; name: string; email: string; password: string }) =>
    request<{ user: AdminUser; csrf: string }>(auth("setup"), { body }),
  logout: () => request<{ ok: true }>(auth("logout"), { method: "POST", body: {} }),
  changePassword: (current: string, next: string) =>
    request<{ ok: true }>(auth("password"), { body: { current, new: next } }),

  save: (content: Content, baseVersion: string) =>
    request<{ version: string }>(admin("save"), { body: { content, baseVersion } }),
  history: () => request<{ items: HistoryItem[] }>(admin("history")),
  restore: (id: string) => request<{ version: string; content: Content }>(admin("restore"), { body: { id } }),

  media: () => request<{ items: MediaItem[] }>(admin("media")),
  upload: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return request<{ path: string; name: string; size: number }>(admin("upload"), { form });
  },
  deleteMedia: (path: string) => request<{ ok: true }>(admin("media-delete"), { body: { path } }),

  users: () => request<{ items: AdminUser[] }>(admin("users")),
  createUser: (body: { name: string; email: string; role: string; password: string }) =>
    request<{ user: AdminUser }>(admin("user-create"), { body }),
  deleteUser: (id: string) => request<{ ok: true }>(admin("user-delete"), { body: { id } }),
  resetPassword: (id: string, password: string) =>
    request<{ ok: true }>(admin("user-password"), { body: { id, password } }),
  audit: () => request<{ items: Array<{ time: string; user: string; action: string }> }>(admin("audit")),
};
