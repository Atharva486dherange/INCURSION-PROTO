# SetuAI local model

SetuAI uses the selected scheme’s catalogue evidence and the deterministic rule results. Gemma selects a relevant evidence reference. The displayed status and source text come from the catalogue and rule evaluator. English, Hindi and Marathi status explanations have reviewed templates. The native API uses Ollama only when AI_ENABLED is true.

## Run locally

Install [Ollama](https://ollama.com/download), start it, then run

```powershell
ollama pull gemma3:4b
ollama run gemma3:4b
```

In the backend terminal, set `$env:AI_ENABLED = "true"` and start the usual FastAPI service. SetuAI uses Ollama at `http://127.0.0.1:11434`. The development server in this workspace uses port 11434 and the ignored `.local-runtime/models` directory. A portable Ollama installation is in `.local-runtime/ollama` on D:. To reuse it in PowerShell from the project root

```powershell
$env:OLLAMA_MODELS = (Join-Path (Get-Location) '.local-runtime/models')
& ./.local-runtime/ollama/ollama.exe serve
```

Use a separate terminal for the backend and frontend. On the scheme detail page, open SetuAI explanations, choose a language and ask about a listed requirement. Select the saved synthetic case to include evaluated statuses. With the model disabled or unavailable, the same panel provides a catalogue template. GitHub Pages runs the Python service in a browser worker and uses the template. A native FastAPI instance on the laptop is needed for local inference.

## Verify

With the native service dependencies installed and Ollama running, run `python -X utf8 -m scripts.check_setuai_local` from `backend`. The script checks three languages against a synthetic Maharashtra scholarship case. The first request can take longer while the model loads. The test uses a fictional profile and does not submit applications.

The optional model is local to the machine running FastAPI. The published Pages site cannot directly access the laptop’s Ollama process. A separately hosted, authenticated gateway would be needed for remote inference. Current release uses the browser template on Pages.
