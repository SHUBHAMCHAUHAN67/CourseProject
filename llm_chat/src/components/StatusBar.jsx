import { MODEL_ID } from "../lib/constants.js";

const STATUS_LABEL = {
  idle: "Idle",
  loading: "Loading model",
  ready: "Ready",
  generating: "Generating",
  error: "Error",
};

export default function StatusBar({ status, tps, statusMessage }) {
  const isActive = status === "generating";
  const isReady = status === "ready" || status === "generating";

  return (
    <div className="status-bar" role="status">
      <div className="status-bar__signal" data-active={isActive} aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>

      <div className="status-bar__field">
        <span className="status-bar__label">model</span>
        <span className="status-bar__value" title={MODEL_ID}>
          {MODEL_ID.split("/").pop()}
        </span>
      </div>

      <div className="status-bar__field">
        <span className="status-bar__label">backend</span>
        <span className="status-bar__value">webgpu · wasm fallback</span>
      </div>

      <div className="status-bar__field status-bar__field--tps">
        <span className="status-bar__label">tok/s</span>
        <span className="status-bar__value status-bar__value--mono">
          {isReady && tps > 0 ? tps.toFixed(1) : "—"}
        </span>
      </div>

      <div className="status-bar__field status-bar__field--state">
        <span
          className="status-bar__dot"
          data-state={status}
          aria-hidden="true"
        />
        <span className="status-bar__value">
          {status === "loading" && statusMessage ? statusMessage : STATUS_LABEL[status]}
        </span>
      </div>
    </div>
  );
}
