import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { AIService, ChatMessage } from './ai-service';

// Mock the config module
vi.mock('./config', () => ({
  getConfig: vi.fn(() => ({
    geminiApiKey: 'test-api-key',
    activeModel: 'gemini-1.5-flash',
    isDevelopment: true,
    isProduction: false
  }))
}));

// Mock GoogleGenerativeAI
const mockGenerateContent = vi.fn();
const mockSendMessage = vi.fn();
const mockStartChat = vi.fn(() => ({
  sendMessage: mockSendMessage
}));
const mockGetGenerativeModel = vi.fn(() => ({
  startChat: mockStartChat,
  generateContent: mockGenerateContent
}));

vi.mock('@google/generative-ai', () => ({
  GoogleGenerativeAI: vi.fn(() => ({
    getGenerativeModel: mockGetGenerativeModel
  }))
}));

describe('AIService', () => {
  let aiService: AIService;
  const mockApiKey = 'test-api-key';
  const mockModel = 'gemini-1.5-flash';

  beforeEach(() => {
    vi.clearAllMocks();
    aiService = new AIService(mockApiKey, mockModel);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('analyzeScenario', () => {
    it('should successfully analyze scenario with valid API response', async () => {
      const mockResponseText = 'Legal analysis result';
      mockSendMessage.mockResolvedValue({
        response: {
          text: () => mockResponseText
        }
      });

      const messages: ChatMessage[] = [
        { role: 'user', content: 'Test scenario' }
      ];

      const result = await aiService.analyzeScenario(messages);

      expect(mockGetGenerativeModel).toHaveBeenCalledWith({
        model: mockModel,
        systemInstruction: expect.any(String)
      });
      expect(mockStartChat).toHaveBeenCalled();
      expect(mockSendMessage).toHaveBeenCalledWith('Test scenario');
      expect(result).toBe(mockResponseText);
    });

    it('should handle API errors', async () => {
      mockSendMessage.mockRejectedValue(new Error('API Error'));

      const messages: ChatMessage[] = [
        { role: 'user', content: 'Test scenario' }
      ];

      await expect(aiService.analyzeScenario(messages)).rejects.toThrow('Gemini API Error: API Error');
    });
  });
});
