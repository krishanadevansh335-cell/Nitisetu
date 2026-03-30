import React from 'react';
import { Check, Loader2, Circle } from 'lucide-react';

interface Step {
    id: string;
    label: string;
    status: 'pending' | 'current' | 'completed';
}

interface StepTrackerProps {
    steps: Step[];
}

export default function StepTracker({ steps }: StepTrackerProps) {
    return (
        <div className="w-full max-w-2xl mx-auto mb-6">
            <div className="flex items-center justify-between relative">
                {/* Progress Bar Background */}
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-0.5 bg-slate-800 -z-10" />

                {/* Steps */}
                {steps.map((step, index) => {
                    const isCompleted = step.status === 'completed';
                    const isCurrent = step.status === 'current';

                    return (
                        <div key={step.id} className="flex flex-col items-center gap-2 bg-slate-950 px-2">
                            <div
                                className={`
                  w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all duration-300
                  ${isCompleted ? 'bg-green-500/20 border-green-500 text-green-500' :
                                        isCurrent ? 'bg-amber-500/20 border-amber-500 text-amber-500 animate-pulse' :
                                            'bg-slate-900 border-slate-700 text-slate-700'}
                `}
                            >
                                {isCompleted ? <Check className="w-4 h-4" /> :
                                    isCurrent ? <Loader2 className="w-4 h-4 animate-spin" /> :
                                        <Circle className="w-4 h-4" />}
                            </div>
                            <span className={`text-xs font-medium whitespace-nowrap ${isCurrent ? 'text-amber-400' : isCompleted ? 'text-green-400' : 'text-slate-600'}`}>
                                {step.label}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
