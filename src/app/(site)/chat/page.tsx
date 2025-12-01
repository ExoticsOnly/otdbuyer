'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Send, Check, User, Undo2 } from 'lucide-react';

type QuestionOption = {
    value: string;
    label: string;
    icon?: string;
    description?: string;
};

type QuestionPayload = {
    type: 'question';
    id: 'car-type' | 'fuel-type' | 'condition' | 'mileage' | 'brand' | 'usage';
    question: string;
    options: (string | QuestionOption)[];
    showBack?: boolean;
};

type VehiclePayload = {
    id: number;                // matches CarListing.id
    displayName: string;
    make: string | null;
    model: string | null;
    year: number | null;
    price: number | null;
    otdPrice: number | null;
    mileage: number | null;
    bodyType: string | null;
    fuelType: string | null;
    transmission: string | null;
    engine: string | null;
    exteriorColor: string | null;
    interiorColor: string | null;
    thumbnail: string | null;  // CarListing.thumbnail
    seats: number | null;
    driveType: string | null;
    hasAccident: boolean | null;
    titleType: string | null;
    keyFeatures: string[];
};

type RecommendationsPayload = {
    type: 'recommendations';
    summary: string;
    vehicles: VehiclePayload[];
};

type AssistantPayload = QuestionPayload | RecommendationsPayload;

export default function ChatPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const initial = searchParams.get('initial') || '';

    const { messages, sendMessage, status, setMessages, stop } = useChat({
        id: 'outthedoor-chat',
        transport: new DefaultChatTransport({
            api: '/api/chat',
        }),
    });


    const [text, setText] = useState(initial);
    const hasSentInitialRef = useRef(false);
    const messagesContainerRef = useRef<HTMLDivElement | null>(null);
    const [questionHistory, setQuestionHistory] = useState<string[]>([]);

    const isBusy = status === 'submitted' || status === 'streaming';

    // NEW: hard click locks to prevent double-send regardless of status timing[web:35]
    const optionClickLockRef = useRef(false);
    const submitLockRef = useRef(false);
    const backClickLockRef = useRef(false);

    // 1) Initial message
    useEffect(() => {
        if (!initial) return;
        if (hasSentInitialRef.current) return;
        hasSentInitialRef.current = true;

        stop(); // NEW: ensure no old stream is still updating messages[web:13]
        sendMessage({ role: 'user', text: initial } as any);
        setText('');
    }, [initial, sendMessage, stop]);


    const formatTime = () => {
        const now = new Date();
        return now.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
        });
    };

    const getAssistantPayload = (m: any): AssistantPayload | null => {
        if (m.role !== 'assistant') return null;

        let raw: string | null = null;

        if (Array.isArray(m.parts) && m.parts.length > 0) {
            const textParts = m.parts.filter(
                (p: any) => p?.type === 'text' && typeof p.text === 'string',
            );
            if (textParts.length > 0) {
                raw = textParts[textParts.length - 1].text;
            }
        }

        if (!raw) {
            if (typeof m.text === 'string') raw = m.text;
            else if (typeof m.content === 'string') raw = m.content;
        }
        if (!raw) return null;

        const text = raw.trim();

        // NEW: try to find the first complete JSON object within the text,
        // ignoring anything before/after it.
        const firstBrace = text.indexOf('{');
        if (firstBrace === -1) return null;

        // Walk backwards from the end, shrinking until a valid JSON parses.
        for (let end = text.length - 1; end >= firstBrace; end--) {
            if (text[end] !== '}') continue;
            const candidate = text.slice(firstBrace, end + 1);
            try {
                const parsed = JSON.parse(candidate);
                if (parsed?.type === 'question' || parsed?.type === 'recommendations') {
                    return parsed as AssistantPayload;
                }
            } catch {
                // keep shrinking from the right until we find a valid object
            }
        }

        return null;
    };


    const recommendationsComplete = useMemo(() => {
        const msgs = messages as any[];
        return msgs.some((m) => {
            const payload = getAssistantPayload(m);
            return payload?.type === 'recommendations';
        });
    }, [messages]);

    useEffect(() => {
        const el = messagesContainerRef.current;
        if (!el) return;
        el.scrollTop = el.scrollHeight;
    }, [messages, status]);

    // 2) Text submit
    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (recommendationsComplete) return;
        if (isBusy) return;
        const value = text.trim();
        if (!value) return;

        stop(); // NEW: cancel any slow previous stream so it can't overwrite this one[web:13][web:50]
        await sendMessage({ role: 'user', text: value } as any);
        setText('');
    };

    // 3) Option click
    const handleOptionClick = async (
        opt: string | QuestionOption,
        questionId: string,
    ) => {
        if (recommendationsComplete) return;
        if (isBusy) return;

        const value = typeof opt === 'string' ? opt : opt.value;

        setQuestionHistory((prev) =>
            prev.includes(questionId) ? prev : [...prev, questionId],
        );

        const payload = { questionId, answer: value };

        stop(); // NEW: abort any previous /api/chat stream before starting a new one[web:7][web:13]
        await sendMessage({
            role: 'user',
            text: JSON.stringify(payload),
        } as any);
    };


    // 4) Back click
    const handleBackClick = async () => {
        if (!questionHistory.length) return;
        if (isBusy) return;

        const lastId = questionHistory[questionHistory.length - 1];
        setQuestionHistory((prev) => prev.slice(0, -1));

        const payload = { backFromQuestionId: lastId };

        stop(); // NEW
        await sendMessage({
            role: 'user',
            text: JSON.stringify(payload),
        } as any);
    };


 

    const renderVehicleCard = (v: VehiclePayload, index: number) => {
        const titleParts = [v.year, v.make, v.model].filter(Boolean).join(' ');
        const router = useRouter(); // already defined above in your component

        const specs: { label: string; value: string }[] = [
            {
                label: 'Body Style',
                value: v.bodyType || 'Sedan',
            },
            {
                label: 'Fuel Type',
                value: v.fuelType || '—',
            },
            {
                label: 'Year',
                value: v.year ? String(v.year) : '—',
            },
            {
                label: 'Mileage',
                value:
                    v.mileage != null ? `${v.mileage.toLocaleString()} Miles` : '<10k Miles',
            },
            {
                label: 'Price',
                value: v.price != null ? `$${v.price.toLocaleString()}` : '—',
            },
        ];

        const handleViewListing = () => {
            if (!v.id) return;
            router.push(`/find-your-car/${v.id}`);
        };

        return (
            <div
                key={v.id ?? index}
                className="box-border flex flex-col items-start p-10 gap-6 w-full max-w-[664px] bg-white border border-[#E8E8E8] rounded-[35px]"
            >
                <div className="flex flex-col items-start gap-6 w-full max-w-[584px]">
                    {/* Title */}
                    <h3 className="w-full font-['Satoshi_Variable'] font-bold text-[18px] leading-[28px] tracking-[-0.2px] text-[#424242]">
                        {`Recommendation ${index + 1}: ${titleParts || 'Vehicle'}`}
                    </h3>

                    {/* Image from CarListing.thumbnail */}
                    <div className="w-full h-[247px] rounded-[17.1289px] overflow-hidden bg-[#F3F4F6]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {v.thumbnail ? (
                            <img
                                src={v.thumbnail}
                                alt={v.displayName}
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <div className="w-full h-full" />
                        )}
                    </div>

                    {/* Specs */}
                    <div className="flex flex-col items-start gap-2 py-3 w-full">
                        {specs.map((spec) => (
                            <div
                                key={spec.label}
                                className="flex flex-row items-center gap-3 h-[28px]"
                            >
                                {/* Icon placeholder; replace with real icons if you like */}
                                <div className="w-6 h-6 flex items-center justify-center rounded">
                                    <span className="w-3 h-3 rounded-full bg-[#1C274C]" />
                                </div>

                                <span className="font-['Satoshi_Variable'] font-normal text-[18px] leading-[28px] tracking-[-0.2px] text-[#8F8F8F]">
                                    {spec.label}
                                </span>
                                <span className="font-['Satoshi_Variable'] font-normal text-[18px] leading-[28px] tracking-[-0.2px] text-[#8F8F8F]">
                                    :
                                </span>
                                <span className="font-['Satoshi_Variable'] font-bold text-[18px] leading-[28px] tracking-[-0.2px] text-[#424242]">
                                    {spec.value}
                                </span>
                            </div>
                        ))}
                    </div>

                    {/* View listing */}
                    <button
                        type="button"
                        onClick={handleViewListing}
                        className="font-['Satoshi_Variable'] font-bold text-[18px] leading-[28px] tracking-[-0.2px] text-[#008CFF]"
                    >
                        [View Full Listing]
                    </button>
                </div>
            </div>
        );
    };




    const getUserDisplayText = (raw: string) => {
        try {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === 'object') {
                if ('answer' in parsed) return String(parsed.answer);
                if ('backFromQuestionId' in parsed) return 'Back';
            }
        } catch {
            // not JSON
        }
        return raw;
    };

    return (
        <div className="flex flex-col h-screen bg-[#F7F7F7] dark:bg-background">
            {/* Header */}
            <header className="flex items-center justify-between px-7 py-4 bg-[#F7F7F7] dark:bg-card border-b border-[#E8E8E8] dark:border-border">
                <h1 className="font-satoshi text-[28px] font-bold leading-[40px] tracking-[-0.5px] text-[#1E293B] dark:text-foreground">
                    OutTheDoor Bot
                </h1>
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
            </header>

            {/* Messages */}
            <div
                ref={messagesContainerRef}
                className="flex-1 overflow-y-auto px-10 py-8"
            >
                <div className="max-w-[1360px] mx-auto space-y-6">
                    {(messages as any[]).map((m) => {
                        const time = formatTime();

                        if (m.role === 'user') {
                            let rawText: string;
                            if (typeof m.text === 'string') rawText = m.text;
                            else if (typeof m.content === 'string') rawText = m.content;
                            else rawText = JSON.stringify(m);

                            const textContent = getUserDisplayText(rawText);

                            return (
                                <div key={m.id} className="flex justify-end">
                                    <div className="flex flex-col items-end gap-1 max-w-[60%]">
                                        <div className="flex items-end gap-2">
                                            <div className="flex flex-col gap-1">
                                                <div className="px-4 py-3 bg-[#008CFF] text-white rounded-2xl rounded-br-none">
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
                                            <div className="w-10 h-10 rounded-full bg-[#EEF2FF] flex items-center justify-center flex-shrink-0">
                                                <User className="w-5 h-5 text-[#008CFF]" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        }

                        const payload = getAssistantPayload(m);

                        if (payload?.type === 'question') {
                            return (
                                <div key={m.id} className="flex flex-col gap-3">
                                    <div className="flex justify-start">
                                        <div className="flex items-start gap-2 w-full max-w-[600px]">
                                            <div className="w-10 h-10 rounded-full bg-[#EEF2FF] flex items-center justify-center flex-shrink-0">
                                                <span className="font-['Plus_Jakarta_Sans'] font-extrabold text-[16px] leading-[22px] tracking-[-0.007em] text-[#008CFF]">
                                                    OTD
                                                </span>
                                            </div>
                                            <div className="flex flex-col gap-[4px] w-full max-w-[552px]">
                                                <div className="flex flex-col justify-center items-start px-3 py-3 bg-white dark:bg-secondary rounded-[16px] rounded-tl-none">
                                                    <p className="w-full font-['Satoshi_Variable'] font-medium text-[14px] leading-[20px] tracking-[-0.1px] text-[#737373] dark:text-foreground">
                                                        {payload.question}
                                                    </p>
                                                </div>
                                                <span className="w-full font-['Satoshi_Variable'] font-normal text-[12px] leading-[18px] tracking-[-0.1px] text-[#B1B1B1] px-1">
                                                    {time}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-col items-start gap-3 pl-12">
                                        {payload.options.map((opt: any, idx: number) => {
                                            const value = typeof opt === 'string' ? opt : opt.value;
                                            const label = typeof opt === 'string' ? opt : opt.label;
                                            const icon = typeof opt === 'string' ? '' : opt.icon || '';
                                            const desc =
                                                typeof opt === 'string' ? '' : opt.description || '';

                                            return (
                                                <button
                                                    key={idx}
                                                    type="button"
                                                    onClick={() => handleOptionClick(value, payload.id)}
                                                    disabled={isBusy}
                                                    className={`box-border flex flex-row items-center gap-[10px] px-[15px] py-3 min-w-[300px] bg-white border rounded-[16px] text-left transition-colors ${isBusy
                                                            ? 'border-[#E2E2E2] opacity-60 cursor-not-allowed'
                                                            : 'border-[#E2E2E2] hover:border-[#111827] hover:bg-[#F9FAFB]'
                                                        }`}
                                                >
                                                    <span className="font-['Outfit'] font-medium text-[14px] leading-[20px] tracking-[-0.006em] text-[#292929]">
                                                        {label}
                                                    </span>
                                                    {icon && <span className="text-[14px]">{icon}</span>}
                                                    {desc && (
                                                        <span className="font-['Outfit'] font-medium text-[14px] leading-[20px] tracking-[-0.006em] text-[#292929]">
                                                            {desc}
                                                        </span>
                                                    )}
                                                </button>
                                            );
                                        })}

                                        {(payload.showBack ?? true) && (
                                            <button
                                                type="button"
                                                onClick={handleBackClick}
                                                disabled={isBusy}
                                                className={`box-border flex flex-row items-center gap-1 px-[15px] py-3 w-[81px] h-[44px] bg-white border rounded-[16px] ${isBusy
                                                        ? 'border-[#E2E8F0] opacity-60 cursor-not-allowed'
                                                        : 'border-[#E2E8F0] hover:bg-[#F9FAFB]'
                                                    }`}
                                            >
                                                <span className="font-['Satoshi_Variable'] font-medium text-[14px] leading-[20px] tracking-[-0.1px] text-[#292929]">
                                                    Back
                                                </span>
                                                <Undo2 className="w-4 h-4 text-[#1C274C]" />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        }

                        if (payload?.type === 'recommendations') {
                            return (
                                <div key={m.id} className="flex justify-start">
                                    <div className="flex items-start gap-2 max-w-[80%]">
                                        <div className="w-10 h-10 rounded-full bg-[#EEF2FF] flex items-center justify-center flex-shrink-0">
                                            <span className="font-bold text-[16px] text-[#008CFF]">
                                                OTD
                                            </span>
                                        </div>
                                        <div className="flex flex-col gap-2">
                                            <div className="px-4 py-3 bg-white rounded-[20px] rounded-tl-none shadow-sm">
                                                <p className="font-satoshi font-medium text-sm text-[#111827]">
                                                    {payload.summary}
                                                </p>
                                                <div className="mt-4 flex flex-wrap gap-6">
                                                    {payload.vehicles.map((v, idx) => renderVehicleCard(v, idx))}
                                                </div>



                                            </div>
                                            <span className="font-satoshi text-xs text-[#B1B1B1] px-1">
                                                {time}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            );
                        }

                        return null;
                    })}

                    {status === 'streaming' && (
                        <div className="flex justify-start">
                            <div className="flex items-start gap-2">
                                <div className="w-10 h-10 rounded-full bg-[#EEF2FF] flex items-center justify-center">
                                    <span className="font-bold text-[16px] text-[#008CFF]">
                                        OTD
                                    </span>
                                </div>
                                <div className="px-4 py-3 bg-white rounded-[20px] rounded-tl-none">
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

            {!recommendationsComplete && (
                <div className="px-10 py-6">
                    <div className="max-w-[1065px] mx-auto">
                        <form onSubmit={onSubmit}>
                            <div className="flex items-center gap-2 px-4 py-4 bg-white dark:bg-card rounded-[24px] border border-[#E2E8F0] dark:border-border shadow-lg">
                                <Input
                                    value={text}
                                    onChange={(e) => setText(e.target.value)}
                                    placeholder="Message to OutTheDoor..."
                                    className="flex-1 border-0 focus-visible:ring-0 focus-visible:ring-offset-0 font-satoshi text-base text-[#475569] dark:text-foreground placeholder:text-[#94A3B8] bg-transparent"
                                    disabled={isBusy}
                                />
                                <Button
                                    type="submit"
                                    disabled={!text.trim() || isBusy}
                                    className="px-[18px] py-2 bg-[#008CFF] hover:bg-[#0077d9] text-white rounded-[30px] font-satoshi font-medium text-sm h-auto disabled:opacity-50"
                                >
                                    <Send className="w-3.5 h-3.5 mr-1.5" />
                                    Send
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
