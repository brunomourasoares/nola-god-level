import { Request, Response } from 'express';
import { HealthCheckService } from '../services/HealthCheckService';

/**
 * Health Check Controller
 * Endpoints de liveness e readiness probe
 */
export class HealthCheckController {
  constructor(private healthCheckService: HealthCheckService) {}

  /**
   * GET /health
   * Liveness probe - aplicação está viva?
   */
  liveness = async (_req: Request, res: Response): Promise<void> => {
    try {
      const isAlive = await this.healthCheckService.checkLiveness();

      if (isAlive) {
        res.status(200).json({
          status: 'alive',
          timestamp: new Date().toISOString(),
        });
      } else {
        res.status(503).json({
          status: 'dead',
          timestamp: new Date().toISOString(),
        });
      }
    } catch (error: any) {
      res.status(503).json({
        status: 'dead',
        error: error.message,
        timestamp: new Date().toISOString(),
      });
    }
  };

  /**
   * GET /health/ready
   * Readiness probe - aplicação pronta para requisições?
   */
  readiness = async (_req: Request, res: Response): Promise<void> => {
    try {
      const health = await this.healthCheckService.checkReadiness();

      const statusCode = health.status === 'healthy' ? 200 : 503;
      res.status(statusCode).json(health);
    } catch (error: any) {
      res.status(503).json({
        timestamp: new Date().toISOString(),
        database: false,
        cache: false,
        status: 'unhealthy',
        error: error.message,
      });
    }
  };
}

