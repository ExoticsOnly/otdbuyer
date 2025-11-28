'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sparkles, Plus, Send, Check, User } from 'lucide-react';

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

                                            {/* User icon circle (matching Sparkles style) */}
                                            <div className="w-10 h-10 rounded-full bg-[#EEF2FF] flex items-center justify-center flex-shrink-0">
                                                <User className="w-5 h-5 text-[#008CFF]" />
                                            </div>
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
                                        <svg width="33" height="13" viewBox="0 0 33 13" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M6.31959 12.3043C5.42359 12.3043 4.59159 12.1496 3.82359 11.8403C3.05559 11.531 2.38359 11.099 1.80759 10.5443C1.24226 9.97897 0.799593 9.32297 0.479593 8.5763C0.159593 7.82964 -0.000406682 7.01897 -0.000406682 6.1443C-0.000406682 5.26964 0.15426 4.45897 0.463593 3.7123C0.783593 2.96564 1.22626 2.31497 1.79159 1.7603C2.36759 1.20564 3.03959 0.773637 3.80759 0.464304C4.57559 0.154971 5.41293 0.000304222 6.31959 0.000304222C7.22626 0.000304222 8.06359 0.154971 8.83159 0.464304C9.59959 0.773637 10.2663 1.20564 10.8316 1.7603C11.4076 2.31497 11.8503 2.96564 12.1596 3.7123C12.4796 4.45897 12.6396 5.26964 12.6396 6.1443C12.6396 7.01897 12.4796 7.82964 12.1596 8.5763C11.8396 9.32297 11.3916 9.97897 10.8156 10.5443C10.2503 11.099 9.58359 11.531 8.81559 11.8403C8.04759 12.1496 7.21559 12.3043 6.31959 12.3043ZM6.31959 10.0643C6.86359 10.0643 7.36493 9.9683 7.82359 9.7763C8.29293 9.5843 8.70359 9.31764 9.05559 8.9763C9.40759 8.6243 9.67959 8.2083 9.87159 7.7283C10.0636 7.2483 10.1596 6.7203 10.1596 6.1443C10.1596 5.5683 10.0636 5.04564 9.87159 4.5763C9.67959 4.0963 9.40759 3.6803 9.05559 3.3283C8.70359 2.9763 8.29293 2.70964 7.82359 2.5283C7.36493 2.3363 6.86359 2.2403 6.31959 2.2403C5.77559 2.2403 5.26893 2.3363 4.79959 2.5283C4.34093 2.70964 3.93559 2.9763 3.58359 3.3283C3.23159 3.6803 2.95959 4.0963 2.76759 4.5763C2.57559 5.04564 2.47959 5.5683 2.47959 6.1443C2.47959 6.7203 2.57559 7.2483 2.76759 7.7283C2.95959 8.2083 3.23159 8.6243 3.58359 8.9763C3.93559 9.31764 4.34093 9.5843 4.79959 9.7763C5.26893 9.9683 5.77559 10.0643 6.31959 10.0643ZM15.9461 12.1123V2.3523H12.9221V0.192304H21.4021V2.3523H18.4261V12.1123H15.9461ZM22.5182 12.1123V0.192304H26.4062C27.6969 0.192304 28.8169 0.448304 29.7662 0.960304C30.7156 1.4723 31.4516 2.1763 31.9742 3.0723C32.4969 3.9683 32.7582 4.9923 32.7582 6.1443C32.7582 7.2963 32.4969 8.32564 31.9742 9.2323C31.4516 10.1283 30.7156 10.8323 29.7662 11.3443C28.8169 11.8563 27.6969 12.1123 26.4062 12.1123H22.5182ZM24.9982 9.9523H26.4702C27.2489 9.9523 27.9209 9.79764 28.4862 9.4883C29.0516 9.1683 29.4889 8.72564 29.7982 8.1603C30.1182 7.5843 30.2782 6.9123 30.2782 6.1443C30.2782 5.36564 30.1182 4.69364 29.7982 4.1283C29.4889 3.56297 29.0516 3.12564 28.4862 2.8163C27.9209 2.50697 27.2489 2.3523 26.4702 2.3523H24.9982V9.9523Z" fill="#008CFF" />
                                        </svg>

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
                                    <svg width="33" height="13" viewBox="0 0 33 13" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M6.31959 12.3043C5.42359 12.3043 4.59159 12.1496 3.82359 11.8403C3.05559 11.531 2.38359 11.099 1.80759 10.5443C1.24226 9.97897 0.799593 9.32297 0.479593 8.5763C0.159593 7.82964 -0.000406682 7.01897 -0.000406682 6.1443C-0.000406682 5.26964 0.15426 4.45897 0.463593 3.7123C0.783593 2.96564 1.22626 2.31497 1.79159 1.7603C2.36759 1.20564 3.03959 0.773637 3.80759 0.464304C4.57559 0.154971 5.41293 0.000304222 6.31959 0.000304222C7.22626 0.000304222 8.06359 0.154971 8.83159 0.464304C9.59959 0.773637 10.2663 1.20564 10.8316 1.7603C11.4076 2.31497 11.8503 2.96564 12.1596 3.7123C12.4796 4.45897 12.6396 5.26964 12.6396 6.1443C12.6396 7.01897 12.4796 7.82964 12.1596 8.5763C11.8396 9.32297 11.3916 9.97897 10.8156 10.5443C10.2503 11.099 9.58359 11.531 8.81559 11.8403C8.04759 12.1496 7.21559 12.3043 6.31959 12.3043ZM6.31959 10.0643C6.86359 10.0643 7.36493 9.9683 7.82359 9.7763C8.29293 9.5843 8.70359 9.31764 9.05559 8.9763C9.40759 8.6243 9.67959 8.2083 9.87159 7.7283C10.0636 7.2483 10.1596 6.7203 10.1596 6.1443C10.1596 5.5683 10.0636 5.04564 9.87159 4.5763C9.67959 4.0963 9.40759 3.6803 9.05559 3.3283C8.70359 2.9763 8.29293 2.70964 7.82359 2.5283C7.36493 2.3363 6.86359 2.2403 6.31959 2.2403C5.77559 2.2403 5.26893 2.3363 4.79959 2.5283C4.34093 2.70964 3.93559 2.9763 3.58359 3.3283C3.23159 3.6803 2.95959 4.0963 2.76759 4.5763C2.57559 5.04564 2.47959 5.5683 2.47959 6.1443C2.47959 6.7203 2.57559 7.2483 2.76759 7.7283C2.95959 8.2083 3.23159 8.6243 3.58359 8.9763C3.93559 9.31764 4.34093 9.5843 4.79959 9.7763C5.26893 9.9683 5.77559 10.0643 6.31959 10.0643ZM15.9461 12.1123V2.3523H12.9221V0.192304H21.4021V2.3523H18.4261V12.1123H15.9461ZM22.5182 12.1123V0.192304H26.4062C27.6969 0.192304 28.8169 0.448304 29.7662 0.960304C30.7156 1.4723 31.4516 2.1763 31.9742 3.0723C32.4969 3.9683 32.7582 4.9923 32.7582 6.1443C32.7582 7.2963 32.4969 8.32564 31.9742 9.2323C31.4516 10.1283 30.7156 10.8323 29.7662 11.3443C28.8169 11.8563 27.6969 12.1123 26.4062 12.1123H22.5182ZM24.9982 9.9523H26.4702C27.2489 9.9523 27.9209 9.79764 28.4862 9.4883C29.0516 9.1683 29.4889 8.72564 29.7982 8.1603C30.1182 7.5843 30.2782 6.9123 30.2782 6.1443C30.2782 5.36564 30.1182 4.69364 29.7982 4.1283C29.4889 3.56297 29.0516 3.12564 28.4862 2.8163C27.9209 2.50697 27.2489 2.3523 26.4702 2.3523H24.9982V9.9523Z" fill="#008CFF" />
                                    </svg>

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
