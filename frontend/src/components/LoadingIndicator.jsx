
import { Bot } from "lucide-react";

function LoadingIndicator() {
  return (
    <div
      className="loading-message"
      role="status"
      aria-label="AI is generating a response"
    >

      <div className="loading-avatar">
        <Bot size={20} />
      </div>

      <div className="loading-bubble">

        <div className="typing-dots">
          <span></span>
          <span></span>
          <span></span>
        </div>

        <span className="loading-text">
          Thinking...
        </span>

      </div>

    </div>
  );
}

export default LoadingIndicator;
