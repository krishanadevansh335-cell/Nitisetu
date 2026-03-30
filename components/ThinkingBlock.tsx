import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Brain, Lightbulb, Search, Scale, CheckCircle2, Wrench } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ThinkingStep {
    id: string;
    type: 'analyzing' | 'researching' | 'synthesizing' | 'verifying' | 'tool';
    content: string;
    status: 'pending' | 'active' | 'completed';
    agent?: string;
}

interface ThinkingBlockProps {
    steps: ThinkingStep[];
    isThinking: boolean;
}

export default function ThinkingBlock({ steps, isThinking }: ThinkingBlockProps) {
    const [isExpanded, setIsExpanded] = useState(true);

    const getIcon = (type: string) => {
        switch (type) {
            case 'analyzing': return <Brain className="w-4 h-4 text-yellow-400" />;
            case 'researching': return <Search className="w-4 h-4 text-blue-400" />;
            case 'synthesizing': return <Lightbulb className="w-4 h-4 text-green-400" />;
            case 'verifying': return <Scale className="w-4 h-4 text-purple-400" />;
            case 'tool': return <Wrench className="w-4 h-4 text-orange-400" />;
            default: return <Brain className="w-4 h-4 text-slate-400" />;
        }
    };

    const getColor = (type: string) => {
        switch (type) {
            case 'analyzing': return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
            case 'researching': return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
            case 'synthesizing': return 'text-green-400 bg-green-400/10 border-green-400/20';
            case 'verifying': return 'text-purple-400 bg-purple-400/10 border-purple-400/20';
            case 'tool': return 'text-orange-400 bg-orange-400/10 border-orange-400/20';
            default: return 'text-slate-400 bg-slate-400/10 border-slate-400/20';
        }
    };

    const activeStep = steps.find(s => s.status === 'active') || steps[steps.length - 1];

    if (!isThinking && steps.length === 0) return null;

    return (
        <div className="w-full max-w-2xl mx-auto my-4 font-sans">
            {/* Collapsed / Header View */}
            <div
                onClick={() => setIsExpanded(!isExpanded)}
                className="cursor-pointer flex items-center justify-between p-3 rounded-lg bg-slate-900/50 border border-slate-700/50 hover:bg-slate-800/50 transition-colors"
            >
                <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-full ${isThinking ? 'animate-pulse' : ''} bg-amber-500/10`}>
                        <Brain className={`w-5 h-5 ${isThinking ? 'text-amber-400' : 'text-slate-400'}`} />
                    </div>
                    <div>
                        <h3 className="text-sm font-medium text-slate-200">
                            {isThinking ? 'AI is thinking...' : 'Analysis Complete'}
                        </h3>
                        {activeStep && isThinking && (
                            <p className="text-xs text-slate-400 flex items-center gap-2">
                                {getIcon(activeStep.type)}
                                {activeStep.agent && <span className="text-amber-400 font-semibold">[{activeStep.agent}]</span>}
                                {activeStep.content}
                            </p>
                        )}
                    </div>
                </div>
                {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
            </div>

            {/* Expanded Details View */}
            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                    >
                        <div className="mt-2 p-4 rounded-lg bg-slate-950/30 border border-slate-800/50 space-y-3">
                            {steps.map((step, idx) => (
                                <motion.div
                                    key={step.id}
                                    initial={{ x: -10, opacity: 0 }}
                                    animate={{ x: 0, opacity: 1 }}
                                    transition={{ delay: idx * 0.1 }}
                                    className={`flex items-start gap-3 text-sm ${step.status === 'pending' ? 'opacity-40' : 'opacity-100'}`}
                                >
                                    <div className={`mt-0.5 p-1 rounded border ${getColor(step.type)}`}>
                                        {step.status === 'completed' ? <CheckCircle2 className="w-3 h-3" /> : getIcon(step.type)}
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2">
                                            {step.agent && (
                                                <span className="text-xs font-bold px-1.5 py-0.5 rounded bg-white/10 text-slate-300 border border-white/5">
                                                    {step.agent}
                                                </span>
                                            )}
                                            <span className="text-slate-300">{step.content}</span>
                                        </div>
                                        {step.status === 'active' && (
                                            <span className="inline-block w-1 h-1 ml-2 rounded-full bg-amber-400 animate-ping" />
                                        )}
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
