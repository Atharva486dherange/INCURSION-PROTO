/** Dedicated, serialized FastAPI adapter. No external service or browser credentials. */
import type { PyodideInterface } from "pyodide";

interface Input {
  id: number;
  root: string;
  snapshot?: string;
  method: string;
  path: string;
  body: string;
  authorization?: string;
}

const database = "/tmp/session.sqlite";
let py: PyodideInterface | undefined;

async function load(root: string, snapshot?: string) {
  const moduleUrl = root + "pyodide.mjs";
  const { loadPyodide } = await import(/* @vite-ignore */ moduleUrl) as typeof import("pyodide");
  const read = async (name: string) => {
    const file = await fetch(root + name, { cache: name === "manifest.json" ? "no-cache" : "default" });
    if (!file.ok) throw new Error("Could not load the on-device service");
    return file;
  };
  const engine = loadPyodide({ indexURL: root });
  const manifest = await (await read("manifest.json")).json();
  const [runtime, libraries, app] = await Promise.all([
    engine,
    read(manifest.libraries).then((file) => file.arrayBuffer()),
    read(manifest.app).then((file) => file.arrayBuffer()),
  ]);
  self.postMessage({ stage: "starting" });
  runtime.unpackArchive(libraries, "zip");
  runtime.unpackArchive(app, "zip");
  if (snapshot) {
    const bytes = Uint8Array.from(atob(snapshot), (letter) => letter.charCodeAt(0));
    runtime.FS.writeFile(database, bytes);
  }
  await runtime.runPythonAsync("from browser_api import dispatch");
  return runtime;
}

function snapshot(runtime: PyodideInterface) {
  const bytes = runtime.FS.readFile(database);
  const chunks: string[] = [];
  for (let i = 0; i < bytes.byteLength; i += 8192) {
    chunks.push(String.fromCharCode(...bytes.subarray(i, i + 8192)));
  }
  return btoa(chunks.join(""));
}

async function handle(input: Input) {
  const { id, root, method, path, body, authorization } = input;
  try {
    py ??= await load(root, input.snapshot);
    const dispatch = py.globals.get("dispatch");
    try {
      const result = JSON.parse(await dispatch(method, path, body, authorization ?? ""));
      const changed = method !== "GET" && path.startsWith("/api/cases") && !path.includes("persist=false");
      self.postMessage({ id, result, snapshot: changed && result.status < 300 ? snapshot(py) : undefined });
    } finally {
      dispatch.destroy();
    }
  } catch (error) {
    // Never include the request payload or a Python traceback in a citizen-facing error.
    console.error("The NagrikSetu worker could not complete a request", error instanceof Error ? error.name : "Worker error");
    self.postMessage({ id, failed: true, startup: !py });
  }
}

let queue = Promise.resolve();
self.onmessage = (event: MessageEvent<Input>) => {
  queue = queue.then(() => handle(event.data));
};
