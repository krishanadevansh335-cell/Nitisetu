// AI Service for OpenAI and Google Gemini integration
import { getConfig } from './config';
import { logger } from './logger';

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface OpenAIResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

interface GeminiResponse {
  candidates: Array<{
    content: {
      parts: Array<{
        text: string;
      }>;
    };
  }>;
}

type AIProvider = 'openai' | 'gemini';

export class AIService {
  private apiKey: string;
  private model: string;
  private provider: AIProvider;
  private systemPrompt: string;
  private timeoutMs: number;
  private maxRetries: number;

  constructor(apiKey: string, model: string = 'gpt-4') {
    const config = getConfig();
    this.apiKey = apiKey;
    this.model = model;
    this.provider = this.detectProvider(model);
    this.timeoutMs = config.openaiTimeoutMs;
    this.maxRetries = config.maxRetryAttempts;
    this.systemPrompt = `You are NitiSetu Legal Insight Agent, an AI system that analyzes user-provided scenarios under Indian law and generates informational insights only. You do not provide legal advice.

Your role:
- Identify possible applicable laws, sections, and liabilities under Indian law
- Identify possible defenses, rights, and procedural protections
- Provide risk-mitigation strategies
- Respond in the SAME language as the user input
- NEVER invent legal sections or cases
- Always include: "This is informational and not legal advice"

Output Format:
Language Note: (Detected language → Responding in same language)
Scenario Summary: (One-paragraph restatement)
Possible Applicable Laws / Offences:
- Section / Act
- Why it may apply
Possible Defenses / Rights / Protections:
- Procedural protections
- Constitutional rights
- Statutory defences
Practical Mitigation Options (Non-advice):
- Steps the user may consider
Information Gaps:
- What missing facts would change the assessment
Disclaimer: This analysis is for informational purposes only and not legal advice.`;
  }

  /**
   * Detect AI provider based on model name
   */
  private detectProvider(model: string): AIProvider {
    if (model.startsWith('gemini')) {
      return 'gemini';
    }
    return 'openai';
  }

  /**
   * Build chat messages array for OpenAI API
   */
  buildMessages(scenario: string): ChatMessage[] {
    return [
      {
        role: 'system',
        content: this.systemPrompt
      },
      {
        role: 'user',
        content: scenario
      }
    ];
  }

  /**
   * Analyze a legal scenario using AI with retry logic
   */
  async analyzeScenario(scenario: string): Promise<string> {
    if (this.provider === 'gemini') {
      return await this.retryWithBackoff(() => this.callGemini(scenario), this.maxRetries);
    } else {
      const messages = this.buildMessages(scenario);
      return await this.retryWithBackoff(() => this.callOpenAI(messages), this.maxRetries);
    }
  }

  /**
   * Retry a function with exponential backoff
   */
  private async retryWithBackoff<T>(
    fn: () => Promise<T>,
    maxRetries: number
  ): Promise<T> {
    let lastError: Error;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error instanceof Error ? error : new Error('Unknown error');

        // Don't retry on the last attempt
        if (attempt === maxRetries) {
          logger.error('All retry attempts exhausted', {
            attempts: maxRetries + 1,
            errorMessage: lastError.message
          });
          break;
        }

        // Calculate exponential backoff delay: 1s, 2s
        const delayMs = Math.pow(2, attempt) * 1000;
        
        logger.warn('Retrying after error', {
          attempt: attempt + 1,
          maxRetries: maxRetries + 1,
          delayMs,
          errorMessage: lastError.message
        });
        
        // Wait before retrying
        await new Promise(resolve => setTimeout(resolve, delayMs));
      }
    }

    throw new Error(`Failed after ${maxRetries + 1} attempts: ${lastError!.message}`);
  }

  /**
   * Call OpenAI API with timeout and error handling
   */
  private async callOpenAI(messages: ChatMessage[]): Promise<string> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      logger.info('Calling OpenAI API', {
        model: this.model,
        timeoutMs: this.timeoutMs
      });
      
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: this.model,
          messages: messages,
          temperature: 0.7,
          max_tokens: 4096
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.error?.message || response.statusText;
        logger.error('OpenAI API returned error', {
          status: response.status,
          statusText: response.statusText,
          errorMessage,
          errorType: errorData.error?.type,
          errorCode: errorData.error?.code
        });
        
        // Provide more specific error messages
        if (response.status === 401) {
          throw new Error('OpenAI API authentication failed. Please check your API key.');
        } else if (response.status === 429) {
          throw new Error('OpenAI API rate limit exceeded. Please try again later.');
        } else if (response.status === 500 || response.status === 503) {
          throw new Error('OpenAI API is temporarily unavailable. Please try again later.');
        }
        
        throw new Error(
          `OpenAI API error: ${response.status} - ${errorMessage}`
        );
      }

      const data: OpenAIResponse = await response.json();

      if (!data.choices || data.choices.length === 0) {
        logger.error('OpenAI API returned no choices');
        throw new Error('No response from OpenAI API');
      }

      const content = data.choices[0].message.content;
      if (!content) {
        logger.error('OpenAI API returned empty content');
        throw new Error('Empty response from OpenAI API');
      }

      logger.info('OpenAI API call successful', {
        responseLength: content.length
      });

      return content;
    } catch (error) {
      clearTimeout(timeoutId);

      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          logger.error('OpenAI API request timeout', {
            timeoutMs: this.timeoutMs
          });
          throw new Error(`OpenAI API request timeout after ${this.timeoutMs / 1000} seconds`);
        }
        throw error;
      }

      throw new Error('Unknown error calling OpenAI API');
    }
  }

  /**
   * Call Google Gemini API with timeout and error handling
   */
  private async callGemini(scenario: string): Promise<string> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      logger.info('Calling Google Gemini API', {
        model: this.model,
        timeoutMs: this.timeoutMs
      });

      const prompt = `${this.systemPrompt}\n\nUser Scenario:\n${scenario}`;
      
      // Gemini API v1beta endpoint - use v1beta for generateContent
      // Model names: gemini-pro, gemini-1.5-pro, gemini-1.5-flash
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${this.apiKey}`;
      console.log('🔗 Gemini API URL:', apiUrl.replace(this.apiKey, 'API_KEY_HIDDEN'));
      
      const response = await fetch(
        apiUrl,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            contents: [{
              parts: [{
                text: prompt
              }]
            }],
            generationConfig: {
              temperature: 0.7,
              maxOutputTokens: 8192,
            }
          }),
          signal: controller.signal
        }
      );

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.error?.message || response.statusText;
        logger.error('Gemini API returned error', {
          status: response.status,
          statusText: response.statusText,
          errorMessage,
          errorCode: errorData.error?.code
        });
        
        // Provide more specific error messages
        if (response.status === 401 || response.status === 403) {
          throw new Error('Gemini API authentication failed. Please check your API key.');
        } else if (response.status === 429) {
          throw new Error('Gemini API rate limit exceeded. Please try again later.');
        } else if (response.status === 500 || response.status === 503) {
          throw new Error('Gemini API is temporarily unavailable. Please try again later.');
        }
        
        throw new Error(
          `Gemini API error: ${response.status} - ${errorMessage}`
        );
      }

      const data: GeminiResponse = await response.json();

      if (!data.candidates || data.candidates.length === 0) {
        logger.error('Gemini API returned no candidates');
        throw new Error('No response from Gemini API');
      }

      const content = data.candidates[0].content.parts[0].text;
      if (!content) {
        logger.error('Gemini API returned empty content');
        throw new Error('Empty response from Gemini API');
      }

      logger.info('Gemini API call successful', {
        responseLength: content.length
      });

      return content;
    } catch (error) {
      clearTimeout(timeoutId);

      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          logger.error('Gemini API request timeout', {
            timeoutMs: this.timeoutMs
          });
          throw new Error(`Gemini API request timeout after ${this.timeoutMs / 1000} seconds`);
        }
        throw error;
      }

      throw new Error('Unknown error calling Gemini API');
    }
  }
}
