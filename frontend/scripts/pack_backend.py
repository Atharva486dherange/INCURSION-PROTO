"""Build the self-contained Pages API from the same FastAPI source tree.

The Pyodide release lock and explicit wheel digests pin every Python dependency.
Only the named entry point, Python sources, report fonts and catalogue are copied. No virtual
environments, databases or local configuration are included.
"""
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from io import BytesIO
from json import dumps, loads
from pathlib import Path
from shutil import copyfile
from urllib.request import urlopen
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

SCRIPTS = Path(__file__).resolve().parent
FRONTEND = SCRIPTS.parent
ROOT = FRONTEND.parent
CACHE = ROOT / ".local-runtime" / "wheels"
SOURCE = ROOT / "backend" / "app"
OUTPUT = FRONTEND / "dist" / "pages-assets" / "engine"
PYODIDE = FRONTEND / "node_modules" / "pyodide"
LOCK = loads((PYODIDE / "pyodide-lock.json").read_text())["packages"]
VERSION = loads((PYODIDE / "package.json").read_text())["version"]
# Only core NetworkX graphs are used, so omit optional numerical/plotting packages.
PACKAGES = """
fastapi starlette anyio sniffio pydantic pydantic-core annotated-doc annotated-types
typing-extensions typing-inspection idna sqlalchemy networkx pillow charset-normalizer
""".split()
EXTRAS = {
    "pydantic-settings": ("2.12.0", "fddb9fd99a5b18da837b29710391e945b1e30c135477f484084ee513adb93809"),
    "python-dotenv": ("1.2.1", "b81ee9561e9ca4004139c6cbba3a238c32b03e4894671e181b671e8cb8425d61"),
    "reportlab": ("4.4.10", "5abc815746ae2bc44e7ff25db96814f921349ca814c992c7eac3c26029bf7c24"),
}


def wheel(name):
    if name in EXTRAS:
        version, digest = EXTRAS[name]
        filename = f"{name.replace('-', '_')}-{version}-py3-none-any.whl"
    else:
        filename, digest = LOCK[name]["file_name"], LOCK[name]["sha256"]
        url = f"https://cdn.jsdelivr.net/pyodide/v{VERSION}/full/{filename}"
    cached = CACHE / filename
    if cached.exists() and sha256(cached.read_bytes()).hexdigest() == digest:
        return cached
    if name in EXTRAS:
        with urlopen(f"https://pypi.org/pypi/{name}/{version}/json", timeout=60) as response:
            published = loads(response.read())["urls"]
            url = next(item["url"] for item in published if item["digests"]["sha256"] == digest)
    with urlopen(url, timeout=240) as response:
        content = response.read()
    if sha256(content).hexdigest() != digest:
        raise ValueError(f"Digest mismatch for {filename}")
    cached.write_bytes(content)
    return cached


def archive(prefix, files):
    buffer = BytesIO()
    with ZipFile(buffer, "w") as output:
        for name, content in files:
            # Normalise timestamps so unchanged wheels do not churn the release.
            output.writestr(ZipInfo(name), content, compress_type=ZIP_DEFLATED, compresslevel=7)
    data = buffer.getvalue()
    filename = f"{prefix}-{sha256(data).hexdigest()[:12]}.zip"
    (OUTPUT / filename).write_bytes(data)
    return filename


def dependencies():
    with ThreadPoolExecutor(5) as pool:
        for path in pool.map(wheel, PACKAGES + list(EXTRAS)):
            with ZipFile(path) as package:
                for entry in package.infolist():
                    name = entry.filename
                    if entry.is_dir() or "/tests/" in name or name.endswith((".pyi", ".pyc")):
                        continue
                    yield name, package.read(entry)


def application():
    for path in sorted([*SOURCE.rglob("*.py"), SOURCE / "catalogue.json"]):
        yield path.relative_to(SOURCE.parent).as_posix(), path.read_text(encoding="utf-8").encode()
    for name in ("PublicSans_400Regular.ttf", "PublicSans_600SemiBold.ttf", "LICENSE_FONT"):
        yield f"app/report_fonts/{name}", (SOURCE / "report_fonts" / name).read_bytes()
    yield "browser_api.py", (SCRIPTS / "browser_api.py").read_text(encoding="utf-8").encode()


if __name__ == "__main__":
    OUTPUT.mkdir(parents=True, exist_ok=True)
    CACHE.mkdir(parents=True, exist_ok=True)
    for file in ("pyodide.mjs", "pyodide.asm.mjs", "pyodide.asm.wasm", "pyodide-lock.json", "python_stdlib.zip"):
        copyfile(PYODIDE / file, OUTPUT / file)
    manifest = {
        "version": VERSION, "libraries": archive("dependencies", dependencies()),
        "app": archive("api", application()),
    }
    (OUTPUT / "manifest.json").write_text(dumps(manifest) + "\n", encoding="utf-8")
    print("Packed the browser FastAPI service", manifest)
