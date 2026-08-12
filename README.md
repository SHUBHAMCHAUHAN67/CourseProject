# On-Device LLM Chatbot

A general-purpose AI chatbot built with **React** that runs an **open-source
LLM directly in the browser** — no API keys, no backend server, and no
per-message cost. Model inference happens on the user's own device using
[`@huggingface/transformers`](https://huggingface.co/docs/transformers.js)
(transformers.js), accelerated by **WebGPU** where available and falling
back to **WebAssembly** otherwise.

Built as a course project to demonstrate an LLM-powered chatbot end to end:
model loading, tokenization, streaming generation, and a chat UI — all
without any external API dependency.

---

## How it works

```
┌─────────────────────┐        postMessage         ┌───────────────────────┐
│   React UI (main     │ ───────────────────────►   │  Web Worker            │
│   thread)             │                            │  (src/worker.js)       │
│                        │ ◄───────────────────────  │                        │
│  App.jsx               │   streamed tokens,         │  transformers.js       │
│  ├─ StatusBar          │   progress, status          │  pipeline("text-      │
│  ├─ ChatWindow         │                             │  generation", …)      │
│  ├─ MessageBubble       │                            │  runs on WebGPU/WASM  │
│  └─ InputBar            │                            └───────────────────────┘
│  hooks/useChat.js       │
└─────────────────────┘
```

1. **`src/worker.js`** runs in a dedicated Web Worker so the multi-hundred-MB
   model download and the token-by-token generation never block the UI
   thread. It loads a `text-generation` pipeline from transformers.js,
   downloads the quantized model weights (cached by the browser after the
   first run), and streams generated tokens back to the main thread as they
   are produced.
2. **`src/hooks/useChat.js`** owns the worker's lifecycle from the React
   side: it tracks load progress, assembles the running chat history into
   the message format the model expects, and appends streamed tokens to the
   last assistant message as they arrive.
3. **`src/App.jsx`** and the components in `src/components/` render the
   loading screen, the status/instrument bar (model name, backend, live
   tokens/sec), the message list, and the input box.

No message ever leaves the browser — there is no server component in this
project at all.

---

## Project structure

```
llm-chatbot/
├── index.html
├── package.json
├── vite.config.js
├── src/
│   ├── main.jsx              # React entry point
│   ├── App.jsx                # top-level layout/state wiring
│   ├── App.css                # component styling
│   ├── index.css              # global tokens/reset
│   ├── worker.js              # runs the LLM off the main thread
│   ├── hooks/
│   │   └── useChat.js         # worker lifecycle + chat state
│   ├── lib/
│   │   └── constants.js       # model id, generation params, system prompt
│   └── components/
│       ├── Header.jsx
│       ├── StatusBar.jsx      # live model/backend/tokens-per-second readout
│       ├── ModelLoader.jsx    # first-load download progress
│       ├── ChatWindow.jsx
│       ├── MessageBubble.jsx
│       └── InputBar.jsx
└── README.md
```

---

## Getting started

**Requirements:** Node.js 18+ and a modern browser (Chrome or Edge 113+
recommended for WebGPU; other browsers still work via the WebAssembly
fallback, just more slowly).

```bash
# 1. Install dependencies
npm install

# 2. Run the dev server
npm run dev

# 3. Open the printed local URL (typically http://localhost:5173)
```

On first load, the app downloads the model (~200–400 MB depending on
quantization) and caches it in the browser. Subsequent loads are fast.

To create a production build:

```bash
npm run build
npm run preview   # serve the built app locally
```

---

## Swapping the model

The model is configured in one place, `src/lib/constants.js`:

```js
export const MODEL_ID = "HuggingFaceTB/SmolLM2-360M-Instruct";
export const MODEL_DTYPE = "q4f16";
```

`MODEL_ID` can be any chat/instruct model published on Hugging Face with an
ONNX export compatible with transformers.js (look for `onnx-community/*` or
models with an `onnx` folder in their repo). A few options, roughly ordered
by size:

| Model | Approx. size (quantized) | Notes |
|---|---|---|
| `HuggingFaceTB/SmolLM2-360M-Instruct` | ~200 MB | Default — fastest, good for a live demo |
| `onnx-community/Qwen2.5-0.5B-Instruct` | ~300 MB | Slightly stronger reasoning |
| `onnx-community/Llama-3.2-1B-Instruct` | ~700 MB–1 GB | Best quality, slower first load |

Larger models give better answers but take longer to download and generate
more slowly on constrained hardware — a reasonable trade-off to mention in
a project write-up or viva.

---

## Design notes

The interface intentionally reads like an instrument panel rather than a
generic chat app: the status bar surfaces the model name, inference
backend, and a live tokens/second readout, because the thing this project
actually demonstrates — a language model running locally, not through an
API — is otherwise invisible to the user. Dark, low-chroma palette with a
single signal-blue accent for active generation and amber for load
progress; monospace type for anything numeric/status-related, a display
face for headings, and a body sans for chat text.

---

## Known limitations

- Requires a browser with WebAssembly (and ideally WebGPU) support.
- The small model sizes chosen for fast in-browser loading trade off some
  answer quality against larger hosted models.
- No conversation persistence — refreshing the page clears the chat (state
  lives only in memory, by design, since this is a client-only demo).
- Mobile devices may load slowly or fall back to the slower WASM backend
  depending on WebGPU support.

---

## Tech stack

- [React 18](https://react.dev/) + [Vite](https://vitejs.dev/)
- [`@huggingface/transformers`](https://huggingface.co/docs/transformers.js)
  (transformers.js) for in-browser model loading and inference
- Plain CSS (no framework) for styling
