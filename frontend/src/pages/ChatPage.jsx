
import { useState } from "react";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import ChatWindow from "../components/ChatWindow";

import { useChat } from "../hooks/useChat";
import { useTheme } from "../hooks/useTheme";
import { useBackend } from "../hooks/useBackend";
import { usePDF } from "../hooks/usePDF";

function ChatPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(
    () => window.innerWidth > 768
  );

  const { theme, toggleTheme } = useTheme();

  const {
    backendStatus,
    databaseStatus
  } = useBackend();

  const {
    selectedFile,
    uploadedDocument,
    isUploading,
    uploadProgress,
    uploadError,
    handleFileSelect
  } = usePDF();

  const {
    conversations,
    activeChatId,
    activeChat,
    isLoading,
    createChat,
    selectChat,
    deleteChat,
    sendMessage
  } = useChat();

  function toggleSidebar() {
    setIsSidebarOpen((previous) => !previous);
  }

  function closeSidebar() {
    setIsSidebarOpen(false);
  }

  function openSidebar() {
    setIsSidebarOpen(true);
  }

  function closeSidebarOnMobile() {
    if (window.innerWidth <= 768) {
      setIsSidebarOpen(false);
    }
  }

  function handleNewChat() {
    createChat();
    closeSidebarOnMobile();
  }

  function handleSelectChat(chatId) {
    selectChat(chatId);
    closeSidebarOnMobile();
  }

  function handleDeleteChat(chatId) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this conversation?"
    );

    if (confirmed) {
      deleteChat(chatId);
    }
  }

  return (
    <div className="dashboard">

      {isSidebarOpen && (
        <button
          className="sidebar-overlay"
          onClick={closeSidebar}
          aria-label="Close sidebar"
        />
      )}

      <div id="app-sidebar">

        <Sidebar
          isOpen={isSidebarOpen}
          onClose={closeSidebar}
          conversations={conversations}
          activeChatId={activeChatId}
          onNewChat={handleNewChat}
          onSelectChat={handleSelectChat}
          onDeleteChat={handleDeleteChat}
          selectedFile={selectedFile}
          onFileSelect={handleFileSelect}
          uploadedDocument={uploadedDocument}
          isUploading={isUploading}
          uploadProgress={uploadProgress}
          uploadError={uploadError}
          backendStatus={backendStatus}
          databaseStatus={databaseStatus}
        />

      </div>

      <main className="main-workspace">

        <Header
          onToggleSidebar={toggleSidebar}
          isSidebarOpen={isSidebarOpen}
          activeChat={activeChat}
          theme={theme}
          onToggleTheme={toggleTheme}
        />

        <ChatWindow
          activeChat={activeChat}
          selectedFile={selectedFile}
          uploadedDocument={uploadedDocument}
          onOpenSidebar={openSidebar}
          onSendMessage={sendMessage}
          isLoading={isLoading}
          backendStatus={backendStatus}
        />

      </main>

    </div>
  );
}

export default ChatPage;
