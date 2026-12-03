
import { useState } from "react";
import { Send, Paperclip } from "lucide-react";

function ChatInput({
  onSendMessage,
  isLoading,
  isOffline,
  onOpenSidebar
}) {
  const [message, setMessage] = useState("");

  function handleSend() {
    const text = message.trim();

    if (!text || isLoading || isOffline) {
      return;
    }

    onSendMessage(text);
    setMessage("");
  }

  function handleSubmit(event) {
    event.preventDefault();
    handleSend();
  }

  function handleKeyDown(event) {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      handleSend();
    }
  }

  return (
    <div className="chat-input-container">

      <form
        className="chat-input-box"
        onSubmit={handleSubmit}
      >

        <button
          type="button"
          className="icon-button"
          onClick={onOpenSidebar}
          aria-label="Select PDF"
        >
          <Paperclip size={22} />
        </button>

        <textarea
          value={message}
          onChange={(event) =>
            setMessage(event.target.value)
          }
          onKeyDown={handleKeyDown}
          placeholder={
            isOffline
              ? "Waiting for backend connection..."
              : "Ask Gemini AI anything..."
          }
          aria-label="Chat message"
          rows={2}
          maxLength={2000}
        />

        <button
          type="submit"
          className="send-button"
          disabled={
            !message.trim() ||
            isLoading ||
            isOffline
          }
          aria-label="Send message"
        >
          <Send size={20} />
        </button>

      </form>

      <div className="input-footer">

        <span>
          Enter to send · Shift + Enter for new line
        </span>

        <span>{message.length}/2000</span>

      </div>

      <p className="chat-disclaimer">
        Powered by Google Gemini.
        PDF-based answers are not enabled yet.
      </p>

    </div>
  );
}

export default ChatInput;
