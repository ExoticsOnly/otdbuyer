"use client";

import { useState, useEffect, useRef } from "react";
import { Send, X, Loader2 } from "lucide-react";
import Image from "next/image";

type Message = {
  id: string;
  content: string;
  senderId: string;
  createdAt: string | Date;
  sender: {
    id: string;
    name: string;
    email: string;
    image?: string;
  };
};

type DirectChatModalProps = {
  conversation: any;
  isOpen: boolean;
  onClose: () => void;
  anonymousUserId?: string;
  isAnonymous: boolean;
};

// 🆕 Safe date formatting helper
function formatMessageTime(date: string | Date | undefined | null): string {
  if (!date) {
    console.warn('[Chat] No date provided for message');
    return 'Just now';
  }

  try {
    const d = new Date(date);
    
    // Check if date is valid
    if (isNaN(d.getTime())) {
      console.error('[Chat] Invalid date:', date);
      return 'Just now';
    }

    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    // If less than 1 minute ago
    if (diffMins < 1) {
      return 'Just now';
    }

    // If less than 60 minutes ago
    if (diffMins < 60) {
      return `${diffMins}m ago`;
    }

    // Otherwise show time
    return d.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  } catch (error) {
    console.error('[Chat] Error formatting date:', error, 'Date value:', date);
    return 'Just now';
  }
}

export default function DirectChatModal({
  conversation,
  isOpen,
  onClose,
  anonymousUserId,
  isAnonymous
}: DirectChatModalProps) {
  const [messages, setMessages] = useState<Message[]>(conversation.messages || []);
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Store anonymous user ID in localStorage for session persistence
  useEffect(() => {
    if (isAnonymous && anonymousUserId) {
      localStorage.setItem(`anonymous_user_${conversation.listing.id}`, anonymousUserId);
    }
  }, [isAnonymous, anonymousUserId, conversation.listing.id]);

  // Fetch messages on mount and poll for updates
  useEffect(() => {
    if (!isOpen || !conversation?.id) return;

    // Initial fetch
    fetchMessages();

    // Poll for new messages every 3 seconds
    const interval = setInterval(() => {
      fetchMessages();
    }, 3000);

    return () => clearInterval(interval);
  }, [isOpen, conversation?.id, isAnonymous, anonymousUserId]);

  const fetchMessages = async () => {
    try {
      const url = isAnonymous && anonymousUserId
        ? `/api/conversations/${conversation.id}/messages?anonymousUserId=${anonymousUserId}`
        : `/api/conversations/${conversation.id}/messages`;

      const response = await fetch(url, {
        headers: {
          'Cache-Control': 'no-cache',
          ...(isAnonymous && anonymousUserId && {
            'x-anonymous-user-id': anonymousUserId
          })
        }
      });

      if (response.ok) {
        const data = await response.json();
        
        console.log('[Chat] Fetched messages:', data.messages?.length);
        
        // 🆕 Validate and log messages
        if (data.messages) {
          const validatedMessages = data.messages.map((msg: Message) => {
            if (!msg.createdAt) {
              console.warn('[Chat] Message missing createdAt:', msg.id);
            }
            return msg;
          });
          
          setMessages(validatedMessages);
        }
      } else if (response.status === 401) {
        console.error('[Chat] Unauthorized - session may have expired');
      } else {
        console.error('[Chat] Failed to fetch messages:', response.status);
      }
    } catch (error) {
      console.error('[Chat] Error fetching messages:', error);
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSend = async () => {
    if (!newMessage.trim() || sending) return;

    try {
      setSending(true);

      const endpoint = isAnonymous
        ? "/api/conversations/send-anonymous"
        : "/api/conversations/send";

      const body = isAnonymous
        ? {
            conversationId: conversation.id,
            content: newMessage.trim(),
            anonymousUserId
          }
        : {
            conversationId: conversation.id,
            content: newMessage.trim()
          };

      console.log('[Chat] Sending message to:', endpoint);

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });

      if (response.ok) {
        const data = await response.json();
        console.log('[Chat] Message sent successfully:', data);
        
        // 🆕 Add the new message with current timestamp if not provided
        const sentMessage = data.message || data;
        if (!sentMessage.createdAt) {
          sentMessage.createdAt = new Date().toISOString();
        }
        
        setMessages((prev) => [...prev, sentMessage]);
        setNewMessage("");
        
        // Refresh messages to get updated list
        setTimeout(() => {
          fetchMessages();
          scrollToBottom();
        }, 500);
      } else {
        const error = await response.json();
        console.error('[Chat] Failed to send message:', error);
        alert(error.error || "Failed to send message. Please try again.");
      }
    } catch (error) {
      console.error('[Chat] Error sending message:', error);
      alert("Failed to send message. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!isOpen) return null;

  const currentUserId = isAnonymous ? anonymousUserId : conversation.buyer.id;
  const dealer = conversation.dealer;

  return (
    <div className="fixed bottom-24 right-[430px] z-40 flex h-[600px] w-[380px] flex-col rounded-3xl border border-gray-200 bg-white shadow-2xl transition-all duration-300 dark:border-gray-700 dark:bg-background">
      {/* Header */}
      <div className="flex items-center justify-between rounded-t-3xl bg-white p-4 border-b dark:bg-background dark:border-gray-700">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-400 to-blue-600 text-white font-semibold overflow-hidden">
              {dealer.image ? (
                <Image
                  src={dealer.image}
                  alt={dealer.name || ""}
                  width={40}
                  height={40}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-sm">
                  {dealer.name?.[0]?.toUpperCase() ||
                    dealer.email?.[0]?.toUpperCase() ||
                    "D"}
                </span>
              )}
            </div>
            <div className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-green-500" />
          </div>
          <div>
            <h3 className="font-semibold text-sm text-gray-900 dark:text-white">
              {dealer.name || dealer.email}
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {conversation.listing.year} {conversation.listing.make}{" "}
              {conversation.listing.model}
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-gray-700 focus:outline-none dark:text-gray-400"
          aria-label="Close chat"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-4 overflow-y-auto p-4 bg-[#F5F5F7] dark:bg-[#1a1a1a]">
        {isAnonymous && messages.length === 0 && (
          <div className="rounded-2xl bg-blue-50 dark:bg-blue-900/20 p-4 mb-4">
            <p className="text-sm text-blue-800 dark:text-blue-200">
              🕵️ You&apos;re chatting anonymously. The dealer can see your messages
              but not your personal information.
            </p>
          </div>
        )}

        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Start the conversation with the dealer!
            </p>
          </div>
        ) : (
          messages.map((message) => {
            const isSender = message.senderId === currentUserId;

            return (
              <div
                key={message.id}
                className={`flex ${isSender ? "justify-end" : "justify-start"}`}
              >
                <div className={`max-w-[80%]`}>
                  <div
                    className={`rounded-2xl px-4 py-2 ${
                      isSender
                        ? "bg-[#008CFF] text-white rounded-br-sm"
                        : "bg-white text-gray-900 rounded-bl-sm dark:bg-[#191919] dark:text-white"
                    }`}
                  >
                    <p className="text-sm whitespace-pre-line break-words">
                      {message.content}
                    </p>
                  </div>
                  <p
                    className={`mt-1 text-xs text-gray-500 dark:text-gray-400 ${
                      isSender ? "text-right" : "text-left"
                    }`}
                  >
                    {formatMessageTime(message.createdAt)}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="rounded-b-3xl bg-white p-4 dark:bg-background border-t dark:border-gray-700">
        <div className="flex items-center gap-2 rounded-full bg-gray-100 px-2 py-2 dark:bg-[#191919]">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Message the dealer..."
            className="flex-1 bg-transparent pl-4 text-sm text-gray-900 placeholder-gray-500 focus:outline-none dark:text-white dark:placeholder-gray-400"
            disabled={sending}
          />
          <button
            onClick={handleSend}
            disabled={!newMessage.trim() || sending}
            className="rounded-full bg-[#008CFF] p-2 text-white hover:bg-[#0077dd] focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            aria-label="Send message"
          >
            {sending ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Send className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
