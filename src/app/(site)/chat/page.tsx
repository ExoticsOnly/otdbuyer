'use client';

import { useState, useEffect, useRef, useMemo, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Send, Check, User, Undo2, MapPin } from 'lucide-react';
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
    id: number;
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
    thumbnail: string | null;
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

type ConversationPayload = {
    type: 'conversation';
    message: string;
};


type AssistantPayload = QuestionPayload | RecommendationsPayload | ConversationPayload;

type ChatMessage = {
    id: string;
    role: 'user' | 'assistant';
    text: string;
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
    const [zipCode, setZipCode] = useState('');
    const hasSentInitialRef = useRef(false);
    const messagesContainerRef = useRef<HTMLDivElement | null>(null);
    const [questionHistory, setQuestionHistory] = useState<string[]>([]);

    const isBusy = status === 'submitting';
    // Load zip code from localStorage on mount
    useEffect(() => {
        const savedZipCode = localStorage.getItem('userZipCode');
        if (savedZipCode) {
            setZipCode(savedZipCode);
        }
    }, []);

    // Save zip code to localStorage whenever it changes
    useEffect(() => {
        if (zipCode.trim()) {
            localStorage.setItem('userZipCode', zipCode.trim());
        }
    }, [zipCode]);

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
                body: JSON.stringify({
                    messages: uiMessages,
                    threadId,
                    zipCode: zipCode.trim() || null
                }),
            });

            const data = await res.json();

            setMessages((prev) => [
                ...prev,
                { id: crypto.randomUUID(), role: 'user', text: userText },
                { id: data.id, role: data.role, text: data.content },
            ]);
        } catch (e) {
            console.error('sendToApi error', e);
            setMessages(prev => [...prev, {
                id: crypto.randomUUID(),
                role: 'assistant',
                text: 'Sorry, I encountered an error. Please try again.'
            }]);
        } finally {
            setStatus('idle');
        }
    }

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
                if (parsed?.type === 'question' || parsed?.type === 'recommendations' || parsed?.type === 'conversation') {
                    return parsed as AssistantPayload;
                }
            } catch {
                // ignore
            }
        }

        return null;
    };

    // You can keep this for tracking state, but don't use it to hide input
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
        // Removed the recommendationsComplete check here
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

        // Remove the last two messages (user's answer + current question)
        setMessages((prev) => {
            const newMessages = [...prev];
            // Remove last user message (the answer to current question)
            if (newMessages.length > 0 && newMessages[newMessages.length - 1].role === 'user') {
                newMessages.pop();
            }
            // Remove last assistant message (the current question)
            if (newMessages.length > 0 && newMessages[newMessages.length - 1].role === 'assistant') {
                newMessages.pop();
            }
            return newMessages;
        });

        const payload = { backFromQuestionId: lastId };
        await sendToApi(JSON.stringify(payload));
    };

    const renderVehicleCard = (v: VehiclePayload, index: number) => {
        const titleParts = [v.year, v.make, v.model].filter(Boolean).join(" ");

        const specs: { label: string; value: string; icon: string }[] = [
            { label: "Body Style", value: v.bodyType || "Sedan", icon: "/assets/recommendations/bodyStyle.svg" },
            { label: "Fuel Type", value: v.fuelType || "Hybrid", icon: "/assets/recommendations/fuelType.svg" },
            { label: "Year", value: v.year ? String(v.year) : "New", icon: "/assets/recommendations/year.svg" },
            {
                label: "Mileage",
                value: v.mileage != null ? `${v.mileage.toLocaleString()} Miles` : "<10k Miles",
                icon: "/assets/recommendations/mileage.svg",
            },
            {
                label: "Price",
                value: v.price != null ? `$${v.price.toLocaleString()}` : "$28,500",
                icon: "/assets/recommendations/price.svg",
            },
        ];

        // Add distance if available
        if ((v as any).distance !== null && (v as any).distance !== undefined) {
            specs.push({
                label: "Distance",
                value: `${(v as any).distance} miles away`,
                icon: "/assets/recommendations/distance.svg"
            });
        }

        const handleCardClick = () => {
            if (!v.id) return;
            window.open(`/find-your-car/${v.id}`, "_blank");
        };

        const time = formatTime();

        return (
            <div
                key={v.id ?? index}
                onClick={handleCardClick}
                className="box-border flex flex-col items-start p-4 sm:p-6 gap-3 sm:gap-4 w-full bg-white dark:bg-background border border-[#E8E8E8] dark:border-border rounded-[16px] sm:rounded-[24px] cursor-pointer transition-all hover:shadow-lg hover:border-[#008CFF] dark:hover:border-[#008CFF] active:scale-[0.99]"
            >
                <div className="flex flex-col items-start gap-3 sm:gap-4 w-full">
                    <h3 className="w-full font-satoshi font-bold text-[14px] sm:text-[16px] leading-[20px] sm:leading-[24px] tracking-[-0.2px] text-[#424242] dark:text-foreground">
                        {`Recommendation ${index + 1}: ${titleParts || v.displayName || "Vehicle"}`}
                    </h3>

                    <div className="w-full h-[160px] sm:h-[200px] rounded-[12px] sm:rounded-[14px] overflow-hidden bg-[#F3F4F6] dark:bg-muted">
                        {v.thumbnail ? (
                            <img
                                src={v.thumbnail}
                                alt={v.displayName}
                                className="w-full h-full object-cover transition-transform hover:scale-105"
                            />
                        ) : (
                            <div className="w-full h-full" />
                        )}
                    </div>

                    <div className="flex flex-col items-start gap-1.5 sm:gap-2 py-2 w-full">
                        {specs.map((spec) => (
                            <div
                                key={spec.label}
                                className="flex flex-row items-center gap-2 sm:gap-3 h-[20px] sm:h-[24px]"
                            >
                                <div className="w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center rounded flex-shrink-0">
                                    <img src={spec.icon} alt={spec.label} className="w-4 h-4 sm:w-5 sm:h-5" />
                                </div>

                                <span className="font-satoshi text-[12px] sm:text-[14px] leading-[18px] sm:leading-[22px] tracking-[-0.2px] text-[#474747] dark:text-muted-foreground flex items-center">
                                    {spec.label}
                                </span>
                                <span className="font-satoshi text-[12px] sm:text-[14px] leading-[18px] sm:leading-[22px] tracking-[-0.2px] text-[#474747] dark:text-muted-foreground flex items-center">
                                    :
                                </span>
                                <span className="font-satoshi font-bold text-[12px] sm:text-[14px] leading-[18px] sm:leading-[22px] tracking-[-0.2px] text-[#424242] dark:text-foreground flex items-center">
                                    {spec.value}
                                </span>
                            </div>
                        ))}
                    </div>

                    <div className="font-satoshi font-bold text-[12px] sm:text-[14px] leading-[20px] sm:leading-[22px] tracking-[-0.2px] text-[#008CFF] flex items-center gap-1">
                        Click to view full listing
                        <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                    </div>
                </div>
            </div>
        );
    };


    const time = formatTime();
    return (
        <div className="flex flex-col h-screen bg-[#F7F7F7] dark:bg-background pb-20">
            {/* Header with Zip Code Input */}
            <header className="flex items-center justify-center px-4 sm:px-6 lg:px-10 py-2 sm:py-2.5 bg-[#F7F7F7] dark:bg-card border-b border-[#E8E8E8] dark:border-border">
                <div className="flex items-center justify-between w-full max-w-[1360px] gap-2 sm:gap-3">
                    <Button
                        onClick={() => {
                            setMessages([]);
                            setText('');
                            setQuestionHistory([]);
                            hasSentInitialRef.current = false;
                            router.push('/chat');
                        }}
                        disabled={messages.length === 0}
                        className="flex items-center gap-1 px-2.5 sm:px-4 py-1 sm:py-1.5 bg-[#008CFF] hover:bg-[#0077d9] text-white rounded-[30px] font-satoshi font-medium text-xs h-auto flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Plus className="w-3 h-3" />
                        <span className="hidden xs:inline">New Chat</span>
                        <span className="xs:hidden">New Chat</span>
                    </Button>

                    {/* Zip Code Input */}
                    <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-white dark:bg-card border border-[#E2E8F0] dark:border-border rounded-[20px] flex-shrink-0">
                        <MapPin className="w-3.5 h-3.5 text-[#008CFF]" />
                        <input
                            type="text"
                            value={zipCode}
                            onChange={(e) => setZipCode(e.target.value.replace(/\D/g, '').slice(0, 5))}
                            placeholder="Zip Code"
                            className="w-16 sm:w-20 bg-transparent border-0 focus:outline-none font-satoshi text-xs text-[#475569] dark:text-foreground placeholder:text-[#94A3B8]"
                        />
                    </div>
                </div>
            </header>

            {/* Messages - Mobile Responsive */}
            <div
                ref={messagesContainerRef}
                className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-10 py-4 sm:py-6 lg:py-8"
            >
                <div className="max-w-[1360px] mx-auto space-y-4 sm:space-y-6">
                    {messages.length === 0 && status === 'idle' && (
                        <div className="flex justify-start">
                            <div className="flex items-start gap-1.5 sm:gap-2 max-w-fit">

                                <Image
                                    className="rounded-full"
                                    src={"/assets/logo/otd_square_logo.png"}
                                    alt="OTD Logo"
                                    width={44}
                                    height={44}
                                />
                                <div className="flex flex-col gap-[2px] sm:gap-[4px] flex-1 min-w-0">
                                    <div className="flex flex-col justify-center items-start px-3 py-2 sm:px-4 sm:py-3 bg-white dark:bg-secondary rounded-[14px] sm:rounded-[16px] rounded-tl-none">
                                        <p className="w-full font-satoshi font-medium text-[12px] sm:text-[14px] leading-[18px] sm:leading-[20px] tracking-[-0.1px] text-[#737373] dark:text-foreground break-words">
                                            Hi! I'll help you find the perfect car for your needs. What are you looking for?
                                        </p>
                                    </div>
                                    <span className="w-full font-satoshi font-normal text-[10px] sm:text-[12px] leading-[16px] sm:leading-[18px] tracking-[-0.1px] text-[#B1B1B1] px-1">
                                        {time}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}

                    {messages.map((m) => {
                        if (m.role === 'user') {
                            const textContent = getUserDisplayText(m.text);

                            return (
                                <div key={m.id} className="flex justify-end">
                                    <div className="flex flex-col items-end gap-1 max-w-[85%] sm:max-w-[75%] lg:max-w-[60%]">
                                        <div className="flex items-end gap-1.5 sm:gap-2">
                                            <div className="flex flex-col gap-0.5 sm:gap-1">
                                                <div className="px-3 sm:px-4 py-2 sm:py-3 bg-[#008CFF] text-white rounded-xl sm:rounded-2xl rounded-br-none">
                                                    <p className="font-satoshi font-medium text-xs sm:text-sm leading-[18px] sm:leading-5 tracking-[-0.1px] break-words">
                                                        {textContent}
                                                    </p>
                                                </div>
                                                <div className="flex items-center justify-end gap-0.5 sm:gap-1 px-1">
                                                    <span className="font-satoshi text-[10px] sm:text-xs leading-[16px] sm:leading-[18px] tracking-[-0.1px] text-[#737373]">
                                                        {time}
                                                    </span>
                                                    <Check className="w-3 h-3 sm:w-4 sm:h-4 text-[#737373]" />
                                                </div>
                                            </div>
                                            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#EEF2FF] flex items-center justify-center flex-shrink-0">
                                                <User className="w-4 h-4 sm:w-5 sm:h-5 text-[#008CFF]" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        }

                        const payload = getAssistantPayload(m);

                        if (payload?.type === 'question') {
                            return (
                                <div key={m.id} className="flex flex-col gap-2 sm:gap-3">
                                    <div className="flex justify-start">
                                        <div className="flex items-start gap-1.5 sm:gap-2 w-full max-w-full sm:max-w-[90%] lg:max-w-[600px]">
                                            <Image className="rounded-full" src={"/assets/logo/otd_square_logo.png"} alt="OTD Logo" width={44} height={44} />
                                            <div className="flex flex-col gap-[2px] sm:gap-[4px] flex-1 min-w-0">
                                                <div className="flex flex-col justify-center items-start px-3 py-2 sm:px-3 sm:py-3 bg-white dark:bg-secondary rounded-[14px] sm:rounded-[16px] rounded-tl-none">
                                                    <p className="w-full font-satoshi font-medium text-[12px] sm:text-[14px] leading-[18px] sm:leading-[20px] tracking-[-0.1px] text-[#737373] dark:text-foreground break-words">
                                                        {payload.question}
                                                    </p>
                                                </div>
                                                <span className="w-full font-satoshi font-normal text-[10px] sm:text-[12px] leading-[16px] sm:leading-[18px] tracking-[-0.1px] text-[#B1B1B1] px-1">
                                                    {time}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-col items-start gap-2 sm:gap-3 pl-9 sm:pl-12 pr-4 sm:pr-0">
                                        {payload.options.map((opt: any, idx: number) => {
                                            const value = typeof opt === 'string' ? opt : opt.value;
                                            const label = typeof opt === 'string' ? opt : opt.label;
                                            const icon = typeof opt === 'string' ? '' : opt.icon || '';
                                            const desc = typeof opt === 'string' ? '' : opt.description || '';

                                            return (
                                                <button
                                                    key={idx}
                                                    type="button"
                                                    onClick={() => handleOptionClick(value, payload.id)}
                                                    disabled={isBusy}
                                                    className={`box-border flex flex-row items-center gap-2 sm:gap-[10px] px-3 sm:px-[15px] py-2.5 sm:py-3 w-full sm:w-auto sm:min-w-[200px] sm:max-w-[400px] bg-white dark:bg-secondary border rounded-[14px] sm:rounded-[16px] text-left transition-colors ${isBusy
                                                        ? 'border-[#E2E2E2] opacity-60 cursor-not-allowed'
                                                        : 'border-[#E2E2E2] hover:border-[#111827] hover:bg-[#F9FAFB] active:bg-[#F3F4F6]'
                                                        }`}
                                                >
                                                    <span className="font-satoshi font-medium text-[12px] sm:text-[14px] leading-[18px] sm:leading-[20px] tracking-[-0.006em] text-[#292929] dark:text-[#B1B1B1] flex-1 whitespace-nowrap">
                                                        {label}
                                                    </span>
                                                    {icon && <span className="text-[12px] sm:text-[14px] flex-shrink-0">{icon}</span>}
                                                    {desc && (
                                                        <span className="font-satoshi font-medium text-[12px] sm:text-[14px] leading-[18px] sm:leading-[20px] tracking-[-0.006em] text-[#292929] dark:text-[#B1B1B1]">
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
                                                className={`box-border flex flex-row items-center justify-center gap-1 px-4 sm:px-[15px] py-2.5 sm:py-3 w-auto h-[40px] sm:h-[44px] bg-white border rounded-[14px] sm:rounded-[16px] ${isBusy
                                                    ? 'border-[#E2E8F0] opacity-60 cursor-not-allowed'
                                                    : 'border-[#E2E8F0] hover:bg-[#F9FAFB] active:bg-[#F3F4F6]'
                                                    }`}
                                            >
                                                <span className="font-satoshi font-medium text-[12px] sm:text-[14px] leading-[18px] sm:leading-[20px] tracking-[-0.1px] text-[#292929]">
                                                    Back
                                                </span>
                                                <Undo2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#1C274C]" />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        }

                        if (payload?.type === 'recommendations') {
                            return (
                                <div key={m.id} className="flex justify-start">
                                    <div className="flex items-start gap-1.5 sm:gap-2 w-full">
                                        <Image className="rounded-full" src={"/assets/logo/otd_square_logo.png"} alt="OTD Logo" width={44} height={44} />
                                        <div className="flex flex-col gap-1.5 sm:gap-2 flex-1 min-w-0">
                                            <div className="px-3 sm:px-4 py-2.5 sm:py-3 bg-white dark:bg-secondary rounded-[16px] sm:rounded-[20px] rounded-tl-none shadow-sm">
                                                <p className="font-satoshi font-medium text-xs sm:text-sm text-[#111827] dark:text-[#B1B1B1] break-words">
                                                    {payload.summary}
                                                </p>
                                                <div className="mt-3 sm:mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
                                                    {payload.vehicles.map((v, idx) => renderVehicleCard(v, idx))}
                                                </div>
                                            </div>
                                            <span className="font-satoshi text-[10px] sm:text-xs text-[#B1B1B1] px-1">
                                                {time}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            );
                        }

                        if (payload?.type === 'conversation') {
                            return (
                                <div key={m.id} className="flex justify-start">
                                    <div className="flex items-start gap-1.5 sm:gap-2 w-full max-w-full sm:max-w-[90%] lg:max-w-[600px]">
                                        <Image className="rounded-full" src={"/assets/logo/otd_square_logo.png"} alt="OTD Logo" width={44} height={44} />
                                        <div className="flex flex-col gap-[2px] sm:gap-[4px] flex-1 min-w-0">
                                            <div className="flex flex-col justify-center items-start px-3 py-2 sm:px-3 sm:py-3 bg-white dark:bg-secondary rounded-[14px] sm:rounded-[16px] rounded-tl-none">
                                                <p className="w-full font-satoshi font-medium text-[12px] sm:text-[14px] leading-[18px] sm:leading-[20px] tracking-[-0.1px] text-[#737373] dark:text-foreground break-words">
                                                    {(payload as any).message}
                                                </p>
                                            </div>
                                            <span className="w-full font-satoshi font-normal text-[10px] sm:text-[12px] leading-[16px] sm:leading-[18px] tracking-[-0.1px] text-[#B1B1B1] px-1">
                                                {time}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            );
                        }

                        return null;
                    })}
                    {status === 'submitting' && (
                        <div className="flex justify-start mt-20">
                            <div className="flex items-start gap-2">
                                <div className="w-8 h-8 rounded-full bg-[#EEF2FF] flex items-center justify-center">
                                    <Image className="rounded-full" src={"/assets/logo/otd_square_logo.png"} alt="OTD Logo" width={44} height={44} />
                                </div>
                                <div className="px-3 py-2 bg-white dark:bg-secondary rounded-2xl rounded-tl-none">
                                    <div className="flex gap-1">
                                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Input Area - Always visible now */}
            <div className="px-4 sm:px-6 lg:px-10 py-3 sm:py-4 lg:py-6 border-t sm:border-t-0 border-[#E8E8E8] dark:border-border">
                <div className="max-w-[1065px] mx-auto">
                    <form onSubmit={onSubmit}>
                        <div className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 sm:py-3 lg:py-4 bg-white dark:bg-card rounded-[20px] sm:rounded-[24px] border border-[#E2E8F0] dark:border-border shadow-lg">
                            <Input
                                value={text}
                                onChange={(e) => setText(e.target.value)}
                                placeholder={messages.length === 0 ? "Describe what you're looking for..." : "Ask a Follow-up..."}
                                className="flex-1 border-0 focus-visible:ring-0 focus-visible:ring-offset-0 font-satoshi text-sm sm:text-base text-[#475569] dark:text-foreground placeholder:text-[#94A3B8] bg-transparent px-0"
                                disabled={isBusy}
                            />
                            <Button
                                type="submit"
                                disabled={!text.trim() || isBusy}
                                className="px-3 sm:px-[18px] py-1.5 sm:py-2 bg-[#008CFF] hover:bg-[#0077d9] text-white rounded-[30px] font-satoshi font-medium text-xs sm:text-sm h-auto disabled:opacity-50 flex-shrink-0"
                            >
                                <Send className="w-3 h-3 sm:w-3.5 sm:h-3.5 sm:mr-1.5" />
                                <span className="hidden sm:inline">Send</span>
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default function ChatPage() {
    return (
        <Suspense fallback={
            <div className="flex items-center justify-center h-screen bg-[#F7F7F7] dark:bg-background">
                <div className="text-base sm:text-lg text-gray-600 dark:text-gray-400">Loading...</div>
            </div>
        }>
            <ChatPageInner />
        </Suspense>
    );
}