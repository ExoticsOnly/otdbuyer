"use client";

import { useEffect, useRef, useState } from "react";
import { Send, Paperclip, Smile } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { getConversationMessages, sendMessage } from "@/app/actions/conversations";
import { useSession } from "next-auth/react";

interface ChatWindowProps {
  conversation: any;
  onMessageSent?: () => void;
}

export default function ChatWindowClient({ conversation, onMessageSent }: ChatWindowProps) {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastMessageIdRef = useRef<string | null>(null);
  const { data: session } = useSession();

  const isBuyer = conversation.buyerId === session?.user?.id;
  const otherUser = isBuyer ? conversation.dealer : conversation.buyer;
  const role = isBuyer ? 'Seller' : 'Buyer';

  // Fetch messages initially
  useEffect(() => {
    fetchMessages();
  }, [conversation.id]);

  // Optimized polling with lastMessageId tracking
  useEffect(() => {
    const poll = async () => {
      try {
        const { data: newMessages } = await getConversationMessages(conversation.id);

        // Only update if messages actually changed
        const lastMessageId = newMessages[newMessages.length - 1]?.id;
        if (lastMessageId !== lastMessageIdRef.current) {
          setMessages(newMessages);
          lastMessageIdRef.current = lastMessageId;
        }
      } catch (error) {
        console.error('Polling error:', error);
      }
    };

    // Initial poll
    poll();

    // Set up interval - increased to 5 seconds to reduce load
    pollingIntervalRef.current = setInterval(poll, 5000);

    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, [conversation.id]);

  // Stop polling when tab is not visible
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        // Stop polling when tab is hidden
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current);
          pollingIntervalRef.current = null;
        }
      } else {
        // Resume polling when tab is visible
        if (!pollingIntervalRef.current) {
          const poll = async () => {
            try {
              const { data: newMessages } = await getConversationMessages(conversation.id);
              const lastMessageId = newMessages[newMessages.length - 1]?.id;
              if (lastMessageId !== lastMessageIdRef.current) {
                setMessages(newMessages);
                lastMessageIdRef.current = lastMessageId;
              }
            } catch (error) {
              console.error('Polling error:', error);
            }
          };

          poll(); // Immediate fetch when becoming visible
          pollingIntervalRef.current = setInterval(poll, 5000);
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [conversation.id]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const fetchMessages = async () => {
    try {
      const { data } = await getConversationMessages(conversation.id);
      setMessages(data);
      lastMessageIdRef.current = data[data.length - 1]?.id || null;
    } catch (error) {
      console.error('Failed to fetch messages:', error);
    }
  };

  const handleSend = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('conversationId', conversation.id);
      formData.append('message', input);

      await sendMessage(formData);
      setInput("");

      // Immediate fetch after sending
      await fetchMessages();
      onMessageSent?.();
    } catch (error) {
      console.error("Failed to send message:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const vehicleInfo = `${conversation.listing.year} ${conversation.listing.make} ${conversation.listing.model}`;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b dark:border-[#424242]">
        <div className="flex items-center">
          {conversation.listing.thumbnail && (
            <img
              src={conversation.listing.thumbnail}
              alt={vehicleInfo}
              className="w-12 h-12 rounded object-cover mr-3"
            />
          )}
          <div>
            <h3 className="font-medium dark:text-white">{vehicleInfo}</h3>
            <div className="flex items-center gap-2">
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {role}: {otherUser.name || otherUser.email?.split('@')[0]}
              </p>
              {conversation.listing.otdPrice && (
                <>
                  <span className="text-xs text-gray-400">•</span>
                  <p className="text-xs font-medium text-green-600 dark:text-green-400">
                    ${conversation.listing.otdPrice.toLocaleString()}
                  </p>
                </>
              )}
            </div>
          </div>
        </div>

        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${isBuyer
            ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
            : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
          }`}>
          {isBuyer ? '🛒 You\'re Buying' : '💰 You\'re Selling'}
        </span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">
            No messages yet. Start the conversation!
          </div>
        ) : (
          messages.map((message) => {
            const isCurrentUser = message.senderId === session?.user?.id;
            const displayName = message.sender.email?.split('@')[0]?.toLowerCase() || 'User';

            return (
              <div
                key={message.id}
                className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isCurrentUser && (
                  <div className="w-10 h-10 rounded-full bg-[#EEF2FF] flex items-center justify-center mr-2 flex-shrink-0">
                    <span className="text-sm font-bold text-[#008CFF]">
                      {displayName.substring(0, 2).toUpperCase()}
                    </span>
                  </div>
                )}

                <div className={`flex flex-col max-w-md ${isCurrentUser ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`px-4 py-3 rounded-2xl ${isCurrentUser
                        ? 'bg-[#008CFF] text-white rounded-br-none'
                        : 'bg-[#F7F7F7] dark:bg-[#3a3a3a] text-[#737373] dark:text-white rounded-bl-none'
                      }`}
                  >
                    <p className="text-sm font-medium">{message.content}</p>
                  </div>
                  <span className="text-xs text-[#B1B1B1] mt-1">
                    {new Date(message.createdAt).toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>

                {isCurrentUser && (
                  <div className="w-10 h-10 rounded-full bg-[#A6C4FF] ml-2 flex-shrink-0 overflow-hidden">
                    {session?.user?.image ? (
                      <img
                        src={session.user.image}
                        alt="You"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-sm font-bold text-white">
                        {session?.user?.name?.substring(0, 2).toUpperCase() || 'ME'}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-6 bg-white dark:bg-[#282828] border-t dark:border-[#424242]">
        <form onSubmit={handleSend}>
          <div className="flex items-center gap-3 p-4 border border-[#E2E8F0] dark:border-[#424242] rounded-3xl shadow-sm">

            <Textarea
              placeholder="Type your message..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend(e as any);
                }
              }}
              className="flex-1 border-none resize-none focus:outline-none focus-visible:ring-0 text-[#475569] dark:text-white dark:bg-[#282828] max-h-32 min-h-[32px] py-1"
              rows={1}
            />

            <div className="flex gap-2">
              <Button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="rounded-full bg-[#008CFF] hover:bg-[#0070CC] text-white px-5 h-10"
              >
                {isLoading ? "Sending..." : "Send"}
                <Send className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </form>
      </div>

    </div>
  );
}
