export default function MessageBubble({ role, content, isStreaming }) {
  const isUser = role === "user";

  return (
    <div className={`bubble-row ${isUser ? "bubble-row--user" : "bubble-row--assistant"}`}>
      <span className="bubble-row__label">{isUser ? "you" : "assistant"}</span>
      <div className={`bubble ${isUser ? "bubble--user" : "bubble--assistant"}`}>
        {content || (isStreaming ? "\u00A0" : "")}
        {isStreaming && <span className="bubble__cursor" aria-hidden="true" />}
      </div>
    </div>
  );
}
