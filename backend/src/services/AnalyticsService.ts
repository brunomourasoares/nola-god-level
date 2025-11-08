import { AnalyticsRepository } from '../repositories/AnalyticsRepository';
import { QueryFilter } from '../types/responses';

/**
 * AnalyticsService
 * Camada de lógica de negócio para análises avançadas
 * Delega queries para AnalyticsRepository
 */
export class AnalyticsService {
  constructor(private repository: AnalyticsRepository) {}

  /**
   * Get customer lifetime value
   */
  async getCustomerLifetimeValue(filter: QueryFilter, limit: number = 20): Promise<any[]> {
    const rows = await this.repository.getCustomerLifetimeValue(filter, limit);
    return rows.map((row: any) => ({
      customerId: row.id,
      customerName: row.customer_name || 'N/A',
      email: row.email || 'N/A',
      totalPurchases: parseInt(row.total_purchases, 10) || 0,
      lifetimeValue: parseFloat(row.lifetime_value) || 0,
      averageTicket: parseFloat(row.average_ticket) || 0,
      lastPurchase: row.last_purchase || null,
      firstPurchase: row.first_purchase || null,
    }));
  }

  /**
   * Get repeat customers analysis
   */
  async getRepeatCustomerAnalysis(filter: QueryFilter): Promise<any> {
    const row = await this.repository.getRepeatCustomerAnalysis(filter);
    if (!row) {
      return {
        totalCustomers: 0,
        oneTimeCustomers: 0,
        repeat2To5: 0,
        repeat6To10: 0,
        repeat10Plus: 0,
      };
    }
    return {
      totalCustomers: parseInt(row.total_customers || 0, 10),
      oneTimeCustomers: parseInt(row.one_time_customers || 0, 10),
      repeat2To5: parseInt(row.repeat_2_5 || 0, 10),
      repeat6To10: parseInt(row.repeat_6_10 || 0, 10),
      repeat10Plus: parseInt(row.repeat_10_plus || 0, 10),
    };
  }

  /**
   * Get products with most customizations
   */
  async getProductsWithMostCustomizations(filter: QueryFilter, limit: number = 20): Promise<any[]> {
    const rows = await this.repository.getProductsWithMostCustomizations(filter, limit);
    return rows.map((row: any) => ({
      productId: row.id,
      productName: row.name || 'N/A',
      totalSold: parseInt(row.total_sold, 10) || 0,
      customizationCount: parseInt(row.customization_count, 10) || 0,
      customizationRate: parseFloat(row.customization_rate) || 0,
    }));
  }

  /**
   * Get discount analysis
   */
  async getDiscountAnalysis(filter: QueryFilter): Promise<any> {
    const row = await this.repository.getDiscountAnalysis(filter);
    if (!row) {
      return {
        salesWithDiscount: 0,
        totalDiscountAmount: 0,
        averageDiscount: 0,
        totalRevenue: 0,
        discountPercentage: 0,
      };
    }
    return {
      salesWithDiscount: parseInt(row.sales_with_discount || 0, 10),
      totalDiscountAmount: parseFloat(row.total_discount_amount) || 0,
      averageDiscount: parseFloat(row.average_discount) || 0,
      totalRevenue: parseFloat(row.total_revenue) || 0,
      discountPercentage: parseFloat(row.discount_percentage) || 0,
    };
  }

  /**
   * Get payment method analysis
   */
  async getPaymentMethodAnalysis(filter: QueryFilter): Promise<any[]> {
    const rows = await this.repository.getPaymentMethodAnalysis(filter);
    const totalRevenue = rows.reduce((sum: number, row: any) => sum + parseFloat(row.total_value || 0), 0) || 1;

    return rows.map((row: any) => ({
      paymentMethod: row.description || 'N/A',
      transactionCount: parseInt(row.transaction_count, 10) || 0,
      totalValue: parseFloat(row.total_value) || 0,
      revenuePercentage: (parseFloat(row.total_value) / totalRevenue) * 100,
    }));
  }

  /**
   * Get channel comparison
   */
  async getChannelComparison(filter: QueryFilter): Promise<any[]> {
    const rows = await this.repository.getChannelComparison(filter);
    return rows.map((row: any) => ({
      channel: row.channel || 'N/A',
      sales: parseInt(row.sales, 10) || 0,
      revenue: parseFloat(row.revenue) || 0,
      averageTicket: parseFloat(row.average_ticket) || 0,
      avgProductionMinutes: row.avg_production_minutes ? Math.round(parseFloat(row.avg_production_minutes) * 100) / 100 : 0,
      avgDeliveryMinutes: row.avg_delivery_minutes ? Math.round(parseFloat(row.avg_delivery_minutes) * 100) / 100 : 0,
      salesPercentage: parseFloat(row.sales_percentage) || 0,
    }));
  }

  /**
   * Get top items
   */
  async getTopItems(filter: QueryFilter, limit: number = 20): Promise<any[]> {
    const rows = await this.repository.getTopItems(filter, limit);
    return rows.map((row: any) => ({
      itemId: row.id,
      itemName: row.name || 'N/A',
      timesAdded: parseInt(row.times_added, 10) || 0,
      revenueGenerated: parseFloat(row.revenue_generated) || 0,
    }));
  }

  /**
   * Get product mix
   */
  async getProductMix(filter: QueryFilter): Promise<any[]> {
    const rows = await this.repository.getProductMix(filter);
    return rows.map((row: any) => ({
      product1: row.product1 || 'N/A',
      product2: row.product2 || 'N/A',
      timesTogether: parseInt(row.times_together, 10) || 0,
      revenue: parseFloat(row.revenue) || 0,
    }));
  }

  /**
   * Get churn analysis
   */
  async getChurnAnalysis(inactiveDays: number = 30, filter?: QueryFilter): Promise<any> {
    const queryFilter = filter || {};
    const row = await this.repository.getChurnAnalysis(inactiveDays, queryFilter);
    if (!row) {
      return {
        totalCustomers: 0,
        inactiveCustomers: 0,
        churnedCustomers: 0,
        atRiskCustomers: 0,
        averageLastPurchase: 0,
        inactiveDays,
      };
    }
    return {
      totalCustomers: parseInt(row.total_customers || 0, 10),
      inactiveCustomers: parseInt(row.inactive_customers || 0, 10),
      churnedCustomers: parseInt(row.churned_customers || 0, 10),
      atRiskCustomers: parseInt(row.at_risk_customers || 0, 10),
      averageLastPurchase: parseFloat(row.average_last_purchase) || 0,
      inactiveDays,
    };
  }

  /**
   * Get sales by day of week
   */
  async getSalesByDayOfWeek(filter: QueryFilter): Promise<any[]> {
    const rows = await this.repository.getSalesByDayOfWeek(filter);
    return rows.map((row: any) => ({
      dayOfWeek: parseInt(row.day_of_week, 10),
      dayName: row.day_name || 'N/A',
      sales: parseInt(row.sales, 10) || 0,
      revenue: parseFloat(row.revenue) || 0,
      averageTicket: parseFloat(row.average_ticket) || 0,
    }));
  }

  /**
   * Get cancellation analysis
   */
  async getCancellationAnalysis(filter: QueryFilter): Promise<any> {
    const row = await this.repository.getCancellationAnalysis(filter);
    if (!row) {
      return {
        totalSales: 0,
        cancelledSales: 0,
        completedSales: 0,
        cancellationRate: 0,
        revenueLost: 0,
      };
    }
    return {
      totalSales: parseInt(row.total_sales || 0, 10),
      cancelledSales: parseInt(row.cancelled_sales || 0, 10),
      completedSales: parseInt(row.completed_sales || 0, 10),
      cancellationRate: parseFloat(row.cancellation_rate) || 0,
      revenueLost: parseFloat(row.revenue_lost) || 0,
    };
  }

  /**
   * Get cancellations by day
   */
  async getCancellationsByDay(filter: QueryFilter): Promise<any[]> {
    const rows = await this.repository.getCancellationsByDay(filter);
    return rows.map((row: any) => ({
      date: row.date || 'N/A',
      totalSales: parseInt(row.total_sales, 10) || 0,
      cancelled: parseInt(row.cancelled, 10) || 0,
      cancellationRate: parseFloat(row.cancellation_rate) || 0,
    }));
  }

  /**
   * Análise de tempo de entrega
   */
  async getDeliveryTimeAnalysis(filter: QueryFilter): Promise<any> {
    const byDay = await this.repository.getDeliveryTimeByDayOfWeek(filter);
    const byHour = await this.repository.getDeliveryTimeByHour(filter);

    return {
      byDayOfWeek: byDay.map((row: any) => ({
        day: row.day || 'N/A',
        dayName: row.day_name || 'N/A',
        avgDeliverySeconds: parseFloat(row.avg_delivery_seconds) || 0,
        avgProductionSeconds: parseFloat(row.avg_production_seconds) || 0,
        totalSales: parseInt(row.total_sales, 10) || 0,
      })),
      byHour: byHour.map((row: any) => ({
        hour: parseInt(row.hour, 10) || 0,
        avgDeliverySeconds: parseFloat(row.avg_delivery_seconds) || 0,
        avgProductionSeconds: parseFloat(row.avg_production_seconds) || 0,
        totalSales: parseInt(row.total_sales, 10) || 0,
      })),
    };
  }
}

