/**
 * Application configuration with environment variable validation
 * Centralizes all environment variable access and provides type safety
 */

export interface AppConfig {
  // Gemini Configuration
  geminiApiKey: string;
  activeModel: string;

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
 * Validates API key format (Gemini only)
 */
function validateApiKey(apiKey: string | undefined): void {
  if (!apiKey) {
    throw new Error('Gemini API key is required');
  }

  // Gemini key validation
  if (!apiKey.startsWith('AIza')) {
    throw new Error('Gemini API key must start with "AIza"');
  }
  if (apiKey.length < 20) {
    throw new Error('Gemini API key appears to be invalid (too short)');
  }
}

/**
 * Validates AI model name
 */
function validateModel(model: string): void {
  const geminiModels = [
    'gemini-2.5-flash',
    'gemini-2.5-pro',
    'gemini-flash-latest',
    'gemini-pro-latest',
    'gemini-2.0-flash',
    'gemini-2.0-flash-001',
    'gemini-1.5-flash'
  ];

  if (!geminiModels.includes(model)) {
    console.warn(`Warning: Using unrecognized model "${model}". Recommended models: ${geminiModels.join(', ')}`);
  }
}

/**
 * Loads and validates all configuration from environment variables
 * Throws an error if required variables are missing or invalid
 */
export function loadConfig(): AppConfig {
  try {
    // AI Configuration (Gemini only)
    const geminiApiKey = parseEnvString(process.env.GEMINI_API_KEY, '', 'GEMINI_API_KEY', true);
    // Default to a Gemini model if OPENAI_MODEL was used previously, or use a specific GEMINI_MODEL env var if you prefer, 
    // but keeping it simple and looking for OPENAI_MODEL as a fallback or just default to gemini-1.5-flash
    const activeModel = parseEnvString(process.env.OPENAI_MODEL || process.env.GEMINI_MODEL, 'gemini-1.5-flash', 'ACTIVE_MODEL');

    // Validate model
    validateModel(activeModel);

    // Validate API key
    validateApiKey(geminiApiKey);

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
      geminiApiKey,
      activeModel,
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
        activeModel,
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