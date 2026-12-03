
import {
  Bot,
  Plus,
  MessageSquare,
  Trash2,
  X
} from "lucide-react";

import PDFUploader from "./PDFUploader";

function Sidebar({
  isOpen,
  onClose,
  conversations,
  activeChatId,
  onNewChat,
  onSelectChat,
  onDeleteChat,
  selectedFile,
  onFileSelect,
  uploadedDocument,
  isUploading,
  uploadProgress,
  uploadError,
  backendStatus,
  databaseStatus
}) {
  return (
    <aside className={`sidebar ${isOpen ? "open" : "closed"}`}>

      <div className="sidebar-brand">

        <div className="brand-icon">
          <Bot size={25} />
        </div>

        <div className="brand-text">
          <h2>PDF AI</h2>
          <p>Assistant</p>
        </div>

        <button
          className="icon-button sidebar-close"
          onClick={onClose}
          aria-label="Close sidebar"
        >
          <X size={20} />
        </button>

      </div>

      <button
        className="new-chat-button"
        onClick={onNewChat}
      >
        <Plus size={20} />
        New Chat
      </button>

      <section className="sidebar-section">

        <h3 className="section-label">
          YOUR DOCUMENT
        </h3>

        <PDFUploader
          selectedFile={selectedFile}
          onFileSelect={onFileSelect}
          uploadedDocument={uploadedDocument}
          isUploading={isUploading}
          uploadProgress={uploadProgress}
          uploadError={uploadError}
        />

      </section>

      <section className="sidebar-section history-section">

        <div className="history-heading">

          <h3 className="section-label">
            CHAT HISTORY
          </h3>

          <span className="history-count">
            {conversations.length}
          </span>

        </div>

        {conversations.length === 0 ? (

          <div className="empty-history">
            <MessageSquare size={18} />
            <span>No conversations yet</span>
          </div>

        ) : (

          <div className="history-list">

            {conversations.map((chat) => (

              <div
                key={chat.id}
                className={`history-item ${
                  activeChatId === chat.id
                    ? "active"
                    : ""
                }`}
              >

                <button
                  className="history-select"
                  onClick={() => onSelectChat(chat.id)}
                  aria-pressed={activeChatId === chat.id}
                >

                  <MessageSquare size={17} />

                  <div className="history-details">

                    <span className="history-title">
                      {chat.title}
                    </span>

                    <span className="history-date">
                      {new Date(chat.createdAt)
                        .toLocaleDateString()}
                    </span>

                  </div>

                </button>

                <button
                  className="delete-chat-button"
                  onClick={() => onDeleteChat(chat.id)}
                  aria-label={`Delete ${chat.title}`}
                >
                  <Trash2 size={16} />
                </button>

              </div>

            ))}

          </div>

        )}

      </section>

      <div className="sidebar-footer connection-panel">

        <div className="connection-row">

          <span
            className={`connection-dot ${backendStatus}`}
          />

          <span>
            Backend: {backendStatus}
          </span>

        </div>

        <div className="connection-row">

          <span
            className={`connection-dot ${databaseStatus}`}
          />

          <span>
            MongoDB: {databaseStatus}
          </span>

        </div>

      </div>

    </aside>
  );
}

export default Sidebar;
