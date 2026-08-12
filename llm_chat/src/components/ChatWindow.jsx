import { useEffect, useRef } from "react";
import MessageBubble from "./MessageBubble.jsx";

export default function ChatWindow({ messages, isGenerating }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className="chat-window">
        <div className="chat-window__empty">
          <p>Nothing sent yet.</p>
          <p className="chat-window__empty-hint">
            Ask anything below — inference happens on your device.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-window">
      {messages.map((m, i) => {
        const isLast = i === messages.length - 1;
        return (
          <MessageBubble
            key={i}
            role={m.role}
            content={m.content}
            isStreaming={isLast && m.role === "assistant" && isGenerating}
          />
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
}
