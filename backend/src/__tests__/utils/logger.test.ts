import { logger } from '../../utils/logger';

/**
 * Logger Utils Tests
 */
describe('Logger', () => {
  beforeEach(() => {
    jest.spyOn(console, 'log').mockImplementation();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('logger instance', () => {
    it('should have all log level methods', () => {
      expect(logger).toHaveProperty('info');
      expect(logger).toHaveProperty('warn');
      expect(logger).toHaveProperty('error');
      expect(logger).toHaveProperty('debug');
    });

    it('should be callable as function', () => {
      const result = logger.info('test message', { key: 'value' });
      expect(result).toBeDefined();
    });

    it('should handle string messages', () => {
      const message = 'Test message';
      expect(() => logger.info(message)).not.toThrow();
    });

    it('should handle object metadata', () => {
      const metadata = { userId: 123, action: 'login' };
      expect(() => logger.info('User action', metadata)).not.toThrow();
    });

    it('should handle nested metadata', () => {
      const metadata = {
        user: { id: 123, name: 'John' },
        action: 'login',
        timestamp: new Date(),
      };
      expect(() => logger.info('Complex action', metadata)).not.toThrow();
    });

    it('should log at different levels', () => {
      expect(() => {
        logger.debug('debug message');
        logger.info('info message');
        logger.warn('warn message');
        logger.error('error message');
      }).not.toThrow();
    });

    it('should handle errors with stack', () => {
      const error = new Error('Test error');
      expect(() => logger.error('An error occurred', { error })).not.toThrow();
    });
  });

  describe('log environment detection', () => {
    it('should detect NODE_ENV', () => {
      const env = process.env.NODE_ENV;
      expect(env).toBeDefined();
    });

    it('should handle LOG_LEVEL env variable', () => {
      expect(() => logger.info('test')).not.toThrow();
    });
  });
});

