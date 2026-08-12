import { useEffect, useRef, useState, useCallback } from "react";
import { SYSTEM_PROMPT } from "../lib/constants.js";

/**
 * Owns the Web Worker running the LLM and exposes a small, UI-friendly
 * surface: model status, download progress, the message list, and send().
 */
export function useChat() {
  const workerRef = useRef(null);

  const [status, setStatus] = useState("idle"); // idle | loading | ready | generating | error
  const [progressItems, setProgressItems] = useState([]); // per-file download progress
  const [statusMessage, setStatusMessage] = useState("Not loaded");
  const [tps, setTps] = useState(0);
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    const worker = new Worker(new URL("../worker.js", import.meta.url), {
      type: "module",
    });
    workerRef.current = worker;

    worker.addEventListener("message", (event) => {
      const msg = event.data;

      switch (msg.status) {
        case "loading":
          setStatus("loading");
          setStatusMessage(msg.message);
          break;

        case "progress":
          setProgressItems((prev) => {
            if (msg.progress === undefined) return prev;
            const idx = prev.findIndex((p) => p.file === msg.file);
            const next = { file: msg.file, progress: msg.progress };
            if (idx === -1) return [...prev, next];
            const copy = [...prev];
            copy[idx] = next;
            return copy;
          });
          break;

        case "ready":
          setStatus("ready");
          setStatusMessage("Model ready");
          setProgressItems([]);
          break;

        case "start":
          setStatus("generating");
          setMessages((prev) => [...prev, { role: "assistant", content: "" }]);
          break;

        case "update":
          setTps(msg.tps ?? 0);
          setMessages((prev) => {
            const copy = [...prev];
            const last = copy[copy.length - 1];
            copy[copy.length - 1] = { ...last, content: last.content + msg.token };
            return copy;
          });
          break;

        case "complete":
          setStatus("ready");
          break;

        case "error":
          setStatus("error");
          setError(msg.message);
          break;

        default:
          break;
      }
    });

    worker.postMessage({ type: "load" });

    return () => worker.terminate();
  }, []);

  const send = useCallback((text) => {
    const trimmed = text.trim();
    if (!trimmed || !workerRef.current) return;

    setMessages((prev) => {
      const updated = [...prev, { role: "user", content: trimmed }];

      const payload = [
        { role: "system", content: SYSTEM_PROMPT },
        ...updated.map(({ role, content }) => ({ role, content })),
      ];
      workerRef.current.postMessage({ type: "generate", data: payload });

      return updated;
    });
  }, []);

  return {
    status,
    statusMessage,
    progressItems,
    tps,
    messages,
    error,
    send,
    isReady: status === "ready" || status === "generating",
    isGenerating: status === "generating",
  };
}
