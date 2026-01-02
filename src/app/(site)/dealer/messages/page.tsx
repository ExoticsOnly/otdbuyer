"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SortAsc, Bell } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { getAllConversations } from "@/app/actions/conversations";
import ConversationListClient from "@/components/Messages/ConversationListClient";
import ChatWindowClient from "@/components/Messages/ChatWindowClient";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CircularCheckbox } from "@/components/ui/circular-checkbox";
import { useSession } from "next-auth/react";
import { useMessageNotifications } from "@/hooks/useMessageNotifications";
import { NotificationBadge } from "@/components/Messages/NotificationBadge";

const sortOptions = [
  { type: { updatedAt: 'desc' }, value: 'Most Recent' },
  { type: { updatedAt: 'asc' }, value: 'Oldest First' },
];

const Messages = () => {
  const [conversations, setConversations] = useState<any[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<Record<string, string>>({ updatedAt: 'desc' });
  const [filter, setFilter] = useState<'all' | 'buying' | 'selling'>('all');
  const searchParams = useSearchParams();
  const { data: session } = useSession();
  
  // 🔔 Use notification hook
  const { unreadCount, markAsRead, refresh } = useMessageNotifications();

  // 🆕 Fetch conversations on mount
  useEffect(() => {
    fetchConversations();
  }, []);

  // 🆕 Poll for conversations every 30 seconds
  useEffect(() => {
    if (!session?.user) return;

    const interval = setInterval(() => {
      console.log('[Messages] Polling for conversation updates...');
      fetchConversations();
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, [session?.user]);

  // 🆕 Refresh conversations when unread count changes
  useEffect(() => {
    // If unread count changes, fetch latest conversations
    if (unreadCount.total > 0) {
      console.log('[Messages] Unread count changed, refreshing conversations...');
      fetchConversations();
    }
  }, [unreadCount.total]);

  useEffect(() => {
    // Auto-select conversation from URL
    const conversationId = searchParams?.get('conversation');
    if (conversationId && conversations.length > 0) {
      const conv = conversations.find((c: any) => c.id === conversationId);
      if (conv) {
        setSelectedConversation(conv);
        // Mark as read when opening conversation
        markAsRead(conversationId);
      }
    }
  }, [searchParams, conversations, markAsRead]);

  // Mark as read when selecting conversation
  const handleSelectConversation = (conv: any) => {
    setSelectedConversation(conv);
    if (conv?.id) {
      markAsRead(conv.id);
    }
  };

  const fetchConversations = async () => {
    try {
      console.log('[Messages] Fetching conversations...');
      const { data } = await getAllConversations();
      console.log('[Messages] Fetched conversations:', data?.length || 0);
      setConversations(data || []);
      
      // Update selected conversation if it exists in the new list
      if (selectedConversation) {
        const updatedConv = data?.find((c: any) => c.id === selectedConversation.id);
        if (updatedConv) {
          setSelectedConversation(updatedConv);
        }
      }
    } catch (error) {
      console.error('[Messages] Failed to fetch conversations:', error);
    }
  };

  const handleMessageSent = async () => {
    console.log('[Messages] Message sent, refreshing...');
    await fetchConversations();
    await refresh(); // Refresh notification count
  };

  const filteredConversations = conversations
    .filter((conv) => {
      // Filter by buying/selling
      if (filter === 'buying' && conv.buyerId !== session?.user?.id) return false;
      if (filter === 'selling' && conv.dealerId !== session?.user?.id) return false;

      // Search filter
      const searchLower = search.toLowerCase();
      const listingText = `${conv.listing.year} ${conv.listing.make} ${conv.listing.model}`.toLowerCase();
      const buyerName = (conv.buyer.name || conv.buyer.email || '').toLowerCase();
      const dealerName = (conv.dealer.name || conv.dealer.email || '').toLowerCase();
      
      return listingText.includes(searchLower) || 
             buyerName.includes(searchLower) || 
             dealerName.includes(searchLower);
    })
    .sort((a, b) => {
      if (sortBy.updatedAt === 'desc') {
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      }
      return new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
    });

  // Count conversations by type
  const buyingCount = conversations.filter(c => c.buyerId === session?.user?.id).length;
  const sellingCount = conversations.filter(c => c.dealerId === session?.user?.id).length;

  return (
    <div className="space-y-4 mt-6">
      {/* Header bar */}
      <Card className="border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden dark:bg-[#282828] dark:border-[#424242]">
        <CardContent className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 pt-4 pb-4">
          {/* Search */}
          <div className="relative w-full sm:flex-1 sm:max-w-md">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF] dark:text-[#BBBEC9]" />
            <Input
              placeholder="Search conversations..."
              className="pl-11 h-11 rounded-none bg-[#F9FAFB] border border-[#E5E7EB] text-sm dark:bg-[#282828] dark:border-[#737373] dark:text-white dark:placeholder:text-[#B1B1B1]"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2">
            {/* 🔔 Notification Badge */}
            {unreadCount.total > 0 && (
              <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <Bell className="h-4 w-4 text-blue-600 dark:text-blue-400 animate-pulse" />
                <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                  {unreadCount.total} new {unreadCount.total === 1 ? 'message' : 'messages'}
                </span>
              </div>
            )}

            {/* Filter Tabs */}
            <div className="flex gap-1 bg-[#F9FAFB] dark:bg-[#333333] p-1 rounded-lg">
              <Button
                variant={filter === 'all' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setFilter('all')}
                className={`h-9 px-4 text-xs font-medium text-black dark:text-white relative ${
                  filter === 'all' 
                    ? 'bg-white dark:bg-[#424242] shadow-sm' 
                    : 'hover:bg-white/50 dark:hover:bg-[#424242]/50'
                }`}
              >
                All ({conversations.length})
                {filter === 'all' && unreadCount.total > 0 && (
                  <NotificationBadge 
                    count={unreadCount.total} 
                    className="absolute -top-2 -right-2"
                  />
                )}
              </Button>
              <Button
                variant={filter === 'buying' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setFilter('buying')}
                className={`h-9 px-4 text-xs font-medium ${
                  filter === 'buying' 
                    ? 'bg-white dark:bg-[#424242] shadow-sm' 
                    : 'hover:bg-white/50 dark:hover:bg-[#424242]/50'
                }`}
              >
                Buying ({buyingCount})
              </Button>
              <Button
                variant={filter === 'selling' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setFilter('selling')}
                className={`h-9 px-4 text-xs font-medium ${
                  filter === 'selling' 
                    ? 'bg-white dark:bg-[#424242] shadow-sm' 
                    : 'hover:bg-white/50 dark:hover:bg-[#424242]/50'
                }`}
              >
                Selling ({sellingCount})
              </Button>
            </div>

            {/* Sort */}
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="h-11 rounded-none border border-[#E5E7EB] bg-white text-sm font-medium text-[#4B5563] px-3 sm:px-4 flex items-center gap-2 dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a]"
                >
                  <SortAsc className="h-4 w-4 text-[#9CA3AF]" />
                  <span className="hidden sm:inline">Sort By</span>
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-64 rounded-none border border-[#E5E7EB] shadow-md dark:bg-[#282828] dark:border-[#424242]">
                <div className="space-y-4">
                  <h4 className="font-medium text-sm text-[#111827] dark:text-white">Sort by</h4>
                  <div className="space-y-2">
                    {sortOptions.map(({ type, value }) => (
                      <div key={value} className="flex items-center space-x-2">
                        <CircularCheckbox
                          id={value}
                          checked={sortBy[Object.keys(type)[0]] === Object.values(type)[0]}
                          onCheckedChange={(checked: any) => {
                            if (checked) {
                              setSortBy(type);
                            }
                          }}
                        />
                        <label
                          htmlFor={value}
                          className="text-sm font-normal cursor-pointer text-[#4B5563] dark:text-[#B1B1B1]"
                        >
                          {value}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </CardContent>
      </Card>

      {/* Messages Layout */}
      <Card className="border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden dark:bg-[#282828] dark:border-[#424242]">
        <CardContent className="p-0">
          <div className="flex h-[calc(100vh-200px)]">
            {/* Left Sidebar - Conversation List */}
            <div className="w-[333px] flex flex-col bg-white dark:bg-[#282828] border-r dark:border-[#424242]">
              <div className="p-4 border-b dark:border-[#424242]">
                <h2 className="text-xl font-semibold dark:text-white">Messages</h2>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {filter === 'buying' && 'Vehicles you\'re interested in'}
                  {filter === 'selling' && 'Your listings'}
                  {filter === 'all' && 'All conversations'}
                </p>
              </div>

              <ConversationListClient
                conversations={filteredConversations}
                selectedId={selectedConversation?.id}
                onSelect={handleSelectConversation}
                currentUserId={session?.user?.id}
                unreadCount={unreadCount.byConversation}
              />
            </div>

            {/* Right Side - Chat Window */}
            <div className="flex-1">
              {selectedConversation ? (
                <ChatWindowClient
                  conversation={selectedConversation}
                  onMessageSent={handleMessageSent}
                  currentUserId={session?.user?.id}
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400">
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
                  <p className="text-sm">Select a conversation to start messaging</p>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Messages;
