import { useEffect, useState, useCallback } from 'react';
import { useSession } from 'next-auth/react';

interface UnreadCount {
  total: number;
  byConversation: Record<string, number>;
}

export function useMessageNotifications(pollingInterval = 30000) {
  const { data: session, status } = useSession();
  const [unreadCount, setUnreadCount] = useState<UnreadCount>({
    total: 0,
    byConversation: {}
  });
  const [loading, setLoading] = useState(false);

  const fetchUnreadCount = useCallback(async () => {
    // Don't fetch if not authenticated
    if (status !== 'authenticated' || !session?.user) {
      console.log('[Notifications] Skipping fetch - not authenticated');
      return;
    }

    try {
      console.log('[Notifications] Fetching unread count...');
      setLoading(true);
      
      const response = await fetch('/api/conversations/unread-count', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        cache: 'no-store'
      });

      if (!response.ok) {
        console.error('[Notifications] Fetch failed:', response.status, response.statusText);
        return;
      }

      const data = await response.json();
      console.log('[Notifications] Unread count:', data);
      setUnreadCount(data);
    } catch (error) {
      console.error('[Notifications] Error fetching unread count:', error);
    } finally {
      setLoading(false);
    }
  }, [session?.user, status]);

  const markAsRead = useCallback(async (conversationId: string) => {
    if (!conversationId) return;

    try {
      console.log('[Notifications] Marking conversation as read:', conversationId);
      
      const response = await fetch('/api/conversations/mark-read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conversationId })
      });

      if (response.ok) {
        console.log('[Notifications] Marked as read, refreshing count...');
        // Refresh unread count immediately
        await fetchUnreadCount();
      } else {
        console.error('[Notifications] Mark as read failed:', response.status);
      }
    } catch (error) {
      console.error('[Notifications] Error marking messages as read:', error);
    }
  }, [fetchUnreadCount]);

  // Poll for new messages
  useEffect(() => {
    if (status === 'loading') {
      console.log('[Notifications] Session loading...');
      return;
    }

    if (status !== 'authenticated' || !session?.user) {
      console.log('[Notifications] Not authenticated, skipping polling');
      return;
    }

    console.log('[Notifications] Starting polling with interval:', pollingInterval);

    // Fetch immediately on mount
    fetchUnreadCount();
    
    // Then poll every X seconds
    const interval = setInterval(() => {
      console.log('[Notifications] Polling for updates...');
      fetchUnreadCount();
    }, pollingInterval);

    return () => {
      console.log('[Notifications] Cleaning up interval');
      clearInterval(interval);
    };
  }, [session?.user, status, pollingInterval, fetchUnreadCount]);

  return {
    unreadCount,
    loading,
    refresh: fetchUnreadCount,
    markAsRead
  };
}
