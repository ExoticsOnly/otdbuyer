'use client';


import { useState, useEffect, useRef, useCallback } from 'react';
import { Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import Image from 'next/image';


interface ChatWindowClientProps {
  conversation: any;
  onMessageSent?: () => void;
  currentUserId?: string;
}


export default function ChatWindowClient({ 
  conversation, 
  onMessageSent,
  currentUserId
}: ChatWindowClientProps) {
  const [messages, setMessages] = useState(conversation.messages || []);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isPolling, setIsPolling] = useState(true);
  const previousMessageCountRef = useRef(messages.length); // 🆕 Track previous count



useEffect(() => {
  console.log('[ChatWindow] Conversation ID changed, updating messages');
  setMessages(conversation.messages || []);
  previousMessageCountRef.current = conversation.messages?.length || 0;
}, [conversation.id]); // 🆕 CHANGED: Only depend on conversation.id, not conversation.messages



  // 🆕 Poll for new messages every 5 seconds when chat is open
  useEffect(() => {
    if (!conversation?.id || !isPolling) return;


    const pollMessages = async () => {
      try {
        console.log('[ChatWindow] Polling for new messages...');
        const response = await fetch(`/api/conversations/${conversation.id}/messages`, {
          cache: 'no-store'
        });


        if (response.ok) {
          const data = await response.json();
          // 🆕 Only update if there are actually NEW messages
          if (data.messages && data.messages.length > previousMessageCountRef.current) {
            console.log('[ChatWindow] New messages detected:', data.messages.length);
            setMessages(data.messages);
            previousMessageCountRef.current = data.messages.length; // 🆕 Update ref
            scrollToBottom();
          }
        }
      } catch (error) {
        console.error('[ChatWindow] Error polling messages:', error);
      }
    };


    // Poll immediately and then every 5 seconds
    const interval = setInterval(pollMessages, 5000); // 🆕 Removed initial call


    return () => clearInterval(interval);
  }, [conversation?.id, isPolling]); // 🆕 Removed messages.length dependency


  // 🆕 Only scroll on initial mount or when user sends a message
  useEffect(() => {
    // Scroll to bottom only on initial load
    if (messages.length > 0 && previousMessageCountRef.current === 0) {
      scrollToBottom();
      previousMessageCountRef.current = messages.length;
    }
  }, []); // 🆕 Empty dependency array - only run once on mount


  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };


const handleSend = async () => {
  if (!newMessage.trim() || sending) return;

  try {
    setSending(true);
    console.log('[ChatWindow] Sending message...');
    
    const response = await fetch('/api/conversations/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        conversationId: conversation.id,
        content: newMessage.trim()
      })
    });

    if (response.ok) {
      const sentMessage = await response.json();
      console.log('[ChatWindow] Message sent successfully');
      
      // Add the new message optimistically
      setMessages((prev: any) => {
        const updated = [...prev, sentMessage];
        previousMessageCountRef.current = updated.length;
        return updated;
      });
      setNewMessage('');
      
      // 🆕 REMOVED: Don't notify parent to refresh - let polling handle it
      // onMessageSent?.(); // ❌ Comment this out
      
      // Scroll to bottom after sending
      setTimeout(scrollToBottom, 100);
    }
  } catch (error) {
    console.error('[ChatWindow] Error sending message:', error);
  } finally {
    setSending(false);
  }
};


  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };


  const otherUser = conversation.buyerId === currentUserId 
    ? conversation.dealer 
    : conversation.buyer;


  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-[#E5E7EB] dark:border-[#424242] bg-white dark:bg-[#282828]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center overflow-hidden">
            {otherUser.image ? (
              <Image 
                src={otherUser.image} 
                alt={otherUser.name || ''} 
                width={40}
                height={40}
                className="w-full h-full object-cover" 
              />
            ) : (
              <span className="text-sm font-semibold text-white">
                {otherUser.name?.[0]?.toUpperCase() || otherUser.email?.[0]?.toUpperCase() || '?'}
              </span>
            )}
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
              {otherUser.name || otherUser.email}
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {conversation.listing.year} {conversation.listing.make} {conversation.listing.model}
            </p>
          </div>
        </div>
      </div>


      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-[#1a1a1a]">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              No messages yet. Start the conversation!
            </p>
          </div>
        ) : (
          messages.map((message: any) => {
            const isSender = message.senderId === currentUserId;
            
            return (
              <div
                key={message.id}
                className={`flex ${isSender ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[70%] rounded-2xl px-4 py-2 ${
                    isSender
                      ? 'bg-blue-500 text-white'
                      : 'bg-white dark:bg-[#282828] text-gray-900 dark:text-white border border-[#E5E7EB] dark:border-[#424242]'
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap break-words">
                    {message.content}
                  </p>
                  <p className={`text-xs mt-1 ${
                    isSender ? 'text-blue-100' : 'text-gray-500 dark:text-gray-400'
                  }`}>
                    {new Date(message.createdAt).toLocaleTimeString('en-US', {
                      hour: 'numeric',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>


      {/* Input */}
      <div className="p-4 border-t border-[#E5E7EB] dark:border-[#424242] bg-white dark:bg-[#282828]">
        <div className="flex gap-2">
          <Textarea
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type a message..."
            className="flex-1 min-h-[44px] max-h-[120px] resize-none rounded-xl"
            disabled={sending}
          />
          <Button
            onClick={handleSend}
            disabled={!newMessage.trim() || sending}
            className="h-11 px-4 bg-blue-500 hover:bg-blue-600 text-white rounded-xl"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
