"""Download and compare the deployed engine to this release, then run its ASGI smoke tests."""
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
import json
import os
from pathlib import Path
import re
import subprocess
from urllib.request import Request, urlopen
from zipfile import ZipFile

FRONTEND = Path(__file__).resolve().parents[1]
EXPECTED = FRONTEND / "dist" / "pages-assets" / "engine"
CACHE = FRONTEND.parent / ".local-runtime" / "deployed-engine"
SITE = "https://atharva486dherange.github.io/INCURSION-PROTO/"
BASE = SITE + "pages-assets/engine/"


def read(url):
    with urlopen(Request(url, headers={"Cache-Control": "no-cache"}), timeout=240) as response:
        if response.status != 200 or not response.url.startswith(SITE):
            raise RuntimeError("Unexpected public response")
        return response.read(), response.headers.get_content_type()


def hashes(archive):
    with ZipFile(archive) as file:
        return {name: sha256(file.read(name)).digest() for name in file.namelist()}


def verify(item):
    remote, local = item
    if not re.fullmatch(r"[A-Za-z0-9_.-]+", remote):
        raise ValueError("Invalid filename in release manifest")
    dest = CACHE / remote
    data, mime = read(BASE + remote)
    if remote.endswith(".mjs"):
        assert mime in ("text/javascript", "application/javascript"), mime
    if remote.endswith(".wasm"):
        assert mime == "application/wasm", mime
    dest.write_bytes(data)
    if remote.endswith(".zip"):
        # Different zlib versions may produce different archive hashes.
        assert hashes(dest) == hashes(EXPECTED / local), f"Different Python sources in {remote}"
    else:
        assert data == (EXPECTED / local).read_bytes(), f"Unexpected engine asset: {remote}"
    print(f"Checked {remote}, {len(data):,} bytes", flush=True)


def main():
    CACHE.mkdir(parents=True, exist_ok=True)
    html, _ = read(SITE + "?release=" + subprocess.check_output(["git", "rev-parse", "--short", "HEAD"], text=True).strip())
    scripts = re.findall(rb'src="/INCURSION-PROTO/(pages-assets/index-[\w-]+\.js)"', html)
    assert scripts, "Missing Pages entry point"
    entry, _ = read(SITE + scripts[0].decode())
    assert b"Static preview." not in entry
    assert b"pages-assets/engine/" in entry, "Unexpected deployment transport"
    worker = re.search(rb'api\.worker-[\w-]+\.js', entry)
    assert worker, "Worker missing"
    worker_code, _ = read(SITE + "pages-assets/" + worker[0].decode())
    assert b"browser_api import dispatch" in worker_code, "ASGI bridge missing"
    print("Bundle and worker", scripts[0].decode(), worker[0].decode(), flush=True)
    manifest = json.loads(read(BASE + "manifest.json")[0])
    expected = json.loads((EXPECTED / "manifest.json").read_text())
    assert manifest["version"] == expected["version"]
    files = [(name, name) for name in ["pyodide.mjs", "pyodide.asm.mjs", "pyodide.asm.wasm", "pyodide-lock.json", "python_stdlib.zip"]]
    files += [(manifest[k], expected[k]) for k in ("app", "libraries")]
    with ThreadPoolExecutor(4) as workers:
        list(workers.map(verify, files))
    (CACHE / "manifest.json").write_text(json.dumps(manifest))
    subprocess.run(["node", "scripts/test-browser-api.mjs"], cwd=FRONTEND,
                   env={**os.environ, "PAGES_ENGINE_DIR": str(CACHE)}, check=True)


if __name__ == "__main__":
    main()
