"use client";

import { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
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
        const lastMessageId = newMessages[newMessages.length - 1]?.id;
        if (lastMessageId !== lastMessageIdRef.current) {
          setMessages(newMessages);
          lastMessageIdRef.current = lastMessageId;
        }
      } catch (error) {
        console.error('Polling error:', error);
      }
    };

    poll();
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
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current);
          pollingIntervalRef.current = null;
        }
      } else {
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

          poll();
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
      {/* Compact Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b dark:border-[#424242] bg-white dark:bg-[#282828]">
        <div className="flex items-center flex-1 min-w-0 gap-3">
          {conversation.listing.images?.length > 0 && (
            <img
              src={conversation.listing.images[0]}
              alt={vehicleInfo}
              className="w-14 h-14 rounded-lg object-cover flex-shrink-0"
            />
          )}

          {/* Text container */}
          <div className="min-w-0">
            <h3 className="font-semibold text-lg dark:text-white truncate">
              {vehicleInfo}
            </h3>

            <div className="flex items-center gap-1.5 leading-none">
              <p className="text-[10px] leading-none text-gray-500 dark:text-gray-400 truncate">
                {role}: {otherUser.name || otherUser.email?.split("@")[0]}
              </p>

              {conversation.listing.otdPrice && (
                <>
                  <span className="text-[10px] leading-none text-gray-400">•</span>
                  <p className="text-[10px] leading-none font-semibold text-green-600 dark:text-green-400">
                    ${conversation.listing.otdPrice.toLocaleString()}
                  </p>
                </>
              )}
            </div>

          </div>
        </div>

        <span
          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium ml-2 flex-shrink-0 ${isBuyer
            ? "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300"
            : "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300"
            }`}
        >
          {isBuyer ? "🛒 Buying" : "💰 Selling"}
        </span>
      </div>


      {/* Compact Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50 dark:bg-[#1a1a1a]">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">
            <p className="text-sm">No messages yet. Start the conversation!</p>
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
                  <div className="w-8 h-8 rounded-full bg-[#EEF2FF] flex items-center justify-center mr-2 flex-shrink-0">
                    <span className="text-xs font-bold text-[#008CFF]">
                      {displayName.substring(0, 2).toUpperCase()}
                    </span>
                  </div>
                )}

                <div className={`flex flex-col max-w-md ${isCurrentUser ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`px-3 py-2 rounded-2xl ${isCurrentUser
                      ? 'bg-[#008CFF] text-white rounded-br-none'
                      : 'bg-white dark:bg-[#2a2a2a] text-[#1a1a1a] dark:text-white rounded-bl-none shadow-sm'
                      }`}
                  >
                    <p className="text-xs leading-relaxed">{message.content}</p>
                  </div>
                  <span className="text-[10px] text-[#B1B1B1] mt-0.5">
                    {new Date(message.createdAt).toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>

                {isCurrentUser && (
                  <div className="w-8 h-8 rounded-full bg-[#A6C4FF] ml-2 flex-shrink-0 overflow-hidden">
                    {session?.user?.image ? (
                      <img
                        src={session.user.image}
                        alt="You"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs font-bold text-white">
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

      {/* Compact Input Area */}
      <div className="p-3 bg-white dark:bg-[#282828] border-t dark:border-[#424242]">
        <form onSubmit={handleSend}>
          <div className="flex items-center gap-2 px-3 py-2 border border-[#E2E8F0] dark:border-[#424242] rounded-2xl shadow-sm bg-white dark:bg-[#333333]">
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
              className="flex-1 border-none resize-none focus:outline-none focus-visible:ring-0 text-xs text-[#475569] dark:text-white dark:bg-[#333333] max-h-24 min-h-[28px] py-1 placeholder:text-gray-400"
              rows={1}
            />

            <Button
              type="submit"
              disabled={!input.trim() || isLoading}
              size="sm"
              className="rounded-full bg-[#008CFF] hover:bg-[#0070CC] text-white px-4 h-7 text-xs flex-shrink-0"
            >
              {isLoading ? "..." : "Send"}
              {!isLoading && <Send className="w-3 h-3 ml-1.5" />}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
