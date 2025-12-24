"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SortAsc, MessageSquare } from "lucide-react";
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
    <div className="space-y-3 mt-4">
      {/* Compact Header bar */}
      <Card className="border border-[#E5E7EB] shadow-sm rounded-xl overflow-hidden dark:bg-[#282828] dark:border-[#424242]">
        <CardContent className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3 p-3">
          {/* Search */}
          <div className="relative w-full sm:flex-1 sm:max-w-md">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9CA3AF] dark:text-[#BBBEC9]" />
            <Input
              placeholder="Search conversations..."
              className="pl-9 h-9 rounded-lg bg-[#F9FAFB] border border-[#E5E7EB] text-sm dark:bg-[#333333] dark:border-[#424242] dark:text-white dark:placeholder:text-[#B1B1B1]"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Sort */}
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="h-9 rounded-lg border border-[#E5E7EB] bg-white text-xs font-medium text-[#4B5563] px-3 flex items-center gap-1.5 dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a]"
              >
                <SortAsc className="h-3.5 w-3.5 text-[#9CA3AF]" />
                <span>Sort</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-52 rounded-lg border border-[#E5E7EB] shadow-md dark:bg-[#282828] dark:border-[#424242] p-3">
              <div className="space-y-3">
                <h4 className="font-medium text-xs text-[#111827] dark:text-white">Sort by</h4>
                <div className="space-y-1.5">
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
                        className="text-xs font-normal cursor-pointer text-[#4B5563] dark:text-[#B1B1B1]"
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

      {/* Compact Messages Layout */}
      <Card className="border border-[#E5E7EB] shadow-sm rounded-xl overflow-hidden dark:bg-[#282828] dark:border-[#424242]">
        <CardContent className="p-0">
          <div className="flex h-[calc(100vh-180px)]">
            {/* Left Sidebar - Conversation List */}
            <div className="w-[300px] flex flex-col bg-white dark:bg-[#282828] border-r dark:border-[#424242]">
              <div className="px-3 py-2.5 border-b dark:border-[#424242]">
                <h2 className="text-xl font-semibold dark:text-white">Messages</h2>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  {filteredConversations.length} conversation{filteredConversations.length !== 1 ? 's' : ''}
                </p>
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
                <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400">
                  <MessageSquare className="w-12 h-12 mb-3 text-gray-300 dark:text-gray-600" strokeWidth={1.5} />
                  <p className="text-sm font-medium">Select a conversation</p>
                  <p className="text-xs mt-1">Choose a conversation to start messaging</p>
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
