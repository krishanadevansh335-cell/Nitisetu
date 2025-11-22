import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { AIService } from './ai-service';

// Mock the config module
vi.mock('./config', () => ({
  getConfig: vi.fn(() => ({
    openaiApiKey: 'test-api-key',
    openaiModel: 'gpt-4',
    openaiTimeoutMs: 60000,
    maxRetryAttempts: 2,
    rateLimitMax: 10,
    rateLimitWindowMs: 3600000,
    maxScenarioLength: 5000,
    minScenarioLength: 10,
    isDevelopment: true,
    isProduction: false
  }))
}));

describe('AIService', () => {
  let aiService: AIService;
  const mockApiKey = 'sk-test-api-key-12345678901234567890';
  const mockModel = 'gpt-4';

  beforeEach(() => {
    aiService = new AIService(mockApiKey, mockModel);
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('buildMessages', () => {
    it('should build messages array with system prompt and user scenario', () => {
      const scenario = 'Test legal scenario';
      const messages = aiService.buildMessages(scenario);

      expect(messages).toHaveLength(2);
      expect(messages[0].role).toBe('system');
      expect(messages[0].content).toContain('NitiSetu Legal Insight Agent');
      expect(messages[1].role).toBe('user');
      expect(messages[1].content).toBe(scenario);
    });
  });

  describe('analyzeScenario', () => {
    it('should successfully analyze scenario with valid API response', async () => {
      const mockResponse = {
        choices: [
          {
            message: {
              content: 'Legal analysis result'
            }
          }
        ]
      };

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => mockResponse
      });

      const result = await aiService.analyzeScenario('Test scenario');
      expect(result).toBe('Legal analysis result');
    });

    it('should retry on failure and succeed on second attempt', async () => {
      const mockResponse = {
        choices: [
          {
            message: {
              content: 'Success after retry'
            }
          }
        ]
      };

      let callCount = 0;
      global.fetch = vi.fn().mockImplementation(() => {
        callCount++;
        if (callCount === 1) {
          return Promise.reject(new Error('Network error'));
        }
        return Promise.resolve({
          ok: true,
          json: async () => mockResponse
        });
      });

      const result = await aiService.analyzeScenario('Test scenario');
      expect(result).toBe('Success after retry');
      expect(callCount).toBe(2);
    });

    it('should throw error after max retries exhausted', async () => {
      global.fetch = vi.fn().mockRejectedValue(new Error('Network error'));

      await expect(aiService.analyzeScenario('Test scenario')).rejects.toThrow(
        'Failed after 3 attempts'
      );
    });

    it('should handle timeout errors', async () => {
      global.fetch = vi.fn().mockImplementation(() => {
        return new Promise((_, reject) => {
          const error = new Error('Timeout');
          error.name = 'AbortError';
          setTimeout(() => reject(error), 100);
        });
      });

      await expect(aiService.analyzeScenario('Test scenario')).rejects.toThrow();
    });

    it('should handle API error responses', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
        json: async () => ({ error: { message: 'API Error' } })
      });

      await expect(aiService.analyzeScenario('Test scenario')).rejects.toThrow(
        'OpenAI API error'
      );
    });

    it('should handle empty response from API', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ choices: [] })
      });

      await expect(aiService.analyzeScenario('Test scenario')).rejects.toThrow(
        'No response from OpenAI API'
      );
    });
  });
});
