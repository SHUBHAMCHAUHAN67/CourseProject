// Central place to swap the model or tweak generation behavior.
// See README.md -> "Swapping the model" for guidance on picking alternatives.

export const MODEL_ID = "HuggingFaceTB/SmolLM2-360M-Instruct";

// Quantization to download — smaller/faster at a slight quality cost.
// Options typically include: "fp32", "fp16", "q8", "q4", "q4f16".
export const MODEL_DTYPE = "q4f16";

export const GENERATION_CONFIG = {
  max_new_tokens: 512,
  temperature: 0.7,
  top_p: 0.9,
  repetition_penalty: 1.1,
};

export const SYSTEM_PROMPT =
  "You are a helpful, concise general-purpose assistant. Answer clearly and directly.";
