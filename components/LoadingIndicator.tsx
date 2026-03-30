'use client';

import { useEffect, useState } from 'react';

interface LoadingIndicatorProps {
  message?: string;
  showProgress?: boolean;
}

export default function LoadingIndicator({
  message = 'Analyzing your scenario...',
  showProgress = true
}: LoadingIndicatorProps) {
  const [dots, setDots] = useState('');
  const [loadingPhase, setLoadingPhase] = useState(0);

  const loadingPhases = [
    'Processing your input',
    'Analyzing legal context',
    'Identifying applicable laws',
    'Generating insights'
  ];

  useEffect(() => {
    // Animate dots
    const dotsInterval = setInterval(() => {
      setDots(prev => (prev.length >= 3 ? '' : prev + '.'));
    }, 500);

    // Change loading phase every 7 seconds
    const phaseInterval = setInterval(() => {
      setLoadingPhase(prev => (prev + 1) % loadingPhases.length);
    }, 7000);

    return () => {
      clearInterval(dotsInterval);
      clearInterval(phaseInterval);
    };
  }, [loadingPhases.length]);

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="relative bg-gradient-to-br from-white via-blue-50/30 to-indigo-50/30 rounded-2xl shadow-2xl border border-blue-100 p-8 sm:p-10 animate-scale-in backdrop-blur-sm overflow-hidden">
        {/* Decorative background */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiMzYjgyZjYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDE2YzAtMi4yMSAxLjc5LTQgNC00czQgMS43OSA0IDQtMS43OSA0LTQgNC00LTEuNzktNC00em0wIDI0YzAtMi4yMSAxLjc5LTQgNC00czQgMS43OSA0IDQtMS43OSA0LTQgNC00LTEuNzktNC00ek0xMiAxNmMwLTIuMjEgMS43OS00IDQtNHM0IDEuNzkgNCA0LTEuNzkgNC00IDQtNC0xLjc5LTQtNHptMCAyNGMwLTIuMjEgMS43OS00IDQtNHM0IDEuNzkgNCA0LTEuNzkgNC00IDQtNC0xLjc5LTQtNHoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-50"></div>

        <div className="relative flex flex-col items-center space-y-8">
          {/* Enhanced Spinner */}
          <div className="relative">
            {/* Outer ring */}
            <div className="w-24 h-24 border-4 border-blue-100 rounded-full"></div>
            {/* Spinning ring */}
            <div className="absolute inset-0 w-24 h-24 border-4 border-transparent border-t-blue-600 border-r-blue-500 rounded-full animate-spin"></div>
            {/* Inner pulsing circle */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full animate-pulse shadow-lg"></div>
            </div>
            {/* Center icon */}
            <div suppressHydrationWarning className="absolute inset-0 flex items-center justify-center">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>

          {/* Main message */}
          <div className="text-center space-y-3">
            <h3 className="text-2xl font-bold text-gray-900 bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
              {message}
            </h3>
            <p className="text-base text-gray-700 min-h-[24px] font-medium">
              {loadingPhases[loadingPhase]}{dots}
            </p>
          </div>

          {/* Progress bar */}
          {showProgress && (
            <div className="w-full space-y-3">
              <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden shadow-inner">
                <div className="h-full bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600 rounded-full animate-progress shadow-lg"></div>
              </div>
              <p className="text-sm text-gray-600 text-center font-medium flex items-center justify-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                This may take up to 30 seconds
              </p>
            </div>
          )}

          {/* Loading skeleton for preview */}
          <div className="w-full space-y-4 pt-6">
            <div className="h-5 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 rounded-lg animate-shimmer shadow-sm"></div>
            <div className="h-5 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 rounded-lg animate-shimmer shadow-sm [animation-delay:0.1s]"></div>
            <div className="h-5 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 rounded-lg w-3/4 animate-shimmer shadow-sm [animation-delay:0.2s]"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
