'use client';

import { useMemo } from 'react';

interface ScenarioInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
  error?: string;
}

const MAX_LENGTH = 5000;
const MIN_LENGTH = 10;

interface ValidationState {
  isValid: boolean;
  message: string | null;
  type: 'error' | 'warning' | 'success' | null;
}

export default function ScenarioInput({
  value,
  onChange,
  onSubmit,
  isLoading,
  error,
}: ScenarioInputProps) {
  const characterCount = value.length;
  
  // Compute validation state based on current input
  const validationState: ValidationState = useMemo(() => {
    // If there's an external error (from API), show it
    if (error) {
      return {
        isValid: false,
        message: error,
        type: 'error'
      };
    }
    
    // Empty input - no validation message yet
    if (characterCount === 0) {
      return {
        isValid: false,
        message: null,
        type: null
      };
    }
    
    // Over maximum limit - error
    if (characterCount > MAX_LENGTH) {
      return {
        isValid: false,
        message: `Character limit exceeded by ${characterCount - MAX_LENGTH} characters`,
        type: 'error'
      };
    }
    
    // Under minimum limit - warning
    if (characterCount < MIN_LENGTH) {
      const remaining = MIN_LENGTH - characterCount;
      return {
        isValid: false,
        message: `Please add ${remaining} more character${remaining === 1 ? '' : 's'} (minimum ${MIN_LENGTH} required)`,
        type: 'warning'
      };
    }
    
    // Valid input - success
    return {
      isValid: true,
      message: 'Ready to analyze',
      type: 'success'
    };
  }, [characterCount, error]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Prevent submission if invalid or loading
    if (!validationState.isValid || isLoading) {
      return;
    }
    
    onSubmit();
  };

  // Get border and ring colors based on validation state
  const getBorderClasses = () => {
    if (validationState.type === 'error') {
      return 'border-red-500 focus:ring-red-500';
    }
    if (validationState.type === 'warning') {
      return 'border-yellow-500 focus:ring-yellow-500';
    }
    if (validationState.type === 'success') {
      return 'border-green-500 focus:ring-green-500';
    }
    return 'border-gray-300 focus:ring-blue-500';
  };

  // Get character count color
  const getCharCountColor = () => {
    if (characterCount > MAX_LENGTH) {
      return 'text-red-600';
    }
    if (characterCount > MAX_LENGTH * 0.9) {
      return 'text-yellow-600';
    }
    return 'text-gray-600';
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 sm:p-8 backdrop-blur-sm bg-white/95">
          <label 
            htmlFor="scenario" 
            className="block text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2"
          >
            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            Describe Your Legal Scenario
          </label>
          <textarea
            id="scenario"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Describe your legal situation in detail. You can write in any official Indian language or English. For example: 'मैंने एक ऑनलाइन सामान खरीदा था लेकिन विक्रेता ने गलत उत्पाद भेज दिया...' or 'I purchased goods online but the seller sent the wrong product...'"
            className={`w-full min-h-[200px] p-4 border-2 rounded-xl focus:outline-none focus:ring-4 focus:ring-opacity-50 transition-all duration-200 resize-none ${getBorderClasses()} bg-gray-50 hover:bg-white`}
            disabled={isLoading}
            rows={8}
            aria-invalid={validationState.type === 'error'}
            aria-describedby={validationState.message ? 'validation-message' : undefined}
          />
          
          <div className="flex justify-between items-start mt-2 gap-4">
            {/* Validation message */}
            <div className="flex-1 text-sm min-h-[20px]">
              {validationState.message && (
                <div 
                  id="validation-message"
                  className="flex items-start gap-2"
                  role="alert"
                  aria-live="polite"
                >
                  {/* Icon based on validation type */}
                  {validationState.type === 'error' && (
                    <svg 
                      className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" 
                      fill="currentColor" 
                      viewBox="0 0 20 20"
                      aria-hidden="true"
                    >
                      <path 
                        fillRule="evenodd" 
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" 
                        clipRule="evenodd" 
                      />
                    </svg>
                  )}
                  {validationState.type === 'warning' && (
                    <svg 
                      className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" 
                      fill="currentColor" 
                      viewBox="0 0 20 20"
                      aria-hidden="true"
                    >
                      <path 
                        fillRule="evenodd" 
                        d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" 
                        clipRule="evenodd" 
                      />
                    </svg>
                  )}
                  {validationState.type === 'success' && (
                    <svg 
                      className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" 
                      fill="currentColor" 
                      viewBox="0 0 20 20"
                      aria-hidden="true"
                    >
                      <path 
                        fillRule="evenodd" 
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" 
                        clipRule="evenodd" 
                      />
                    </svg>
                  )}
                  <span 
                    className={`font-medium ${
                      validationState.type === 'error' ? 'text-red-600' :
                      validationState.type === 'warning' ? 'text-yellow-600' :
                      validationState.type === 'success' ? 'text-green-600' :
                      'text-gray-600'
                    }`}
                  >
                    {validationState.message}
                  </span>
                </div>
              )}
            </div>
            
            {/* Character count */}
            <span 
              className={`text-sm font-medium whitespace-nowrap ${getCharCountColor()}`}
              aria-label={`${characterCount} of ${MAX_LENGTH} characters used`}
            >
              {characterCount} / {MAX_LENGTH}
            </span>
          </div>
        </div>
        
        <div className="flex justify-center">
          <button
            type="submit"
            disabled={!validationState.isValid || isLoading}
            className={`group relative px-10 py-4 rounded-xl font-bold text-lg text-white transition-all duration-300 transform ${
              !validationState.isValid || isLoading
                ? 'bg-gray-400 cursor-not-allowed shadow-md'
                : 'bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 hover:from-blue-700 hover:via-blue-800 hover:to-indigo-800 shadow-xl hover:shadow-2xl hover:scale-105 focus:ring-4 focus:ring-blue-300 focus:ring-offset-2'
            }`}
            aria-busy={isLoading}
          >
            {/* Button glow effect */}
            {!isLoading && validationState.isValid && (
              <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-400 to-indigo-400 opacity-0 group-hover:opacity-30 blur-xl transition-opacity duration-300"></div>
            )}
            
            <span className="relative flex items-center justify-center gap-3">
              {isLoading ? (
                <>
                  <svg 
                    className="animate-spin h-6 w-6 text-white" 
                    xmlns="http://www.w3.org/2000/svg" 
                    fill="none" 
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <circle 
                      className="opacity-25" 
                      cx="12" 
                      cy="12" 
                      r="10" 
                      stroke="currentColor" 
                      strokeWidth="4"
                    />
                    <path 
                      className="opacity-75" 
                      fill="currentColor" 
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Analyzing...
                </>
              ) : (
                <>
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  Analyze Scenario
                </>
              )}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}