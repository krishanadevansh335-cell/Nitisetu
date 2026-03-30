'use client';

import React, { useState, useRef, useEffect } from 'react';
import ThinkingBlock from './ThinkingBlock';
import StepTracker from './StepTracker';
import { Send, Mic, MicOff, Radio, Volume2, VolumeX, Sparkles, ShieldCheck, X } from 'lucide-react';
import MicrophonePermissionModal from './MicrophonePermissionModal';

interface ChatMessage {
    role: 'user' | 'assistant' | 'system';
    content: string;
}

interface ChatInterfaceProps {
    messages: ChatMessage[];
    onSendMessage: (message: string) => void;
    isLoading: boolean;
    error?: string | null;
    isThinking?: boolean;
    thinkingSteps?: any[];
    analysisSteps?: any[];
    confidence?: number;
}

export default function ChatInterface({
    messages,
    onSendMessage,
    isLoading,
    error,
    isThinking = false,
    thinkingSteps = [],
    analysisSteps = [],
    confidence
}: ChatInterfaceProps) {
    const [input, setInput] = useState('');
    const [currentUtterance, setCurrentUtterance] = useState<SpeechSynthesisUtterance | null>(null);

    // Speech Recognition states
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [micError, setMicError] = useState<string | null>(null);

    // Live Mode states
    const [isLiveMode, setIsLiveMode] = useState(false);
    const [showPermissionModal, setShowPermissionModal] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);

    // Refs
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const recognitionRef = useRef<any>(null);
    const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
    const liveModeRef = useRef<boolean>(false);

    // Scroll to bottom
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isLoading, isThinking]);

    // Setup Speech Recognition
    useEffect(() => {
        if (typeof window !== 'undefined' &&
            ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
            const SpeechRecognition = (window as any).webkitSpeechRecognition ||
                (window as any).SpeechRecognition;
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = false;
            recognitionRef.current.interimResults = true;
            recognitionRef.current.lang = 'en-US';

            recognitionRef.current.onstart = () => {
                console.log('Recognition started - now actively listening');
                setIsListening(true);
            };

            recognitionRef.current.onresult = (event: any) => {
                const currentTranscript = Array.from(event.results)
                    .map((result: any) => result[0].transcript)
                    .join('');

                // Check if this is a final result
                const isFinalResult = event.results[event.results.length - 1].isFinal;

                if (!liveModeRef.current) {
                    // Normal mic mode - update input
                    setInput(currentTranscript);
                } else {
                    // Live mode - use transcript state and auto-submit
                    console.log('Live Mode transcript:', currentTranscript, 'isFinal:', isFinalResult);
                    setTranscript(currentTranscript);

                    // Reset silence timer
                    if (silenceTimerRef.current) {
                        clearTimeout(silenceTimerRef.current);
                    }

                    // Only auto-submit on final results or after silence
                    const shouldAutoSubmit = () => {
                        const trimmed = currentTranscript.trim();
                        // Must have at least 2 words to avoid submitting filler words
                        const wordCount = trimmed.split(/\s+/).filter(w => w.length > 0).length;
                        return trimmed.length > 0 && wordCount >= 2;
                    };

                    // Auto-submit after 2s of silence (more natural pause)
                    silenceTimerRef.current = setTimeout(() => {
                        if (shouldAutoSubmit() && !isProcessing) {
                            console.log('Auto-submitting:', currentTranscript);
                            setIsProcessing(true);
                            onSendMessage(currentTranscript);
                            setTranscript('');
                            // Stop recognition before sending
                            if (recognitionRef.current) {
                                try {
                                    recognitionRef.current.stop();
                                } catch (e) {
                                    console.log('Recognition already stopped');
                                }
                            }
                        }
                    }, 2000);
                }
            };

            recognitionRef.current.onerror = (event: any) => {
                console.error('Speech recognition error:', event.error);
                // In Live Mode, handle errors more gracefully
                if (liveModeRef.current) {
                    if (event.error === 'no-speech') {
                        // No speech is expected sometimes, just continue
                        console.log('No speech detected, continuing...');
                    } else if (event.error !== 'aborted') {
                        // Only show error for serious issues
                        setMicError(event.error);
                        // Auto-clear error after 3 seconds
                        setTimeout(() => setMicError(null), 3000);
                    }
                } else {
                    if (event.error !== 'no-speech' && event.error !== 'aborted') {
                        setMicError(event.error);
                    }
                    setIsListening(false);
                }
            };

            recognitionRef.current.onend = () => {
                console.log('Recognition ended. Live mode:', liveModeRef.current, 'Loading:', isLoading, 'Processing:', isProcessing);
                if (liveModeRef.current && !isLoading && !isProcessing) {
                    // Restart in Live Mode only if not currently processing a message
                    try {
                        setTimeout(() => {
                            if (liveModeRef.current && !isLoading && recognitionRef.current) {
                                console.log('Restarting recognition...');
                                recognitionRef.current.start();
                            }
                        }, 300); // Small delay to prevent rapid restart issues
                    } catch (e) {
                        console.log('Recognition restart skipped:', e);
                    }
                } else {
                    setIsListening(false);
                }
            };
        }

        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.stop();
            }
            if (silenceTimerRef.current) {
                clearTimeout(silenceTimerRef.current);
            }
        };
    }, [isLiveMode, isLoading, onSendMessage]);

    // Auto-speak responses in Live Mode and restart listening after speech ends
    useEffect(() => {
        if (isLiveMode && messages.length > 0 && !isLoading) {
            const lastMessage = messages[messages.length - 1];
            if (lastMessage.role === 'assistant' && lastMessage.content) {
                // Speak the response
                speak(lastMessage.content);
            }
        }
    }, [messages, isLiveMode, isLoading]);

    // Reset processing flag when loading completes
    useEffect(() => {
        if (!isLoading && isProcessing) {
            // Small delay before resetting processing to ensure smooth transition
            setTimeout(() => {
                setIsProcessing(false);
            }, 500);
        }
    }, [isLoading, isProcessing]);

    // Simple TTS function
    const speak = (text: string) => {
        if (!text || !('speechSynthesis' in window)) return;

        // Stop any ongoing speech
        window.speechSynthesis.cancel();

        // Clean markdown
        const cleanText = text.replace(/[*#_`]/g, '');

        // Create utterance
        const utterance = new SpeechSynthesisUtterance(cleanText);
        utterance.rate = 1.0;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;

        // Event handlers
        utterance.onstart = () => {
            console.log('Speech started');
        };

        utterance.onend = () => {
            console.log('Speech ended');
            setCurrentUtterance(null);

            // In Live Mode, restart listening after AI finishes speaking
            if (liveModeRef.current && !isLoading && recognitionRef.current) {
                console.log('Restarting listening after speech...');
                setTimeout(() => {
                    try {
                        if (liveModeRef.current && recognitionRef.current) {
                            recognitionRef.current.start();
                            setIsListening(true);
                        }
                    } catch (e) {
                        console.log('Could not restart recognition after speech:', e);
                    }
                }, 500); // Small delay for natural feel
            }
        };

        utterance.onerror = (e) => {
            console.error('Speech error:', e);
            setCurrentUtterance(null);
        };

        // Store to prevent garbage collection
        setCurrentUtterance(utterance);

        // Speak
        window.speechSynthesis.speak(utterance);
    };

    const stopSpeaking = () => {
        window.speechSynthesis.cancel();
        setCurrentUtterance(null);
    };

    // Toggle microphone
    const toggleMic = () => {
        if (!recognitionRef.current) {
            setShowPermissionModal(true);
            return;
        }

        if (isListening) {
            recognitionRef.current.stop();
            setIsListening(false);
        } else {
            setInput('');
            setMicError(null);
            try {
                recognitionRef.current.start();
                setIsListening(true);
            } catch (e) {
                console.error('Failed to start recognition:', e);
                setMicError('Failed to start microphone');
            }
        }
    };

    // Toggle Live Mode
    const toggleLiveMode = () => {
        console.log('toggleLiveMode called. isLiveMode:', isLiveMode, 'recognitionRef:', recognitionRef.current);

        if (!isLiveMode && !recognitionRef.current) {
            console.log('No recognition available, showing permission modal');
            setShowPermissionModal(true);
            return;
        }

        if (isLiveMode) {
            // Exit Live Mode
            console.log('Exiting Live Mode');
            setIsLiveMode(false);
            liveModeRef.current = false;
            stopSpeaking();
            if (recognitionRef.current) {
                try {
                    recognitionRef.current.stop();
                } catch (e) {
                    console.log('Error stopping recognition:', e);
                }
            }
            if (silenceTimerRef.current) {
                clearTimeout(silenceTimerRef.current);
            }
            setTranscript('');
            setIsListening(false);
            setIsProcessing(false);
        } else {
            // Enter Live Mode
            console.log('Entering Live Mode');
            setIsLiveMode(true);
            liveModeRef.current = true;  // Set ref immediately for event handlers
            setMicError(null);

            if (!recognitionRef.current) {
                console.error('Recognition not initialized!');
                setMicError('Speech recognition not available');
                setIsLiveMode(false);
                return;
            }

            try {
                console.log('Starting speech recognition...');
                recognitionRef.current.continuous = true;
                recognitionRef.current.interimResults = true;
                console.log('Recognition configuration:', {
                    continuous: recognitionRef.current.continuous,
                    interimResults: recognitionRef.current.interimResults,
                    lang: recognitionRef.current.lang
                });
                recognitionRef.current.start();
                setIsListening(true);
                console.log('Speech recognition started successfully');
            } catch (e: any) {
                console.error('Failed to start Live Mode:', e);
                console.error('Error details:', e.message, e.code);
                setMicError(`Failed to start Live Mode: ${e.message || 'Unknown error'}`);
                setIsLiveMode(false);
                setIsListening(false);
            }
        }
    };

    const isSpeaking = currentUtterance !== null;

    return (
        <div className="flex flex-col h-full bg-transparent relative">
            {/* Header */}
            <div className="p-4 border-b border-white/10 flex justify-between items-center bg-white/5 backdrop-blur-sm">
                <div className="flex items-center gap-3">
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)] animate-pulse"></div>
                    <h2 className="font-semibold text-slate-200 tracking-wide">Legal Assistant</h2>
                </div>
                <button
                    onClick={toggleLiveMode}
                    className="flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-sm font-medium transition-all shadow-lg shadow-blue-500/20"
                >
                    <Radio className="w-4 h-4" />
                    Live
                </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
                {error && (
                    <div className="bg-red-500/10 text-red-400 p-4 rounded-xl text-sm border border-red-500/20 backdrop-blur-sm">
                        {error}
                    </div>
                )}

                {messages.length === 0 && (
                    <div className="text-center text-slate-400 mt-20">
                        <div className="w-16 h-16 bg-white/5 rounded-2xl mx-auto flex items-center justify-center mb-6 border border-white/10">
                            <Sparkles className="w-8 h-8 text-amber-400" />
                        </div>
                        <h3 className="text-xl font-serif text-slate-200 mb-2">Welcome to NitiSetu</h3>
                        <p className="text-sm max-w-xs mx-auto mb-8">Your AI-powered legal guide. Ask me anything about Indian law.</p>

                        <div className="grid grid-cols-1 gap-3 max-w-sm mx-auto">
                            {[
                                "I need to file a cyber crime complaint",
                                "My landlord is not returning my deposit",
                                "What are my rights if arrested?"
                            ].map((text, i) => (
                                <button
                                    key={i}
                                    onClick={() => setInput(text)}
                                    className="text-sm bg-white/5 p-3 rounded-xl border border-white/10 hover:bg-white/10 hover:border-amber-500/30 text-left transition-all text-slate-300"
                                >
                                    {text}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Step Tracker */}
                {isThinking && (
                    <div className="px-4 pt-4">
                        <StepTracker steps={analysisSteps} />
                    </div>
                )}

                {messages.map((msg, idx) => (
                    <div
                        key={idx}
                        className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                        <div
                            className={`max-w-[85%] p-4 rounded-2xl ${msg.role === 'user'
                                ? 'bg-blue-600 text-white rounded-br-none shadow-lg shadow-blue-900/20'
                                : 'bg-white/5 border border-white/10 text-slate-200 rounded-bl-none backdrop-blur-sm'
                                }`}
                        >
                            <div className="prose prose-invert prose-sm max-w-none">
                                {msg.content.split('\n').map((line, i) => (
                                    <p key={i} className="mb-2 last:mb-0 leading-relaxed">
                                        {line.startsWith('**') ? (
                                            <strong className="text-amber-200 font-semibold">
                                                {line.replace(/\*\*/g, '')}
                                            </strong>
                                        ) : (
                                            line
                                        )}
                                    </p>
                                ))}
                            </div>

                            {msg.role === 'assistant' && (
                                <div className="flex items-center gap-2 mt-2">
                                    <button
                                        onClick={() => speak(msg.content)}
                                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-blue-400 transition-colors"
                                        title="Read aloud"
                                    >
                                        <Volume2 className="w-4 h-4" />
                                    </button>

                                    {/* Confidence Score */}
                                    {idx === messages.length - 1 && confidence && (
                                        <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-green-500/10 border border-green-500/20 text-xs text-green-400">
                                            <ShieldCheck className="w-3 h-3" />
                                            <span>{Math.round(confidence * 100)}% Confidence</span>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                ))}

                {/* Thinking Block */}
                <ThinkingBlock steps={thinkingSteps} isThinking={isThinking} />

                {isLoading && !isThinking && (
                    <div className="flex justify-start">
                        <div className="bg-white/5 p-4 rounded-2xl rounded-bl-none flex gap-2 items-center border border-white/10">
                            <div className="w-2 h-2 bg-amber-400 rounded-full animate-bounce"></div>
                            <div className="w-2 h-2 bg-amber-400 rounded-full animate-bounce delay-75"></div>
                            <div className="w-2 h-2 bg-amber-400 rounded-full animate-bounce delay-150"></div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 border-t border-white/10 bg-white/5 backdrop-blur-sm">
                <div className="flex gap-3 items-end">
                    <div className="flex-1 relative">
                        <textarea
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    if (input.trim()) {
                                        onSendMessage(input);
                                        setInput('');
                                    }
                                }
                            }}
                            placeholder="Type your legal question..."
                            className="w-full p-3 pr-20 bg-slate-900/50 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 text-slate-200 placeholder-slate-500 resize-none custom-scrollbar"
                            rows={1}
                            style={{ minHeight: '46px', maxHeight: '120px' }}
                            disabled={isLoading}
                        />
                        <button
                            onClick={() => {
                                if (input.trim()) {
                                    onSendMessage(input);
                                    setInput('');
                                }
                            }}
                            disabled={!input.trim() || isLoading}
                            className="absolute right-10 bottom-2 p-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <Send className="w-4 h-4" />
                        </button>
                        <button
                            onClick={toggleMic}
                            className={`absolute right-2 bottom-2 p-1.5 rounded-lg transition-colors ${isListening
                                ? 'bg-red-500 text-white animate-pulse'
                                : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                                }`}
                            title={isListening ? 'Stop listening' : 'Start voice input'}
                        >
                            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                        </button>
                    </div>
                </div>

                {isSpeaking && (
                    <div className="mt-2 flex items-center justify-between text-xs text-slate-400 bg-white/5 p-2 rounded-lg border border-white/5">
                        <span className="flex items-center gap-2">
                            <Sparkles className="w-3 h-3 text-amber-400" />
                            Speaking...
                        </span>
                        <button
                            onClick={stopSpeaking}
                            className="text-red-400 hover:text-red-300 flex items-center gap-1"
                        >
                            <VolumeX className="w-3 h-3" /> Stop
                        </button>
                    </div>
                )}

                {micError && (
                    <div className="mt-2 text-xs text-red-400 bg-red-500/10 p-2 rounded-lg border border-red-500/20">
                        Microphone error: {micError}
                    </div>
                )}
            </div>

            {/* Live Mode Overlay */}
            {isLiveMode && (
                <div className="fixed inset-0 bg-black/95 z-50 flex flex-col items-center justify-center backdrop-blur-sm">
                    <button
                        onClick={toggleLiveMode}
                        className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                    >
                        <X className="w-6 h-6" />
                    </button>

                    <div className="text-center space-y-8">
                        <h2 className="text-2xl font-bold text-white">Live Mode</h2>

                        <div className="flex flex-col items-center gap-4">
                            {isListening ? (
                                <div className="w-24 h-24 rounded-full bg-green-500/20 flex items-center justify-center animate-pulse">
                                    <Mic className="w-12 h-12 text-green-400" />
                                </div>
                            ) : (
                                <div className="w-24 h-24 rounded-full bg-gray-500/20 flex items-center justify-center">
                                    <MicOff className="w-12 h-12 text-gray-400" />
                                </div>
                            )}

                            <div className="min-h-[100px] max-w-2xl px-6">
                                {isProcessing ? (
                                    <p className="text-lg text-blue-400 animate-pulse">Processing...</p>
                                ) : transcript ? (
                                    <p className="text-xl text-white font-medium">{transcript}</p>
                                ) : isLoading ? (
                                    <p className="text-lg text-slate-400">Waiting for response...</p>
                                ) : (
                                    <p className="text-lg text-slate-400">Listening...</p>
                                )}
                            </div>
                        </div>

                        {isSpeaking && (
                            <div className="flex items-center gap-2 text-amber-400">
                                <Sparkles className="w-5 h-5 animate-pulse" />
                                <span className="text-sm">AI is speaking...</span>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Permission Modal */}
            {showPermissionModal && (
                <MicrophonePermissionModal
                    isOpen={showPermissionModal}
                    onClose={() => setShowPermissionModal(false)}
                    onAllow={() => {
                        setShowPermissionModal(false);
                        toggleMic();
                    }}
                />
            )}
        </div>
    );
}
