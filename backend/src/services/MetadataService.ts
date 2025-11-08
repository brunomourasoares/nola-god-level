import { MetadataRepository } from '../repositories/MetadataRepository';
import { Store, Channel, Product } from '../types/models';

/**
 * MetadataService
 * Camada de lógica de negócio para catálogo e metadados
 * Delega queries para MetadataRepository
 */
export class MetadataService {
  constructor(private repository: MetadataRepository) {}

  /**
   * Get all stores
   */
  async getStores(): Promise<Store[]> {
    return this.repository.getStores();
  }

  /**
   * Get all channels
   */
  async getChannels(): Promise<Channel[]> {
    return this.repository.getChannels();
  }

  /**
   * Get all products
   */
  async getProducts(limit: number = 100, offset: number = 0) {
    return this.repository.getProducts(limit, offset);
  }

  /**
   * Search products by name
   */
  async searchProducts(searchTerm: string, limit: number = 20): Promise<Product[]> {
    return this.repository.searchProducts(searchTerm, limit);
  }

  /**
   * Get date range available in database
   */
  async getDateRange() {
    const row = await this.repository.getDateRange();
    return {
      startDate: row.start_date,
      endDate: row.end_date,
    };
  }

  /**
   * Get payment types
   */
  async getPaymentTypes() {
    return this.repository.getPaymentTypes();
  }
}

