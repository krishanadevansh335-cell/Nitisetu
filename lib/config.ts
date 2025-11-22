/**
 * Application configuration with environment variable validation
 * Centralizes all environment variable access and provides type safety
 */

export interface AppConfig {
  // OpenAI Configuration
  openaiApiKey: string;
  openaiModel: string;
  openaiTimeoutMs: number;
  maxRetryAttempts: number;
  
  // Rate Limiting Configuration
  rateLimitMax: number;
  rateLimitWindowMs: number;
  
  // Application Configuration
  maxScenarioLength: number;
  minScenarioLength: number;
  
  // Environment
  isDevelopment: boolean;
  isProduction: boolean;
}

/**
 * Validates and parses an environment variable as a number
 */
function parseEnvNumber(value: string | undefined, defaultValue: number, name: string): number {
  if (!value) return defaultValue;
  
  const parsed = parseInt(value, 10);
  if (isNaN(parsed) || parsed < 0) {
    throw new Error(`Invalid ${name}: must be a positive number, got "${value}"`);
  }
  
  return parsed;
}

/**
 * Validates and parses an environment variable as a string
 */
function parseEnvString(value: string | undefined, defaultValue: string, name: string, required: boolean = false): string {
  if (!value) {
    if (required) {
      throw new Error(`Missing required environment variable: ${name}`);
    }
    return defaultValue;
  }
  
  return value.trim();
}

/**
 * Validates API key format (supports both OpenAI and Gemini)
 */
function validateApiKey(apiKey: string, model: string): void {
  const isGemini = model.startsWith('gemini');
  const isOpenAI = model.startsWith('gpt');
  
  if (isOpenAI) {
    // OpenAI key validation
    if (!apiKey.startsWith('sk-')) {
      throw new Error('OpenAI API key must start with "sk-"');
    }
    if (apiKey.length < 20) {
      throw new Error('OpenAI API key appears to be invalid (too short)');
    }
  } else if (isGemini) {
    // Gemini key validation
    if (!apiKey.startsWith('AIza')) {
      throw new Error('Gemini API key must start with "AIza"');
    }
    if (apiKey.length < 20) {
      throw new Error('Gemini API key appears to be invalid (too short)');
    }
  } else {
    // Generic validation for unknown providers
    if (apiKey.length < 10) {
      throw new Error('API key appears to be invalid (too short)');
    }
  }
}

/**
 * Validates AI model name
 */
function validateModel(model: string): void {
  const openaiModels = ['gpt-4', 'gpt-4-turbo', 'gpt-3.5-turbo'];
  const geminiModels = [
    'gemini-2.5-flash', 
    'gemini-2.5-pro', 
    'gemini-flash-latest', 
    'gemini-pro-latest',
    'gemini-2.0-flash',
    'gemini-2.0-flash-001'
  ];
  const validModels = [...openaiModels, ...geminiModels];
  
  if (!validModels.includes(model)) {
    console.warn(`Warning: Using unrecognized model "${model}". Recommended models: ${validModels.join(', ')}`);
  }
}

/**
 * Loads and validates all configuration from environment variables
 * Throws an error if required variables are missing or invalid
 */
export function loadConfig(): AppConfig {
  try {
    // AI Configuration (supports both OpenAI and Gemini)
    const openaiApiKey = parseEnvString(process.env.OPENAI_API_KEY, '', 'OPENAI_API_KEY', true);
    const openaiModel = parseEnvString(process.env.OPENAI_MODEL, 'gemini-pro', 'OPENAI_MODEL');
    
    // Validate model first, then validate API key based on model
    validateModel(openaiModel);
    validateApiKey(openaiApiKey, openaiModel);
    
    const openaiTimeoutMs = parseEnvNumber(process.env.OPENAI_TIMEOUT_MS, 60000, 'OPENAI_TIMEOUT_MS');
    const maxRetryAttempts = parseEnvNumber(process.env.MAX_RETRY_ATTEMPTS, 2, 'MAX_RETRY_ATTEMPTS');
    
    // Rate Limiting Configuration
    const rateLimitMax = parseEnvNumber(process.env.RATE_LIMIT_MAX, 10, 'RATE_LIMIT_MAX');
    const rateLimitWindowMs = parseEnvNumber(process.env.RATE_LIMIT_WINDOW_MS, 3600000, 'RATE_LIMIT_WINDOW_MS');
    
    // Application Configuration
    const maxScenarioLength = parseEnvNumber(process.env.MAX_SCENARIO_LENGTH, 5000, 'MAX_SCENARIO_LENGTH');
    const minScenarioLength = parseEnvNumber(process.env.MIN_SCENARIO_LENGTH, 10, 'MIN_SCENARIO_LENGTH');
    
    // Validate scenario length constraints
    if (minScenarioLength >= maxScenarioLength) {
      throw new Error('MIN_SCENARIO_LENGTH must be less than MAX_SCENARIO_LENGTH');
    }
    
    // Environment detection
    const nodeEnv = process.env.NODE_ENV || 'development';
    const isDevelopment = nodeEnv === 'development';
    const isProduction = nodeEnv === 'production';
    
    const config: AppConfig = {
      openaiApiKey,
      openaiModel,
      openaiTimeoutMs,
      maxRetryAttempts,
      rateLimitMax,
      rateLimitWindowMs,
      maxScenarioLength,
      minScenarioLength,
      isDevelopment,
      isProduction
    };
    
    // Log configuration in development (without sensitive data)
    if (isDevelopment) {
      console.log('Configuration loaded:', {
        openaiModel,
        openaiTimeoutMs,
        maxRetryAttempts,
        rateLimitMax,
        rateLimitWindowMs,
        maxScenarioLength,
        minScenarioLength,
        nodeEnv
      });
    }
    
    return config;
    
  } catch (error) {
    console.error('Configuration validation failed:', error);
    throw new Error(`Configuration error: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Cached configuration instance
 * Loaded once on first access to avoid repeated validation
 */
let cachedConfig: AppConfig | null = null;

/**
 * Gets the application configuration
 * Loads and validates on first call, returns cached instance on subsequent calls
 */
export function getConfig(): AppConfig {
  if (!cachedConfig) {
    cachedConfig = loadConfig();
  }
  return cachedConfig;
}

/**
 * Resets the cached configuration (useful for testing)
 */
export function resetConfig(): void {
  cachedConfig = null;
}