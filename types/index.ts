// Core data models for legal analysis

export interface Law {
  section: string;
  act: string;
  explanation: string;
}

export interface Defense {
  type: string;
  description: string;
}

// Analysis result structure
export interface AnalysisResult {
  languageNote: string;
  scenarioSummary: string;
  applicableLaws: Law[];
  defensesAndRights: Defense[];
  mitigationOptions: string[];
  informationGaps: string[];
  disclaimer: string;
}

// API request/response types
export interface AnalysisRequest {
  scenario: string;
}

export interface AnalysisResponse {
  success: boolean;
  data?: {
    analysis: string;
    detectedLanguage: string;
  };
  error?: {
    message: string;
    code: string;
  };
  rateLimit?: {
    limit: number;
    remaining: number;
    reset: number;
  };
}

// Client-side application state
export interface AppState {
  scenario: string;
  isLoading: boolean;
  result: AnalysisResult | null;
  error: string | null;
}

// Application configuration
export interface AppConfig {
  openaiApiKey: string;
  openaiModel: string;
  rateLimitMax: number;
  rateLimitWindowMs: number;
  maxScenarioLength: number;
  minScenarioLength: number;
}

// Error handling
export enum ErrorCode {
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
  AI_SERVICE_ERROR = 'AI_SERVICE_ERROR',
  NETWORK_ERROR = 'NETWORK_ERROR',
  UNKNOWN_ERROR = 'UNKNOWN_ERROR'
}

export interface ErrorResponse {
  success: false;
  error: {
    message: string;
    code: ErrorCode;
  };
}

// Rate limiting
export interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  reset: number;
}
