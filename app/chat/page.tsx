'use client';

import { useState } from 'react';
import ErrorBoundary from '@/components/ErrorBoundary';
import Footer from '@/components/Footer';
import ChatInterface from '@/components/ChatInterface';
import { ChatMessage } from '@/lib/ai-service';
import type { AnalysisResponse } from '@/types';

export default function ChatPage() {
    // State management for the chat
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | undefined>(undefined);

    // Agentic UI State
    const [isThinking, setIsThinking] = useState(false);
    const [thinkingSteps, setThinkingSteps] = useState<any[]>([]);
    const [analysisSteps, setAnalysisSteps] = useState<any[]>([]);

    // Live Mode state for auto-speech
    const [isLiveMode, setIsLiveMode] = useState(false);

    // Handle sending a message
    const handleSendMessage = async (content: string) => {
        // Clear previous error and reset thinking state
        setError(undefined);
        setIsThinking(true);
        setThinkingSteps([]);
        setAnalysisSteps([]);

        // Create user message
        const userMessage: ChatMessage = { role: 'user', content };

        // Optimistically update UI
        const newMessages = [...messages, userMessage];
        setMessages(newMessages);

        // Set loading state
        setIsLoading(true);

        try {
            // Call the API with full history
            const response = await fetch('/api/analyze', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ messages: newMessages }),
            });

            if (!response.ok || !response.body) {
                throw new Error('Failed to connect to AI service');
            }

            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let done = false;
            let fullText = '';
            let buffer = '';

            // Initial Assistant Message Placeholder
            setMessages(prev => [...prev, { role: 'assistant', content: '' }]);

            while (!done) {
                const { value, done: doneReading } = await reader.read();
                done = doneReading;
                const chunkValue = decoder.decode(value, { stream: true });
                buffer += chunkValue;

                // Regex to find <step>...</step>
                // Matches: <step type="analyzing" agent="Expert">Content</step> or <step type="analyzing">Content</step>
                const stepRegex = /<step type="([^"]+)"(?: agent="([^"]+)")?>([\s\S]*?)<\/step>/g;
                let stepMatch;
                while ((stepMatch = stepRegex.exec(buffer)) !== null) {
                    const [fullMatch, type, agent, content] = stepMatch;

                    // Handle regex group shift if agent is missing
                    // If agent is undefined, content is in group 3. If agent is present, content is in group 3.
                    // Actually, if agent group is optional (?: agent="([^"]+)")?, then:
                    // If present: group 1=type, group 2=agent, group 3=content
                    // If missing: group 1=type, group 2=undefined, group 3=content

                    const actualContent = content;

                    const newStep = {
                        id: Date.now().toString() + Math.random(),
                        type,
                        content: actualContent,
                        agent: agent || undefined,
                        status: 'completed'
                    };

                    setThinkingSteps(prev => [...prev, newStep]);

                    // Update Analysis Steps (High Level)
                    const labelMap: Record<string, string> = {
                        'analyzing': 'Analyzing',
                        'researching': 'Researching',
                        'synthesizing': 'Synthesizing',
                        'verifying': 'Verifying'
                    };

                    setAnalysisSteps(prev => {
                        const existing = prev.find(s => s.label === labelMap[type]);
                        if (!existing) {
                            return [...prev, { id: Date.now().toString(), label: labelMap[type], status: 'current' }];
                        }
                        return prev.map(s => s.label === labelMap[type] ? { ...s, status: 'current' } : { ...s, status: 'completed' });
                    });
                }

                // Regex to find <tool>...</tool>
                const toolRegex = /<tool name="([^"]+)">([\s\S]*?)<\/tool>/g;
                let toolMatch;
                while ((toolMatch = toolRegex.exec(buffer)) !== null) {
                    const [fullMatch, name, content] = toolMatch;
                    const newStep = {
                        id: Date.now().toString() + Math.random(),
                        type: 'tool',
                        label: name, // Tool name
                        content,
                        status: 'completed'
                    };
                    setThinkingSteps(prev => [...prev, newStep]);
                }

                // Regex to find <confidence>...</confidence>
                const confidenceRegex = /<confidence score="([^"]+)">([\s\S]*?)<\/confidence>/g;
                let confidenceMatch;
                while ((confidenceMatch = confidenceRegex.exec(buffer)) !== null) {
                    const [fullMatch, score, reasoning] = confidenceMatch;
                    console.log(`Confidence: ${score}, Reasoning: ${reasoning}`);
                }

                fullText += chunkValue;

                // Check for JSON Automation Block
                // We look for ```json ... ``` pattern
                const jsonRegex = /```json\s*([\s\S]*?)\s*```/;
                const jsonMatch = jsonRegex.exec(fullText);

                let cleanText = fullText;

                if (jsonMatch) {
                    try {
                        const jsonContent = jsonMatch[1].trim();
                        // Only attempt to parse if it looks like a JSON object
                        if (jsonContent.startsWith('{')) {
                            console.log('Attempting to parse JSON:', jsonContent);
                            const actionData = JSON.parse(jsonContent);

                            if (actionData.action === 'FILE_COMPLAINT') {
                                console.log('TRIGGER AUTOMATION:', actionData);

                                // Remove the JSON block from the visible text
                                cleanText = fullText.replace(jsonMatch[0], '');

                                // Trigger the automation API
                                // We do this asynchronously without awaiting to not block the stream loop
                                (async () => {
                                    try {
                                        // Add a temporary system message to indicate filing
                                        setMessages(prev => [...prev, { role: 'assistant', content: '🔒 **Securely connecting to Cyber Crime Portal...**\n\nInitiating automated complaint filing process. Please wait while I navigate the official portal.' }]);

                                        const response = await fetch('/api/automation/file-complaint', {
                                            method: 'POST',
                                            headers: { 'Content-Type': 'application/json' },
                                            body: JSON.stringify(actionData.details)
                                        });

                                        const result = await response.json();

                                        if (result.success) {
                                            setMessages(prev => [...prev, {
                                                role: 'assistant',
                                                content: `✅ **Complaint Filed Successfully!**\n\nReference ID: ${Date.now().toString().slice(-8)}\n\nI have successfully submitted the details to the portal. You will receive an official confirmation email shortly.\n\n${result.screenshot ? `![Confirmation Screenshot](${result.screenshot})` : ''}`
                                            }]);
                                        } else {
                                            throw new Error(result.message);
                                        }
                                    } catch (err: any) {
                                        console.error('Automation Failed:', err);
                                        setMessages(prev => [...prev, {
                                            role: 'assistant',
                                            content: `❌ **Filing Failed**: ${err.message || 'Unable to complete the automated filing process.'}\n\nPlease try again or file manually at cybercrime.gov.in.`
                                        }]);
                                    }
                                })();
                            }
                        } else {
                            console.warn('Skipping JSON parse for non-object content:', jsonContent.substring(0, 50));
                        }
                    } catch (e) {
                        console.error('JSON Parse Error:', e);
                        console.log('Failed JSON Content:', jsonMatch[1]);
                    }
                }

                // Clean text for display (Thinking, Tools, Confidence)
                cleanText = cleanText
                    .replace(/<thinking>[\s\S]*?<\/thinking>/g, '') // Remove completed thinking blocks
                    .replace(/<thinking>[\s\S]*/g, '') // Remove open thinking blocks
                    .replace(/<confidence[\s\S]*?<\/confidence>/g, ''); // Remove confidence tags

                // Update the last message (Assistant) with the clean text
                setMessages(prev => {
                    const newMsgs = [...prev];
                    newMsgs[newMsgs.length - 1] = { role: 'assistant', content: cleanText };
                    return newMsgs;
                });

                // If we see </thinking>, stop "thinking" mode visually
                if (fullText.includes('</thinking>')) {
                    setIsThinking(false);
                }
            }

        } catch (err) {
            console.error('Error calling API:', err);
            setError('Connection error. Please check your internet connection and try again.');
        } finally {
            setIsLoading(false);
            setIsThinking(false);
        }
    };

    return (
        <ErrorBoundary>
            <div suppressHydrationWarning className="flex flex-col min-h-screen relative overflow-hidden bg-transparent">
                {/* Background Elements */}
                {/* Background handled globally */}


                <main id="main-content" className="relative flex-grow container mx-auto px-4 pt-32 pb-12 flex flex-col items-center justify-center">
                    {/* Chat Interface Container */}
                    <div className="w-full max-w-5xl glass-panel rounded-2xl overflow-hidden shadow-2xl border border-white/10 relative z-10 h-[80vh]">
                        <ChatInterface
                            messages={messages}
                            onSendMessage={handleSendMessage}
                            isLoading={isLoading}
                            error={error}
                            isThinking={isThinking}
                            thinkingSteps={thinkingSteps}
                            analysisSteps={analysisSteps}
                        />
                    </div>
                </main>

                <Footer />
            </div>
        </ErrorBoundary>
    );
}
