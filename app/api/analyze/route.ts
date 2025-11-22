import { NextRequest, NextResponse } from 'next/server';
import { AIService } from '@/lib/ai-service';
import { RateLimiter } from '@/lib/rate-limiter';
import { getConfig } from '@/lib/config';
import { 
  validateInput, 
  sanitizeInput, 
  extractClientIP, 
  detectLanguage,
  getLanguageName,
  formatError,
  isNetworkError,
  DetectedLanguage
} from '@/lib/utils';
import { Logger, generateRequestId } from '@/lib/logger';
import { ErrorCode, AnalysisResponse } from '@/types';

// Rate limiter will be initialized lazily when first needed
let rateLimiter: RateLimiter | null = null;

function getRateLimiter(): RateLimiter {
  if (!rateLimiter) {
    const config = getConfig();
    rateLimiter = new RateLimiter({
      maxRequests: config.rateLimitMax,
      windowMs: config.rateLimitWindowMs
    });
  }
  return rateLimiter;
}

/**
 * POST /api/analyze
 * Analyzes a legal scenario using AI
 */
export async function POST(request: NextRequest): Promise<NextResponse<AnalysisResponse>> {
  // Generate request ID for logging and tracing
  const requestId = generateRequestId();
  const logger = Logger.withRequestId(requestId);
  
  try {
    // ========================================================================
    // STEP 0: Load and validate configuration
    // ========================================================================
    let config;
    try {
      config = getConfig();
      logger.info('Configuration loaded successfully', {
        model: config.openaiModel,
        hasApiKey: !!config.openaiApiKey
      });
    } catch (error) {
      logger.error('Configuration loading failed', {
        errorType: error instanceof Error ? error.constructor.name : typeof error,
        errorMessage: error instanceof Error ? error.message : 'Unknown error'
      });
      
      console.error('❌ CONFIGURATION ERROR:', error instanceof Error ? error.message : error);
      console.error('   Please check your .env file:');
      console.error('   - OPENAI_API_KEY must be set (for OpenAI or Gemini)');
      console.error('   - OPENAI_MODEL must be a valid model name');
      console.error('   Current environment variables:');
      console.error('   - OPENAI_API_KEY:', process.env.OPENAI_API_KEY ? '✓ Set' : '✗ Missing');
      console.error('   - OPENAI_MODEL:', process.env.OPENAI_MODEL || '✗ Missing (will use default)');
      
      return NextResponse.json(
        {
          success: false,
          error: {
            message: 'Service configuration error. Please ensure environment variables are properly set.',
            code: ErrorCode.AI_SERVICE_ERROR
          }
        },
        { status: 500 }
      );
    }
    
    // ========================================================================
    // STEP 1: Parse and validate request body
    // ========================================================================
    console.log('📥 POST /api/analyze - Request received');
    
    let body;
    try {
      body = await request.json();
    } catch (error) {
      // Log error with context but don't expose internal details
      logger.error('Failed to parse request body', {
        errorType: error instanceof Error ? error.constructor.name : typeof error,
        errorMessage: error instanceof Error ? error.message : 'Unknown error'
      });
      
      return NextResponse.json(
        {
          success: false,
          error: {
            message: 'Invalid request format. Please ensure you are sending valid JSON.',
            code: ErrorCode.VALIDATION_ERROR
          }
        },
        { status: 400 }
      );
    }

    const { scenario } = body;

    if (!scenario || typeof scenario !== 'string' || scenario.trim() === '') {
      logger.warn('Invalid scenario field', {
        scenarioType: typeof scenario,
        hasScenario: !!scenario,
        isEmpty: scenario ? scenario.trim() === '' : true
      });
      
      console.log('❌ Validation failed: scenario is missing or empty');
      
      return NextResponse.json(
        {
          success: false,
          error: {
            message: 'Scenario is required and must be a non-empty string',
            code: ErrorCode.VALIDATION_ERROR
          }
        },
        { status: 400 }
      );
    }
    
    console.log('✓ Scenario received:', scenario.substring(0, 100) + (scenario.length > 100 ? '...' : ''));

    // Validate input before sanitization
    const validation = validateInput(scenario, config.minScenarioLength, config.maxScenarioLength);
    if (!validation.isValid) {
      logger.warn('Input validation failed', {
        validationError: validation.error,
        scenarioLength: scenario.length
      });
      
      return NextResponse.json(
        {
          success: false,
          error: {
            message: validation.error || 'Invalid input',
            code: ErrorCode.VALIDATION_ERROR
          }
        },
        { status: 400 }
      );
    }

    // ========================================================================
    // STEP 2: Extract IP address for rate limiting
    // ========================================================================
    const clientIP = extractClientIP(request.headers);
    logger.info('Request received', {
      clientIP,
      scenarioLength: scenario.length
    });

    // ========================================================================
    // STEP 3: Check rate limit
    // ========================================================================
    let rateLimitResult;
    try {
      rateLimitResult = getRateLimiter().check(clientIP);
    } catch (error) {
      // Log rate limiter error but don't expose internal details
      logger.error('Rate limiter error', {
        clientIP,
        errorType: error instanceof Error ? error.constructor.name : typeof error,
        errorMessage: error instanceof Error ? error.message : 'Unknown error'
      });
      
      // Allow request to proceed if rate limiter fails (fail open)
      rateLimitResult = {
        allowed: true,
        limit: 10,
        remaining: 10,
        reset: Date.now() + 3600000
      };
    }
    
    // Add rate limit headers to all responses
    const headers = {
      'X-RateLimit-Limit': rateLimitResult.limit.toString(),
      'X-RateLimit-Remaining': rateLimitResult.remaining.toString(),
      'X-RateLimit-Reset': rateLimitResult.reset.toString()
    };

    if (!rateLimitResult.allowed) {
      const minutesUntilReset = Math.ceil((rateLimitResult.reset - Date.now()) / 60000);
      
      logger.warn('Rate limit exceeded', {
        clientIP,
        limit: rateLimitResult.limit,
        resetTime: new Date(rateLimitResult.reset).toISOString()
      });
      
      return NextResponse.json(
        {
          success: false,
          error: {
            message: `Rate limit exceeded. Please try again in ${minutesUntilReset} minute${minutesUntilReset !== 1 ? 's' : ''}`,
            code: ErrorCode.RATE_LIMIT_EXCEEDED
          },
          rateLimit: {
            limit: rateLimitResult.limit,
            remaining: rateLimitResult.remaining,
            reset: rateLimitResult.reset
          }
        },
        { 
          status: 429,
          headers
        }
      );
    }

    // ========================================================================
    // STEP 4: Sanitize user input
    // ========================================================================
    let sanitizedScenario: string;
    try {
      sanitizedScenario = sanitizeInput(scenario);
      logger.info('Input sanitized', {
        originalLength: scenario.length,
        sanitizedLength: sanitizedScenario.length
      });
    } catch (error) {
      logger.error('Sanitization error', {
        errorType: error instanceof Error ? error.constructor.name : typeof error,
        errorMessage: error instanceof Error ? error.message : 'Unknown error'
      });
      
      return NextResponse.json(
        {
          success: false,
          error: {
            message: 'Unable to process input. Please try again.',
            code: ErrorCode.VALIDATION_ERROR
          }
        },
        { 
          status: 400,
          headers
        }
      );
    }

    // ========================================================================
    // STEP 5: Detect language
    // ========================================================================
    let detectedLanguage: DetectedLanguage;
    let languageName: string;
    try {
      detectedLanguage = detectLanguage(sanitizedScenario);
      languageName = getLanguageName(detectedLanguage);
      logger.info('Language detected', {
        detectedLanguage,
        languageName
      });
    } catch (error) {
      logger.error('Language detection error', {
        errorType: error instanceof Error ? error.constructor.name : typeof error,
        errorMessage: error instanceof Error ? error.message : 'Unknown error'
      });
      
      // Default to English if language detection fails
      detectedLanguage = 'english';
      languageName = 'English';
      logger.info('Defaulting to English');
    }

    // ========================================================================
    // STEP 6: Call AI service
    // ========================================================================
    
    // Validate API key is present before initializing service
    if (!config.openaiApiKey || config.openaiApiKey.trim() === '') {
      logger.error('Missing API key', {
        model: config.openaiModel,
        hasApiKey: !!config.openaiApiKey
      });
      
      console.error('❌ CONFIGURATION ERROR: API key is missing or empty');
      console.error('   Please check your .env file and ensure OPENAI_API_KEY is set');
      console.error('   Current model:', config.openaiModel);
      
      return NextResponse.json(
        {
          success: false,
          error: {
            message: 'Service configuration error. Please contact support.',
            code: ErrorCode.AI_SERVICE_ERROR
          }
        },
        { 
          status: 500,
          headers
        }
      );
    }
    
    let aiService: AIService;
    try {
      aiService = new AIService(config.openaiApiKey, config.openaiModel);
      logger.info('AI service initialized successfully', {
        model: config.openaiModel,
        provider: config.openaiModel.startsWith('gemini') ? 'gemini' : 'openai'
      });
    } catch (error) {
      logger.error('Failed to initialize AI service', {
        errorType: error instanceof Error ? error.constructor.name : typeof error,
        errorMessage: error instanceof Error ? error.message : 'Unknown error'
      });
      
      console.error('❌ AI SERVICE INITIALIZATION ERROR:', error instanceof Error ? error.message : error);
      
      return NextResponse.json(
        {
          success: false,
          error: {
            message: 'Service temporarily unavailable. Please try again later.',
            code: ErrorCode.AI_SERVICE_ERROR
          }
        },
        { 
          status: 500,
          headers
        }
      );
    }
    
    logger.info('Calling AI service', {
      model: config.openaiModel
    });
    
    console.log('🤖 Calling AI service:', config.openaiModel);
    
    let analysis: string;
    
    try {
      analysis = await aiService.analyzeScenario(sanitizedScenario);
      logger.info('AI service completed successfully', {
        responseLength: analysis.length
      });
      
      console.log('✓ AI service completed successfully, response length:', analysis.length);
    } catch (error) {
      // Log detailed error information server-side
      logger.error('AI service error', {
        errorType: error instanceof Error ? error.constructor.name : typeof error,
        errorMessage: error instanceof Error ? error.message : 'Unknown error',
        errorStack: error instanceof Error ? error.stack : undefined
      });
      
      console.error('❌ AI service error:');
      console.error('   Type:', error instanceof Error ? error.constructor.name : typeof error);
      console.error('   Message:', error instanceof Error ? error.message : 'Unknown error');
      
      // Determine error type and map to appropriate error code
      let errorCode = ErrorCode.AI_SERVICE_ERROR;
      let errorMessage = 'Unable to process your request at this time. Please try again.';
      let statusCode = 500;
      
      if (isNetworkError(error)) {
        errorCode = ErrorCode.NETWORK_ERROR;
        errorMessage = 'Connection error. Please check your internet connection and try again.';
        statusCode = 503;
      } else if (error instanceof Error) {
        if (error.message.includes('timeout') || error.message.includes('timed out')) {
          errorMessage = 'Request timeout. Please try again with a shorter scenario.';
          statusCode = 504;
        } else if (error.message.includes('rate limit') || error.message.includes('429')) {
          errorMessage = 'AI service rate limit reached. Please try again in a few moments.';
          statusCode = 503;
        } else if (error.message.includes('401') || error.message.includes('unauthorized')) {
          errorMessage = 'Service temporarily unavailable. Please try again later.';
          statusCode = 503;
        } else if (error.message.includes('400') || error.message.includes('bad request')) {
          errorMessage = 'Unable to process your request. Please try rephrasing your scenario.';
          statusCode = 400;
        }
      }
      
      return NextResponse.json(
        {
          success: false,
          error: {
            message: errorMessage,
            code: errorCode
          },
          rateLimit: {
            limit: rateLimitResult.limit,
            remaining: rateLimitResult.remaining,
            reset: rateLimitResult.reset
          }
        },
        { 
          status: statusCode,
          headers
        }
      );
    }

    // ========================================================================
    // STEP 7: Return successful response
    // ========================================================================
    logger.info('Request completed successfully');
    
    return NextResponse.json(
      {
        success: true,
        data: {
          analysis,
          detectedLanguage: languageName
        },
        rateLimit: {
          limit: rateLimitResult.limit,
          remaining: rateLimitResult.remaining,
          reset: rateLimitResult.reset
        }
      },
      { 
        status: 200,
        headers
      }
    );

  } catch (error) {
    // ========================================================================
    // CATCH-ALL ERROR HANDLER
    // ========================================================================
    // Log detailed error information server-side with full context
    logger.error('Unexpected error', {
      errorType: error instanceof Error ? error.constructor.name : typeof error,
      errorMessage: error instanceof Error ? error.message : 'Unknown error',
      errorStack: error instanceof Error ? error.stack : undefined
    });
    
    // Console log for immediate visibility
    console.error('❌ UNEXPECTED ERROR in /api/analyze:');
    console.error('   Type:', error instanceof Error ? error.constructor.name : typeof error);
    console.error('   Message:', error instanceof Error ? error.message : 'Unknown error');
    if (error instanceof Error && error.stack) {
      console.error('   Stack:', error.stack);
    }
    
    // Never expose internal error details to client
    const formattedError = formatError(error, ErrorCode.UNKNOWN_ERROR);
    
    return NextResponse.json(
      {
        success: false,
        error: {
          message: formattedError.userMessage,
          code: formattedError.code
        }
      },
      { status: 500 }
    );
  }
}
