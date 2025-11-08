import { SalesRepository } from '../repositories/SalesRepository';
import { QueryFilter, PaginatedResponse } from '../types/responses';
import { Sale } from '../types/models';
import { logger } from '../utils/logger';

/**
 * SalesService
 * Camada de lógica de negócio para vendas
 * Delega queries para SalesRepository
 * Responsável apenas por transformação de dados e orquestração
 */
export class SalesService {
  constructor(private repository: SalesRepository) {}

  /**
   * Get all sales with pagination
   */
  async getSales(filter: QueryFilter): Promise<PaginatedResponse<Sale>> {
    try {
      const limit = filter.limit || 50;
      const offset = filter.offset || 0;
      logger.debug('SalesService.getSales', { limit, offset });

      const result = await this.repository.getSales(filter, limit, offset);
      logger.debug('SalesService.getSales completed', { total: result.total });

      return result;
    } catch (error: any) {
      logger.error('SalesService.getSales failed', { message: error.message });
      throw error;
    }
  }

  /**
   * Get sales metrics summary
   */
  async getDashboardMetrics(filter: QueryFilter) {
    try {
      logger.debug('SalesService.getDashboardMetrics', { filter });

      const metrics = await this.repository.getMetrics(filter);

      const result = {
        totalSales: parseInt(metrics.total_sales, 10),
        totalRevenue: parseFloat(metrics.total_revenue) || 0,
        averageTicket: parseFloat(metrics.average_ticket) || 0,
        totalCustomers: parseInt(metrics.total_customers, 10),
      };

      logger.debug('SalesService.getDashboardMetrics completed', { ...result });
      return result;
    } catch (error: any) {
      logger.error('SalesService.getDashboardMetrics failed', { message: error.message });
      throw error;
    }
  }

  /**
   * Get sales by channel
   */
  async getSalesByChannel(filter: QueryFilter): Promise<any[]> {
    const rows = await this.repository.getSalesByChannel(filter);
    const totalRevenue = rows.reduce((sum: number, row: any) => sum + parseFloat(row.revenue || 0), 0);

    return rows.map((row: any) => ({
      channel: row.channel,
      sales: parseInt(row.sales, 10),
      revenue: parseFloat(row.revenue) || 0,
      averageTicket: parseFloat(row.average_ticket) || 0,
      percentage: totalRevenue > 0 ? (parseFloat(row.revenue) / totalRevenue) * 100 : 0,
    }));
  }

  /**
   * Get sales by store
   */
  async getSalesByStore(filter: QueryFilter): Promise<any[]> {
    const rows = await this.repository.getSalesByStore(filter);
    return rows.map((row: any) => ({
      storeId: row.id,
      storeName: row.name,
      sales: parseInt(row.sales, 10),
      revenue: parseFloat(row.revenue) || 0,
      averageTicket: parseFloat(row.average_ticket) || 0,
      growthPercentage: 0,
    }));
  }

  /**
   * Get top products
   */
  async getTopProducts(filter: QueryFilter, limit: number = 10): Promise<any[]> {
    const rows = await this.repository.getTopProducts(filter, limit);
    const totalRevenue = rows.reduce((sum: number, row: any) => sum + parseFloat(row.revenue || 0), 0);

    return rows.map((row: any) => ({
      id: row.id,
      name: row.name,
      quantity: parseInt(row.quantity, 10),
      revenue: parseFloat(row.revenue) || 0,
      percentage: totalRevenue > 0 ? (parseFloat(row.revenue) / totalRevenue) * 100 : 0,
    }));
  }

  /**
   * Get sales by date
   */
  async getSalesByDate(filter: QueryFilter): Promise<any[]> {
    const rows = await this.repository.getSalesByDate(filter);
    return rows.map((row: any) => ({
      label: row.date,
      value: parseFloat(row.revenue) || 0,
    }));
  }

  /**
   * Get sales by hour
   */
  async getSalesByHour(filter: QueryFilter): Promise<any[]> {
    const rows = await this.repository.getSalesByHour(filter);
    return rows.map((row: any) => ({
      label: `${String(row.hour).padStart(2, '0')}:00`,
      value: parseFloat(row.revenue) || 0,
    }));
  }

  /**
   * Get delivery metrics
   */
  async getDeliveryMetrics(filter: QueryFilter): Promise<any[]> {
    const rows = await this.repository.getDeliveryMetrics(filter);
    return rows.map((row: any) => ({
      neighborhood: row.neighborhood,
      city: row.city,
      deliveries: parseInt(row.deliveries, 10),
      avgDeliveryMinutes: Math.round(parseFloat(row.avg_delivery_minutes) * 100) / 100,
      p90DeliveryMinutes: Math.round(parseFloat(row.p90_delivery_minutes) * 100) / 100,
    }));
  }

  /**
   * Get product margin analysis
   */
  async getProductMargin(filter: QueryFilter, limit = 50): Promise<any> {
    const result = await this.repository.getProductMargin(filter, limit);

    return {
      items: result.items.map((row: any) => ({
        productId: row.id,
        productName: row.name,
        quantitySold: parseInt(row.quantity_sold, 10),
        totalRevenue: parseFloat(row.total_revenue) || 0,
        avgBasePrice: parseFloat(row.avg_base_price) || 0,
        avgUnitPrice: parseFloat(row.avg_unit_price) || 0,
        estimatedMarginPercent: Math.round(parseFloat(row.estimated_margin_percent) * 100) / 100,
        avgMarginValue: parseFloat(row.avg_margin_value) || 0,
      })),
      total: result.total,
      limit: result.limit,
      offset: result.offset,
      page: result.page,
      totalPages: result.totalPages,
    };
  }
}
