import { Request, Response } from 'express';
import { HealthCheckController } from '../../controllers/HealthCheckController';
import { HealthCheckService } from '../../services/HealthCheckService';
import { Pool } from 'pg';

/**
 * HealthCheckController Tests
 */
describe('HealthCheckController', () => {
  let controller: HealthCheckController;
  let service: HealthCheckService;
  let mockPool: Partial<Pool>;
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;

  beforeEach(() => {
    // Mock pool
    mockPool = {
      query: jest.fn(),
    };

    // Mock request e response
    mockReq = {
      query: {},
      params: {},
    };

    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };

    service = new HealthCheckService(mockPool as Pool);
    controller = new HealthCheckController(service);
  });

  describe('liveness', () => {
    it('should return 200 with alive status', async () => {
      await controller.liveness(mockReq as Request, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'alive',
          timestamp: expect.any(String),
        })
      );
    });

    it('should handle errors gracefully', async () => {
      const errorService = {
        checkLiveness: jest.fn().mockRejectedValue(new Error('Service error')),
      } as any;

      controller = new HealthCheckController(errorService);

      await controller.liveness(mockReq as Request, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(503);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'dead',
          error: expect.any(String),
        })
      );
    });
  });

  describe('readiness', () => {
    it('should return 200 when database and cache are healthy', async () => {
      const mockService = {
        checkReadiness: jest.fn().mockResolvedValue({
          timestamp: new Date().toISOString(),
          database: true,
          cache: true,
          status: 'healthy',
        }),
      } as any;

      controller = new HealthCheckController(mockService);

      await controller.readiness(mockReq as Request, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'healthy',
          database: true,
          cache: true,
        })
      );
    });

    it('should return 503 when database or cache are unhealthy', async () => {
      const mockService = {
        checkReadiness: jest.fn().mockResolvedValue({
          timestamp: new Date().toISOString(),
          database: true,
          cache: false,
          status: 'degraded',
        }),
      } as any;

      controller = new HealthCheckController(mockService);

      await controller.readiness(mockReq as Request, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(503);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'degraded',
        })
      );
    });

    it('should return 503 on error', async () => {
      const mockService = {
        checkReadiness: jest.fn().mockRejectedValue(new Error('Service error')),
      } as any;

      controller = new HealthCheckController(mockService);

      await controller.readiness(mockReq as Request, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(503);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'unhealthy',
          error: expect.any(String),
        })
      );
    });
  });
});

