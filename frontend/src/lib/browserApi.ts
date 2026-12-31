/** A tab-local transport for the original Python service on static Pages hosting. */
import { useSyncExternalStore } from "react";

const SNAPSHOT_KEY = "nagriksetu_session_db_v1";
let worker: Worker | undefined;
let sequence = 0;
const pending = new Map<number, { resolve: (response: Response) => void; reject: (error: Error) => void; timer: number }>();
type Stage = "idle" | "loading" | "starting" | "ready" | "error";
let stage: Stage = "idle";
const listeners = new Set<() => void>();
function update(status: Stage) {
  stage = status;
  listeners.forEach((listener) => listener());
}

export function useEngineStatus() {
  return useSyncExternalStore((listener) => {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  }, () => stage);
}

function stop(status: Stage) {
  worker?.terminate();
  worker = undefined;
  for (const waiting of pending.values()) {
    window.clearTimeout(waiting.timer);
    waiting.reject(new Error("The on-device API was interrupted. Please retry."));
  }
  pending.clear();
  update(status);
}

export function clearBrowserCase() {
  stop("idle");
  try { sessionStorage.removeItem(SNAPSHOT_KEY); } catch { /* Session storage may be disabled. */ }
}

function connect() {
  update("loading");
  const instance = new Worker(new URL("./api.worker.ts", import.meta.url), { type: "module" });
  instance.onerror = () => stop("error");
  instance.onmessageerror = () => stop("error");
  instance.onmessage = ({ data }) => {
    if (data.stage) return update(data.stage);
    const task = pending.get(data.id);
    if (!task) return;
    if (data.startup) return stop("error");
    pending.delete(data.id);
    window.clearTimeout(task.timer);
    update("ready");
    if (data.failed) {
      task.reject(new Error("The on-device API could not complete this request."));
      return;
    }
    if (data.snapshot) {
      try { sessionStorage.setItem(SNAPSHOT_KEY, data.snapshot); }
      catch { /* The worker still holds the current session until the tab closes. */ }
    }
    const { type, status, body } = data.result;
    const output = type === "application/pdf" ? Uint8Array.from(atob(body), (letter) => letter.charCodeAt(0)) : body;
    task.resolve(new Response(output, { status, headers: { "Content-Type": type } }));
  };
  return instance;
}

export function browserRequest(path: string, method: string, input?: unknown, authorization?: string): Promise<Response> {
  let snapshot: string | undefined;
  if (!worker) {
    try { snapshot = sessionStorage.getItem(SNAPSHOT_KEY) ?? undefined; } catch { /* In-memory mode. */ }
    worker = connect();
  }
  const root = new URL(import.meta.env.BASE_URL + "pages-assets/engine/", location.origin).href;
  const id = ++sequence;
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => stop("error"), stage === "ready" ? 45000 : 180000);
    pending.set(id, { resolve, reject, timer });
    worker!.postMessage({ id, root, snapshot, method, path, body: JSON.stringify(input) ?? "", authorization });
  });
}

export function prepareBrowserApi() {
  if (!worker) void browserRequest("/api/health", "GET").catch(() => undefined);
}
