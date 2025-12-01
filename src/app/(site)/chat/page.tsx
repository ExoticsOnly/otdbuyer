'use client';

import { useState, useEffect, useRef, useMemo, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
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
    id: number; // matches CarListing.id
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
    thumbnail: string | null; // CarListing.thumbnail
    images: string[] | null;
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

type ChatMessage = {
    id: string;
    role: 'user' | 'assistant';
    text: string; // raw text or JSON string
};

const getUserDisplayText = (raw: string) => {
    try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
            if ('answer' in parsed) return String(parsed.answer);
            if ('backFromQuestionId' in parsed) return 'Back';
        }
    } catch {
        // not JSON, treat as plain text
    }
    return raw;
};


function ChatPageInner() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const initial = searchParams.get('initial') || '';
    const threadId = searchParams.get('threadId') || 'default-thread';

    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [status, setStatus] = useState<'idle' | 'submitting'>('idle');
    const [text, setText] = useState(initial);
    const hasSentInitialRef = useRef(false);
    const messagesContainerRef = useRef<HTMLDivElement | null>(null);
    const [questionHistory, setQuestionHistory] = useState<string[]>([]);

    const isBusy = status === 'submitting';

    async function sendToApi(userText: string) {
        setStatus('submitting');

        try {
            const uiMessages = [
                ...messages.map((m) => ({
                    id: m.id,
                    role: m.role,
                    text: m.text,
                })),
                { id: crypto.randomUUID(), role: 'user' as const, text: userText },
            ];

            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ messages: uiMessages, threadId }),
            });

            const data = await res.json(); // { id, role, content }

            setMessages((prev) => [
                ...prev,
                { id: crypto.randomUUID(), role: 'user', text: userText },
                { id: data.id, role: data.role, text: data.content },
            ]);
        } catch (e) {
            console.error('sendToApi error', e);
        } finally {
            setStatus('idle');
        }
    }

    // Initial message from ?initial=
    useEffect(() => {
        if (!initial) return;
        if (hasSentInitialRef.current) return;
        hasSentInitialRef.current = true;

        sendToApi(initial);
        setText('');
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [initial]);

    const formatTime = () => {
        const now = new Date();
        return now.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
        });
    };

    const getAssistantPayload = (m: ChatMessage): AssistantPayload | null => {
        if (m.role !== 'assistant') return null;

        const text = m.text.trim();
        const firstBrace = text.indexOf('{');
        if (firstBrace === -1) return null;

        for (let end = text.length - 1; end >= firstBrace; end--) {
            if (text[end] !== '}') continue;
            const candidate = text.slice(firstBrace, end + 1);
            try {
                const parsed = JSON.parse(candidate);
                if (parsed?.type === 'question' || parsed?.type === 'recommendations') {
                    return parsed as AssistantPayload;
                }
            } catch {
                // ignore
            }
        }

        return null;
    };

    const recommendationsComplete = useMemo(
        () =>
            messages.some((m) => {
                const payload = getAssistantPayload(m);
                return payload?.type === 'recommendations';
            }),
        [messages],
    );

    useEffect(() => {
        const el = messagesContainerRef.current;
        if (!el) return;
        el.scrollTop = el.scrollHeight;
    }, [messages, status]);

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (recommendationsComplete) return;
        if (isBusy) return;
        const value = text.trim();
        if (!value) return;

        await sendToApi(value);
        setText('');
    };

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
        await sendToApi(JSON.stringify(payload));
    };

    const handleBackClick = async () => {
        if (!questionHistory.length) return;
        if (isBusy) return;

        const lastId = questionHistory[questionHistory.length - 1];
        setQuestionHistory((prev) => prev.slice(0, -1));

        const payload = { backFromQuestionId: lastId };
        await sendToApi(JSON.stringify(payload));
    };

    const renderVehicleCard = (v: VehiclePayload, index: number) => {
        const titleParts = [v.year, v.make, v.model].filter(Boolean).join(" ");

        const specs: { label: string; value: string; icon: string }[] = [
            {
                label: "Body Style",
                value: v.bodyType || "Sedan",
                icon: "/assets/recommendations/bodyStyle.svg",
            },
            {
                label: "Fuel Type",
                value: v.fuelType || "Hybrid",
                icon: "/assets/recommendations/fuelType.svg",
            },
            {
                label: "Year",
                value: v.year ? String(v.year) : "New",
                icon: "/assets/recommendations/year.svg",
            },
            {
                label: "Mileage",
                value:
                    v.mileage != null
                        ? `${v.mileage.toLocaleString()} Miles`
                        : "<10k Miles",
                icon: "/assets/recommendations/mileage.svg",
            },
            {
                label: "Price",
                value: v.price != null ? `$${v.price.toLocaleString()}` : "$28,500",
                icon: "/assets/recommendations/price.svg",
            },
        ];

        const handleViewListing = () => {
            if (!v.id) return;
            window.open(`/find-your-car/${v.id}`, "_blank");
        };

        return (
            <div
                key={v.id ?? index}
                className="box-border flex flex-col items-start p-10 gap-6 w-[664px] h-[691px] bg-white dark:bg-card border border-[#E8E8E8] dark:border-border rounded-[35px]"
            >
                <div className="flex flex-col items-start gap-6 w-[584px] h-[589px]">
                    <h3 className="w-full h-[28px] font-['Satoshi_Variable'] font-bold text-[18px] leading-[28px] tracking-[-0.2px] text-[#424242] dark:text-foreground">
                        {`Recommendation ${index + 1}: ${titleParts || v.displayName || "Vehicle"
                            }`}
                    </h3>

                    <div className="w-[584px] h-[687px] min-h-[287px] rounded-[17.1289px] overflow-hidden bg-[#F3F4F6] dark:bg-muted">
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

                    <div className="flex flex-col items-start gap-2 py-3 w-[584px] h-[196px]">
                        {specs.map((spec) => (
                            <div
                                key={spec.label}
                                className="flex flex-row items-center gap-3 h-[28px] w-[256px]"
                            >
                                <div className="w-6 h-6 flex items-center justify-center rounded">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={spec.icon}
                                        alt={spec.label}
                                        className="w-6 h-6"
                                    />
                                </div>

                                <span className="font-['Satoshi_Variable'] font-normal text-[18px] leading-[28px] tracking-[-0.2px] text-[#8F8F8F] dark:text-muted-foreground flex items-center">
                                    {spec.label}
                                </span>
                                <span className="font-['Satoshi_Variable'] font-normal text-[18px] leading-[28px] tracking-[-0.2px] text-[#8F8F8F] dark:text-muted-foreground flex items-center">
                                    :
                                </span>
                                <span className="font-['Satoshi_Variable'] font-bold text-[18px] leading-[28px] tracking-[-0.2px] text-[#424242] dark:text-foreground flex items-center">
                                    {spec.value}
                                </span>
                            </div>
                        ))}
                    </div>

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




    const time = formatTime();

    return (
        <div className="flex flex-col h-screen bg-[#F7F7F7] dark:bg-background">
            {/* Header */}
            <header className="flex items-center justify-between px-7 py-4 bg-[#F7F7F7] dark:bg-card border-b border-[#E8E8E8] dark:border-border">
                <h1 className="font-satoshi text-[28px] font-bold leading-[40px] tracking-[-0.5px] text-[#1E293B] dark:text-foreground">
                    OutTheDoor Bot
                </h1>
                <Button
                    onClick={() => {
                        setMessages([]);
                        setText('');
                        setQuestionHistory([]);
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
                    {messages.map((m) => {
                        if (m.role === 'user') {
                            const textContent = getUserDisplayText(m.text);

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
                                                    className={`box-border flex flex-row items-center gap-[10px] px-[15px] py-3 min-w-[300px] bg-white dark:bg-secondary border rounded-[16px] text-left transition-colors ${isBusy
                                                        ? 'border-[#E2E2E2] opacity-60 cursor-not-allowed'
                                                        : 'border-[#E2E2E2] hover:border-[#111827] hover:bg-[#F9FAFB]'
                                                        }`}
                                                >
                                                    <span className="font-['Outfit'] font-medium text-[14px] leading-[20px] tracking-[-0.006em] text-[#292929] dark:text-[#B1B1B1]">
                                                        {label}
                                                    </span>
                                                    {icon && <span className="text-[14px]">{icon}</span>}
                                                    {desc && (
                                                        <span className="font-['Outfit'] font-medium text-[14px] leading-[20px] tracking-[-0.006em] text-[#292929] dark:text-[#B1B1B1]">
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
                                            <div className="px-4 py-3 bg-white dark:bg-secondary rounded-[20px] rounded-tl-none shadow-sm">
                                                <p className="font-satoshi font-medium text-sm text-[#111827] dark:text-[#B1B1B1]">
                                                    {payload.summary}
                                                </p>
                                                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-8 min-w-max">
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


export default function ChatPage() {
    return (
        <Suspense>
            <ChatPageInner />
        </Suspense>
    );
}