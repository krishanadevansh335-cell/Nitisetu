'use client';

import { useEffect, useState } from 'react';

interface SuccessFeedbackProps {
  onComplete?: () => void;
  duration?: number;
}

export default function SuccessFeedback({ 
  onComplete, 
  duration = 2000 
}: SuccessFeedbackProps) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      if (onComplete) {
        setTimeout(onComplete, 300); // Wait for fade out animation
      }
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onComplete]);

  if (!isVisible) return null;

  return (
    <div className="fixed top-4 right-4 z-50 animate-slide-in">
      <div className="relative bg-gradient-to-br from-green-50 via-emerald-50 to-green-50 border-l-4 border-green-500 rounded-xl shadow-2xl p-4 flex items-center space-x-3 max-w-md backdrop-blur-sm overflow-hidden">
        {/* Decorative background glow */}
        <div className="absolute top-0 right-0 w-24 h-24 bg-green-300 rounded-full mix-blend-multiply filter blur-2xl opacity-30 animate-pulse"></div>
        
        {/* Success checkmark icon */}
        <div className="relative flex-shrink-0">
          <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center shadow-lg">
            <svg 
              className="w-6 h-6 text-white" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2.5} 
                d="M5 13l4 4L19 7"
                className="animate-scale-in"
              />
            </svg>
          </div>
        </div>
        
        {/* Success message */}
        <div className="relative flex-1">
          <p className="text-base font-bold text-green-900">
            Analysis Complete!
          </p>
          <p className="text-sm text-green-700 mt-0.5">
            Your legal analysis is ready below
          </p>
        </div>

        {/* Close button */}
        <button
          onClick={() => setIsVisible(false)}
          className="relative flex-shrink-0 text-green-600 hover:text-green-800 hover:bg-green-100 p-1.5 rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-green-500"
          aria-label="Close notification"
        >
          <svg 
            className="w-5 h-5" 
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
    </div>
  );
}
