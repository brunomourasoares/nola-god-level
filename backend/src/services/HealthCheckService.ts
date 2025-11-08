import { Pool } from 'pg';
import { cacheService } from '../utils/cache';
import { logger } from '../utils/logger';

/**
 * Health Check Service
 * Monitora saúde da aplicação
 */
export class HealthCheckService {
  constructor(private dbPool: Pool) {}

  /**
   * Check de liveness (aplicação está viva?)
   */
  async checkLiveness(): Promise<boolean> {
    return true;
  }

  /**
   * Check de readiness (aplicação pronta para receber requisições?)
   */
  async checkReadiness() {
    const health = {
      timestamp: new Date().toISOString(),
      database: await this.checkDatabase(),
      cache: this.checkCache(),
      status: 'unknown' as 'healthy' | 'degraded' | 'unhealthy',
    };

    // Determinar status geral
    if (health.database && health.cache) {
      health.status = 'healthy';
    } else if (health.database || health.cache) {
      health.status = 'degraded';
    } else {
      health.status = 'unhealthy';
    }

    return health;
  }

  /**
   * Verificar conexão com banco de dados
   */
  private async checkDatabase(): Promise<boolean> {
    try {
      await this.dbPool.query('SELECT 1');
      logger.debug('Database health check passed');
      return true;
    } catch (error: any) {
      logger.error('Database health check failed', { message: error.message });
      return false;
    }
  }

  /**
   * Verificar conexão com Redis
   */
  private checkCache(): boolean {
    const isHealthy = cacheService.isHealthy();
    if (!isHealthy) {
      logger.warn('Cache health check failed');
    } else {
      logger.debug('Cache health check passed');
    }
    return isHealthy;
  }
}

