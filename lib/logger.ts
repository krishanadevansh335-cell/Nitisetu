/**
 * Structured Logger for NitiSetu
 * 
 * Provides structured logging with:
 * - Request ID tracing
 * - Log levels (error, warn, info)
 * - PII protection (no scenarios or user data logged)
 * - Consistent formatting
 */

export enum LogLevel {
  ERROR = 'error',
  WARN = 'warn',
  INFO = 'info'
}

interface LogContext {
  timestamp: string;
  requestId?: string;
  [key: string]: unknown;
}

interface LogEntry {
  level: LogLevel;
  message: string;
  context: LogContext;
}

/**
 * Generate a unique request ID for tracing
 */
export function generateRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).substring(7)}`;
}

/**
 * Sanitize context to ensure no PII is logged
 * Removes or redacts sensitive fields
 */
function sanitizeContext(context: Record<string, unknown>): Record<string, unknown> {
  const sanitized = { ...context };
  
  // List of fields that should never be logged (PII)
  const piiFields = [
    'scenario',
    'userScenario',
    'input',
    'userInput',
    'analysis',
    'response',
    'content',
    'password',
    'token',
    'apiKey',
    'secret'
  ];
  
  // Remove PII fields
  for (const field of piiFields) {
    if (field in sanitized) {
      delete sanitized[field];
    }
  }
  
  // Redact API keys if they somehow got through
  for (const key in sanitized) {
    if (typeof sanitized[key] === 'string') {
      const value = sanitized[key] as string;
      if (value.startsWith('sk-') || value.includes('Bearer ')) {
        sanitized[key] = '[REDACTED]';
      }
    }
  }
  
  return sanitized;
}

/**
 * Format and output a log entry
 */
function writeLog(entry: LogEntry): void {
  const { level, message, context } = entry;
  
  // In production, this could be sent to a logging service
  // For now, we use console with appropriate methods
  const logData = {
    level,
    message,
    ...context
  };
  
  switch (level) {
    case LogLevel.ERROR:
      console.error(JSON.stringify(logData));
      break;
    case LogLevel.WARN:
      console.warn(JSON.stringify(logData));
      break;
    case LogLevel.INFO:
      console.log(JSON.stringify(logData));
      break;
  }
}

/**
 * Logger class for structured logging
 */
export class Logger {
  private requestId?: string;
  
  constructor(requestId?: string) {
    this.requestId = requestId;
  }
  
  /**
   * Create a logger with a request ID
   */
  static withRequestId(requestId: string): Logger {
    return new Logger(requestId);
  }
  
  /**
   * Log an error message
   */
  error(message: string, context: Record<string, unknown> = {}): void {
    const sanitizedContext = sanitizeContext(context);
    
    writeLog({
      level: LogLevel.ERROR,
      message: this.requestId ? `[${this.requestId}] ${message}` : message,
      context: {
        timestamp: new Date().toISOString(),
        requestId: this.requestId,
        ...sanitizedContext
      }
    });
  }
  
  /**
   * Log a warning message
   */
  warn(message: string, context: Record<string, unknown> = {}): void {
    const sanitizedContext = sanitizeContext(context);
    
    writeLog({
      level: LogLevel.WARN,
      message: this.requestId ? `[${this.requestId}] ${message}` : message,
      context: {
        timestamp: new Date().toISOString(),
        requestId: this.requestId,
        ...sanitizedContext
      }
    });
  }
  
  /**
   * Log an info message
   */
  info(message: string, context: Record<string, unknown> = {}): void {
    const sanitizedContext = sanitizeContext(context);
    
    writeLog({
      level: LogLevel.INFO,
      message: this.requestId ? `[${this.requestId}] ${message}` : message,
      context: {
        timestamp: new Date().toISOString(),
        requestId: this.requestId,
        ...sanitizedContext
      }
    });
  }
}

/**
 * Default logger instance (without request ID)
 */
export const logger = new Logger();
