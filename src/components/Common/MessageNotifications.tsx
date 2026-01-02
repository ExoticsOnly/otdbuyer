"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useMessageNotifications } from "@/hooks/useMessageNotifications";
import { getAllConversations } from "@/app/actions/conversations";
import Link from "next/link";
import Image from "next/image";

export default function MessageNotifications() {
    const { data: session } = useSession();
    const { unreadCount } = useMessageNotifications();
    const [conversations, setConversations] = useState<any[]>([]);

    useEffect(() => {
        if (unreadCount.total > 0) {
            fetchConversations();
        }
    }, [unreadCount.total]);

    const fetchConversations = async () => {
        try {
            const { data } = await getAllConversations();
            // Filter conversations with unread messages
            const unreadConvs = data?.filter(
                (conv: any) => unreadCount.byConversation[conv.id] > 0
            ) || [];
            setConversations(unreadConvs);
        } catch (error) {
            console.error('Failed to fetch conversations:', error);
        }
    };

    if (unreadCount.total === 0) {
        return null;
    }

    const messagesLink = session?.user?.role === "DEALER" || session?.user?.role === "SALESPERSON"
        ? "/dealer/messages"
        : "/user/dashboard/messages";

    return (
        <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold dark:text-white">
                    Unread Messages ({unreadCount.total})
                </h3>
                <Link
                    href={messagesLink}
                    className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                >
                    View All
                </Link>
            </div>

            <div className="space-y-3">
                {conversations.map((conv) => {
                    const otherUser = conv.buyerId === session?.user?.id 
                        ? conv.dealer 
                        : conv.buyer;
                    const unread = unreadCount.byConversation[conv.id] || 0;
                    const lastMessage = conv.messages?.[0];

                    return (
                        <Link
                            key={conv.id}
                            href={`${messagesLink}?conversation=${conv.id}`}
                            className="block p-4 rounded-lg bg-white dark:bg-[#282828] border border-stroke dark:border-stroke-dark hover:shadow-md transition-all"
                        >
                            <div className="flex items-start gap-3">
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
                                        <h4 className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                                            {otherUser.name || otherUser.email}
                                        </h4>
                                        <span className="text-xs text-gray-500 dark:text-gray-400 ml-2 flex-shrink-0">
                                            {formatTime(conv.updatedAt)}
                                        </span>
                                    </div>

                                    <p className="text-xs text-gray-600 dark:text-gray-400 truncate mb-1">
                                        {conv.listing.year} {conv.listing.make} {conv.listing.model}
                                    </p>

                                    {lastMessage && (
                                        <p className="text-sm text-gray-900 dark:text-white font-semibold truncate">
                                            {lastMessage.senderId === session?.user?.id && (
                                                <span className="text-gray-500 dark:text-gray-400 font-normal">You: </span>
                                            )}
                                            {lastMessage.content}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </Link>
                    );
                })}
            </div>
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
