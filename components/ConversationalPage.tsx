import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, LiveSession, LiveServerMessage, Modality, Blob } from '@google/genai';
import type { Transaction } from '../types';

// --- Audio Helper Functions (as per Gemini Live API guidelines) ---

function decode(base64: string) {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
}

async function decodeAudioData(
    data: Uint8Array,
    ctx: AudioContext,
    sampleRate: number,
    numChannels: number,
): Promise<AudioBuffer> {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

    for (let channel = 0; channel < numChannels; channel++) {
        const channelData = buffer.getChannelData(channel);
        for (let i = 0; i < frameCount; i++) {
            channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
        }
    }
    return buffer;
}

function encode(bytes: Uint8Array) {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
}

function createBlob(data: Float32Array): Blob {
    const l = data.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) {
        int16[i] = data[i] * 32768;
    }
    return {
        data: encode(new Uint8Array(int16.buffer)),
        mimeType: 'audio/pcm;rate=16000',
    };
}


// --- Context Generation ---

const transactionToText = (t: Transaction) => `- ${t.date}: ${t.description} (${t.category}) - ${t.type === 'income' ? '+' : '-'}₹${t.amount}`;

const transactionsToContext = (transactions: Transaction[]) => {
    if (transactions.length === 0) return "The user has no transactions yet.";
    const recentTransactions = transactions.slice(0, 25);
    return `Here are the user's recent transactions (most recent first):\n${recentTransactions.map(transactionToText).join('\n')}`;
};

// --- Component Types ---
interface TranscriptMessage {
    role: 'user' | 'model';
    text: string;
    isFinal: boolean;
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const ConversationalPage = ({ transactions }: { transactions: Transaction[] }) => {
    const [status, setStatus] = useState<'idle' | 'connecting' | 'active' | 'error'>('idle');
    const [transcript, setTranscript] = useState<TranscriptMessage[]>([]);
    
    const sessionPromiseRef = useRef<Promise<LiveSession> | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const inputAudioContextRef = useRef<AudioContext | null>(null);
    const outputAudioContextRef = useRef<AudioContext | null>(null);
    const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
    const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
    const outputSources = useRef(new Set<AudioBufferSourceNode>());
    const nextStartTimeRef = useRef(0);
    const transcriptEndRef = useRef<HTMLDivElement>(null);

    const cleanup = () => {
        sessionPromiseRef.current?.then(session => session.close());
        sessionPromiseRef.current = null;
        
        streamRef.current?.getTracks().forEach(track => track.stop());
        streamRef.current = null;

        sourceNodeRef.current?.disconnect();
        scriptProcessorRef.current?.disconnect();
        
        inputAudioContextRef.current?.close();
        outputAudioContextRef.current?.close();
    };

    const startConversation = async () => {
        setStatus('connecting');
        setTranscript([]);
        
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;

            const systemInstruction = `You are FinSage, a friendly and helpful AI financial coach. Analyze the user's data to provide clear, actionable advice. Be encouraging and focus on helping the user improve their financial habits. Use Indian Rupees (₹) as the currency. Keep your answers concise and conversational.
            
            USER DATA CONTEXT:
            ${transactionsToContext(transactions)}`;

            sessionPromiseRef.current = ai.live.connect({
                model: 'gemini-2.5-flash-native-audio-preview-09-2025',
                config: {
                    systemInstruction,
                    responseModalities: [Modality.AUDIO],
                    inputAudioTranscription: {},
                    outputAudioTranscription: {},
                },
                callbacks: {
                    onopen: () => {
                        setStatus('active');
                        // FIX: Resolve webkitAudioContext error by creating a compatible AudioContext constructor.
                        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
                        inputAudioContextRef.current = new AudioContext({ sampleRate: 16000 });
                        outputAudioContextRef.current = new AudioContext({ sampleRate: 24000 });
                        
                        const source = inputAudioContextRef.current.createMediaStreamSource(stream);
                        sourceNodeRef.current = source;
                        const scriptProcessor = inputAudioContextRef.current.createScriptProcessor(4096, 1, 1);
                        scriptProcessorRef.current = scriptProcessor;

                        scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
                            const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                            const pcmBlob = createBlob(inputData);
                            sessionPromiseRef.current?.then((session) => {
                                session.sendRealtimeInput({ media: pcmBlob });
                            });
                        };
                        source.connect(scriptProcessor);
                        scriptProcessor.connect(inputAudioContextRef.current.destination);
                    },
                    onmessage: async (message: LiveServerMessage) => {
                        // Handle Transcription
                        if (message.serverContent?.inputTranscription) {
                            const { text, isFinal } = message.serverContent.inputTranscription;
                            setTranscript(prev => {
                                const last = prev[prev.length - 1];
                                if (last?.role === 'user' && !last.isFinal) {
                                    return [...prev.slice(0, -1), { ...last, text: last.text + text, isFinal }];
                                }
                                return [...prev, { role: 'user', text, isFinal }];
                            });
                        }
                        if (message.serverContent?.outputTranscription) {
                            const { text, isFinal } = message.serverContent.outputTranscription;
                            setTranscript(prev => {
                                const last = prev[prev.length - 1];
                                if (last?.role === 'model' && !last.isFinal) {
                                    return [...prev.slice(0, -1), { ...last, text: last.text + text, isFinal }];
                                }
                                return [...prev, { role: 'model', text, isFinal }];
                            });
                        }

                        // Handle Audio Output
                        const audioData = message.serverContent?.modelTurn?.parts[0]?.inlineData.data;
                        if (audioData && outputAudioContextRef.current) {
                            const ctx = outputAudioContextRef.current;
                            nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
                            const audioBuffer = await decodeAudioData(decode(audioData), ctx, 24000, 1);
                            const source = ctx.createBufferSource();
                            source.buffer = audioBuffer;
                            source.connect(ctx.destination);
                            source.addEventListener('ended', () => {
                                outputSources.current.delete(source);
                            });
                            source.start(nextStartTimeRef.current);
                            nextStartTimeRef.current += audioBuffer.duration;
                            outputSources.current.add(source);
                        }

                        if (message.serverContent?.interrupted) {
                            for (const source of outputSources.current.values()) {
                                source.stop();
                                outputSources.current.delete(source);
                            }
                            nextStartTimeRef.current = 0;
                        }
                    },
                    onerror: (e) => {
                        console.error('Session error', e);
                        setStatus('error');
                        cleanup();
                    },
                    onclose: () => {
                        // This might be called on graceful close, so we only change status if it's not already idle
                        if (status !== 'idle') {
                            setStatus('idle');
                        }
                        cleanup();
                    },
                },
            });

        } catch (error) {
            console.error('Failed to start conversation', error);
            setStatus('error');
        }
    };
    
    const stopConversation = () => {
        setStatus('idle');
        cleanup();
    };

    useEffect(() => {
        transcriptEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [transcript]);

    useEffect(() => {
        return () => cleanup(); // Cleanup on unmount
    }, []);

    return (
        <div className="max-w-4xl mx-auto h-[calc(100vh-150px)] flex flex-col">
            <h1 className="text-3xl font-bold text-white mb-4">Conversational Coach</h1>
            <div className="bg-slate-800 rounded-2xl flex-1 flex flex-col border border-slate-700 shadow-lg">
                <div className="flex-1 p-6 overflow-y-auto">
                    <div className="space-y-4">
                        {transcript.map((msg, index) => (
                            <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-lg px-4 py-2 rounded-xl ${msg.role === 'user' ? 'bg-emerald-600 text-white' : 'bg-slate-700 text-slate-200'}`}>
                                    <p className="text-sm">{msg.text || "..."}</p>
                                </div>
                            </div>
                        ))}
                         {transcript.length === 0 && status === 'idle' && (
                            <div className="text-center text-slate-500 pt-16">
                                <p>Press the microphone button to start a voice conversation with FinSage.</p>
                            </div>
                         )}
                        <div ref={transcriptEndRef} />
                    </div>
                </div>
                <div className="border-t border-slate-700 p-6 flex flex-col items-center justify-center">
                    <button
                        onClick={status === 'active' ? stopConversation : startConversation}
                        disabled={status === 'connecting'}
                        className={`w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-emerald-500/50
                            ${status === 'active' ? 'bg-rose-600 hover:bg-rose-700 animate-pulse' : 'bg-emerald-600 hover:bg-emerald-700'}
                            ${status === 'connecting' ? 'bg-slate-600 cursor-not-allowed' : ''}
                        `}
                    >
                        {status === 'connecting' ? (
                             <svg className="animate-spin h-8 w-8 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                        ) : status === 'active' ? (
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1zm4 0a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                        ): (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" viewBox="0 0 20 20" fill="currentColor">
                                <path d="M7 4a3 3 0 016 0v6a3 3 0 11-6 0V4z" />
                                <path d="M5.5 8.5a.5.5 0 01.5.5v1a4 4 0 004 4H10a.5.5 0 010-1H9.5a3 3 0 01-3-3v-1a.5.5 0 01.5-.5z" />
                                <path d="M10 18.5a1 1 0 01-1-1v-2.061a4.98 4.98 0 01-2.23-.878.5.5 0 01.46-.864 3.98 3.98 0 005.54 0 .5.5 0 01.46.864A4.98 4.98 0 0111 15.439V17.5a1 1 0 01-1 1z" />
                            </svg>
                        )}
                    </button>
                    <p className="text-slate-400 text-sm mt-3 h-5">
                       {status === 'idle' && 'Tap to speak'}
                       {status === 'connecting' && 'Connecting...'}
                       {status === 'active' && 'Listening... Tap to end.'}
                       {status === 'error' && 'An error occurred. Please try again.'}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default ConversationalPage;