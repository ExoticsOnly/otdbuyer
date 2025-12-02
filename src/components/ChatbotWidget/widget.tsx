"use client";

import { useState } from "react";

type ChatMessage = {
    text: string;
    sender: "user" | "bot";
    time: string;
    showConnectCTA?: boolean;
};

type ChatbotWidgetProps = {
    listing: any; // you can replace any with a proper type for transformedListing
    onConnectClick: () => void;
};

export default function ChatbotWidget({ listing, onConnectClick }: ChatbotWidgetProps) {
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

    const toggleChat = () => setIsOpen((prev) => !prev);

    const handleSend = async () => {
        const trimmed = inputValue.trim();
        if (!trimmed) return;

        const now = new Date().toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
        });

        // add user message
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

            console.log("Listing sent to chatbot API:", listing);   
            console.log("Message history sent to chatbot API:", history);   

            const res = await fetch("/api/car-chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ messages: history, listing }),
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

    return (
        <>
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

            {/* Chat Panel */}
            {isOpen && (
                <div className="fixed bottom-24 right-6 z-50 flex h-[600px] w-[380px] flex-col rounded-3xl border border-gray-200 bg-[#F5F5F7] shadow-2xl transition-all duration-300 dark:border-gray-700 dark:bg-slate-900 md:w-[400px]">
                    {/* Header */}
                    <div className="flex items-center justify-between rounded-t-3xl bg-white p-4 dark:bg-slate-800">
                        <div className="flex items-center gap-3">
                            <div className="relative">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-pink-400 text-white font-semibold">
                                    MC
                                </div>
                                <div className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-green-500" />
                            </div>
                            <div>
                                <h3 className="mt-2 -mb-3 font-semibold text-gray-900 dark:text-white">
                                    Mireya Conner
                                </h3>
                                <p className="text-xs text-green-600">Online</p>
                            </div>
                        </div>
                        <button
                            onClick={toggleChat}
                            className="text-gray-500 hover:text-gray-700 focus:outline-none dark:text-gray-400"
                            aria-label="Close chat"
                        >
                            <svg
                                className="h-6 w-6"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M6 18L18 6M6 6l12 12"
                                />
                            </svg>
                        </button>
                    </div>

                    {/* Body */}
                    <div className="flex-1 space-y-4 overflow-y-auto p-4">
                        {messages.map((message, index) => (
                            <div
                                key={index}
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
                                                : "bg-white text-gray-900 rounded-bl-sm dark:bg-slate-800 dark:text-white"
                                            }`}
                                    >
                                        <p className="text-sm whitespace-pre-line">
                                            {message.text}
                                        </p>

                                        {message.sender === "bot" && message.showConnectCTA && (
                                            <button
                                                type="button"
                                                onClick={onConnectClick}
                                                className="mt-3 w-full h-10 px-4 bg-[#008CFF] hover:bg-[#0077DD] text-white rounded-[30px] flex items-center justify-center transition-colors text-sm font-medium"
                                            >
                                                Connect
                                            </button>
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
                        ))}

                        {isTyping && (
                            <div className="flex justify-start">
                                <div className="rounded-2xl rounded-bl-sm bg-white px-4 py-3 dark:bg-slate-800">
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
                    <div className="rounded-b-3xl bg-white p-4 dark:bg-slate-800">
                        <div className="flex items-center gap-2 rounded-full bg-gray-100 px-2 py-2 dark:bg-slate-700">
                            <button className="text-gray-500 hover:text-gray-700 dark:text-gray-400">
                                <svg
                                    width="20"
                                    height="21"
                                    viewBox="0 0 20 21"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                >
                                    <path
                                        d="M18.9779 9.44975L9.96231 18.4654C7.91206 20.5156 4.58794 20.5156 2.53769 18.4654C0.487437 16.4151 0.487437 13.091 2.53769 11.0407L11.5533 2.02513C12.9201 0.658291 15.1362 0.658291 16.503 2.02513C17.8699 3.39196 17.8699 5.60804 16.503 6.97487L7.84099 15.6369C7.15757 16.3203 6.04953 16.3203 5.36612 15.6369C4.6827 14.9535 4.6827 13.8455 5.36612 13.1621L12.9675 5.56066"
                                        stroke="#667085"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                            </button>
                            <input
                                type="text"
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                                placeholder="Ask about this car..."
                                className="flex-1 bg-transparent text-sm text-gray-900 placeholder-gray-500 focus:outline-none dark:text-white dark:placeholder-gray-400"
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
