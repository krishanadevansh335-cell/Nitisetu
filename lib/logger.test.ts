import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { Logger, generateRequestId, LogLevel } from './logger';

describe('Logger', () => {
  let consoleErrorSpy: ReturnType<typeof vi.spyOn>;
  let consoleWarnSpy: ReturnType<typeof vi.spyOn>;
  let consoleLogSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
    consoleWarnSpy.mockRestore();
    consoleLogSpy.mockRestore();
  });

  describe('generateRequestId', () => {
    it('should generate a unique request ID', () => {
      const id1 = generateRequestId();
      const id2 = generateRequestId();

      expect(id1).toMatch(/^req_\d+_[a-z0-9]+$/);
      expect(id2).toMatch(/^req_\d+_[a-z0-9]+$/);
      expect(id1).not.toBe(id2);
    });
  });

  describe('Logger.error', () => {
    it('should log error messages', () => {
      const logger = new Logger();
      logger.error('Test error', { key: 'value' });

      expect(consoleErrorSpy).toHaveBeenCalledOnce();
      const loggedData = JSON.parse(consoleErrorSpy.mock.calls[0][0]);
      
      expect(loggedData.level).toBe(LogLevel.ERROR);
      expect(loggedData.message).toBe('Test error');
      expect(loggedData.key).toBe('value');
      expect(loggedData.timestamp).toBeDefined();
    });

    it('should include request ID in message when provided', () => {
      const requestId = 'req_123';
      const logger = Logger.withRequestId(requestId);
      logger.error('Test error');

      expect(consoleErrorSpy).toHaveBeenCalledOnce();
      const loggedData = JSON.parse(consoleErrorSpy.mock.calls[0][0]);
      
      expect(loggedData.message).toBe(`[${requestId}] Test error`);
      expect(loggedData.requestId).toBe(requestId);
    });
  });

  describe('Logger.warn', () => {
    it('should log warning messages', () => {
      const logger = new Logger();
      logger.warn('Test warning', { key: 'value' });

      expect(consoleWarnSpy).toHaveBeenCalledOnce();
      const loggedData = JSON.parse(consoleWarnSpy.mock.calls[0][0]);
      
      expect(loggedData.level).toBe(LogLevel.WARN);
      expect(loggedData.message).toBe('Test warning');
      expect(loggedData.key).toBe('value');
    });
  });

  describe('Logger.info', () => {
    it('should log info messages', () => {
      const logger = new Logger();
      logger.info('Test info', { key: 'value' });

      expect(consoleLogSpy).toHaveBeenCalledOnce();
      const loggedData = JSON.parse(consoleLogSpy.mock.calls[0][0]);
      
      expect(loggedData.level).toBe(LogLevel.INFO);
      expect(loggedData.message).toBe('Test info');
      expect(loggedData.key).toBe('value');
    });
  });

  describe('PII sanitization', () => {
    it('should remove scenario field from logs', () => {
      const logger = new Logger();
      logger.info('Test', { 
        scenario: 'This is sensitive user data',
        otherField: 'safe data'
      });

      const loggedData = JSON.parse(consoleLogSpy.mock.calls[0][0]);
      
      expect(loggedData.scenario).toBeUndefined();
      expect(loggedData.otherField).toBe('safe data');
    });

    it('should remove all PII fields', () => {
      const logger = new Logger();
      logger.info('Test', {
        scenario: 'sensitive',
        userScenario: 'sensitive',
        input: 'sensitive',
        userInput: 'sensitive',
        analysis: 'sensitive',
        response: 'sensitive',
        content: 'sensitive',
        password: 'sensitive',
        token: 'sensitive',
        apiKey: 'sensitive',
        secret: 'sensitive',
        safeField: 'safe'
      });

      const loggedData = JSON.parse(consoleLogSpy.mock.calls[0][0]);
      
      expect(loggedData.scenario).toBeUndefined();
      expect(loggedData.userScenario).toBeUndefined();
      expect(loggedData.input).toBeUndefined();
      expect(loggedData.userInput).toBeUndefined();
      expect(loggedData.analysis).toBeUndefined();
      expect(loggedData.response).toBeUndefined();
      expect(loggedData.content).toBeUndefined();
      expect(loggedData.password).toBeUndefined();
      expect(loggedData.token).toBeUndefined();
      expect(loggedData.apiKey).toBeUndefined();
      expect(loggedData.secret).toBeUndefined();
      expect(loggedData.safeField).toBe('safe');
    });

    it('should redact API keys in string values', () => {
      const logger = new Logger();
      logger.info('Test', {
        key1: 'sk-1234567890abcdef',
        key2: 'Bearer sk-abcdef123456',
        safeKey: 'normal value'
      });

      const loggedData = JSON.parse(consoleLogSpy.mock.calls[0][0]);
      
      expect(loggedData.key1).toBe('[REDACTED]');
      expect(loggedData.key2).toBe('[REDACTED]');
      expect(loggedData.safeKey).toBe('normal value');
    });
  });

  describe('Context preservation', () => {
    it('should preserve non-PII context fields', () => {
      const logger = new Logger();
      logger.error('Test', {
        errorType: 'TypeError',
        errorMessage: 'Something went wrong',
        statusCode: 500,
        clientIP: '192.168.1.1',
        model: 'gpt-4'
      });

      const loggedData = JSON.parse(consoleErrorSpy.mock.calls[0][0]);
      
      expect(loggedData.errorType).toBe('TypeError');
      expect(loggedData.errorMessage).toBe('Something went wrong');
      expect(loggedData.statusCode).toBe(500);
      expect(loggedData.clientIP).toBe('192.168.1.1');
      expect(loggedData.model).toBe('gpt-4');
    });
  });
});
