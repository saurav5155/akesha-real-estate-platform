export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

const pendingReads = new Map<string, Promise<unknown>>();

/** Identical reads made at the same time share one request; any change starts fresh ones. */
export function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  if ((init?.method ?? "GET").toUpperCase() !== "GET") {
    pendingReads.clear();
    return send<T>(path, init).finally(() => pendingReads.clear());
  }
  const pending = pendingReads.get(path);
  if (pending) return pending as Promise<T>;
  const read = send<T>(path, init).finally(() => { if (pendingReads.get(path) === read) pendingReads.delete(path); });
  pendingReads.set(path, read);
  return read;
}

async function send<T>(path: string, init?: RequestInit): Promise<T> {
  const method = (init?.method ?? "GET").toUpperCase();
  const headers = new Headers(init?.headers);
  headers.set("Accept", "application/json");
  if (init?.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  const response = await fetch(`/api/backend${path}`, {
    ...init,
    method,
    headers,
    credentials: "same-origin",
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null) as { message?: string; detail?: string; code?: string } | null;
    throw new ApiError(body?.message ?? body?.detail ?? `API request failed with status ${response.status}`, response.status, body?.code);
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}
