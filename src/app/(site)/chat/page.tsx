'use client';

import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';

export default function ChatPage() {
    const searchParams = useSearchParams();
    const initial = searchParams.get('initial') || '';

    const { messages, sendMessage, status } = useChat({
        transport: new DefaultChatTransport({
            api: '/api/chat',
        }),
    });

    const [text, setText] = useState(initial);
    const hasSentInitialRef = useRef(false);

    // auto-send initial query only once
    useEffect(() => {
        if (!initial) return;
        if (hasSentInitialRef.current) return;

        hasSentInitialRef.current = true;

        sendMessage({
            role: 'user',
            text: initial,
        } as any);

        setText('');
    }, [initial, sendMessage]);

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const value = text.trim();
        if (!value) return;

        await sendMessage({
            role: 'user',
            text: value,
        } as any);

        setText('');
    };

    return (
        <div className="flex flex-col h-screen">
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {(messages as any[]).map((m) => (
                    <div
                        key={m.id}
                        className={m.role === 'user' ? 'flex justify-end' : 'flex justify-start'}
                    >
                        <div className="max-w-[80%] rounded-lg border px-3 py-2">
                            {m.text ?? JSON.stringify(m)}
                        </div>
                    </div>
                ))}
            </div>

            {/* Input */}
            <form onSubmit={onSubmit} className="flex gap-2 border-t p-3">
                <input
                    className="flex-1 border rounded px-2 py-1"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Tell me what kind of car you need..."
                    disabled={status === 'submitted' || status === 'streaming'}
                />
                <button
                    type="submit"
                    disabled={!text.trim() || status === 'submitted' || status === 'streaming'}
                >
                    Send
                </button>
            </form>
        </div>
    );
}
