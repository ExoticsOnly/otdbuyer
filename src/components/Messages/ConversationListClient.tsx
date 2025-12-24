"use client";

import { formatDistanceToNow } from "date-fns";
import { useSession } from "next-auth/react";

interface ConversationListProps {
  conversations: any[];
  selectedId?: string;
  onSelect: (conversation: any) => void;
  currentUserId?: string;
}

export default function ConversationListClient({
  conversations,
  selectedId,
  onSelect,
  currentUserId
}: ConversationListProps) {

  const { data: session } = useSession();

  console.log("conv", conversations);

  if (conversations.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <p className="text-xs text-gray-500 dark:text-gray-400">No conversations yet</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      {conversations.map((conv) => {
        const lastMessage = conv.messages[0];
        const vehicleInfo = `${conv.listing.year} ${conv.listing.make} ${conv.listing.model}`;

        // Determine if current user is buyer or seller
        const isBuyer = conv.buyerId === currentUserId;
        const otherUser = isBuyer ? conv.dealer : conv.buyer;
        const role = isBuyer ? 'Buying from' : 'Selling to';

        return (
          <div
            key={conv.id}
            onClick={() => onSelect(conv)}
            className={`flex items-start p-3 border-b dark:border-[#424242] cursor-pointer hover:bg-gray-50 dark:hover:bg-[#2e2e2e] transition ${selectedId === conv.id ? 'bg-blue-50 dark:bg-[#1e3a5f] border-l-2 border-l-blue-500' : ''
              }`}
          >
            {conv.listing.images && conv.listing.images.length > 0 ? (
              <img
                src={conv.listing.images[0]}
                alt={vehicleInfo}
                className="w-14 h-14 rounded-lg object-cover mr-3 flex-shrink-0"
              />
            ) : (
              <div className="w-14 h-14 rounded-lg bg-gray-200 dark:bg-gray-700 mr-3 flex-shrink-0 flex items-center justify-center">
                <svg className="w-7 h-7 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
            )}

            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-start mb-0.5">
                <div className="flex-1">
                  <h3 className="font-medium text-xs truncate dark:text-white">
                    {vehicleInfo}
                  </h3>
                  <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5">
                    {role}: {otherUser.name || otherUser.email?.split('@')[0]}
                  </p>
                </div>
                {lastMessage && (
                  <span className="text-[10px] text-gray-500 dark:text-gray-400 ml-2 flex-shrink-0">
                    {formatDistanceToNow(new Date(lastMessage.createdAt), { addSuffix: true })}
                  </span>
                )}
              </div>

              {lastMessage && (
                <div className="flex items-center gap-1 mt-1">
                  {lastMessage.senderId === currentUserId && (
                    <span className="text-[10px] text-gray-500 dark:text-gray-400">You:</span>
                  )}
                  <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                    {lastMessage.content}
                  </p>
                </div>
              )}

              {/* Compact Badge */}
              <div className="mt-1.5">
                <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium ${isBuyer
                    ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                    : 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                  }`}>
                  {isBuyer ? '🛒 Buying' : '💰 Selling'}
                </span>
              </div>
            </div>
          </div>
        );

      })}
    </div>
  );
}
