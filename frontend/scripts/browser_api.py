"""Run the production ASGI app in a dedicated, single-threaded Pyodide worker."""
import json
import os
from base64 import b64encode
from urllib.parse import urlsplit

import anyio.to_thread

# Emscripten cannot create Python threads. The worker serializes all requests,
# so FastAPI's synchronous route functions can run inline without blocking the UI.
async def _in_worker(fn, *args, **_options):
    return fn(*args)


anyio.to_thread.run_sync = _in_worker
os.environ.update(DATABASE_URL="sqlite:////tmp/session.sqlite", APP_ENV="browser", AI_ENABLED="false")

from app.main import app
from app.core.database import Base, engine

Base.metadata.create_all(engine)


async def dispatch(method, path, body, authorization=""):
    """Translate one in-process HTTP request without opening or proxying a socket."""
    url = urlsplit(path)
    if url.scheme or url.netloc or not url.path.startswith("/api/"):
        raise ValueError("Invalid endpoint")
    data = body.encode()
    headers = [(b"host", b"localhost"), (b"content-type", b"application/json"),
               (b"content-length", str(len(data)).encode())]
    if authorization:
        headers.append((b"authorization", authorization.encode("ascii")))
    scope = {
        "type": "http", "asgi": {"version": "3.0", "spec_version": "2.4"},
        "http_version": "1.1", "method": method, "scheme": "https",
        "path": url.path, "raw_path": url.path.encode(), "root_path": "",
        "query_string": url.query.encode(), "headers": headers,
        "client": ("127.0.0.1", 1), "server": ("localhost", 443),
    }
    result = {}
    output = bytearray()
    consumed = False

    async def receive():
        nonlocal consumed
        if consumed:
            return {"type": "http.disconnect"}
        consumed = True
        return {"type": "http.request", "body": data, "more_body": False}

    async def send(message):
        if message["type"] == "http.response.start":
            result["status"] = message["status"]
            result["type"] = dict(message["headers"])[b"content-type"].decode()
        elif message["type"] == "http.response.body":
            output.extend(message.get("body", b""))

    await app(scope, receive, send)
    result["body"] = (b64encode(output).decode("ascii") if result["type"] == "application/pdf"
                      else output.decode("utf-8"))
    return json.dumps(result, ensure_ascii=False)
