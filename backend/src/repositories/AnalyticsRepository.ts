import { Pool } from 'pg';
import { QueryFilter } from '../types/responses';

/**
 * AnalyticsRepository
 * Gerencia queries de análises avançadas
 */
export class AnalyticsRepository {
  constructor(private pool: Pool) {}

  /**
   * Get customer lifetime value
   */
  async getCustomerLifetimeValue(filter: QueryFilter, limit: number): Promise<any[]> {
    let query = `
      SELECT
        c.id,
        c.customer_name,
        c.email,
        COUNT(*) as total_purchases,
        SUM(s.total_amount) as lifetime_value,
        AVG(s.total_amount) as average_ticket,
        MAX(s.created_at) as last_purchase,
        MIN(s.created_at) as first_purchase
      FROM sales s
      JOIN customers c ON s.customer_id = c.id
      WHERE s.sale_status_desc = $1 AND s.customer_id IS NOT NULL
    `;
    const params: any[] = ['COMPLETED'];
    let paramCount = 2;

    if (filter.startDate) {
      query += ` AND DATE(s.created_at) >= $${paramCount}`;
      params.push(filter.startDate);
      paramCount++;
    }

    if (filter.endDate) {
      query += ` AND DATE(s.created_at) <= $${paramCount}`;
      params.push(filter.endDate);
      paramCount++;
    }

    query += ` GROUP BY c.id, c.customer_name, c.email ORDER BY lifetime_value DESC LIMIT $${paramCount}`;
    params.push(limit);

    const result = await this.pool.query(query, params);
    return result.rows;
  }

  /**
   * Get repeat customers analysis
   */
  async getRepeatCustomerAnalysis(filter: QueryFilter): Promise<any> {
    let query = `
      SELECT
        COUNT(*) as total_customers,
        SUM(CASE WHEN purchase_count = 1 THEN 1 ELSE 0 END) as one_time_customers,
        SUM(CASE WHEN purchase_count BETWEEN 2 AND 5 THEN 1 ELSE 0 END) as repeat_2_5,
        SUM(CASE WHEN purchase_count BETWEEN 6 AND 10 THEN 1 ELSE 0 END) as repeat_6_10,
        SUM(CASE WHEN purchase_count > 10 THEN 1 ELSE 0 END) as repeat_10_plus
      FROM (
        SELECT
          c.id,
          COUNT(*) as purchase_count
        FROM sales s
        JOIN customers c ON s.customer_id = c.id
        WHERE s.sale_status_desc = $1 AND s.customer_id IS NOT NULL
    `;
    const params: any[] = ['COMPLETED'];
    let paramCount = 2;

    if (filter.startDate) {
      query += ` AND DATE(s.created_at) >= $${paramCount}`;
      params.push(filter.startDate);
      paramCount++;
    }

    if (filter.endDate) {
      query += ` AND DATE(s.created_at) <= $${paramCount}`;
      params.push(filter.endDate);
      paramCount++;
    }

    if (filter.storeId) {
      query += ` AND s.store_id = $${paramCount}`;
      params.push(filter.storeId);
      paramCount++;
    }

    if (filter.channelId) {
      query += ` AND s.channel_id = $${paramCount}`;
      params.push(filter.channelId);
      paramCount++;
    }

    query += `
        GROUP BY c.id
      ) as customer_purchases
    `;

    const result = await this.pool.query(query, params);
    return result.rows[0] || {};
  }

  /**
   * Get products with most customizations
   */
  async getProductsWithMostCustomizations(filter: QueryFilter, limit: number): Promise<any[]> {
    let query = `
      SELECT
        p.id,
        p.name,
        COUNT(ps.id) as total_sold,
        COUNT(DISTINCT ips.id) as customization_count,
        ROUND(COUNT(DISTINCT ips.id)::NUMERIC / COUNT(ps.id) * 100, 2) as customization_rate
      FROM product_sales ps
      JOIN products p ON ps.product_id = p.id
      JOIN sales s ON ps.sale_id = s.id
      LEFT JOIN item_product_sales ips ON ips.product_sale_id = ps.id
      WHERE s.sale_status_desc = $1
    `;
    const params: any[] = ['COMPLETED'];
    let paramCount = 2;

    if (filter.startDate) {
      query += ` AND DATE(s.created_at) >= $${paramCount}`;
      params.push(filter.startDate);
      paramCount++;
    }

    if (filter.endDate) {
      query += ` AND DATE(s.created_at) <= $${paramCount}`;
      params.push(filter.endDate);
      paramCount++;
    }

    if (filter.storeId) {
      query += ` AND s.store_id = $${paramCount}`;
      params.push(filter.storeId);
      paramCount++;
    }

    if (filter.channelId) {
      query += ` AND s.channel_id = $${paramCount}`;
      params.push(filter.channelId);
      paramCount++;
    }

    query += `
      GROUP BY p.id, p.name
      HAVING COUNT(ps.id) > 10
      ORDER BY customization_rate DESC
      LIMIT $${paramCount}
    `;
    params.push(limit);

    const result = await this.pool.query(query, params);
    return result.rows;
  }

  /**
   * Get discount analysis
   */
  async getDiscountAnalysis(filter: QueryFilter): Promise<any> {
    let query = `
      SELECT
        COUNT(*) as sales_with_discount,
        SUM(total_discount) as total_discount_amount,
        AVG(total_discount) as average_discount,
        SUM(total_amount) as total_revenue,
        ROUND(SUM(total_discount)::NUMERIC / SUM(total_amount) * 100, 2) as discount_percentage
      FROM sales
      WHERE sale_status_desc = $1 AND total_discount > 0
    `;
    const params: any[] = ['COMPLETED'];
    let paramCount = 2;

    if (filter.startDate) {
      query += ` AND DATE(created_at) >= $${paramCount}`;
      params.push(filter.startDate);
      paramCount++;
    }

    if (filter.endDate) {
      query += ` AND DATE(created_at) <= $${paramCount}`;
      params.push(filter.endDate);
      paramCount++;
    }

    if (filter.storeId) {
      query += ` AND store_id = $${paramCount}`;
      params.push(filter.storeId);
      paramCount++;
    }

    if (filter.channelId) {
      query += ` AND channel_id = $${paramCount}`;
      params.push(filter.channelId);
      paramCount++;
    }

    const result = await this.pool.query(query, params);
    return result.rows[0] || {};
  }

  /**
   * Get payment method analysis
   */
  async getPaymentMethodAnalysis(filter: QueryFilter): Promise<any[]> {
    let query = `
      SELECT
        pt.description,
        COUNT(*) as transaction_count,
        SUM(p.value) as total_value
      FROM payments p
      JOIN payment_types pt ON p.payment_type_id = pt.id
      WHERE p.sale_id IN (
        SELECT id FROM sales WHERE sale_status_desc = $1
    `;
    const params: any[] = ['COMPLETED'];
    let paramCount = 2;

    if (filter.startDate) {
      query += ` AND DATE(created_at) >= $${paramCount}`;
      params.push(filter.startDate);
      paramCount++;
    }

    if (filter.endDate) {
      query += ` AND DATE(created_at) <= $${paramCount}`;
      params.push(filter.endDate);
      paramCount++;
    }

    query += `
      )
      GROUP BY pt.description
      ORDER BY total_value DESC
    `;

    const result = await this.pool.query(query, params);
    return result.rows;
  }

  /**
   * Get channel comparison
   */
  async getChannelComparison(filter: QueryFilter): Promise<any[]> {
    let query = `
      SELECT
        c.name as channel,
        COUNT(*) as sales,
        SUM(s.total_amount) as revenue,
        AVG(s.total_amount) as average_ticket,
        AVG(s.production_seconds) / 60.0 as avg_production_minutes,
        AVG(s.delivery_seconds) / 60.0 as avg_delivery_minutes,
        ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 2) as sales_percentage
      FROM sales s
      JOIN channels c ON s.channel_id = c.id
      WHERE s.sale_status_desc = $1
    `;
    const params: any[] = ['COMPLETED'];
    let paramCount = 2;

    if (filter.startDate) {
      query += ` AND DATE(s.created_at) >= $${paramCount}`;
      params.push(filter.startDate);
      paramCount++;
    }

    if (filter.endDate) {
      query += ` AND DATE(s.created_at) <= $${paramCount}`;
      params.push(filter.endDate);
      paramCount++;
    }

    if (filter.storeId) {
      query += ` AND s.store_id = $${paramCount}`;
      params.push(filter.storeId);
      paramCount++;
    }

    if (filter.channelId) {
      query += ` AND s.channel_id = $${paramCount}`;
      params.push(filter.channelId);
      paramCount++;
    }

    query += ` GROUP BY c.name ORDER BY revenue DESC`;

    const result = await this.pool.query(query, params);
    return result.rows;
  }

  /**
   * Get top items
   */
  async getTopItems(filter: QueryFilter, limit: number): Promise<any[]> {
    let query = `
      SELECT
        i.id,
        i.name,
        COUNT(*) as times_added,
        SUM(ips.additional_price) as revenue_generated
      FROM item_product_sales ips
      JOIN items i ON i.id = ips.item_id
      JOIN product_sales ps ON ps.id = ips.product_sale_id
      JOIN sales s ON s.id = ps.sale_id
      WHERE s.sale_status_desc = $1
    `;
    const params: any[] = ['COMPLETED'];
    let paramCount = 2;

    if (filter.startDate) {
      query += ` AND DATE(s.created_at) >= $${paramCount}`;
      params.push(filter.startDate);
      paramCount++;
    }

    if (filter.endDate) {
      query += ` AND DATE(s.created_at) <= $${paramCount}`;
      params.push(filter.endDate);
      paramCount++;
    }

    if (filter.storeId) {
      query += ` AND s.store_id = $${paramCount}`;
      params.push(filter.storeId);
      paramCount++;
    }

    if (filter.channelId) {
      query += ` AND s.channel_id = $${paramCount}`;
      params.push(filter.channelId);
      paramCount++;
    }

    query += ` GROUP BY i.id, i.name ORDER BY times_added DESC LIMIT $${paramCount}`;
    params.push(limit);

    const result = await this.pool.query(query, params);
    return result.rows;
  }

  /**
   * Get product mix
   */
  async getProductMix(filter: QueryFilter): Promise<any[]> {
    let query = `
      SELECT
        p1.name as product1,
        p2.name as product2,
        COUNT(*) as times_together,
        SUM(s.total_amount) as revenue
      FROM sales s
      JOIN product_sales ps1 ON ps1.sale_id = s.id
      JOIN product_sales ps2 ON ps2.sale_id = s.id AND ps1.product_id < ps2.product_id
      JOIN products p1 ON p1.id = ps1.product_id
      JOIN products p2 ON p2.id = ps2.product_id
      WHERE s.sale_status_desc = $1
    `;
    const params: any[] = ['COMPLETED'];
    let paramCount = 2;

    if (filter.startDate) {
      query += ` AND DATE(s.created_at) >= $${paramCount}`;
      params.push(filter.startDate);
      paramCount++;
    }

    if (filter.endDate) {
      query += ` AND DATE(s.created_at) <= $${paramCount}`;
      params.push(filter.endDate);
      paramCount++;
    }

    if (filter.storeId) {
      query += ` AND s.store_id = $${paramCount}`;
      params.push(filter.storeId);
      paramCount++;
    }

    if (filter.channelId) {
      query += ` AND s.channel_id = $${paramCount}`;
      params.push(filter.channelId);
      paramCount++;
    }

    query += ` GROUP BY p1.name, p2.name HAVING COUNT(*) >= 5 ORDER BY times_together DESC LIMIT 20`;

    const result = await this.pool.query(query, params);
    return result.rows;
  }

  /**
   * Get churn analysis
   */
  async getChurnAnalysis(inactiveDays: number, filter?: QueryFilter): Promise<any> {
    const queryFilter = filter || {};
    const query = `
      WITH customer_last_purchase AS (
        SELECT
          c.id,
          MAX(s.created_at) as last_purchase_date,
          SUM(s.total_amount) as lifetime_value
        FROM customers c
        LEFT JOIN sales s ON c.id = s.customer_id AND s.sale_status_desc = 'COMPLETED'
        WHERE 1=1
    `;

    const params: any[] = [];
    let paramCount = 1;

    let whereClause = '';
    if (queryFilter.startDate) {
      whereClause += ` AND s.created_at >= $${paramCount}::DATE`;
      params.push(queryFilter.startDate);
      paramCount++;
    }
    if (queryFilter.endDate) {
      whereClause += ` AND s.created_at <= $${paramCount}::DATE`;
      params.push(queryFilter.endDate);
      paramCount++;
    }
    if (queryFilter.storeId) {
      whereClause += ` AND s.store_id = $${paramCount}`;
      params.push(queryFilter.storeId);
      paramCount++;
    }
    if (queryFilter.channelId) {
      whereClause += ` AND s.channel_id = $${paramCount}`;
      params.push(queryFilter.channelId);
      paramCount++;
    }

    const fullQuery = query + whereClause + `
        GROUP BY c.id
      )
      SELECT
        COUNT(*) as total_customers,
        COUNT(CASE WHEN last_purchase_date IS NULL THEN 1 END) as inactive_customers,
        COUNT(CASE 
          WHEN last_purchase_date IS NOT NULL 
          AND AGE(NOW(), last_purchase_date) > INTERVAL '1 day' * $${paramCount}
          THEN 1 
        END) as churned_customers,
        COUNT(CASE 
          WHEN last_purchase_date IS NOT NULL 
          AND AGE(NOW(), last_purchase_date) <= INTERVAL '1 day' * $${paramCount}
          AND last_purchase_date > NOW() - INTERVAL '60 days'
          THEN 1 
        END) as at_risk_customers,
        COALESCE(AVG(lifetime_value), 0) as average_last_purchase
      FROM customer_last_purchase
    `;

    params.push(inactiveDays);

    try {
      const result = await this.pool.query(fullQuery, params);
      return result.rows[0] || {
        total_customers: 0,
        inactive_customers: 0,
        churned_customers: 0,
        at_risk_customers: 0,
        average_last_purchase: 0,
      };
    } catch (error) {
      console.error('Churn analysis error:', error);
      return {
        total_customers: 0,
        inactive_customers: 0,
        churned_customers: 0,
        at_risk_customers: 0,
        average_last_purchase: 0,
      };
    }
  }

  /**
   * Get sales by day of week
   */
  async getSalesByDayOfWeek(filter: QueryFilter): Promise<any[]> {
    let query = `
      SELECT
        EXTRACT(DOW FROM s.created_at)::INTEGER as day_of_week,
        CASE EXTRACT(DOW FROM s.created_at)::INTEGER
          WHEN 0 THEN 'Domingo'
          WHEN 1 THEN 'Segunda'
          WHEN 2 THEN 'Terça'
          WHEN 3 THEN 'Quarta'
          WHEN 4 THEN 'Quinta'
          WHEN 5 THEN 'Sexta'
          WHEN 6 THEN 'Sábado'
        END as day_name,
        COUNT(*) as sales,
        SUM(s.total_amount) as revenue,
        AVG(s.total_amount) as average_ticket
      FROM sales s
      WHERE s.sale_status_desc = $1
    `;
    const params: any[] = ['COMPLETED'];
    let paramCount = 2;

    if (filter.startDate) {
      query += ` AND DATE(s.created_at) >= $${paramCount}`;
      params.push(filter.startDate);
      paramCount++;
    }

    if (filter.endDate) {
      query += ` AND DATE(s.created_at) <= $${paramCount}`;
      params.push(filter.endDate);
      paramCount++;
    }

    if (filter.channelId) {
      query += ` AND s.channel_id = $${paramCount}`;
      params.push(filter.channelId);
      paramCount++;
    }

    query += ` GROUP BY EXTRACT(DOW FROM s.created_at)::INTEGER ORDER BY day_of_week ASC`;

    const result = await this.pool.query(query, params);
    return result.rows;
  }

  /**
   * Get cancellation analysis
   */
  async getCancellationAnalysis(filter: QueryFilter): Promise<any> {
    let query = `
      SELECT
        COUNT(*) as total_sales,
        SUM(CASE WHEN sale_status_desc = 'CANCELLED' THEN 1 ELSE 0 END) as cancelled_sales,
        ROUND(SUM(CASE WHEN sale_status_desc = 'CANCELLED' THEN 1 ELSE 0 END)::NUMERIC / COUNT(*) * 100, 2) as cancellation_rate,
        SUM(CASE WHEN sale_status_desc = 'COMPLETED' THEN 1 ELSE 0 END) as completed_sales,
        SUM(CASE WHEN sale_status_desc = 'CANCELLED' THEN total_amount ELSE 0 END) as revenue_lost
      FROM sales
      WHERE 1=1
    `;
    const params: any[] = [];
    let paramCount = 1;

    if (filter.startDate) {
      query += ` AND DATE(created_at) >= $${paramCount}`;
      params.push(filter.startDate);
      paramCount++;
    }

    if (filter.endDate) {
      query += ` AND DATE(created_at) <= $${paramCount}`;
      params.push(filter.endDate);
      paramCount++;
    }

    if (filter.storeId) {
      query += ` AND store_id = $${paramCount}`;
      params.push(filter.storeId);
      paramCount++;
    }

    if (filter.channelId) {
      query += ` AND channel_id = $${paramCount}`;
      params.push(filter.channelId);
      paramCount++;
    }

    const result = await this.pool.query(query, params);
    return result.rows[0] || {};
  }

  /**
   * Get cancellations by reason/day
   */
  async getCancellationsByDay(filter: QueryFilter): Promise<any[]> {
    let query = `
      SELECT
        DATE(created_at) as date,
        COUNT(*) as total_sales,
        SUM(CASE WHEN sale_status_desc = 'CANCELLED' THEN 1 ELSE 0 END) as cancelled,
        ROUND(SUM(CASE WHEN sale_status_desc = 'CANCELLED' THEN 1 ELSE 0 END)::NUMERIC / COUNT(*) * 100, 2) as cancellation_rate
      FROM sales
      WHERE 1=1
    `;
    const params: any[] = [];
    let paramCount = 1;

    if (filter.startDate) {
      query += ` AND DATE(created_at) >= $${paramCount}`;
      params.push(filter.startDate);
      paramCount++;
    }

    if (filter.endDate) {
      query += ` AND DATE(created_at) <= $${paramCount}`;
      params.push(filter.endDate);
      paramCount++;
    }

    query += ` GROUP BY DATE(created_at) ORDER BY date DESC`;

    const result = await this.pool.query(query, params);
    return result.rows;
  }

  /**
   * Tempo de entrega por dia da semana
   */
  async getDeliveryTimeByDayOfWeek(filter: QueryFilter): Promise<any[]> {
    let query = `
      SELECT
        EXTRACT(DOW FROM created_at)::INTEGER as day,
        CASE EXTRACT(DOW FROM created_at)::INTEGER
          WHEN 0 THEN 'Domingo'
          WHEN 1 THEN 'Segunda'
          WHEN 2 THEN 'Terça'
          WHEN 3 THEN 'Quarta'
          WHEN 4 THEN 'Quinta'
          WHEN 5 THEN 'Sexta'
          WHEN 6 THEN 'Sábado'
        END as day_name,
        AVG(COALESCE(delivery_seconds, 0)) as avg_delivery_seconds,
        AVG(COALESCE(production_seconds, 0)) as avg_production_seconds,
        COUNT(*) as total_sales
      FROM sales
      WHERE 1=1
    `;
    const params: any[] = [];
    let paramCount = 1;

    // ...existing filter code...
    if (filter.startDate) {
      query += ` AND DATE(created_at) >= $${paramCount}`;
      params.push(filter.startDate);
      paramCount++;
    }

    if (filter.endDate) {
      query += ` AND DATE(created_at) <= $${paramCount}`;
      params.push(filter.endDate);
      paramCount++;
    }

    if (filter.storeId) {
      query += ` AND store_id = $${paramCount}`;
      params.push(filter.storeId);
      paramCount++;
    }

    if (filter.channelId) {
      query += ` AND channel_id = $${paramCount}`;
      params.push(filter.channelId);
      paramCount++;
    }

    query += ` GROUP BY EXTRACT(DOW FROM created_at) ORDER BY day`;

    const result = await this.pool.query(query, params);
    return result.rows;
  }

  /**
   * Tempo de entrega por hora
   */
  async getDeliveryTimeByHour(filter: QueryFilter): Promise<any[]> {
    let query = `
      SELECT
        EXTRACT(HOUR FROM created_at)::INTEGER as hour,
        AVG(COALESCE(delivery_seconds, 0)) as avg_delivery_seconds,
        AVG(COALESCE(production_seconds, 0)) as avg_production_seconds,
        COUNT(*) as total_sales
      FROM sales
      WHERE 1=1
    `;
    const params: any[] = [];
    let paramCount = 1;

    // ...existing filter code...
    if (filter.startDate) {
      query += ` AND DATE(created_at) >= $${paramCount}`;
      params.push(filter.startDate);
      paramCount++;
    }

    if (filter.endDate) {
      query += ` AND DATE(created_at) <= $${paramCount}`;
      params.push(filter.endDate);
      paramCount++;
    }

    if (filter.storeId) {
      query += ` AND store_id = $${paramCount}`;
      params.push(filter.storeId);
      paramCount++;
    }

    if (filter.channelId) {
      query += ` AND channel_id = $${paramCount}`;
      params.push(filter.channelId);
      paramCount++;
    }

    query += ` GROUP BY EXTRACT(HOUR FROM created_at) ORDER BY hour`;

    const result = await this.pool.query(query, params);
    return result.rows;
  }
}


