"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import Notification from "./NotificationItem";
import Link from "next/link";
import { useMessageNotifications } from "@/hooks/useMessageNotifications";
import { getAllConversations } from "@/app/actions/conversations";
import { useSession } from "next-auth/react";
import Image from "next/image";
import { Inbox } from "lucide-react";
import { useConversationRefresh } from "@/hooks/useConversationRefresh"; // 🆕 Import

export default function Notifications({ role }: { role: string }) {
  const [showNotification, setShowNotification] = useState(false);
  const [showDot, setShowDot] = useState(true);
  const [unreadConversations, setUnreadConversations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);

  const { data: session } = useSession();
  const { unreadCount } = useMessageNotifications();
  const { triggerRefresh } = useConversationRefresh(); // 🆕 Add this

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const previousUnreadCountRef = useRef<number>(0);

  // ===== click outside of modal =====
  const divRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (typeof window !== "undefined") {
      const handleClickOutside = (event: MouseEvent) => {
        if (divRef.current && !divRef.current.contains(event.target as Node)) {
          setShowNotification(false);
        }
      };

      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }
  }, []);

  // Initialize audio element
  useEffect(() => {
    if (typeof window !== "undefined" && !audioRef.current) {
      const audioPath = '/sounds/notification.mp3';
      console.log('[Notifications] Initializing audio from path:', audioPath);
      
      audioRef.current = new Audio(audioPath);
      audioRef.current.preload = 'auto';
      
      audioRef.current.addEventListener('canplaythrough', () => {
        console.log('[Notifications] Audio file loaded successfully and can play through');
      });
      
      audioRef.current.addEventListener('error', (e) => {
        console.error('[Notifications] Audio loading error:', e);
        console.error('[Notifications] Audio error code:', audioRef.current?.error?.code);
        console.error('[Notifications] Audio error message:', audioRef.current?.error?.message);
        setAudioError(`Failed to load audio file: ${audioPath}`);
      });
      
      audioRef.current.addEventListener('loadstart', () => {
        console.log('[Notifications] Audio loading started');
      });
      
      audioRef.current.load();
    }
  }, []);

  // Unlock audio on first user interaction
  useEffect(() => {
    if (typeof window === "undefined" || audioUnlocked) return;

    const unlockAudio = async () => {
      if (!audioRef.current) return;
      
      try {
        await audioRef.current.play();
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        setAudioUnlocked(true);
        console.log('[Notifications] Audio unlocked successfully');
      } catch (error) {
        console.log('[Notifications] Audio not yet unlocked, waiting for user interaction');
      }
    };

    const events = ['click', 'touchstart', 'keydown'];
    events.forEach(event => {
      document.addEventListener(event, unlockAudio, { once: true });
    });

    return () => {
      events.forEach(event => {
        document.removeEventListener(event, unlockAudio);
      });
    };
  }, [audioUnlocked]);

  // 🆕 Detect new messages, play sound, and trigger refresh
  useEffect(() => {
    const currentCount = unreadCount.total;
    const previousCount = previousUnreadCountRef.current;
    
    console.log('[Notifications] Unread count changed:', { currentCount, previousCount, audioUnlocked });
    
    if (currentCount > previousCount && previousCount >= 0) {
      console.log('[Notifications] New messages detected!');
      
      // Play sound if unlocked
      if (audioUnlocked) {
        playNotificationSound();
      }
      
      // 🆕 Trigger conversation list refresh
      console.log('[Notifications] Triggering conversation refresh event');
      triggerRefresh();
    }
    
    previousUnreadCountRef.current = currentCount;
  }, [unreadCount.total, audioUnlocked, triggerRefresh]);

  const playNotificationSound = useCallback(async () => {
    if (!audioRef.current || !audioUnlocked) {
      console.warn('[Notifications] Audio not ready or not unlocked');
      return;
    }

    if (audioError) {
      console.error('[Notifications] Cannot play sound due to previous error:', audioError);
      return;
    }

    try {
      audioRef.current.currentTime = 0;
      console.log('[Notifications] Starting audio playback...');
      await audioRef.current.play();
      console.log('[Notifications] Sound played successfully');
    } catch (error) {
      console.warn('[Notifications] Failed to play sound:', error);
      setAudioUnlocked(false);
    }
  }, [audioUnlocked, audioError]);

  // Fetch conversations when notification opens
  useEffect(() => {
    if (showNotification && unreadCount.total > 0) {
      fetchUnreadConversations();
    }
  }, [showNotification, unreadCount.total]);

  // Update dot when unread count changes
  useEffect(() => {
    if (unreadCount.total > 0) {
      setShowDot(true);
    }
  }, [unreadCount.total]);

  const fetchUnreadConversations = async () => {
    try {
      setLoading(true);
      const { data } = await getAllConversations();

      const unread = data?.filter(
        (conv: any) => unreadCount.byConversation[conv.id] > 0
      ).slice(0, 3) || [];

      setUnreadConversations(unread);
    } catch (error) {
      console.error('Failed to fetch conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleShowNotification = () => {
    setShowNotification(!showNotification);
    if (!showNotification) {
      setShowDot(false);
      // 🆕 Also trigger refresh when opening notifications
      triggerRefresh();
    }
  };

  // 🆕 Trigger refresh when clicking a notification
  const handleNotificationClick = () => {
    setShowNotification(false);
    triggerRefresh();
  };

  const formatTime = (date: string | Date): string => {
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
  };

  const link = role === "DEALER" || role === "SALESPERSON"
    ? "/dealer/notifications"
    : "/user/notifications";

  const messagesLink = role === "DEALER" || role === "SALESPERSON"
    ? "/dealer/messages"
    : "/user/dashboard/messages";

  return (
    <div className='relative' ref={divRef}>
      {session?.user && (
        <button
          aria-label='Notification'
          onClick={handleShowNotification}
          className='relative hidden aspect-square w-12 cursor-pointer items-center justify-center rounded-full border border-stroke bg-gray-2 text-dark hover:bg-gray-3 dark:border-stroke-dark dark:bg-[#191919] dark:text-white xsm:flex'
        >
          {/* Badge */}
          {unreadCount.total > 0 ? (
            <span className="absolute right-[8px] top-[6px] min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white z-10">
              {unreadCount.total > 99 ? '99+' : unreadCount.total}
            </span>
          ) : (
            <span
              className={`absolute right-[13px] top-3 aspect-square w-2.5 rounded-full border-2 border-gray-2 bg-red-light dark:border-stroke-dark ${!showDot ? "hidden" : ""}`}
            ></span>
          )}

          {/* Bell Icon */}
          <span className="flex items-center justify-center text-dark dark:text-white">
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M9.99999 1.04167C6.43315 1.04167 3.54166 3.93317 3.54166 7.50001V8.08676C3.54166 8.66753 3.36975 9.2353 3.0476 9.71853L2.09043 11.1543C0.979516 12.8207 1.82761 15.0857 3.75977 15.6126C4.38944 15.7843 5.02444 15.9296 5.66311 16.0484L5.66469 16.0527C6.30552 17.7626 8.01828 18.9583 9.99994 18.9583C11.9816 18.9583 13.6944 17.7626 14.3352 16.0527L14.3368 16.0484C14.9755 15.9296 15.6105 15.7844 16.2402 15.6126C18.1724 15.0857 19.0205 12.8207 17.9096 11.1543L16.9524 9.71853C16.6302 9.2353 16.4583 8.66753 16.4583 8.08676V7.50001C16.4583 3.93317 13.5668 1.04167 9.99999 1.04167ZM12.8137 16.2808C10.9445 16.5041 9.05533 16.5041 7.1862 16.2808C7.77866 17.1321 8.80914 17.7083 9.99994 17.7083C11.1907 17.7083 12.2212 17.1321 12.8137 16.2808ZM4.79166 7.50001C4.79166 4.62352 7.12351 2.29167 9.99999 2.29167C12.8765 2.29167 15.2083 4.62352 15.2083 7.50001V8.08676C15.2083 8.91431 15.4533 9.72334 15.9123 10.4119L16.8695 11.8477C17.5071 12.8041 17.0203 14.1042 15.9113 14.4067C12.0411 15.4622 7.95887 15.4622 4.08866 14.4067C2.97964 14.1042 2.49285 12.8041 3.13049 11.8477L4.08766 10.4119C4.5467 9.72334 4.79166 8.91431 4.79166 8.08676V7.50001Z"
                fill="currentColor"
              />
            </svg>
          </span>
        </button>
      )}

      {/* Debug info */}
      {audioError && (
        <div className="absolute top-14 left-0 right-0 bg-red-500 text-white p-2 text-xs rounded z-50">
          {audioError}
        </div>
      )}

      <div
        className={`${showNotification ? "block" : "hidden"
          } absolute left-0 right-0 top-12 z-99999 mx-auto w-[250px] rounded-md bg-white px-4 shadow-md dark:bg-[#191919] dark:shadow-[0px_1px_4px_1px_rgba(255,200,255,0.08)] md:left-auto md:top-17.5 md:w-[400px]`}
      >
        {/* Header */}
        <div className='mb-4'>
          <h3 className='text-md border-b border-stroke p-4 text-dark dark:border-stroke-dark dark:text-white'>
            Notifications
          </h3>
        </div>

        {/* Content Area */}
        <div className="max-h-[60vh] overflow-y-auto">
          {/* Loading State */}
          {loading && (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            </div>
          )}

          {/* Empty State - No Notifications */}
          {!loading && unreadCount.total === 0 && (
            <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
              <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-[#282828] flex items-center justify-center mb-4">
                <Inbox className="w-8 h-8 text-gray-400 dark:text-gray-500" />
              </div>
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                No new notifications
              </h4>
              <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xs">
                You're all caught up! Check back later for new messages and updates.
              </p>
            </div>
          )}

          {/* Has Notifications */}
          {!loading && unreadCount.total > 0 && unreadConversations.length > 0 && (
            <div className="space-y-2 mb-3">
              {unreadConversations.map((conv) => {
                const otherUser = conv.buyerId === session?.user?.id
                  ? conv.dealer
                  : conv.buyer;
                
                // 🆕 Check if anonymous
                const isAnonymous = 
                  otherUser.status === 'anonymous_temp' || 
                  otherUser.email?.includes('@anonymous.temp') ||
                  otherUser.name?.startsWith('Anonymous_');
                
                const displayName = isAnonymous 
                  ? '🕵️ Anonymous Buyer' 
                  : (otherUser.name || otherUser.email);
                
                const unread = unreadCount.byConversation[conv.id] || 0;
                const lastMessage = conv.messages?.[0];

                return (
                  <Link
                    key={conv.id}
                    href={`${messagesLink}?conversation=${conv.id}`}
                    onClick={handleNotificationClick}
                    className="block p-3 rounded-lg bg-blue-50 dark:bg-[#282828] hover:bg-blue-100 dark:hover:bg-[#373737] transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <div className="relative flex-shrink-0">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center overflow-hidden">
                          {otherUser.image && !isAnonymous ? (
                            <Image
                              src={otherUser.image}
                              alt={otherUser.name || ''}
                              width={40}
                              height={40}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-sm font-semibold text-white">
                              {isAnonymous 
                                ? 'A' 
                                : (otherUser.name?.[0]?.toUpperCase() || otherUser.email?.[0]?.toUpperCase() || '?')
                              }
                            </span>
                          )}
                        </div>
                        {unread > 0 && (
                          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-red-500 rounded-full flex items-center justify-center text-[10px] text-white font-bold">
                            {unread}
                          </span>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-0.5">
                          <h4 className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                            {displayName}
                          </h4>
                          <span className="text-xs text-gray-500 dark:text-gray-400 ml-2 flex-shrink-0">
                            {formatTime(conv.updatedAt)}
                          </span>
                        </div>

                        <p className="text-xs text-gray-600 dark:text-gray-400 truncate mb-1">
                          {conv.listing.year} {conv.listing.make} {conv.listing.model}
                        </p>

                        {lastMessage && (
                          <p className="text-xs text-gray-700 dark:text-gray-300 truncate">
                            {lastMessage.senderId === session?.user?.id ? (
                              <span className="text-gray-500 dark:text-gray-400">You: </span>
                            ) : null}
                            {lastMessage.content}
                          </p>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}

              {unreadCount.total > 3 && (
                <Link
                  href={messagesLink}
                  onClick={handleNotificationClick}
                  className="block text-center text-xs text-blue-600 dark:text-blue-400 hover:underline py-2"
                >
                  View {unreadCount.total - 3} more message{unreadCount.total - 3 === 1 ? '' : 's'}
                </Link>
              )}
            </div>
          )}

          {/* No conversations but has count (edge case) */}
          {!loading && unreadCount.total > 0 && unreadConversations.length === 0 && (
            <div className="text-center py-4 text-sm text-gray-500 dark:text-gray-400">
              Loading messages...
            </div>
          )}
        </div>

        {/* Footer - Only show when there ARE notifications */}
        {unreadCount.total > 0 && (
          <div className='mt-5 flex w-full border-t border-stroke py-4 text-center dark:border-stroke-dark'>
            <Link
              href={link}
              onClick={handleNotificationClick}
              className='text-md w-full rounded-md border border-stroke bg-gray py-3 text-dark hover:bg-gray/40 dark:border-stroke-dark dark:bg-[#282828] dark:text-white'
            >
              See All Notifications
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
