"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SortAsc } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { getAllConversations } from "@/app/actions/conversations";
import ConversationListClient from "@/components/Messages/ConversationListClient";
import ChatWindowClient from "@/components/Messages/ChatWindowClient";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CircularCheckbox } from "@/components/ui/circular-checkbox";

const sortOptions = [
  { type: { updatedAt: 'desc' }, value: 'Most Recent' },
  { type: { updatedAt: 'asc' }, value: 'Oldest First' },
];

const Messages = () => {
  const [conversations, setConversations] = useState<any[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<Record<string, string>>({ updatedAt: 'desc' });
  const searchParams = useSearchParams();

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    // Auto-select conversation from URL
    const conversationId = searchParams?.get('conversation');
    if (conversationId && conversations.length > 0) {
      const conv = conversations.find((c: any) => c.id === conversationId);
      if (conv) setSelectedConversation(conv);
    }
  }, [searchParams, conversations]);

  const fetchConversations = async () => {
    try {
      const { data } = await getAllConversations();
      setConversations(data || []);
    } catch (error) {
      console.error('Failed to fetch conversations:', error);
    }
  };

  const filteredConversations = conversations
    .filter((conv) => {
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
        </CardContent>
      </Card>

      {/* Messages Layout */}
      <Card className="border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden dark:bg-[#282828] dark:border-[#424242]">
        <CardContent className="p-0">
          <div className="flex h-[calc(100vh-200px)]">
            {/* Left Sidebar - Conversation List */}
            <div className="w-[333px] flex flex-col bg-white dark:bg-[#282828] border-r dark:border-[#424242]">
              <div className="p-4 border-b dark:border-[#424242]">
                <h2 className="text-xl font-semibold dark:text-white">Conversations</h2>
              </div>

              <ConversationListClient
                conversations={filteredConversations}
                selectedId={selectedConversation?.id}
                onSelect={setSelectedConversation}
              />
            </div>

            {/* Right Side - Chat Window */}
            <div className="flex-1">
              {selectedConversation ? (
                <ChatWindowClient
                  conversation={selectedConversation}
                  onMessageSent={fetchConversations}
                />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">
                  Select a conversation to start messaging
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
