"use client";

import { useState } from "react";

const ChatbotIcon = () => (
    <svg width="94" height="94" viewBox="0 0 94 94" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="94" height="94" rx="30" fill="#008CFF" />
        <path d="M40.3327 73.6666H53.666M36.3327 20.3333H57.666M46.9993 28.3333V20.3333M25.666 46.9999H68.3327M60.3327 65.6666L64.3327 73.6666M33.666 65.6666L29.666 73.6666M37.666 56.3333H37.6927M56.3327 56.3333H56.3593M38.466 65.6666H55.5327C60.0131 65.6666 62.2533 65.6666 63.9646 64.7946C65.4699 64.0277 66.6937 62.8038 67.4607 61.2985C68.3327 59.5872 68.3327 57.347 68.3327 52.8666V41.1333C68.3327 36.6528 68.3327 34.4126 67.4607 32.7013C66.6937 31.196 65.4699 29.9722 63.9646 29.2052C62.2533 28.3333 60.0131 28.3333 55.5327 28.3333H38.466C33.9856 28.3333 31.7454 28.3333 30.0341 29.2052C28.5288 29.9722 27.305 31.196 26.538 32.7013C25.666 34.4126 25.666 36.6528 25.666 41.1333V52.8666C25.666 57.347 25.666 59.5872 26.538 61.2985C27.305 62.8038 28.5288 64.0277 30.0341 64.7946C31.7454 65.6666 33.9856 65.6666 38.466 65.6666ZM38.9993 56.3333C38.9993 57.0696 38.4024 57.6666 37.666 57.6666C36.9296 57.6666 36.3327 57.0696 36.3327 56.3333C36.3327 55.5969 36.9296 54.9999 37.666 54.9999C38.4024 54.9999 38.9993 55.5969 38.9993 56.3333ZM57.666 56.3333C57.666 57.0696 57.0691 57.6666 56.3327 57.6666C55.5963 57.6666 54.9993 57.0696 54.9993 56.3333C54.9993 55.5969 55.5963 54.9999 56.3327 54.9999C57.0691 54.9999 57.666 55.5969 57.666 56.3333Z" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

export default function ChatbotWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { text: "Hi there", sender: "bot", time: "4:02 PM" },
        { text: "You are now speaking with fin HOw i can help?", sender: "bot", time: "4:02 PM" },
    ]);
    const [inputValue, setInputValue] = useState("");
    const [isTyping, setIsTyping] = useState(false);

    const toggleChat = () => {
        setIsOpen(!isOpen);
    };

    const handleSend = () => {
        if (inputValue.trim()) {
            // Add user message
            setMessages([...messages, { text: inputValue, sender: "user", time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) }]);
            setInputValue("");

            // Show typing indicator
            setIsTyping(true);

            // Simulate bot response after 1 second
            setTimeout(() => {
                setIsTyping(false);
                setMessages(prev => [...prev, {
                    text: "Thanks for your message! How can I assist you further?",
                    sender: "bot",
                    time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
                }]);
            }, 1000);
        }
    };

    return (
        <>
            {/* Floating Button */}
            <button
                onClick={toggleChat}
                className="fixed bottom-4 right-8 z-50 h-[94px] w-[94px] scale-[0.65] transition-transform duration-300 hover:scale-[0.7]"
                aria-label="Open chatbot"
                aria-expanded={isOpen}
            >
                <ChatbotIcon />
            </button>

            {/* Chat Panel */}
            {isOpen && (
                <div className="fixed bottom-24 right-6 z-50 flex h-[600px] w-[380px] flex-col rounded-3xl border border-gray-200 bg-[#F5F5F7] shadow-2xl transition-all duration-300 dark:border-gray-700 dark:bg-slate-900 md:w-[400px]">
                    {/* Chat Header */}
                    <div className="flex items-center justify-between rounded-t-3xl bg-white p-4 dark:bg-slate-800">
                        <div className="flex items-center gap-3">
                            <div className="relative">
                                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-orange-400 to-pink-400 flex items-center justify-center text-white font-semibold">
                                    MC
                                </div>
                                <div className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-green-500"></div>
                            </div>
                            <div>
                                <h3 className="font-semibold text-gray-900 dark:text-white -mb-3 mt-2">Mireya Conner</h3>
                                <p className="text-xs text-green-600">Online</p>
                            </div>
                        </div>
                        <button
                            onClick={toggleChat}
                            className="text-gray-500 hover:text-gray-700 focus:outline-none dark:text-gray-400"
                            aria-label="Close chat"
                        >
                            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    {/* Chat Body */}
                    <div className="flex-1 space-y-4 overflow-y-auto p-4">
                        {messages.map((message, index) => (
                            <div
                                key={index}
                                className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}
                            >
                                <div className={`max-w-[80%] ${message.sender === "user" ? "order-2" : "order-1"}`}>
                                    <div
                                        className={`rounded-2xl px-4 py-2 ${message.sender === "user"
                                                ? "bg-[#008CFF] text-white rounded-br-sm"
                                                : "bg-white text-gray-900 rounded-bl-sm dark:bg-slate-800 dark:text-white"
                                            }`}
                                    >
                                        <p className="text-sm">{message.text}</p>
                                    </div>
                                    <p className={`mt-1 text-xs text-gray-500 ${message.sender === "user" ? "text-right" : "text-left"}`}>
                                        {message.time}
                                    </p>
                                </div>
                            </div>
                        ))}

                        {/* Typing Indicator */}
                        {isTyping && (
                            <div className="flex justify-start">
                                <div className="bg-white rounded-2xl rounded-bl-sm px-4 py-3 dark:bg-slate-800">
                                    <div className="flex gap-1">
                                        <div className="h-2 w-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: "0ms" }}></div>
                                        <div className="h-2 w-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: "150ms" }}></div>
                                        <div className="h-2 w-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: "300ms" }}></div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Chat Footer / Input */}
                    <div className="rounded-b-3xl bg-white p-4 dark:bg-slate-800">
                        <div className="flex items-center gap-2 rounded-full bg-gray-100 px-2 py-2 dark:bg-slate-700">
                            <button className="text-gray-500 hover:text-gray-700 dark:text-gray-400">
                                <svg width="20" height="21" viewBox="0 0 20 21" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M18.9779 9.44975L9.96231 18.4654C7.91206 20.5156 4.58794 20.5156 2.53769 18.4654C0.487437 16.4151 0.487437 13.091 2.53769 11.0407L11.5533 2.02513C12.9201 0.658291 15.1362 0.658291 16.503 2.02513C17.8699 3.39196 17.8699 5.60804 16.503 6.97487L7.84099 15.6369C7.15757 16.3203 6.04953 16.3203 5.36612 15.6369C4.6827 14.9535 4.6827 13.8455 5.36612 13.1621L12.9675 5.56066" stroke="#667085" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                                </svg>

                            </button>
                            <input
                                type="text"
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                                placeholder="Type a message..."
                                className="flex-1 bg-transparent text-sm text-gray-900 placeholder-gray-500 focus:outline-none dark:text-white dark:placeholder-gray-400"
                            />
                            <button
                                onClick={handleSend}
                                className="rounded-full bg-[#008CFF] p-2 text-white hover:bg-[#0077dd] focus:outline-none"
                            >
                                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <g clip-path="url(#clip0_45328_29737)">
                                        <path d="M8.74928 11.2501L17.4993 2.50014M8.85559 11.5235L11.0457 17.1552C11.2386 17.6513 11.3351 17.8994 11.4741 17.9718C11.5946 18.0346 11.7381 18.0347 11.8587 17.972C11.9978 17.8998 12.0946 17.6518 12.2881 17.1559L17.78 3.08281C17.9547 2.63516 18.0421 2.41133 17.9943 2.26831C17.9528 2.1441 17.8553 2.04663 17.7311 2.00514C17.5881 1.95736 17.3643 2.0447 16.9166 2.21939L2.84349 7.71134C2.34759 7.90486 2.09965 8.00163 2.02739 8.14071C1.96475 8.26129 1.96483 8.40483 2.02761 8.52533C2.10004 8.66433 2.3481 8.7608 2.84422 8.95373L8.47589 11.1438C8.5766 11.183 8.62695 11.2026 8.66935 11.2328C8.70693 11.2596 8.7398 11.2925 8.7666 11.3301C8.79685 11.3725 8.81643 11.4228 8.85559 11.5235Z" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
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
