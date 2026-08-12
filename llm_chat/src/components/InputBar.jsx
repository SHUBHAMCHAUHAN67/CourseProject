import { useState } from "react";

export default function InputBar({ onSend, disabled, isReady }) {
  const [value, setValue] = useState("");

  const submit = () => {
    if (!value.trim() || disabled) return;
    onSend(value);
    setValue("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div className="input-bar">
      <textarea
        className="input-bar__field"
        rows={1}
        placeholder={isReady ? "Send a message…" : "Model is loading…"}
        value={value}
        disabled={!isReady}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        aria-label="Message"
      />
      <button
        type="button"
        className="input-bar__send"
        onClick={submit}
        disabled={!isReady || !value.trim() || disabled}
      >
        Send
      </button>
    </div>
  );
}
