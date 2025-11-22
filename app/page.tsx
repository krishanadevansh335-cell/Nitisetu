'use client';

import { useState, useRef, useEffect } from 'react';
import ErrorBoundary from '@/components/ErrorBoundary';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ScenarioInput from '@/components/ScenarioInput';
import AnalysisDisplay from '@/components/AnalysisDisplay';
import LoadingIndicator from '@/components/LoadingIndicator';
import SuccessFeedback from '@/components/SuccessFeedback';
import type { AnalysisResponse } from '@/types';

const MAX_SCENARIO_LENGTH = 5000;
const MIN_SCENARIO_LENGTH = 10;

export default function Home() {
  // State management for the application
  const [scenario, setScenario] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<{ analysis: string; language: string } | null>(null);
  const [error, setError] = useState<string | undefined>(undefined);
  const [showSuccess, setShowSuccess] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Client-side validation
  const validateInput = (input: string): string | undefined => {
    if (!input.trim()) {
      return 'Please enter a scenario to analyze';
    }
    
    if (input.length < MIN_SCENARIO_LENGTH) {
      return `Scenario must be at least ${MIN_SCENARIO_LENGTH} characters`;
    }
    
    if (input.length > MAX_SCENARIO_LENGTH) {
      return `Scenario must not exceed ${MAX_SCENARIO_LENGTH} characters`;
    }
    
    return undefined;
  };

  // Handle form submission
  const handleSubmit = async () => {
    // Clear previous error and result
    setError(undefined);
    setResult(null);

    // Validate input
    const validationError = validateInput(scenario);
    if (validationError) {
      setError(validationError);
      return;
    }

    // Set loading state
    setIsLoading(true);

    try {
      // Call the API
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ scenario }),
      });

      const data: AnalysisResponse = await response.json();

      // Handle response
      if (!response.ok) {
        // Handle error responses
        if (data.error) {
          setError(data.error.message);
        } else {
          setError('An unexpected error occurred. Please try again.');
        }
        return;
      }

      // Handle success response
      if (data.success && data.data) {
        setResult({
          analysis: data.data.analysis,
          language: data.data.detectedLanguage,
        });
        setShowSuccess(true);
      } else {
        setError('Invalid response from server. Please try again.');
      }
    } catch (err) {
      // Handle network errors
      console.error('Error calling API:', err);
      setError('Connection error. Please check your internet connection and try again.');
    } finally {
      // Clear loading state
      setIsLoading(false);
    }
  };

  // Scroll to results when they appear
  useEffect(() => {
    if (result && resultsRef.current) {
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'start' 
        });
      }, 100);
    }
  }, [result]);

  // Handle scenario input change
  const handleScenarioChange = (value: string) => {
    setScenario(value);
    // Clear error when user starts typing
    if (error) {
      setError(undefined);
    }
  };

  return (
    <ErrorBoundary>
      <div className="flex flex-col min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/40 relative">
        {/* Decorative background elements */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-indigo-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse [animation-delay:2s]"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse [animation-delay:4s]"></div>
        </div>
        
        <Header />
        
        {/* Success feedback notification */}
        {showSuccess && (
          <SuccessFeedback onComplete={() => setShowSuccess(false)} />
        )}
        
        <main id="main-content" className="relative flex-grow container mx-auto px-4 py-8 sm:py-12">
          <div className="max-w-6xl mx-auto space-y-8">
            {/* Scenario Input Section */}
            <section className={isLoading ? 'opacity-50 pointer-events-none transition-opacity duration-300' : 'transition-opacity duration-300'}>
              <ScenarioInput
                value={scenario}
                onChange={handleScenarioChange}
                onSubmit={handleSubmit}
                isLoading={isLoading}
                error={error}
              />
            </section>

            {/* Loading Indicator */}
            {isLoading && (
              <section>
                <LoadingIndicator 
                  message="Analyzing your scenario..." 
                  showProgress={true}
                />
              </section>
            )}

            {/* Analysis Display Section */}
            {result && !isLoading && (
              <section ref={resultsRef} className="animate-slide-up">
                <AnalysisDisplay
                  analysis={result.analysis}
                  language={result.language}
                />
              </section>
            )}

            {/* Error Display (if not shown in input) */}
            {error && !result && !isLoading && (
              <section className="animate-fade-in">
                <div className="max-w-4xl mx-auto bg-red-50 border-l-4 border-red-500 p-4 rounded-lg shadow-md">
                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      <svg
                        className="h-5 w-5 text-red-500"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                    <div className="ml-3">
                      <p className="text-sm text-red-800 font-medium">{error}</p>
                    </div>
                  </div>
                </div>
              </section>
            )}
          </div>
        </main>

        <Footer />
      </div>
    </ErrorBoundary>
  );
}
