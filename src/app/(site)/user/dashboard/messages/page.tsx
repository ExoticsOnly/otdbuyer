"use client";

import { Suspense, useEffect, useState, useCallback, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SortAsc, Bell, ArrowLeft } from "lucide-react";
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

// Main Messages Content Component
const MessagesContent = () => {
  const [conversations, setConversations] = useState<any[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<Record<string, string>>({ updatedAt: 'desc' });
  const [filter, setFilter] = useState<'all' | 'buying' | 'selling'>('all');
  const [showMobileChat, setShowMobileChat] = useState(false);
  const searchParams = useSearchParams();
  const { data: session } = useSession();
  
  const { unreadCount, markAsRead, refresh } = useMessageNotifications();
  
  const isInitialMount = useRef(true);
  const fetchCountRef = useRef(0);
  const lastFetchTime = useRef<number>(0);

  const fetchConversations = useCallback(async (source: string = 'unknown') => {
    const fetchId = ++fetchCountRef.current;
    const now = Date.now();
    
    // Prevent duplicate fetches within 500ms
    if (now - lastFetchTime.current < 500) {
      console.log(`[UserMessages #${fetchId}] ⏭️ Skipping fetch (too soon, source: ${source})`);
      return;
    }
    
    lastFetchTime.current = now;
    
    try {
      console.log(`[UserMessages #${fetchId}] 🔄 Fetching conversations (source: ${source})...`);
      
      const startTime = Date.now();
      const { data } = await getAllConversations();
      const duration = Date.now() - startTime;
      
      console.log(`[UserMessages #${fetchId}] ✅ Fetched ${data?.length || 0} conversations in ${duration}ms`);
      
      if (data && data.length > 0) {
        // Log first conversation's message for debugging
        if (data[0]?.messages?.[0]) {
          console.log(`[UserMessages #${fetchId}] 📨 Latest message:`, data[0].messages[0].content);
        }
        
        // Force new array reference
        setConversations([...data]);
        
        // Update selected conversation
        setSelectedConversation((prev: any) => {
          if (!prev) return null;
          const updated = data.find((c: any) => c.id === prev.id);
          return updated || prev;
        });
      }
    } catch (error) {
      console.error(`[UserMessages #${fetchId}] ❌ Failed:`, error);
    }
  }, []);

  // Initial fetch
  useEffect(() => {
    console.log('[UserMessages] 🚀 Component mounted');
    fetchConversations('mount');
    isInitialMount.current = false;
  }, [fetchConversations]);

  // Watch unread count with detailed logging
  useEffect(() => {
    if (isInitialMount.current) {
      console.log('[UserMessages] ⏩ Skipping unread count watch (initial mount)');
      return;
    }

    console.log('[UserMessages] 👀 Unread count changed:', {
      total: unreadCount.total,
      byConversation: unreadCount.byConversation
    });

    // Always fetch when unread count changes
    if (unreadCount.total > 0 || Object.keys(unreadCount.byConversation).length > 0) {
      console.log('[UserMessages] ⚡ TRIGGERING REFRESH due to unread count change');
      fetchConversations('unread-count-change');
    }
  }, [unreadCount.total, unreadCount.byConversation, fetchConversations]);

  // Regular polling - every 3 seconds
  useEffect(() => {
    if (!session?.user) return;

    const interval = setInterval(() => {
      fetchConversations('polling');
    }, 3000);

    return () => clearInterval(interval);
  }, [session?.user, fetchConversations]);

  useEffect(() => {
    const conversationId = searchParams?.get('conversation');
    if (conversationId && conversations.length > 0) {
      const conv = conversations.find((c: any) => c.id === conversationId);
      if (conv) {
        setSelectedConversation(conv);
        setShowMobileChat(true);
        markAsRead(conversationId);
      }
    }
  }, [searchParams, conversations, markAsRead]);

  const handleSelectConversation = (conv: any) => {
    setSelectedConversation(conv);
    setShowMobileChat(true);
    if (conv?.id) {
      markAsRead(conv.id);
    }
  };

  const handleBackToList = () => {
    setShowMobileChat(false);
  };

  const handleMessageSent = async () => {
    console.log('[UserMessages] 📤 Message sent');
    await Promise.all([
      fetchConversations('message-sent'),
      refresh()
    ]);
  };

  const filteredConversations = conversations
    .filter((conv) => {
      if (filter === 'buying' && conv.buyerId !== session?.user?.id) return false;
      if (filter === 'selling' && conv.dealerId !== session?.user?.id) return false;

      const searchLower = search.toLowerCase();
      const listingText = `${conv.listing.year} ${conv.listing.make} ${conv.listing.model}`.toLowerCase();
      
      const isAnonymous = 
        conv.buyer.status === 'anonymous_temp' || 
        conv.buyer.email?.includes('@anonymous.temp') ||
        conv.buyer.name?.startsWith('Anonymous_');
      
      const buyerName = isAnonymous 
        ? 'anonymous buyer' 
        : (conv.buyer.name || conv.buyer.email || '').toLowerCase();
      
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

  const buyingCount = conversations.filter(c => c.buyerId === session?.user?.id).length;
  const sellingCount = conversations.filter(c => c.dealerId === session?.user?.id).length;

  return (
    <div className="space-y-4 mt-6">
      <Card className={`border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden dark:bg-[#282828] dark:border-[#424242] ${showMobileChat ? 'hidden md:block' : ''}`}>
        <CardContent className="flex flex-col gap-3 pt-4 pb-4">
          <div className="relative w-full">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF] dark:text-[#BBBEC9]" />
            <Input
              placeholder="Search conversations..."
              className="pl-11 h-11 rounded-xl bg-[#F9FAFB] border border-[#E5E7EB] text-sm dark:bg-[#282828] dark:border-[#737373] dark:text-white dark:placeholder:text-[#B1B1B1]"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-2">
            {unreadCount.total > 0 && (
              <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <Bell className="h-4 w-4 text-blue-600 dark:text-blue-400 animate-pulse" />
                <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                  {unreadCount.total} new {unreadCount.total === 1 ? 'message' : 'messages'}
                </span>
              </div>
            )}

            <div className="flex gap-1 bg-[#F9FAFB] dark:bg-[#333333] p-1 rounded-lg flex-1 sm:flex-initial">
              <Button
                variant={filter === 'all' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setFilter('all')}
                className={`flex-1 sm:flex-initial h-9 px-3 sm:px-4 text-xs font-medium text-black dark:text-white relative ${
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
                className={`flex-1 sm:flex-initial h-9 px-3 sm:px-4 text-xs font-medium ${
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
                className={`flex-1 sm:flex-initial h-9 px-3 sm:px-4 text-xs font-medium ${
                  filter === 'selling' 
                    ? 'bg-white dark:bg-[#424242] shadow-sm' 
                    : 'hover:bg-white/50 dark:hover:bg-[#424242]/50'
                }`}
              >
                Selling ({sellingCount})
              </Button>
            </div>

            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="h-11 rounded-xl border border-[#E5E7EB] bg-white text-sm font-medium text-[#4B5563] px-4 flex items-center justify-center gap-2 dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a]"
                >
                  <SortAsc className="h-4 w-4 text-[#9CA3AF]" />
                  <span>Sort By</span>
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-64 rounded-xl border border-[#E5E7EB] shadow-md dark:bg-[#282828] dark:border-[#424242]">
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

      <Card className="border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden dark:bg-[#282828] dark:border-[#424242]">
        <CardContent className="p-0">
          <div className="flex h-[calc(100vh-200px)] md:h-[calc(100vh-250px)]">
            <div className={`
              ${showMobileChat ? 'hidden' : 'flex'} 
              md:flex 
              w-full md:w-[333px] 
              flex-col 
              bg-white dark:bg-[#282828] 
              md:border-r dark:border-[#424242]
            `}>
              <div className="p-4 border-b dark:border-[#424242]">
                <h2 className="text-xl font-semibold dark:text-white">Messages</h2>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {filter === 'buying' && 'Vehicles you\'re interested in'}
                  {filter === 'selling' && 'Your listings'}
                  {filter === 'all' && 'All conversations'}
                </p>
              </div>

              <ConversationListClient
                key={fetchCountRef.current}
                conversations={filteredConversations}
                selectedId={selectedConversation?.id}
                onSelect={handleSelectConversation}
                currentUserId={session?.user?.id}
                unreadCount={unreadCount.byConversation}
              />
            </div>

            <div className={`
              ${showMobileChat ? 'flex' : 'hidden'} 
              md:flex 
              flex-1 
              flex-col
            `}>
              {selectedConversation ? (
                <>
                  <div className="md:hidden flex items-center gap-3 p-4 border-b border-[#E5E7EB] dark:border-[#424242] bg-white dark:bg-[#282828]">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={handleBackToList}
                      className="h-10 w-10 rounded-full"
                    >
                      <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <div className="flex-1">
                      <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                        {selectedConversation.buyerId === session?.user?.id 
                          ? selectedConversation.dealer.name || selectedConversation.dealer.email
                          : selectedConversation.buyer.name || selectedConversation.buyer.email
                        }
                      </h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {selectedConversation.listing.year} {selectedConversation.listing.make} {selectedConversation.listing.model}
                      </p>
                    </div>
                  </div>
                  
                  <ChatWindowClient
                    conversation={selectedConversation}
                    onMessageSent={handleMessageSent}
                    currentUserId={session?.user?.id}
                  />
                </>
              ) : (
                <div className="hidden md:flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400">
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

const MessagesLoading = () => {
  return (
    <div className="space-y-4 mt-6">
      <Card className="border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden dark:bg-[#282828] dark:border-[#424242]">
        <CardContent className="flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-3">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Loading messages...</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

const Messages = () => {
  return (
    <Suspense fallback={<MessagesLoading />}>
      <MessagesContent />
    </Suspense>
  );
};

export default Messages;
