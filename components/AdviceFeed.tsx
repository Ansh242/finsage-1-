
import React, { useState, useEffect, useRef } from 'react';
import type { ChartData, Transaction } from '../types';
import { getAdvice, getChatResponse } from '../services/geminiService';

interface AdviceFeedProps {
    chartData: ChartData[];
    transactions: Transaction[];
    score: number;
}

interface Message {
    role: 'user' | 'model';
    content: string;
}

const AdviceFeed: React.FC<AdviceFeedProps> = ({ transactions, score }) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const fetchInitialAdvice = async () => {
            setIsLoading(true);
            try {
                if (transactions.length > 0) {
                    const advice = await getAdvice(transactions, score);
                    setMessages([{ role: 'model', content: advice }]);
                } else {
                    setMessages([{ role: 'model', content: "Hello! I'm FinSage, your AI financial coach. Add some transactions, and I can give you personalized advice." }]);
                }
            } catch (error) {
                console.error(error);
                setMessages([{ role: 'model', content: "Sorry, I'm having trouble connecting right now. Please try again later." }]);
            } finally {
                setIsLoading(false);
            }
        };
        fetchInitialAdvice();
    }, [transactions, score]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const newUserMessage: Message = { role: 'user', content: input };
        setMessages(prev => [...prev, newUserMessage]);
        setInput('');
        setIsLoading(true);

        // Convert message history to Gemini format
        const history = messages.map(msg => ({
            role: msg.role === 'user' ? 'user' : 'model',
            parts: [{ text: msg.content }]
        }));

        try {
            const stream = await getChatResponse(history, input, transactions);
            
            let modelResponse = '';
            setMessages(prev => [...prev, { role: 'model', content: '' }]);

            for await (const chunk of stream) {
                const chunkText = chunk.text;
                modelResponse += chunkText;
                setMessages(prev => {
                    const newMessages = [...prev];
                    newMessages[newMessages.length - 1] = { role: 'model', content: modelResponse };
                    return newMessages;
                });
            }
        } catch (error) {
            console.error(error);
            setMessages(prev => [...prev, { role: 'model', content: "I encountered an error. Please try again." }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="bg-slate-800 rounded-2xl h-full flex flex-col border border-slate-700 shadow-lg">
            <div className="flex-1 p-6 overflow-y-auto">
                <div className="space-y-4">
                    {messages.map((msg, index) => (
                        <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-lg px-4 py-2 rounded-xl ${msg.role === 'user' ? 'bg-emerald-600 text-white' : 'bg-slate-700 text-slate-200'}`}>
                                <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                            </div>
                        </div>
                    ))}
                    {isLoading && messages.length > 0 && (
                         <div className="flex justify-start">
                             <div className="max-w-lg px-4 py-2 rounded-xl bg-slate-700 text-slate-200">
                                <div className="flex items-center space-x-1">
                                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-pulse [animation-delay:-0.3s]"></div>
                                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-pulse [animation-delay:-0.15s]"></div>
                                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-pulse"></div>
                                </div>
                            </div>
                         </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>
            </div>
            <div className="border-t border-slate-700 p-4">
                <form onSubmit={handleSendMessage} className="flex items-center space-x-2">
                    <input
                        type="text"
                        value={input}
                        // FIX: Corrected typo from e.targe to e.target
                        onChange={(e) => setInput(e.target.value)}
                        className="flex-1 bg-slate-700 border border-slate-600 rounded-lg px-4 py-2 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="Ask FinSage a question..."
                        disabled={isLoading}
                    />
                    <button type="submit" disabled={isLoading || !input.trim()} className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-semibold p-2 rounded-lg transition-colors duration-300">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.428A1 1 0 0010 16.5V3.5a1 1 0 00-.894-.947zM10 5.36l-3 6.857-1.428 5.714L10 15.228V5.36z" />
                        </svg>
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AdviceFeed;