import pool from './config/database';
import { SalesRepository } from './repositories/SalesRepository';
import { AnalyticsRepository } from './repositories/AnalyticsRepository';
import { MetadataRepository } from './repositories/MetadataRepository';
import { SalesService } from './services/SalesService';
import { AnalyticsService } from './services/AnalyticsService';
import { MetadataService } from './services/MetadataService';
import { HealthCheckService } from './services/HealthCheckService';
import { SalesController } from './controllers/SalesController';
import { AnalyticsController } from './controllers/AnalyticsController';
import { MetadataController } from './controllers/MetadataController';
import { HealthCheckController } from './controllers/HealthCheckController';

/**
 * Container
 * Configura e gerencia injeção de dependências
 *
 * Ordem: Repositories → Services → Controllers
 */
class DIContainer {
  // Repositories
  private salesRepository = new SalesRepository(pool);
  private analyticsRepository = new AnalyticsRepository(pool);
  private metadataRepository = new MetadataRepository(pool);

  // Services
  private salesService = new SalesService(this.salesRepository);
  private analyticsService = new AnalyticsService(this.analyticsRepository);
  private metadataService = new MetadataService(this.metadataRepository);
  private healthCheckService = new HealthCheckService(pool);

  // Controllers
  public salesController = new SalesController(this.salesService);
  public analyticsController = new AnalyticsController(this.analyticsService);
  public metadataController = new MetadataController(this.metadataService);
  public healthCheckController = new HealthCheckController(this.healthCheckService);
}

export const container = new DIContainer();

