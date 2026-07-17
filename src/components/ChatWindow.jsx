import { useEffect, useRef, useState } from "react";
import { sendChatMessage } from "../services/api.js";
import "./ChatWindow.css";

const SpeechRecognition =
  typeof window !== "undefined"
    ? window.SpeechRecognition || window.webkitSpeechRecognition
    : null;

function timestamp() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

// Converts our message log into the {role, text} shape the Gemini API expects,
// excluding the message currently being sent (that's passed separately).
function buildHistory(messages) {
  return messages.map((m) => ({ role: m.role, text: m.text }));
}

export default function ChatWindow({ isOpen, onClose }) {
  const [messages, setMessages] = useState([
    {
      role: "model",
      text: "Channel's open. Type a message or key the mic to talk.",
      time: timestamp(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [readAloud, setReadAloud] = useState(false);
  const [error, setError] = useState(null);

  const logRef = useRef(null);
  const recognitionRef = useRef(null);
  const inputRef = useRef(null);

  // Scroll the log to the latest line whenever messages change.
  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [messages, isSending]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  function speak(text) {
    if (!readAloud || typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utterance);
  }

  async function handleSend(rawText) {
    const text = rawText.trim();
    if (!text || isSending) return;

    setError(null);
    const userMessage = { role: "user", text, time: timestamp() };
    const historyForRequest = buildHistory(messages.slice(1)); // drop the opening line
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsSending(true);

    try {
      const reply = await sendChatMessage(text, historyForRequest);
      const modelMessage = { role: "model", text: reply, time: timestamp() };
      setMessages((prev) => [...prev, modelMessage]);
      speak(reply);
    } catch (err) {
      setError(err.message || "couldn't reach the server");
    } finally {
      setIsSending(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    handleSend(input);
  }

  function toggleMic() {
    if (!SpeechRecognition) {
      setError("this browser doesn't support voice input — try Chrome or Edge");
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => {
      setIsListening(false);
      setError("mic access was blocked or denied");
    };
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      handleSend(transcript);
    };

    recognitionRef.current = recognition;
    recognition.start();
  }

  if (!isOpen) return null;

  return (
    <div className="chat" role="dialog" aria-label="AI assistant chat">
      <header className="chat__header">
        <div className="chat__header-title">
          <span className="chat__header-light" aria-hidden="true" />
          Dispatch Log
        </div>
        <button className="chat__close" onClick={onClose} aria-label="Close chat">
          ✕
        </button>
      </header>

      <div className="chat__log" ref={logRef}>
        {messages.map((m, i) => (
          <div key={i} className={`chat__line chat__line--${m.role}`}>
            <span className="chat__line-meta">
              {m.role === "user" ? "you" : "assistant"} · {m.time}
            </span>
            <p className="chat__line-text">{m.text}</p>
          </div>
        ))}

        {isSending && (
          <div className="chat__line chat__line--model chat__line--pending">
            <span className="chat__line-meta">assistant · transmitting</span>
            <span className="chat__typing" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          </div>
        )}
      </div>

      {error && <div className="chat__error">{error}</div>}

      <form className="chat__composer" onSubmit={handleSubmit}>
        <button
          type="button"
          className={`chat__mic ${isListening ? "chat__mic--live" : ""}`}
          onClick={toggleMic}
          aria-pressed={isListening}
          aria-label={isListening ? "Stop listening" : "Start voice input"}
          title={isListening ? "Listening… click to stop" : "Speak your message"}
        >
          🎤
        </button>

        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Say something over the line…"
          aria-label="Message"
        />

        <button type="submit" className="chat__send" disabled={isSending || !input.trim()}>
          Send
        </button>
      </form>

      <label className="chat__readaloud">
        <input
          type="checkbox"
          checked={readAloud}
          onChange={(e) => setReadAloud(e.target.checked)}
        />
        Read replies aloud
      </label>
    </div>
  );
}
