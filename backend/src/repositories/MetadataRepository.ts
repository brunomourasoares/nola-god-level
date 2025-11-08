import { Pool } from 'pg';
import { Store, Channel, Product } from '../types/models';

/**
 * MetadataRepository
 * Gerencia queries de catálogo e metadados
 */
export class MetadataRepository {
  constructor(private pool: Pool) {}

  /**
   * Get all stores
   */
  async getStores(): Promise<Store[]> {
    const result = await this.pool.query('SELECT * FROM stores WHERE is_active = true ORDER BY name');
    return result.rows;
  }

  /**
   * Get all channels
   */
  async getChannels(): Promise<Channel[]> {
    const result = await this.pool.query('SELECT * FROM channels ORDER BY name');
    return result.rows;
  }

  /**
   * Get all products
   */
  async getProducts(limit: number, offset: number): Promise<any> {
    const result = await this.pool.query(
      'SELECT * FROM products ORDER BY name LIMIT $1 OFFSET $2',
      [limit, offset]
    );
    const countResult = await this.pool.query('SELECT COUNT(*) as count FROM products');
    return {
      products: result.rows,
      total: parseInt(countResult.rows[0].count, 10),
    };
  }

  /**
   * Search products by name
   */
  async searchProducts(searchTerm: string, limit: number): Promise<Product[]> {
    const result = await this.pool.query(
      'SELECT * FROM products WHERE name ILIKE $1 ORDER BY name LIMIT $2',
      [`%${searchTerm}%`, limit]
    );
    return result.rows;
  }

  /**
   * Get date range available in database
   */
  async getDateRange(): Promise<any> {
    const result = await this.pool.query(`
      SELECT
        MIN(DATE(created_at)) as start_date,
        MAX(DATE(created_at)) as end_date
      FROM sales
    `);

    return result.rows[0] || {};
  }

  /**
   * Get payment types
   */
  async getPaymentTypes(): Promise<any[]> {
    const result = await this.pool.query('SELECT * FROM payment_types ORDER BY description');
    return result.rows;
  }
}

