# FastAPI on GitHub Pages

The local Pages build for INCURSION-PROTO serves the React application and a lazy-loaded copy of its Python API. A dedicated web worker calls the real FastAPI ASGI application. Pydantic, SQLAlchemy, SQLite, the Python rule engine, NetworkX and ReportLab run in the worker. The case and audit database is local to the tab. Signing out retains profile snapshots in session storage. Use a fresh private browser session for each demonstration and close it afterward. Browser session recovery may restore tab data. Only use synthetic information.

The first interactive check needs a modern WebAssembly browser and downloads about 22 MB before caching. Browse and search do not start the checker. With browser storage disabled, the active worker still works but cannot restore its database after reload. The worker cannot reach a visitor's Ollama instance. Its basic explanations use deterministic templates.

## Rebuild and verify

Use Python 3.11+ and Node 24. In `frontend` run `npm ci`, `npm test`, then `npm run build:pages`. This produces the deployable `dist/` and synchronises the root `index.html` and `pages-assets/` for branch-based GitHub Pages. The build checks every wheel against a pinned digest and runs the packaged service against synthetic inputs, including a conflict, all 22 schemes, a document change and a PDF. The first build downloads wheel files into the ignored `.local-runtime/wheels/` directory.

For a separate native FastAPI deployment, set `VITE_API_BASE_URL` to the trusted HTTPS service origin before building and allow the frontend origin in the native service. Never point this at the Ollama port. A normal `npm run build` uses the native API at the same origin. An in-browser assessment is preliminary and cannot be trusted as server-verified evidence.

## Distribution notices

The Pages engine contains an unmodified [Pyodide 314.0.8 runtime and its corresponding source](https://github.com/pyodide/pyodide/tree/314.0.8) under [MPL 2.0](https://github.com/pyodide/pyodide/blob/314.0.8/LICENSE), including [CPython](https://docs.python.org/3/license.html). Wheel metadata and license files are retained in the dependencies archive. See `frontend/scripts/pack_backend.py` and the shipped `pyodide-lock.json` for versions, hashes and package names.
