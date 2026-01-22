"use client";
import { useState, useEffect, useRef } from "react";
import DirectChatModal from "./DirectChatModal";
import { X } from "lucide-react";

type ChatMessage = {
    text: string;
    sender: "user" | "bot";
    time: string;
    showConnectCTA?: boolean;
};

type ChatbotWidgetProps = {
    listing: any;
    calculatedPricing?: {
        listingPrice: number;
        salesTax: number;
        registrationFee: number;
        dealerFees: number;
        otdPrice: number;
    };
    zipCode?: string;
    onConnectClick: () => void;
};


export default function ChatbotWidget({ listing, onConnectClick, calculatedPricing, zipCode }: ChatbotWidgetProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<ChatMessage[]>([
        { text: "Hi there 👋", sender: "bot", time: "4:02 PM" },
        {
            text: "Ask me anything about this car – price, value, whether it fits your needs, or if it's a good deal.",
            sender: "bot",
            time: "4:02 PM",
        },
    ]);
    const [inputValue, setInputValue] = useState("");
    const [isTyping, setIsTyping] = useState(false);

    // 🆕 Direct Chat State
    const [isDirectChatOpen, setIsDirectChatOpen] = useState(false);
    const [directChatConversation, setDirectChatConversation] = useState<any>(null);
    const [anonymousUserId, setAnonymousUserId] = useState<string | undefined>(undefined);
    const [isAnonymous, setIsAnonymous] = useState(false);
    const [loadingDirectChat, setLoadingDirectChat] = useState(false);

    const lastMessageRef = useRef<HTMLDivElement | null>(null);

    // 🆕 Check for existing anonymous session on mount
    useEffect(() => {
        const storedAnonymousUserId = localStorage.getItem(`anonymous_user_${listing.id}`);
        if (storedAnonymousUserId) {
            setAnonymousUserId(storedAnonymousUserId);
        }
    }, [listing.id]);

    useEffect(() => {
        if (!isOpen || !lastMessageRef.current) return;
        lastMessageRef.current.scrollIntoView({
            behavior: "smooth",
            block: "start",
        });
    }, [messages, isTyping, isOpen]);

    const toggleChat = () => setIsOpen((prev) => !prev);

    const handleSend = async () => {
        const trimmed = inputValue.trim();
        if (!trimmed) return;

        const now = new Date().toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
        });

        setMessages((prev) => [...prev, { text: trimmed, sender: "user", time: now }]);
        setInputValue("");
        setIsTyping(true);

        try {
            const history = [...messages, { text: trimmed, sender: "user", time: now }].map(
                (m) => ({
                    role: m.sender === "user" ? "user" : "assistant",
                    content: m.text,
                })
            );

            const listingForChat = {
                ...listing,
                zipCode,
                // override/augment with latest computed numbers
                taxes: calculatedPricing?.salesTax ?? listing?.taxes,
                registrationFees: calculatedPricing?.registrationFee ?? listing?.registrationFees,
                dealerFees: calculatedPricing?.dealerFees ?? listing?.dealerFees,
                otdPrice: calculatedPricing?.otdPrice ?? listing?.otdPrice,
            };

            const res = await fetch("/api/car-chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ messages: history, listing: listingForChat }),
            });

            const data: { text: string; showConnectCTA?: boolean } = await res.json();

            const botMsg: ChatMessage = {
                text: data.text,
                sender: "bot",
                time: new Date().toLocaleTimeString("en-US", {
                    hour: "numeric",
                    minute: "2-digit",
                }),
                showConnectCTA: data.showConnectCTA,
            };

            setMessages((prev) => [...prev, botMsg]);
        } catch {
            setMessages((prev) => [
                ...prev,
                {
                    text: "Sorry, something went wrong while fetching advice. Please try again.",
                    sender: "bot",
                    time: new Date().toLocaleTimeString("en-US", {
                        hour: "numeric",
                        minute: "2-digit",
                    }),
                },
            ]);
        } finally {
            setIsTyping(false);
        }
    };

    // 🆕 Handle Direct Chat with Dealer
    const handleDirectChat = async () => {
        setLoadingDirectChat(true);
        try {
            const response = await fetch("/api/conversations/create-anonymous", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ listingId: listing.id })
            });

            if (response.ok) {
                const data = await response.json();
                setDirectChatConversation(data.conversation);
                setIsAnonymous(data.isAnonymous);
                if (data.anonymousUserId) {
                    setAnonymousUserId(data.anonymousUserId);
                }
                setIsDirectChatOpen(true);
            } else {
                const error = await response.json();
                console.error("Failed to create conversation:", error);
                alert("Failed to start chat. Please try again.");
            }
        } catch (error) {
            console.error("Error creating conversation:", error);
            alert("Failed to start chat. Please try again.");
        } finally {
            setLoadingDirectChat(false);
        }
    };

    return (
        <>
            {/* Direct Chat Modal */}
            {directChatConversation && (
                <DirectChatModal
                    conversation={directChatConversation}
                    isOpen={isDirectChatOpen}
                    onClose={() => setIsDirectChatOpen(false)}
                    anonymousUserId={anonymousUserId}
                    isAnonymous={isAnonymous}
                />
            )}

            {/* Floating Button */}
            <button
                onClick={toggleChat}
                className="fixed bottom-4 right-8 z-50 h-[144px] w-[144px] scale-[0.65] transition-transform duration-300 hover:scale-[0.7]"
                aria-label="Open chatbot"
                aria-expanded={isOpen}
            >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src="/assets/findCar/chatBotIcon.svg"
                    alt="Chat bot icon"
                    width={144}
                    height={144}
                    className="h-full w-full"
                />
            </button>

            {isOpen && (
                <div className="fixed bottom-24 right-6 z-50 flex h-[600px] w-[380px] flex-col rounded-3xl border border-gray-200 bg-[#F5F5F7] shadow-2xl transition-all duration-300 dark:border-gray-700 dark:bg-background md:w-[400px]">
                    {/* Header */}
                    <div className="flex items-center justify-between rounded-t-3xl bg-white p-4 dark:bg-background">
                        <div className="flex items-center gap-3">
                            <div className="relative">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-pink-400 text-white font-semibold">
                                    AI
                                </div>
                                <div className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-green-500" />
                            </div>
                            <div>
                                <h3 className="mt-2 -mb-3 font-semibold text-gray-900 dark:text-white">
                                    AI Assistant
                                </h3>
                                <p className="text-xs text-green-600">Online</p>
                            </div>
                        </div>
                        <button
                            onClick={toggleChat}
                            className="text-gray-500 hover:text-gray-700 focus:outline-none dark:text-gray-400"
                            aria-label="Close chat"
                        >
                            <X size={18} />
                        </button>
                    </div>

                    {/* Body */}
                    <div className="flex-1 space-y-4 overflow-y-auto p-4">
                        {messages.map((message, index) => {
                            const isLast = index === messages.length - 1;
                            return (
                                <div
                                    key={index}
                                    ref={isLast ? lastMessageRef : null}
                                    className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"
                                        }`}
                                >
                                    <div
                                        className={`max-w-[80%] ${message.sender === "user" ? "order-2" : "order-1"
                                            }`}
                                    >
                                        <div
                                            className={`rounded-2xl px-4 py-2 ${message.sender === "user"
                                                ? "bg-[#008CFF] text-white rounded-br-sm"
                                                : "bg-white text-gray-900 rounded-bl-sm dark:bg-[#191919] dark:text-white"
                                                }`}
                                        >
                                            <p className="text-sm whitespace-pre-line">{message.text}</p>

                                            {message.sender === "bot" && message.showConnectCTA && (
                                                <div className="space-y-2 mt-3">
                                                    <button
                                                        type="button"
                                                        onClick={onConnectClick}
                                                        className="w-full h-10 px-4 bg-[#008CFF] hover:bg-[#0077DD] text-white rounded-[30px] flex items-center justify-center transition-colors text-sm font-medium"
                                                    >
                                                        Connect
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={handleDirectChat}
                                                        disabled={loadingDirectChat}
                                                        className="w-full h-10 px-4 bg-white hover:bg-gray-50 text-[#008CFF] border border-[#008CFF] rounded-[30px] flex items-center justify-center transition-colors text-sm font-medium disabled:opacity-50 dark:bg-[#191919] dark:hover:bg-[#252525]"
                                                    >
                                                        {loadingDirectChat ? (
                                                            <>
                                                                <svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                                </svg>
                                                                Starting Chat...
                                                            </>
                                                        ) : (
                                                            "💬 Chat with Dealer"
                                                        )}
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                        <p
                                            className={`mt-1 text-xs text-gray-500 ${message.sender === "user" ? "text-right" : "text-left"
                                                }`}
                                        >
                                            {message.time}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}

                        {isTyping && (
                            <div
                                ref={!messages.length ? lastMessageRef : null}
                                className="flex justify-start"
                            >
                                <div className="rounded-2xl rounded-bl-sm bg-white px-4 py-3 dark:bg-background">
                                    <div className="flex gap-1">
                                        <div
                                            className="h-2 w-2 rounded-full bg-gray-400 animate-bounce"
                                            style={{ animationDelay: "0ms" }}
                                        />
                                        <div
                                            className="h-2 w-2 rounded-full bg-gray-400 animate-bounce"
                                            style={{ animationDelay: "150ms" }}
                                        />
                                        <div
                                            className="h-2 w-2 rounded-full bg-gray-400 animate-bounce"
                                            style={{ animationDelay: "300ms" }}
                                        />
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="rounded-b-3xl bg-white p-4 dark:bg-background">
                        <div className="flex items-center gap-2 rounded-full bg-gray-100 px-2 py-2 dark:bg-[#191919]">
                            <input
                                type="text"
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                                placeholder="Ask about this car..."
                                className="flex-1 bg-transparent pl-4 text-sm text-gray-900 placeholder-gray-500 focus:outline-none dark:text-white dark:placeholder-gray-400"
                            />
                            <button
                                onClick={handleSend}
                                className="rounded-full bg-[#008CFF] p-2 text-white hover:bg-[#0077dd] focus:outline-none"
                            >
                                <svg
                                    width="20"
                                    height="20"
                                    viewBox="0 0 20 20"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                >
                                    <g clipPath="url(#clip0_45328_29737)">
                                        <path
                                            d="M8.74928 11.2501L17.4993 2.50014M8.85559 11.5235L11.0457 17.1552C11.2386 17.6513 11.3351 17.8994 11.4741 17.9718C11.5946 18.0346 11.7381 18.0347 11.8587 17.972C11.9978 17.8998 12.0946 17.6518 12.2881 17.1559L17.78 3.08281C17.9547 2.63516 18.0421 2.41133 17.9943 2.26831C17.9528 2.1441 17.8553 2.04663 17.7311 2.00514C17.5881 1.95736 17.3643 2.0447 16.9166 2.21939L2.84349 7.71134C2.34759 7.90486 2.09965 8.00163 2.02739 8.14071C1.96475 8.26129 1.96483 8.40483 2.02761 8.52533C2.10004 8.66433 2.3481 8.7608 2.84422 8.95373L8.47589 11.1438C8.5766 11.183 8.62695 11.2026 8.66935 11.2328C8.70693 11.2596 8.7398 11.2925 8.7666 11.3301C8.79685 11.3725 8.81643 11.4228 8.85559 11.5235Z"
                                            stroke="white"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </g>
                                    <defs>
                                        <clipPath id="clip0_45328_29737">
                                            <rect width="20" height="20" fill="white" />
                                        </clipPath>
                                    </defs>
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
