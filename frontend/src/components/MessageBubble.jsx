
import { useState, useEffect } from "react";

import {
  Bot,
  User,
  Copy,
  Check
} from "lucide-react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

function MessageBubble({ message }) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  const isUser = message.role === "user";

  useEffect(() => {
    if (!copied) return;

    const timer = setTimeout(() => {
      setCopied(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, [copied]);

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopyError(false);
      setCopied(true);
    } catch {
      setCopyError(true);
    }
  }

  const time = new Date(
    message.createdAt
  ).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  });

  return (
    <div
      className={`message-row ${
        isUser ? "user-message" : "ai-message"
      }`}
    >

      <div className="message-avatar">
        {isUser
          ? <User size={20} />
          : <Bot size={20} />
        }
      </div>

      <div className="message-body">

        <div className="message-meta">
          <strong>
            {isUser ? "You" : "AI Assistant"}
          </strong>

          <span>{time}</span>
        </div>

        <div
          className={`message-bubble ${
            message.isError ? "message-error" : ""
          }`}
        >

          {isUser ? (
            <p className="user-text">
              {message.content}
            </p>
          ) : (
            <div className="markdown-content">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
              >
                {message.content}
              </ReactMarkdown>
            </div>
          )}

        </div>

        {!isUser && (
          <div className="message-actions">

            <button
              className="copy-message-button"
              onClick={copyMessage}
              aria-label="Copy response"
            >
              {copied
                ? <Check size={15} />
                : <Copy size={15} />
              }

              {copied ? "Copied!" : "Copy"}
            </button>

            {copyError && (
              <span role="alert">
                Unable to copy.
              </span>
            )}

          </div>
        )}

      </div>

    </div>
  );
}

export default MessageBubble;
