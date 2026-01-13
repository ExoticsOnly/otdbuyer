"use client";

import { useEffect, useCallback } from 'react';

// Simple event emitter for conversation refreshes
class ConversationRefreshEmitter {
  private listeners: Set<() => void> = new Set();

  subscribe(callback: () => void) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  emit() {
    console.log('[ConversationRefresh] Emitting refresh event to', this.listeners.size, 'listeners');
    this.listeners.forEach(callback => callback());
  }
}

// Singleton instance
const conversationRefreshEmitter = new ConversationRefreshEmitter();

export function useConversationRefresh() {
  const triggerRefresh = useCallback(() => {
    conversationRefreshEmitter.emit();
  }, []);

  return { triggerRefresh };
}

export function useConversationRefreshListener(callback: () => void) {
  useEffect(() => {
    console.log('[ConversationRefresh] Listener subscribed');
    const unsubscribe = conversationRefreshEmitter.subscribe(callback);
    return () => {
      unsubscribe();
    };
  }, [callback]);
}
