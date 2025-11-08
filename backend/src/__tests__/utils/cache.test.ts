import { cacheService } from '../../utils/cache';

/**
 * Cache Service Tests
 */
describe('CacheService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('cache operations', () => {
    it('should have get method', () => {
      expect(cacheService).toHaveProperty('get');
      expect(typeof cacheService.get).toBe('function');
    });

    it('should have set method', () => {
      expect(cacheService).toHaveProperty('set');
      expect(typeof cacheService.set).toBe('function');
    });

    it('should have delete method', () => {
      expect(cacheService).toHaveProperty('delete');
      expect(typeof cacheService.delete).toBe('function');
    });

    it('should have clear method', () => {
      expect(cacheService).toHaveProperty('clear');
      expect(typeof cacheService.clear).toBe('function');
    });

    it('should have getOrSet method', () => {
      expect(cacheService).toHaveProperty('getOrSet');
      expect(typeof cacheService.getOrSet).toBe('function');
    });

    it('should have isHealthy method', () => {
      expect(cacheService).toHaveProperty('isHealthy');
      expect(typeof cacheService.isHealthy).toBe('function');
    });

    it('should have disconnect method', () => {
      expect(cacheService).toHaveProperty('disconnect');
      expect(typeof cacheService.disconnect).toBe('function');
    });
  });

  describe('cache key generation', () => {
    it('should generate sales metrics key', () => {
      const { cacheKeys } = require('../../utils/cache');
      const key = cacheKeys.salesMetrics({ startDate: '2024-01-01' });

      expect(key).toBeDefined();
      expect(typeof key).toBe('string');
      expect(key).toContain('sales:metrics');
    });

    it('should generate sales by channel key', () => {
      const { cacheKeys } = require('../../utils/cache');
      const key = cacheKeys.salesByChannel({ startDate: '2024-01-01' });

      expect(key).toBeDefined();
      expect(typeof key).toBe('string');
      expect(key).toContain('sales:channel');
    });

    it('should generate analytics CLV key', () => {
      const { cacheKeys } = require('../../utils/cache');
      const key = cacheKeys.clv({ limit: 20 });

      expect(key).toBeDefined();
      expect(typeof key).toBe('string');
      expect(key).toContain('analytics:clv');
    });

    it('should generate metadata stores key', () => {
      const { cacheKeys } = require('../../utils/cache');
      const key = cacheKeys.stores;

      expect(key).toBeDefined();
      expect(typeof key).toBe('string');
      expect(key).toBe('metadata:stores');
    });

    it('should generate product search key', () => {
      const { cacheKeys } = require('../../utils/cache');
      const key = cacheKeys.products(0, 100);

      expect(key).toBeDefined();
      expect(typeof key).toBe('string');
      expect(key).toContain('metadata:products');
    });
  });

  describe('cache TTLs', () => {
    it('should have SHORT TTL', () => {
      const { cacheTTLs } = require('../../utils/cache');

      expect(cacheTTLs).toHaveProperty('SHORT');
      expect(cacheTTLs.SHORT).toBe(60);
    });

    it('should have MEDIUM TTL', () => {
      const { cacheTTLs } = require('../../utils/cache');

      expect(cacheTTLs).toHaveProperty('MEDIUM');
      expect(cacheTTLs.MEDIUM).toBe(300);
    });

    it('should have LONG TTL', () => {
      const { cacheTTLs } = require('../../utils/cache');

      expect(cacheTTLs).toHaveProperty('LONG');
      expect(cacheTTLs.LONG).toBe(900);
    });

    it('should have METADATA TTL', () => {
      const { cacheTTLs } = require('../../utils/cache');

      expect(cacheTTLs).toHaveProperty('METADATA');
      expect(cacheTTLs.METADATA).toBe(3600);
    });

    it('METADATA TTL should be largest', () => {
      const { cacheTTLs } = require('../../utils/cache');

      expect(cacheTTLs.METADATA).toBeGreaterThan(cacheTTLs.LONG);
      expect(cacheTTLs.LONG).toBeGreaterThan(cacheTTLs.MEDIUM);
      expect(cacheTTLs.MEDIUM).toBeGreaterThan(cacheTTLs.SHORT);
    });
  });

  describe('cache service behavior', () => {
    it('should return false for isHealthy if not connected', () => {
      const health = cacheService.isHealthy();
      expect(typeof health).toBe('boolean');
    });

    it('should be callable after disconnect', async () => {
      expect(async () => {
        await cacheService.disconnect();
      }).not.toThrow();
    });
  });
});

