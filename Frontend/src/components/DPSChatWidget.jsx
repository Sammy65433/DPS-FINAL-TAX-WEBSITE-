import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaRobot,
  FaPaperPlane,
  FaTimes,
  FaSpinner,
  FaCalendarCheck,
  FaCreditCard,
  FaFileAlt,
  FaCloudUploadAlt,
  FaPhoneAlt,
} from "react-icons/fa";

const API_URL = import.meta.env.VITE_API_URL?.replace(/\/$/, "");
const STORAGE_KEY = "dps_chat_messages";
const INITIAL_MESSAGE = {
  role: "assistant",
  text: "Hi! I’m the **DPS Assistant**.\nI can help with:\n- Office hours, directions, and languages\n- Booking, rescheduling, and cancellations\n- Payments, pricing, and tax deadlines\n- Document checklists and secure uploads\n- Services and real estate\n\nWhat would you like to do?",
};
const QUICK_QUESTIONS = [
  "View office hours",
  "Book an appointment",
  "Reschedule or cancel",
  "Payment options",
  "Tax deadlines",
  "What should I bring?",
];

const QUICK_ACTIONS = [
  { label: "Book", to: "/booking", Icon: FaCalendarCheck },
  { label: "Pricing", to: "/pricing", Icon: FaCreditCard },
  { label: "Checklist", to: "/faq", Icon: FaFileAlt },
  { label: "Upload", to: "/client-portal", Icon: FaCloudUploadAlt },
  { label: "Call", href: "tel:+19733272340", Icon: FaPhoneAlt },
];

function readStoredMessages() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (!Array.isArray(saved)) return [INITIAL_MESSAGE];

    const clean = saved
      .filter((msg) => ["user", "assistant"].includes(msg?.role) && typeof msg?.text === "string")
      .map((msg) => ({ role: msg.role, text: msg.text.slice(0, 6000) }))
      .slice(-30);

    return clean.length ? clean : [INITIAL_MESSAGE];
  } catch {
    return [INITIAL_MESSAGE];
  }
}

function renderInline(text) {
  const tokens = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\((?:https?:\/\/|tel:|mailto:|\/)[^)\s]+\))/g);

  return tokens.map((token, index) => {
    if (token.startsWith("**") && token.endsWith("**")) {
      return <strong key={index}>{token.slice(2, -2)}</strong>;
    }

    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
    if (link) {
      const [, label, href] = link;
      const external = href.startsWith("https://");
      return (
        <a
          key={index}
          href={href}
          className="dps-chat-link"
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {label}
        </a>
      );
    }

    return token;
  });
}

function formatMessage(text) {
  return (
    <div className="dps-chat-rich-text">
      {String(text || "").split("\n").map((line, index) => {
        const trimmed = line.trim();
        if (!trimmed) return <div className="dps-chat-line-spacer" key={index} aria-hidden="true" />;

        const heading = /^#{1,3}\s+(.+)/.exec(trimmed);
        if (heading) {
          return <strong className="dps-chat-heading" key={index}>{renderInline(heading[1])}</strong>;
        }

        const bullet = /^[-•*]\s+(.+)/.exec(trimmed);
        if (bullet) {
          return (
            <div className="dps-chat-bullet" key={index}>
              <span aria-hidden="true">•</span>
              <span>{renderInline(bullet[1])}</span>
            </div>
          );
        }

        const step = /^(\d+)\.\s+(.+)/.exec(trimmed);
        if (step) {
          return (
            <div className="dps-chat-step" key={index}>
              <span className="dps-chat-step-number">{step[1]}.</span>
              <span>{renderInline(step[2])}</span>
            </div>
          );
        }

        return <p key={index}>{renderInline(trimmed)}</p>;
      })}
    </div>
  );
}

export default function DPSChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(readStoredMessages);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-30)));
    } catch {
      // Chat still works when storage is unavailable.
    }
  }, [messages]);

  useEffect(() => {
    if (open) messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open, loading]);

  async function sendMessage(preset) {
    const text = (preset ?? input).trim();
    if (!text || loading) return;

    const history = messages.slice(-8).map((msg) => ({
      role: msg.role,
      content: msg.text,
    }));

    setMessages((current) => [...current, { role: "user", text }]);
    setInput("");
    setLoading(true);

    try {
      if (!API_URL) throw new Error("Booking API is not configured");

      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 30000);
      let response;
      try {
        response = await fetch(`${API_URL}/api/ai/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: text, history }),
          signal: controller.signal,
        });
      } finally {
        window.clearTimeout(timeout);
      }

      const data = await response.json().catch(() => ({}));
      if (!response.ok || typeof data.reply !== "string" || !data.reply.trim()) {
        throw new Error(data.error || "Assistant unavailable");
      }

      setMessages((current) => [
        ...current,
        { role: "assistant", text: data.reply.trim() },
      ]);
    } catch {
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          text: "I couldn’t connect right now. You can still [book online](/booking), or call **(973) 327-2340** for immediate help.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    sendMessage();
  }

  function clearChat() {
    if (loading) return;
    setMessages([INITIAL_MESSAGE]);
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
  }

  return (
    <>
      <button
        type="button"
        className="dps-chat-fab"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? "Close DPS Assistant" : "Open DPS Assistant"}
        title="DPS Assistant"
      >
        {open ? <FaTimes /> : <FaRobot />}
      </button>

      {open && (
        <section className="dps-chat-panel" role="dialog" aria-label="DPS Assistant chat">
          <div className="dps-chat-header">
            <FaRobot className="dps-chat-header-icon" aria-hidden="true" />
            <div className="dps-chat-header-text">
              <strong>DPS Assistant</strong>
              <span>Hours, booking, payments, deadlines & documents</span>
            </div>
            <button
              type="button"
              className="dps-chat-clear"
              onClick={clearChat}
              disabled={loading}
              aria-label="Clear chat"
              title="Clear chat"
            >
              Clear
            </button>
            <button
              type="button"
              className="dps-chat-close"
              onClick={() => setOpen(false)}
              aria-label="Close DPS Assistant"
            >
              <FaTimes />
            </button>
          </div>

          <div
            className="dps-chat-messages"
            role="log"
            aria-live="polite"
            aria-relevant="additions"
            aria-busy={loading}
          >
            {messages.map((msg, index) => (
              <div key={index} className={`dps-chat-msg dps-chat-msg--${msg.role}`}>
                {formatMessage(msg.text)}
              </div>
            ))}
            {loading && (
              <div className="dps-chat-msg dps-chat-msg--assistant dps-chat-thinking" role="status">
                <FaSpinner className="spin" aria-hidden="true" /> Finding the clearest answer...
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="dps-chat-actions" aria-label="Quick actions">
            {QUICK_ACTIONS.map(({ label, to, href, Icon }) =>
              to ? (
                <Link
                  key={label}
                  to={to}
                  className="dps-chat-action"
                  onClick={() => setOpen(false)}
                >
                  <Icon aria-hidden="true" />
                  <span>{label}</span>
                </Link>
              ) : (
                <a key={label} href={href} className="dps-chat-action">
                  <Icon aria-hidden="true" />
                  <span>{label}</span>
                </a>
              )
            )}
          </div>

          <div className="dps-chat-suggestions" aria-label="Suggested questions">
            {QUICK_QUESTIONS.map((question) => (
              <button
                type="button"
                key={question}
                onClick={() => sendMessage(question)}
                disabled={loading}
              >
                {question}
              </button>
            ))}
          </div>

          <form className="dps-chat-input" onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Ask DPS a question..."
              aria-label="Message DPS Assistant"
              maxLength={1000}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              disabled={loading}
            />
            <button type="submit" disabled={loading || !input.trim()} aria-label="Send message">
              <FaPaperPlane />
            </button>
          </form>
          <p className="dps-chat-privacy">
            Please don’t share SSNs, passwords, or banking details. AI answers are general information; call the office for exact advice.
          </p>
        </section>
      )}
    </>
  );
}
