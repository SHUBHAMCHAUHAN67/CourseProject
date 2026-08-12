import { useChat } from "./hooks/useChat.js";
import Header from "./components/Header.jsx";
import StatusBar from "./components/StatusBar.jsx";
import ChatWindow from "./components/ChatWindow.jsx";
import InputBar from "./components/InputBar.jsx";
import ModelLoader from "./components/ModelLoader.jsx";
import "./App.css";

export default function App() {
  const {
    status,
    statusMessage,
    progressItems,
    tps,
    messages,
    error,
    send,
    isReady,
    isGenerating,
  } = useChat();

  const isLoading = status === "idle" || status === "loading";

  return (
    <div className="app">
      <Header />
      <StatusBar status={status} tps={tps} statusMessage={statusMessage} />

      <main className="app__main">
        {isLoading && (
          <ModelLoader statusMessage={statusMessage} progressItems={progressItems} />
        )}

        {status === "error" && (
          <div className="app__error">
            <p>Something went wrong loading the model.</p>
            <p className="app__error-detail">{error}</p>
            <p className="app__error-hint">
              This demo requires a browser with WebAssembly support (and
              ideally WebGPU — recent Chrome or Edge). Try reloading, or see
              the README for troubleshooting.
            </p>
          </div>
        )}

        {!isLoading && status !== "error" && (
          <ChatWindow messages={messages} isGenerating={isGenerating} />
        )}
      </main>

      <InputBar onSend={send} disabled={isGenerating} isReady={isReady} />
    </div>
  );
}
