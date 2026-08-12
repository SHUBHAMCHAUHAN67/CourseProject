// This file runs in a dedicated Web Worker (see src/hooks/useChat.js).
// Keeping model loading + inference off the main thread is what keeps the
// chat UI responsive while a multi-hundred-MB model downloads and runs.

import { pipeline, TextStreamer } from "@huggingface/transformers";
import { MODEL_ID, MODEL_DTYPE, GENERATION_CONFIG } from "./lib/constants.js";

/**
 * Singleton wrapper so the pipeline (and the weights it downloads) is only
 * ever created once per worker, no matter how many times generate() runs.
 */
class TextGenerationPipeline {
  static model_id = MODEL_ID;
  static instance = null;

  static async getInstance(progress_callback) {
    if (this.instance === null) {
      // device: "webgpu" gives GPU-accelerated inference in supporting
      // browsers (Chrome/Edge 113+). transformers.js falls back to "wasm"
      // automatically in environments without WebGPU.
      this.instance = pipeline("text-generation", this.model_id, {
        dtype: MODEL_DTYPE,
        device: "webgpu",
        progress_callback,
      });
    }
    return this.instance;
  }
}

async function load() {
  self.postMessage({ status: "loading", message: "Downloading model weights…" });

  const generator = await TextGenerationPipeline.getInstance((progress) => {
    // progress events: {status, file, progress, loaded, total}
    self.postMessage({ status: "progress", ...progress });
  });

  self.postMessage({ status: "loading", message: "Compiling and warming up…" });

  // A throwaway generation forces shader compilation / graph tracing to
  // happen now, so the user's first real message isn't the slow one.
  await generator([{ role: "user", content: "Hi" }], { max_new_tokens: 1 });

  self.postMessage({ status: "ready" });
}

async function generate(messages) {
  const generator = await TextGenerationPipeline.getInstance();

  let startTime;
  let numTokens = 0;

  const streamer = new TextStreamer(generator.tokenizer, {
    skip_prompt: true,
    skip_special_tokens: true,
    callback_function: (tokenText) => {
      startTime ??= performance.now();
      numTokens += 1;
      const elapsedSeconds = (performance.now() - startTime) / 1000;
      const tps = elapsedSeconds > 0 ? numTokens / elapsedSeconds : 0;
      self.postMessage({ status: "update", token: tokenText, tps, numTokens });
    },
  });

  self.postMessage({ status: "start" });

  const output = await generator(messages, {
    ...GENERATION_CONFIG,
    streamer,
  });

  const reply = output[0]?.generated_text?.at(-1)?.content ?? "";
  self.postMessage({ status: "complete", reply });
}

self.addEventListener("message", async (event) => {
  const { type, data } = event.data;

  try {
    if (type === "load") {
      await load();
    } else if (type === "generate") {
      await generate(data);
    }
  } catch (error) {
    self.postMessage({ status: "error", message: error?.message ?? String(error) });
  }
});
