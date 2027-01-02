"""Preview the bundled GitHub Pages build locally with Python 3, no network setup."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
BASE = "/INCURSION-PROTO/"


class Preview(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, ".mjs": "text/javascript",
                      ".js": "text/javascript", ".wasm": "application/wasm"}

    def log_message(self, *args):
        pass

    def translate_path(self, path):
        url = unquote(urlsplit(path).path)
        if url in ("/", BASE, BASE + "index.html"):
            return str(ROOT / "index.html")
        if url.startswith((BASE + "pages-assets/", BASE + "audio/")):
            target = (ROOT / url.removeprefix(BASE)).resolve()
            if any(target.is_relative_to(ROOT / folder) for folder in ("pages-assets", "audio")) and target.is_file():
                return str(target)
        return str(ROOT / "pages-assets" / ".unavailable")

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("X-Frame-Options", "DENY")
        super().end_headers()


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", 8791), Preview) as server:
        print(f"Open http://127.0.0.1:8791{BASE}#/demo in a browser. Press Ctrl+C to stop.", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
