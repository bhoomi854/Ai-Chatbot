
import { useEffect, useRef } from "react";

import {
  Sparkles,
  FileText,
  Lightbulb,
  ListChecks,
  MessageCircle,
  FileCheck
} from "lucide-react";

import ChatInput from "./ChatInput";
import MessageBubble from "./MessageBubble";
import LoadingIndicator from "./LoadingIndicator";

const suggestions = [
  {
    icon: FileText,
    title: "Summarize a topic",
    description: "Get a quick overview.",
    prompt: "Explain Python programming in short."
  },
  {
    icon: Lightbulb,
    title: "Explain key concepts",
    description: "Understand complex topics.",
    prompt: "Explain object-oriented programming."
  },
  {
    icon: ListChecks,
    title: "Find important points",
    description: "Get useful information.",
    prompt: "List the important features of Python."
  },
  {
    icon: MessageCircle,
    title: "Ask a question",
    description: "Explore topics with Gemini AI.",
    prompt: "What is artificial intelligence?"
  }
];

function ChatWindow({
  activeChat,
  selectedFile,
  uploadedDocument,
  onOpenSidebar,
  onSendMessage,
  isLoading,
  backendStatus
}) {
  const scrollRef = useRef(null);

  const messages = activeChat?.messages;
  const hasMessages = Boolean(messages?.length);

  const isOffline = backendStatus !== "connected";

  useEffect(() => {
    scrollRef.current?.scrollIntoView({
      behavior: "auto",
      block: "end"
    });
  }, [messages, isLoading, activeChat?.id]);

  return (
    <section className="chat-window">

      <div className="chat-content">

        {!hasMessages ? (

          <div className="welcome-content">

            <div className="welcome-icon">
              {uploadedDocument
                ? <FileCheck size={36} />
                : <Sparkles size={36} />
              }
            </div>

            <h2>Chat with Gemini AI</h2>

            <p className="welcome-description">
              Ask questions and explore topics using
              artificial intelligence.
            </p>

            {selectedFile && (
              <div className="document-info">
                <FileText size={18} />

                <span>
                  {selectedFile.name}
                  {uploadedDocument
                    ? " — Uploaded"
                    : " — Not uploaded yet"
                  }
                </span>
              </div>
            )}

            <p className="rag-notice">
              PDF-specific answers will be available
              after RAG integration.
            </p>

            <div className="suggestion-grid">

              {suggestions.map((item) => {
                const Icon = item.icon;

                return (
                  <button
                    className="suggestion-card"
                    key={item.title}
                    disabled={isLoading || isOffline}
                    onClick={() =>
                      onSendMessage(item.prompt)
                    }
                  >
                    <Icon size={24} />
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </button>
                );
              })}

            </div>

          </div>

        ) : (

          <div className="messages-container">

            {messages.map((message) => (
              <MessageBubble
                key={message.id}
                message={message}
              />
            ))}

            {isLoading && <LoadingIndicator />}

            <div ref={scrollRef} />

          </div>

        )}

      </div>

      {isOffline && (
        <div className="offline-notice" role="status">
          {backendStatus === "checking"
            ? "Checking backend connection..."
            : "Backend disconnected. Please start the FastAPI server."
          }
        </div>
      )}

      <ChatInput
        key={activeChat?.id || "welcome"}
        onSendMessage={onSendMessage}
        isLoading={isLoading}
        isOffline={isOffline}
        onOpenSidebar={onOpenSidebar}
      />

    </section>
  );
}

export default ChatWindow;
