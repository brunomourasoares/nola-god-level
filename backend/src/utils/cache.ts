import Redis from 'ioredis';
import { logger } from './logger';

/**
 * Cache Service
 * Gerencia cache com Redis
 * Reduz carga do banco e melhora performance
 */

class CacheService {
  private redis: Redis;
  private isConnected: boolean = false;

  constructor() {
    // Conectar ao Redis (porta padrão 6379)
    this.redis = new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379'),
      retryStrategy: (times) => {
        const delay = Math.min(times * 50, 2000);
        return delay;
      },
      // Sem erro se Redis não está disponível (modo graceful)
      enableReadyCheck: false,
      enableOfflineQueue: false,
    });

    // Eventos
    this.redis.on('connect', () => {
      this.isConnected = true;
      logger.info('Redis connected', { host: process.env.REDIS_HOST || 'localhost' });
    });

    this.redis.on('error', (err) => {
      logger.warn('Redis error', { message: err.message });
      this.isConnected = false;
    });

    this.redis.on('close', () => {
      this.isConnected = false;
      logger.info('Redis disconnected');
    });
  }

  /**
   * Get valor do cache
   */
  async get<T>(key: string): Promise<T | null> {
    try {
      if (!this.isConnected) return null;

      const data = await this.redis.get(key);
      if (!data) return null;

      logger.debug('Cache HIT', { key });
      return JSON.parse(data) as T;
    } catch (error: any) {
      logger.error('Cache get error', { key, message: error.message });
      return null;
    }
  }

  /**
   * Set valor no cache com TTL
   */
  async set<T>(key: string, value: T, ttlSeconds: number = 300): Promise<boolean> {
    try {
      if (!this.isConnected) return false;

      await this.redis.setex(key, ttlSeconds, JSON.stringify(value));
      logger.debug('Cache SET', { key, ttl: ttlSeconds });
      return true;
    } catch (error: any) {
      logger.error('Cache set error', { key, message: error.message });
      return false;
    }
  }

  /**
   * Delete chave do cache
   */
  async delete(key: string): Promise<boolean> {
    try {
      if (!this.isConnected) return false;

      await this.redis.del(key);
      logger.debug('Cache DELETE', { key });
      return true;
    } catch (error: any) {
      logger.error('Cache delete error', { key, message: error.message });
      return false;
    }
  }

  /**
   * Clear todas as chaves
   */
  async clear(): Promise<boolean> {
    try {
      if (!this.isConnected) return false;

      await this.redis.flushdb();
      logger.info('Cache cleared');
      return true;
    } catch (error: any) {
      logger.error('Cache clear error', { message: error.message });
      return false;
    }
  }

  /**
   * Get com fallback (se não está em cache, executa função)
   */
  async getOrSet<T>(
    key: string,
    fn: () => Promise<T>,
    ttlSeconds: number = 300
  ): Promise<T> {
    try {
      // Tentar cache primeiro
      let data = await this.get<T>(key);
      if (data) {
        return data;
      }

      // Se não está em cache, executar função
      logger.debug('Cache MISS', { key });
      data = await fn();

      // Guardar em cache
      await this.set(key, data, ttlSeconds);

      return data;
    } catch (error: any) {
      logger.error('Cache getOrSet error', { key, message: error.message });
      // Falhar silenciosamente e executar função de novo
      return fn();
    }
  }

  /**
   * Health check
   */
  isHealthy(): boolean {
    return this.isConnected;
  }

  /**
   * Desconectar
   */
  async disconnect(): Promise<void> {
    try {
      await this.redis.quit();
      logger.info('Redis disconnected gracefully');
    } catch (error: any) {
      logger.error('Redis disconnect error', { message: error.message });
    }
  }
}

// Singleton instance
export const cacheService = new CacheService();

/**
 * Helper para criar cache keys
 */
export const cacheKeys = {
  // Sales
  salesMetrics: (filter: any) => `sales:metrics:${JSON.stringify(filter)}`,
  salesByChannel: (filter: any) => `sales:channel:${JSON.stringify(filter)}`,
  salesByStore: (filter: any) => `sales:store:${JSON.stringify(filter)}`,
  salesByDate: (filter: any) => `sales:date:${JSON.stringify(filter)}`,
  salesByHour: (filter: any) => `sales:hour:${JSON.stringify(filter)}`,
  topProducts: (filter: any) => `sales:top-products:${JSON.stringify(filter)}`,
  productMargin: (filter: any) => `sales:margin:${JSON.stringify(filter)}`,
  deliveryMetrics: (filter: any) => `sales:delivery:${JSON.stringify(filter)}`,

  // Analytics
  clv: (filter: any) => `analytics:clv:${JSON.stringify(filter)}`,
  churn: (inactiveDays: number) => `analytics:churn:${inactiveDays}`,
  repeatCustomers: (filter: any) => `analytics:repeat:${JSON.stringify(filter)}`,
  cancellationAnalysis: (filter: any) => `analytics:cancellation:${JSON.stringify(filter)}`,

  // Metadata
  stores: 'metadata:stores',
  channels: 'metadata:channels',
  products: (offset: number, limit: number) => `metadata:products:${offset}:${limit}`,
  dateRange: 'metadata:date-range',
};

// TTLs recomendados
export const cacheTTLs = {
  SHORT: 60, // 1 minuto - dados que mudam muito
  MEDIUM: 300, // 5 minutos - dados normais
  LONG: 900, // 15 minutos - dados que mudam pouco
  METADATA: 3600, // 1 hora - catálogos estáticos
};

