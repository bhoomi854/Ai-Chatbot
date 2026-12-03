
import { useState, useRef } from "react";
import { sendChatMessage } from "../services/chatService";

export function useChat() {
  const [conversations, setConversations] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [loadingChatIds, setLoadingChatIds] = useState([]);

  const pendingRequests = useRef(new Set());

  const activeChat =
    conversations.find(
      (chat) => chat.id === activeChatId
    ) || null;

  const isLoading = loadingChatIds.includes(activeChatId);

  function createChat() {
    const newChat = {
      id: crypto.randomUUID(),
      title: "New Conversation",
      createdAt: new Date().toISOString(),
      messages: []
    };

    setConversations((previous) => [
      newChat,
      ...previous
    ]);

    setActiveChatId(newChat.id);

    return newChat.id;
  }

  function selectChat(chatId) {
    setActiveChatId(chatId);
  }

  function deleteChat(chatId) {
    const remaining = conversations.filter(
      (chat) => chat.id !== chatId
    );

    setConversations(remaining);

    if (activeChatId === chatId) {
      setActiveChatId(remaining[0]?.id || null);
    }
  }

  function addMessage(chatId, message) {
    setConversations((previous) =>
      previous.map((chat) =>
        chat.id === chatId
          ? {
              ...chat,
              messages: [...chat.messages, message]
            }
          : chat
      )
    );
  }

  async function sendMessage(text) {
    const question = text.trim();

    if (!question || question.length > 2000) {
      return;
    }

    const chatId = activeChatId || createChat();

    if (pendingRequests.current.has(chatId)) {
      return;
    }

    pendingRequests.current.add(chatId);

    const userMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: question,
      createdAt: new Date().toISOString()
    };

    setConversations((previous) =>
      previous.map((chat) =>
        chat.id === chatId
          ? {
              ...chat,
              title:
                chat.messages.length === 0
                  ? question.slice(0, 35) +
                    (question.length > 35 ? "..." : "")
                  : chat.title,
              messages: [...chat.messages, userMessage]
            }
          : chat
      )
    );

    setLoadingChatIds((previous) => [
      ...previous,
      chatId
    ]);

    try {
      const answer = await sendChatMessage(question);

      const aiMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: answer,
        createdAt: new Date().toISOString()
      };

      addMessage(chatId, aiMessage);

    } catch (error) {
  addMessage(chatId, {
    id: crypto.randomUUID(),
    role: "assistant",
    content:
      error.message ||
      "Something went wrong. Please try again.",
    createdAt: new Date().toISOString(),
    isError: true
  });


    } finally {
      pendingRequests.current.delete(chatId);

      setLoadingChatIds((previous) =>
        previous.filter((id) => id !== chatId)
      );
    }
  }

  return {
    conversations,
    activeChatId,
    activeChat,
    isLoading,
    createChat,
    selectChat,
    deleteChat,
    sendMessage
  };
}
