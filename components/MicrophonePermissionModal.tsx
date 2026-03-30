import React from 'react';
import { Mic, X, Shield } from 'lucide-react';

interface MicrophonePermissionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAllow: () => void;
}

export default function MicrophonePermissionModal({ isOpen, onClose, onAllow }: MicrophonePermissionModalProps) {
    if (!isOpen) return null;

    return (
        <div className="absolute inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in duration-200">
                {/* Header */}
                <div className="bg-slate-900 p-6 text-white flex items-start justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-indigo-500/20 rounded-lg backdrop-blur-md">
                            <Mic className="w-6 h-6 text-indigo-400" />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold">Microphone Access</h3>
                            <p className="text-slate-400 text-sm">Required for Live Mode</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-slate-400 hover:text-white transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 space-y-4">
                    <div className="flex gap-3 items-start p-3 bg-blue-50 text-blue-700 rounded-lg text-sm">
                        <Shield className="w-5 h-5 shrink-0 mt-0.5" />
                        <p>
                            Your voice is processed securely. We need microphone access to enable the real-time conversational experience.
                        </p>
                    </div>

                    <p className="text-gray-600 text-sm leading-relaxed">
                        To continue, please click <strong>Allow</strong> when your browser asks for permission.
                    </p>

                    <div className="pt-2 flex gap-3">
                        <button
                            onClick={onClose}
                            className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 font-medium transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={onAllow}
                            className="flex-1 px-4 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 font-medium shadow-lg shadow-indigo-200 transition-all active:scale-95"
                        >
                            Allow Microphone
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
