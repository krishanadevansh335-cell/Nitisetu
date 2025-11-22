/**
 * Utility functions for NitiSetu application
 * Handles input sanitization, validation, language detection, and error formatting
 */

// ============================================================================
// INPUT SANITIZATION
// ============================================================================

/**
 * Sanitizes user input by removing HTML tags and escaping special characters
 * Prevents XSS and injection attacks
 * 
 * @param input - Raw user input string
 * @returns Sanitized string safe for processing
 */
export function sanitizeInput(input: string): string {
  if (!input) return '';
  
  // Remove HTML tags
  let sanitized = input.replace(/<[^>]*>/g, '');
  
  // Escape special characters that could be used in injection attacks
  sanitized = sanitized
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
  
  // Trim whitespace
  sanitized = sanitized.trim();
  
  return sanitized;
}

// ============================================================================
// INPUT VALIDATION
// ============================================================================

export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

/**
 * Validates that input is not empty
 * 
 * @param input - Input string to validate
 * @returns ValidationResult indicating if input is valid
 */
export function validateNotEmpty(input: string): ValidationResult {
  if (!input || input.trim().length === 0) {
    return {
      isValid: false,
      error: 'Please provide a scenario description'
    };
  }
  return { isValid: true };
}

/**
 * Validates input length is within acceptable range
 * 
 * @param input - Input string to validate
 * @param minLength - Minimum allowed length (default: 10)
 * @param maxLength - Maximum allowed length (default: 5000)
 * @returns ValidationResult indicating if length is valid
 */
export function validateLength(input: string, minLength: number = 10, maxLength: number = 5000): ValidationResult {
  const length = input.trim().length;
  
  if (length < minLength) {
    return {
      isValid: false,
      error: `Please provide more detail. Minimum ${minLength} characters required (current: ${length})`
    };
  }
  
  if (length > maxLength) {
    return {
      isValid: false,
      error: `Scenario is too long. Maximum ${maxLength} characters allowed (current: ${length})`
    };
  }
  
  return { isValid: true };
}

/**
 * Performs comprehensive validation on user input
 * Checks for empty input and length constraints
 * 
 * @param input - Input string to validate
 * @param minLength - Minimum allowed length (default: 10)
 * @param maxLength - Maximum allowed length (default: 5000)
 * @returns ValidationResult with first validation error encountered
 */
export function validateInput(input: string, minLength: number = 10, maxLength: number = 5000): ValidationResult {
  // Check if empty first
  const emptyCheck = validateNotEmpty(input);
  if (!emptyCheck.isValid) {
    return emptyCheck;
  }
  
  // Check length constraints
  const lengthCheck = validateLength(input, minLength, maxLength);
  if (!lengthCheck.isValid) {
    return lengthCheck;
  }
  
  return { isValid: true };
}

// ============================================================================
// LANGUAGE DETECTION
// ============================================================================

export type DetectedLanguage = 
  | 'hindi'
  | 'bengali'
  | 'telugu'
  | 'marathi'
  | 'tamil'
  | 'urdu'
  | 'gujarati'
  | 'kannada'
  | 'malayalam'
  | 'odia'
  | 'punjabi'
  | 'assamese'
  | 'english'
  | 'unknown';

/**
 * Detects the language of input text using Unicode ranges
 * Supports major Indian languages and English
 * 
 * @param text - Input text to analyze
 * @returns Detected language code
 */
export function detectLanguage(text: string): DetectedLanguage {
  if (!text || text.trim().length === 0) {
    return 'unknown';
  }
  
  // Count characters in different Unicode ranges
  const languageScores: Record<string, number> = {
    hindi: 0,
    bengali: 0,
    telugu: 0,
    marathi: 0,
    tamil: 0,
    urdu: 0,
    gujarati: 0,
    kannada: 0,
    malayalam: 0,
    odia: 0,
    punjabi: 0,
    assamese: 0,
    english: 0
  };
  
  for (const char of text) {
    const code = char.charCodeAt(0);
    
    // Devanagari script (Hindi, Marathi, Sanskrit)
    if (code >= 0x0900 && code <= 0x097F) {
      languageScores.hindi++;
      languageScores.marathi++;
    }
    // Bengali script (Bengali, Assamese)
    else if (code >= 0x0980 && code <= 0x09FF) {
      languageScores.bengali++;
      languageScores.assamese++;
    }
    // Gurmukhi script (Punjabi)
    else if (code >= 0x0A00 && code <= 0x0A7F) {
      languageScores.punjabi++;
    }
    // Gujarati script
    else if (code >= 0x0A80 && code <= 0x0AFF) {
      languageScores.gujarati++;
    }
    // Oriya script (Odia)
    else if (code >= 0x0B00 && code <= 0x0B7F) {
      languageScores.odia++;
    }
    // Tamil script
    else if (code >= 0x0B80 && code <= 0x0BFF) {
      languageScores.tamil++;
    }
    // Telugu script
    else if (code >= 0x0C00 && code <= 0x0C7F) {
      languageScores.telugu++;
    }
    // Kannada script
    else if (code >= 0x0C80 && code <= 0x0CFF) {
      languageScores.kannada++;
    }
    // Malayalam script
    else if (code >= 0x0D00 && code <= 0x0D7F) {
      languageScores.malayalam++;
    }
    // Arabic script (Urdu)
    else if (code >= 0x0600 && code <= 0x06FF) {
      languageScores.urdu++;
    }
    // Latin alphabet (English)
    else if ((code >= 0x0041 && code <= 0x005A) || (code >= 0x0061 && code <= 0x007A)) {
      languageScores.english++;
    }
  }
  
  // Find language with highest score
  let maxScore = 0;
  let detectedLang: DetectedLanguage = 'unknown';
  
  for (const [lang, score] of Object.entries(languageScores)) {
    if (score > maxScore) {
      maxScore = score;
      detectedLang = lang as DetectedLanguage;
    }
  }
  
  // If no significant script detected, default to English
  if (maxScore === 0) {
    return 'english';
  }
  
  // Disambiguate between Hindi and Marathi (both use Devanagari)
  // Default to Hindi as it's more common
  if (detectedLang === 'marathi' && languageScores.hindi === languageScores.marathi) {
    return 'hindi';
  }
  
  // Disambiguate between Bengali and Assamese
  // Default to Bengali as it's more common
  if (detectedLang === 'assamese' && languageScores.bengali === languageScores.assamese) {
    return 'bengali';
  }
  
  return detectedLang;
}

/**
 * Gets human-readable language name from language code
 * 
 * @param langCode - Language code
 * @returns Human-readable language name
 */
export function getLanguageName(langCode: DetectedLanguage): string {
  const languageNames: Record<DetectedLanguage, string> = {
    hindi: 'Hindi',
    bengali: 'Bengali',
    telugu: 'Telugu',
    marathi: 'Marathi',
    tamil: 'Tamil',
    urdu: 'Urdu',
    gujarati: 'Gujarati',
    kannada: 'Kannada',
    malayalam: 'Malayalam',
    odia: 'Odia',
    punjabi: 'Punjabi',
    assamese: 'Assamese',
    english: 'English',
    unknown: 'Unknown'
  };
  
  return languageNames[langCode];
}

// ============================================================================
// ERROR FORMATTING
// ============================================================================

export enum ErrorCode {
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
  AI_SERVICE_ERROR = 'AI_SERVICE_ERROR',
  NETWORK_ERROR = 'NETWORK_ERROR',
  UNKNOWN_ERROR = 'UNKNOWN_ERROR'
}

export interface FormattedError {
  message: string;
  code: ErrorCode;
  userMessage: string;
}

/**
 * Formats error messages for consistent error handling
 * Provides user-friendly messages while preserving error details
 * 
 * @param error - Error object or message
 * @param code - Error code for categorization
 * @returns Formatted error object
 */
export function formatError(error: unknown, code: ErrorCode = ErrorCode.UNKNOWN_ERROR): FormattedError {
  let message = 'An unexpected error occurred';
  
  if (error instanceof Error) {
    message = error.message;
  } else if (typeof error === 'string') {
    message = error;
  }
  
  // Generate user-friendly messages based on error code
  const userMessages: Record<ErrorCode, string> = {
    [ErrorCode.VALIDATION_ERROR]: message, // Use specific validation message
    [ErrorCode.RATE_LIMIT_EXCEEDED]: 'You have reached the request limit. Please try again later.',
    [ErrorCode.AI_SERVICE_ERROR]: 'Unable to process your request at this time. Please try again.',
    [ErrorCode.NETWORK_ERROR]: 'Connection error. Please check your internet connection and try again.',
    [ErrorCode.UNKNOWN_ERROR]: 'An unexpected error occurred. Please try again later.'
  };
  
  return {
    message,
    code,
    userMessage: userMessages[code]
  };
}

/**
 * Checks if an error is a network-related error
 * 
 * @param error - Error to check
 * @returns True if error is network-related
 */
export function isNetworkError(error: unknown): boolean {
  if (error instanceof Error) {
    const message = error.message.toLowerCase();
    return message.includes('network') || 
           message.includes('fetch') || 
           message.includes('connection') ||
           message.includes('timeout');
  }
  return false;
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Truncates text to specified length with ellipsis
 * 
 * @param text - Text to truncate
 * @param maxLength - Maximum length
 * @returns Truncated text
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) {
    return text;
  }
  return text.substring(0, maxLength - 3) + '...';
}

/**
 * Formats timestamp to human-readable string
 * 
 * @param timestamp - Unix timestamp in milliseconds
 * @returns Formatted time string
 */
export function formatTimestamp(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleString();
}

// ============================================================================
// IP EXTRACTION
// ============================================================================

/**
 * Extracts client IP address from request headers
 * Handles proxy scenarios and various header formats
 * 
 * @param headers - Request headers object
 * @returns Client IP address or 'unknown' if not found
 */
export function extractClientIP(headers: Headers): string {
  // Check x-forwarded-for header (most common for proxies)
  const forwardedFor = headers.get('x-forwarded-for');
  if (forwardedFor) {
    // x-forwarded-for can contain multiple IPs (client, proxy1, proxy2, ...)
    // The first IP is the original client
    const ips = forwardedFor.split(',').map(ip => ip.trim());
    if (ips.length > 0 && ips[0]) {
      return ips[0];
    }
  }
  
  // Check x-real-ip header (used by some proxies like nginx)
  const realIP = headers.get('x-real-ip');
  if (realIP) {
    return realIP.trim();
  }
  
  // Check x-client-ip header
  const clientIP = headers.get('x-client-ip');
  if (clientIP) {
    return clientIP.trim();
  }
  
  // Check cf-connecting-ip header (Cloudflare)
  const cfIP = headers.get('cf-connecting-ip');
  if (cfIP) {
    return cfIP.trim();
  }
  
  // Check true-client-ip header (Akamai, Cloudflare)
  const trueClientIP = headers.get('true-client-ip');
  if (trueClientIP) {
    return trueClientIP.trim();
  }
  
  // If no proxy headers found, return unknown
  // In serverless environments, direct connection IP may not be available
  return 'unknown';
}

/**
 * Validates if a string is a valid IP address (IPv4 or IPv6)
 * 
 * @param ip - IP address string to validate
 * @returns True if valid IP address
 */
export function isValidIP(ip: string): boolean {
  if (!ip) return false;
  
  // IPv4 regex pattern
  const ipv4Pattern = /^(\d{1,3}\.){3}\d{1,3}$/;
  
  // IPv6 regex pattern (simplified)
  const ipv6Pattern = /^([0-9a-fA-F]{0,4}:){7}[0-9a-fA-F]{0,4}$/;
  
  if (ipv4Pattern.test(ip)) {
    // Validate IPv4 octets are in range 0-255
    const octets = ip.split('.');
    return octets.every(octet => {
      const num = parseInt(octet, 10);
      return num >= 0 && num <= 255;
    });
  }
  
  if (ipv6Pattern.test(ip)) {
    return true;
  }
  
  return false;
}
