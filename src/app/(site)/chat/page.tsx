'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sparkles, Plus, Send, Check } from 'lucide-react';

export default function ChatPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const initial = searchParams.get('initial') || '';

    const { messages, sendMessage, status, setMessages } = useChat({
        transport: new DefaultChatTransport({
            api: '/api/chat',
        }),
    });


    const [text, setText] = useState(initial);
    const hasSentInitialRef = useRef(false);

    const messagesContainerRef = useRef<HTMLDivElement | null>(null);



    // Auto-send initial query only once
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




    const formatTime = () => {
        const now = new Date();
        return now.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
        });
    };

    // Safely extract text from different message shapes
    const getMessageText = (m: any) => {
        if (typeof m.text === 'string') return m.text;
        if (Array.isArray(m.parts) && m.parts[0]?.text) return m.parts[0].text;
        if (typeof m.content === 'string') return m.content;
        return JSON.stringify(m);
    };

    const recommendationsComplete = useMemo(() => {
        const msgs = messages as any[];
        if (!msgs.length) return false;

        // If any assistant message includes a tool-searchVehicles payload,
        // treat that as "recommendations done"
        return msgs.some((m) => {
            if (m.role !== 'assistant') return false;
            const raw = JSON.stringify(m).toLowerCase();
            return raw.includes('"tool-searchvehicles"') || raw.includes('tool-searchvehicles');
        });
    }, [messages]);

    useEffect(() => {
        const el = messagesContainerRef.current;
        if (!el) return;

        // jump scroll
        el.scrollTop = el.scrollHeight;

        // or smooth scroll (add Tailwind `scroll-smooth` if you want)
        // el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }, [messages, status]);




    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (recommendationsComplete) return; // block further sends

        const value = text.trim();
        if (!value) return;

        await sendMessage({
            role: 'user',
            text: value,
        } as any);

        setText('');
    };

    return (
        <div className="flex flex-col h-screen bg-[#F7F7F7] dark:bg-background pb-20">
            {/* Header */}
            <header className="flex items-center justify-between px-7 py-4 bg-[#F7F7F7] dark:bg-card border-b border-[#E8E8E8] dark:border-border">
                <div className="flex flex-col">
                    <h1 className="font-satoshi text-[28px] font-bold leading-[40px] tracking-[-0.5px] text-[#1E293B] dark:text-foreground">
                        OutTheDoor Bot
                    </h1>
                </div>

                <div className="flex items-center gap-2">
                    <Button
                        onClick={() => {
                            setMessages([] as any);      
                            setText('');                 
                            hasSentInitialRef.current = false;
                            router.push('/chat');        
                        }}
                        className="flex items-center gap-1.5 px-[18px] py-2 bg-[#008CFF] hover:bg-[#0077d9] text-white rounded-[30px] font-satoshi font-medium text-sm h-auto"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        New Chat
                    </Button>

                </div>
            </header>

            {/* Messages Container */}
            <div
                ref={messagesContainerRef}
            className="flex-1 overflow-y-auto px-10 py-8">
                <div className="max-w-[1360px] mx-auto space-y-3">
                    {(messages as any[]).map((m) => {
                        const time = formatTime();
                        const textContent = getMessageText(m);

                        if (m.role === 'user') {
                            return (
                                <div key={m.id} className="flex justify-end">
                                    <div className="flex flex-col items-end gap-1 max-w-[60%]">
                                        <div className="flex items-end gap-2">
                                            <div className="flex flex-col gap-1">
                                                <div className="px-3 py-3 bg-[#008CFF] text-white rounded-2xl rounded-br-none">
                                                    <p className="font-satoshi font-medium text-sm leading-5 tracking-[-0.1px]">
                                                        {textContent}
                                                    </p>
                                                </div>
                                                <div className="flex items-center justify-end gap-1 px-1">
                                                    <span className="font-satoshi text-xs leading-[18px] tracking-[-0.1px] text-[#737373]">
                                                        {time}
                                                    </span>
                                                    <Check className="w-4 h-4 text-[#737373]" />
                                                </div>
                                            </div>
                                            <div className="w-10 h-10 rounded-full bg-gray-200 flex-shrink-0" />
                                        </div>
                                    </div>
                                </div>
                            );
                        }

                        // Assistant bubble
                        return (
                            <div key={m.id} className="flex justify-start">
                                <div className="flex items-start gap-2 max-w-[60%]">
                                    <div className="w-10 h-10 rounded-full bg-[#EEF2FF] flex items-center justify-center flex-shrink-0">
                                        <Sparkles className="w-5 h-5 text-[#008CFF]" />
                                    </div>
                                    <div className="flex flex-col gap-1">
                                        <div className="px-3 py-3 bg-white dark:bg-secondary rounded-2xl rounded-tl-none">
                                            <p className="font-satoshi font-medium text-sm leading-5 tracking-[-0.1px] text-[#737373] dark:text-foreground">
                                                {textContent}
                                            </p>
                                        </div>
                                        <span className="font-satoshi text-xs leading-[18px] tracking-[-0.1px] text-[#B1B1B1] px-1">
                                            {time}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        );
                    })}

                    {status === 'streaming' && (
                        <div className="flex justify-start">
                            <div className="flex items-start gap-2">
                                <div className="w-10 h-10 rounded-full bg-[#EEF2FF] flex items-center justify-center">
                                    <Sparkles className="w-5 h-5 text-[#008CFF]" />
                                </div>
                                <div className="px-3 py-3 bg-white dark:bg-secondary rounded-2xl rounded-tl-none">
                                    <div className="flex gap-1">
                                        <span className="w-2 h-2 bg-[#737373] rounded-full animate-bounce" />
                                        <span
                                            className="w-2 h-2 bg-[#737373] rounded-full animate-bounce"
                                            style={{ animationDelay: '0.15s' }}
                                        />
                                        <span
                                            className="w-2 h-2 bg-[#737373] rounded-full animate-bounce"
                                            style={{ animationDelay: '0.3s' }}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Input Container */}

            {!recommendationsComplete && ( <>
            <div className="px-10 py-6">
                <div className="max-w-[1065px] mx-auto">
                    <form onSubmit={onSubmit}>
                        <div className="flex items-center gap-2 px-4 py-4 bg-white dark:bg-card rounded-[24px] border border-[#E2E8F0] dark:border-border shadow-lg">
                            <Input
                                value={text}
                                onChange={(e) => setText(e.target.value)}
                                placeholder="Message to OutTheDoor..."
                                className="flex-1 border-0 focus-visible:ring-0 focus-visible:ring-offset-0 font-satoshi text-base text-[#475569] dark:text-foreground placeholder:text-[#94A3B8] bg-transparent"
                                disabled={status === 'submitted' || status === 'streaming'}
                            />
                            <Button
                                type="submit"
                                disabled={!text.trim() || status === 'submitted' || status === 'streaming'}
                                className="px-[18px] py-2 bg-[#008CFF] hover:bg-[#0077d9] text-white rounded-[30px] font-satoshi font-medium text-sm h-auto disabled:opacity-50"
                            >
                                <Send className="w-3.5 h-3.5 mr-1.5" />
                                Send
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
            </>)}
        </div>
    );
}
