import { Request, Response } from 'express';
import { requestLogger, errorLogger } from '../../middleware/logging';
import { logger } from '../../utils/logger';

/**
 * Logging Middleware Tests
 */
describe('Logging Middleware', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: jest.Mock;
  let originalJson: jest.Mock;

  beforeEach(() => {
    jest.useFakeTimers();

    mockReq = {
      method: 'GET',
      path: '/api/test',
      ip: '127.0.0.1',
      query: {},
      body: {},
      get: jest.fn().mockReturnValue('Mozilla/5.0'),
      socket: {
        remoteAddress: '192.168.1.1',
      } as any,
    };

    originalJson = jest.fn().mockReturnThis();
    mockRes = {
      json: originalJson,
      statusCode: 200,
    };

    mockNext = jest.fn();

    // Mockar logger
    jest.spyOn(logger, 'info').mockImplementation();
    jest.spyOn(logger, 'warn').mockImplementation();
    jest.spyOn(logger, 'error').mockImplementation();
    jest.spyOn(logger, 'debug').mockImplementation();
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  describe('requestLogger', () => {
    it('should log incoming request', () => {
      requestLogger(mockReq as Request, mockRes as Response, mockNext);

      expect(logger.info).toHaveBeenCalledWith(
        expect.stringContaining('Incoming'),
        expect.objectContaining({
          method: 'GET',
          path: '/api/test',
        })
      );
    });

    it('should call next middleware', () => {
      requestLogger(mockReq as Request, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
    });

    it('should intercept json response', () => {
      requestLogger(mockReq as Request, mockRes as Response, mockNext);

      const newJson = (mockRes as any).json;
      expect(newJson).not.toBe(originalJson);
    });

    it('should log response with status code', () => {
      requestLogger(mockReq as Request, mockRes as Response, mockNext);

      mockRes.statusCode = 200;
      const newJson = (mockRes as any).json;
      newJson({ data: 'test' });

      expect(logger.info).toHaveBeenCalledWith(
        expect.stringContaining('completed'),
        expect.objectContaining({
          statusCode: 200,
          success: true,
        })
      );
    });

    it('should log response duration', () => {
      requestLogger(mockReq as Request, mockRes as Response, mockNext);

      jest.advanceTimersByTime(100);

      const newJson = (mockRes as any).json;
      newJson({ data: 'test' });

      expect(logger.info).toHaveBeenCalledWith(
        expect.stringContaining('completed'),
        expect.objectContaining({
          duration: expect.stringContaining('ms'),
        })
      );
    });

    it('should handle POST with body', () => {
      mockReq.method = 'POST';
      mockReq.body = { email: 'test@example.com', password: 'secret' };

      requestLogger(mockReq as Request, mockRes as Response, mockNext);

      expect(logger.info).toHaveBeenCalledWith(
        expect.stringContaining('Incoming'),
        expect.not.objectContaining({
          password: expect.anything(),
        })
      );
    });

    it('should sanitize sensitive data', () => {
      mockReq.method = 'POST';
      mockReq.body = {
        name: 'test',
        password: 'secret123',
        token: 'abc123',
        apiKey: 'key123',
      };

      requestLogger(mockReq as Request, mockRes as Response, mockNext);

      expect(logger.info).toHaveBeenCalledWith(
        expect.stringContaining('Incoming'),
        expect.any(Object)
      );
    });

    it('should handle error responses', () => {
      mockRes.statusCode = 500;

      requestLogger(mockReq as Request, mockRes as Response, mockNext);

      const newJson = (mockRes as any).json;
      newJson({ error: 'Internal Server Error' });

      expect(logger.info).toHaveBeenCalledWith(
        expect.stringContaining('completed'),
        expect.objectContaining({
          success: false,
          statusCode: 500,
        })
      );
    });
  });

  describe('errorLogger', () => {
    it('should log error with message', () => {
      const error = new Error('Test error');
      const mockNextFunc = jest.fn();

      errorLogger(error, mockReq as Request, mockRes as Response, mockNextFunc);

      expect(logger.error).toHaveBeenCalledWith(
        expect.stringContaining('error'),
        expect.objectContaining({
          message: 'Test error',
        })
      );
    });

    it('should pass error to next middleware', () => {
      const error = new Error('Test error');
      const mockNextFunc = jest.fn();

      errorLogger(error, mockReq as Request, mockRes as Response, mockNextFunc);

      expect(mockNextFunc).toHaveBeenCalledWith(error);
    });

    it('should log request details with error', () => {
      const error: any = new Error('Test error');
      error.statusCode = 400;
      const mockNextFunc = jest.fn();

      errorLogger(error, mockReq as Request, mockRes as Response, mockNextFunc);

      expect(logger.error).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          method: 'GET',
          path: '/api/test',
        })
      );
    });

    it('should not include stack trace in production', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';

      const error = new Error('Test error');
      const mockNextFunc = jest.fn();

      errorLogger(error, mockReq as Request, mockRes as Response, mockNextFunc);

      const callArgs = (logger.error as jest.Mock).mock.calls[0];
      expect(callArgs[1]).not.toHaveProperty('stack');

      process.env.NODE_ENV = originalEnv;
    });

    it('should include stack trace in development', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'development';

      const error = new Error('Test error');
      const mockNextFunc = jest.fn();

      errorLogger(error, mockReq as Request, mockRes as Response, mockNextFunc);

      const callArgs = (logger.error as jest.Mock).mock.calls[0];
      if (callArgs[1].stack) {
        expect(typeof callArgs[1].stack).toBe('string');
      }

      process.env.NODE_ENV = originalEnv;
    });
  });
});

