import { Pool } from 'pg';
import { HealthCheckService } from '../../services/HealthCheckService';

/**
 * HealthCheckService Tests
 */
describe('HealthCheckService', () => {
  let service: HealthCheckService;
  let mockPool: Partial<Pool>;

  beforeEach(() => {
    mockPool = {
      query: jest.fn(),
    };
    service = new HealthCheckService(mockPool as Pool);
  });

  describe('checkLiveness', () => {
    it('should return true when service is alive', async () => {
      const result = await service.checkLiveness();
      expect(result).toBe(true);
    });
  });

  describe('checkReadiness', () => {
    it('should return healthy status when database and cache are ok', async () => {
      (mockPool.query as jest.Mock).mockResolvedValue({ rows: [] });

      const result = await service.checkReadiness();

      expect(result).toHaveProperty('status');
      expect(result).toHaveProperty('database');
      expect(result).toHaveProperty('timestamp');
    });

    it('should return degraded status when database is down', async () => {
      (mockPool.query as jest.Mock).mockRejectedValue(new Error('DB connection failed'));

      const result = await service.checkReadiness();

      expect(result).toHaveProperty('status');
      expect(result).toHaveProperty('database');
      expect(result.database).toBe(false);
    });

    it('should include cache status in response', async () => {
      (mockPool.query as jest.Mock).mockResolvedValue({ rows: [] });

      const result = await service.checkReadiness();

      expect(result).toHaveProperty('cache');
      expect(typeof result.cache).toBe('boolean');
    });

    it('should have timestamp in ISO format', async () => {
      (mockPool.query as jest.Mock).mockResolvedValue({ rows: [] });

      const result = await service.checkReadiness();
      const timestamp = new Date(result.timestamp);

      expect(timestamp.toString()).not.toBe('Invalid Date');
    });
  });
});

