'use client';

import Image from 'next/image';

interface ConversationListClientProps {
  conversations: any[];
  selectedId?: string;
  onSelect: (conversation: any) => void;
  currentUserId?: string;
  unreadCount?: Record<string, number>;
}

export default function ConversationListClient({
  conversations,
  selectedId,
  onSelect,
  currentUserId,
  unreadCount = {}
}: ConversationListClientProps) {
  if (conversations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6 text-center">
        <svg
          className="w-16 h-16 mb-4 text-gray-300 dark:text-gray-600"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
          />
        </svg>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          No conversations yet
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-y-auto flex-1">
      {conversations.map((conv) => {
        const unread = unreadCount[conv.id] || 0;
        const isSelected = conv.id === selectedId;
        const otherUser = conv.buyerId === currentUserId ? conv.dealer : conv.buyer;
        const lastMessage = conv.messages?.[0];

        return (
          <button
            key={conv.id}
            onClick={() => onSelect(conv)}
            className={`w-full p-4 border-b border-[#E5E7EB] dark:border-[#424242] hover:bg-gray-50 dark:hover:bg-[#333333] transition-colors text-left ${
              isSelected ? 'bg-blue-50 dark:bg-blue-900/20 border-l-4 border-l-blue-500' : ''
            } ${unread > 0 ? 'bg-blue-50/30 dark:bg-blue-900/10' : ''}`}
          >
            <div className="flex items-start gap-3">
              {/* Avatar */}
              <div className="relative flex-shrink-0">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center overflow-hidden">
                  {otherUser.image ? (
                    <Image 
                      src={otherUser.image} 
                      alt={otherUser.name || ''} 
                      width={48}
                      height={48}
                      className="w-full h-full object-cover" 
                    />
                  ) : (
                    <span className="text-lg font-semibold text-white">
                      {otherUser.name?.[0]?.toUpperCase() || otherUser.email?.[0]?.toUpperCase() || '?'}
                    </span>
                  )}
                </div>
                {unread > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1.5 bg-red-500 rounded-full flex items-center justify-center text-xs text-white font-semibold">
                    {unread > 99 ? '99+' : unread}
                  </span>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h3 className={`text-sm truncate ${
                    unread > 0 
                      ? 'font-bold text-gray-900 dark:text-white' 
                      : 'font-semibold text-gray-700 dark:text-gray-300'
                  }`}>
                    {otherUser.name || otherUser.email}
                  </h3>
                  <span className="text-xs text-gray-500 dark:text-gray-400 ml-2 flex-shrink-0">
                    {formatTime(conv.updatedAt)}
                  </span>
                </div>
                
                <p className="text-xs text-gray-600 dark:text-gray-400 truncate mb-1">
                  {conv.listing.year} {conv.listing.make} {conv.listing.model}
                </p>
                
                {lastMessage && (
                  <p className={`text-sm truncate ${
                    unread > 0 
                      ? 'font-semibold text-gray-900 dark:text-white' 
                      : 'text-gray-500 dark:text-gray-400'
                  }`}>
                    {lastMessage.senderId === currentUserId && (
                      <span className="text-gray-500 dark:text-gray-400">You: </span>
                    )}
                    {lastMessage.content}
                  </p>
                )}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}

function formatTime(date: string | Date): string {
  const d = new Date(date);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  
  return d.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric' 
  });
}
