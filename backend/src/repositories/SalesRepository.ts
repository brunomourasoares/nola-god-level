import { Pool } from 'pg';
import { Sale } from '../types/models';
import { QueryFilter, PaginatedResponse } from '../types/responses';

/**
 * Convert dayOfWeek from frontend convention (0=Monday...6=Sunday)
 * to PostgreSQL convention (0=Sunday...6=Saturday)
 * Formula: (day + 1) % 7
 */
function convertDayOfWeekForPostgreSQL(dayOfWeek: number): number {
  return (dayOfWeek + 1) % 7;
}

/**
 * SalesRepository
 * Gerencia todas as queries de vendas no banco
 * Responsável APENAS por acesso a dados, sem lógica de negócio
 */
export class SalesRepository {
  constructor(private pool: Pool) {}

  /**
   * Get all sales with pagination
   */
  async getSales(filter: QueryFilter, limit: number, offset: number): Promise<PaginatedResponse<Sale>> {
    let query = 'SELECT * FROM sales WHERE 1=1';
    const params: any[] = [];
    let paramCount = 1;

    // Filter by status
    if (filter.saleStatus && filter.saleStatus !== 'ALL') {
      query += ` AND sale_status_desc = $${paramCount}`;
      params.push(filter.saleStatus);
      paramCount++;
    }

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

    if (filter.paymentTypeId) {
      query += ` AND EXISTS (SELECT 1 FROM payments WHERE payments.sale_id = sales.id AND payments.payment_type_id = $${paramCount})`;
      params.push(filter.paymentTypeId);
      paramCount++;
    }

    if (filter.dayOfWeek !== undefined) {
      const pgDayOfWeek = convertDayOfWeekForPostgreSQL(filter.dayOfWeek);
      query += ` AND EXTRACT(DOW FROM created_at) = $${paramCount}`;
      params.push(pgDayOfWeek);
      paramCount++;
    }

    if (filter.hourMin !== undefined) {
      query += ` AND EXTRACT(HOUR FROM created_at) >= $${paramCount}`;
      params.push(filter.hourMin);
      paramCount++;
    }

    if (filter.hourMax !== undefined) {
      query += ` AND EXTRACT(HOUR FROM created_at) <= $${paramCount}`;
      params.push(filter.hourMax);
      paramCount++;
    }

    // Get total count
    const countResult = await this.pool.query(
      `SELECT COUNT(*) as count FROM (${query}) as counted`,
      params
    );
    const total = parseInt(countResult.rows[0].count, 10);

    // Validar e construir ORDER BY
    let orderBy = 'created_at DESC'; // Default
    if (filter.sortBy) {
      // Whitelist de colunas permitidas para ordenação
      const allowedColumns = ['id', 'customer_name', 'total_amount', 'created_at', 'sale_status_desc', 'store_id', 'channel_id'];
      const sanitizedSortBy = allowedColumns.includes(filter.sortBy) ? filter.sortBy : 'created_at';
      const direction = filter.sortOrder === 'desc' ? 'DESC' : 'ASC';
      orderBy = `${sanitizedSortBy} ${direction}`;
    }

    // Get paginated data
    const dataQuery = query + ` ORDER BY ${orderBy} LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    const dataResult = await this.pool.query(dataQuery, [...params, limit, offset]);

    return {
      items: dataResult.rows,
      total,
      page: Math.floor(offset / limit) + 1,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Get sales metrics (aggregated data)
   */
  async getMetrics(filter: QueryFilter): Promise<any> {
    let query = `
      SELECT
        COUNT(*) as total_sales,
        SUM(total_amount) as total_revenue,
        AVG(total_amount) as average_ticket,
        COUNT(DISTINCT customer_id) as total_customers
      FROM sales
      WHERE 1=1
    `;
    const params: any[] = [];
    let paramCount = 1;

    if (filter.saleStatus && filter.saleStatus !== 'ALL') {
      query += ` AND sale_status_desc = $${paramCount}`;
      params.push(filter.saleStatus);
      paramCount++;
    }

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

    if (filter.paymentTypeId) {
      query += ` AND EXISTS (SELECT 1 FROM payments WHERE payments.sale_id = sales.id AND payments.payment_type_id = $${paramCount})`;
      params.push(filter.paymentTypeId);
      paramCount++;
    }

    if (filter.dayOfWeek !== undefined) {
      const pgDayOfWeek = convertDayOfWeekForPostgreSQL(filter.dayOfWeek);
      query += ` AND EXTRACT(DOW FROM created_at) = $${paramCount}`;
      params.push(pgDayOfWeek);
      paramCount++;
    }

    if (filter.hourMin !== undefined) {
      query += ` AND EXTRACT(HOUR FROM created_at) >= $${paramCount}`;
      params.push(filter.hourMin);
      paramCount++;
    }

    if (filter.hourMax !== undefined) {
      query += ` AND EXTRACT(HOUR FROM created_at) <= $${paramCount}`;
      params.push(filter.hourMax);
      paramCount++;
    }

    const result = await this.pool.query(query, params);
    return result.rows[0];
  }

  /**
   * Get sales by channel
   */
  async getSalesByChannel(filter: QueryFilter): Promise<any[]> {
    let query = `
      SELECT
        c.name as channel,
        COUNT(*) as sales,
        SUM(s.total_amount) as revenue,
        AVG(s.total_amount) as average_ticket
      FROM sales s
      JOIN channels c ON s.channel_id = c.id
      WHERE 1=1
    `;
    const params: any[] = [];
    let paramCount = 1;

    if (filter.saleStatus && filter.saleStatus !== 'ALL') {
      query += ` AND s.sale_status_desc = $${paramCount}`;
      params.push(filter.saleStatus);
      paramCount++;
    }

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

    if (filter.paymentTypeId) {
      query += ` AND EXISTS (SELECT 1 FROM payments WHERE payments.sale_id = s.id AND payments.payment_type_id = $${paramCount})`;
      params.push(filter.paymentTypeId);
      paramCount++;
    }

    if (filter.dayOfWeek !== undefined) {
      const pgDayOfWeek = convertDayOfWeekForPostgreSQL(filter.dayOfWeek);
      query += ` AND EXTRACT(DOW FROM s.created_at) = $${paramCount}`;
      params.push(pgDayOfWeek);
      paramCount++;
    }

    if (filter.hourMin !== undefined) {
      query += ` AND EXTRACT(HOUR FROM s.created_at) >= $${paramCount}`;
      params.push(filter.hourMin);
      paramCount++;
    }

    if (filter.hourMax !== undefined) {
      query += ` AND EXTRACT(HOUR FROM s.created_at) <= $${paramCount}`;
      params.push(filter.hourMax);
      paramCount++;
    }

    query += ` GROUP BY c.name ORDER BY revenue DESC`;

    const result = await this.pool.query(query, params);
    return result.rows;
  }

  /**
   * Get sales by store
   */
  async getSalesByStore(filter: QueryFilter): Promise<any[]> {
    let query = `
      SELECT
        st.id,
        st.name,
        COUNT(*) as sales,
        SUM(s.total_amount) as revenue,
        AVG(s.total_amount) as average_ticket
      FROM sales s
      JOIN stores st ON s.store_id = st.id
      WHERE 1=1
    `;
    const params: any[] = [];
    let paramCount = 1;

    if (filter.saleStatus && filter.saleStatus !== 'ALL') {
      query += ` AND s.sale_status_desc = $${paramCount}`;
      params.push(filter.saleStatus);
      paramCount++;
    }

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

    if (filter.paymentTypeId) {
      query += ` AND EXISTS (SELECT 1 FROM payments WHERE payments.sale_id = s.id AND payments.payment_type_id = $${paramCount})`;
      params.push(filter.paymentTypeId);
      paramCount++;
    }

    if (filter.dayOfWeek !== undefined) {
      const pgDayOfWeek = convertDayOfWeekForPostgreSQL(filter.dayOfWeek);
      query += ` AND EXTRACT(DOW FROM s.created_at) = $${paramCount}`;
      params.push(pgDayOfWeek);
      paramCount++;
    }

    if (filter.hourMin !== undefined) {
      query += ` AND EXTRACT(HOUR FROM s.created_at) >= $${paramCount}`;
      params.push(filter.hourMin);
      paramCount++;
    }

    if (filter.hourMax !== undefined) {
      query += ` AND EXTRACT(HOUR FROM s.created_at) <= $${paramCount}`;
      params.push(filter.hourMax);
      paramCount++;
    }

    query += ` GROUP BY st.id, st.name ORDER BY revenue DESC`;

    const result = await this.pool.query(query, params);
    return result.rows;
  }

  /**
   * Get top products
   */
  async getTopProducts(filter: QueryFilter, limit: number): Promise<any[]> {
    let query = `
      SELECT
        p.id,
        p.name,
        SUM(ps.quantity) as quantity,
        SUM(ps.total_price) as revenue
      FROM product_sales ps
      JOIN products p ON ps.product_id = p.id
      JOIN sales s ON ps.sale_id = s.id
      WHERE 1=1
    `;
    const params: any[] = [];
    let paramCount = 1;

    if (filter.saleStatus && filter.saleStatus !== 'ALL') {
      query += ` AND s.sale_status_desc = $${paramCount}`;
      params.push(filter.saleStatus);
      paramCount++;
    }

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

    if (filter.paymentTypeId) {
      query += ` AND EXISTS (SELECT 1 FROM payments WHERE payments.sale_id = s.id AND payments.payment_type_id = $${paramCount})`;
      params.push(filter.paymentTypeId);
      paramCount++;
    }

    if (filter.dayOfWeek !== undefined) {
      const pgDayOfWeek = convertDayOfWeekForPostgreSQL(filter.dayOfWeek);
      query += ` AND EXTRACT(DOW FROM s.created_at) = $${paramCount}`;
      params.push(pgDayOfWeek);
      paramCount++;
    }

    if (filter.hourMin !== undefined) {
      query += ` AND EXTRACT(HOUR FROM s.created_at) >= $${paramCount}`;
      params.push(filter.hourMin);
      paramCount++;
    }

    if (filter.hourMax !== undefined) {
      query += ` AND EXTRACT(HOUR FROM s.created_at) <= $${paramCount}`;
      params.push(filter.hourMax);
      paramCount++;
    }

    query += ` GROUP BY p.id, p.name ORDER BY revenue DESC LIMIT $${paramCount}`;
    params.push(limit);

    const result = await this.pool.query(query, params);
    return result.rows;
  }

  /**
   * Get sales by date
   */
  async getSalesByDate(filter: QueryFilter): Promise<any[]> {
    let query = `
      SELECT
        DATE(s.created_at) as date,
        COUNT(*) as sales,
        SUM(s.total_amount) as revenue
      FROM sales s
      WHERE 1=1
    `;
    const params: any[] = [];
    let paramCount = 1;

    if (filter.saleStatus && filter.saleStatus !== 'ALL') {
      query += ` AND s.sale_status_desc = $${paramCount}`;
      params.push(filter.saleStatus);
      paramCount++;
    }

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

    if (filter.paymentTypeId) {
      query += ` AND EXISTS (SELECT 1 FROM payments WHERE payments.sale_id = s.id AND payments.payment_type_id = $${paramCount})`;
      params.push(filter.paymentTypeId);
      paramCount++;
    }

    if (filter.dayOfWeek !== undefined) {
      const pgDayOfWeek = convertDayOfWeekForPostgreSQL(filter.dayOfWeek);
      query += ` AND EXTRACT(DOW FROM s.created_at) = $${paramCount}`;
      params.push(pgDayOfWeek);
      paramCount++;
    }

    if (filter.hourMin !== undefined) {
      query += ` AND EXTRACT(HOUR FROM s.created_at) >= $${paramCount}`;
      params.push(filter.hourMin);
      paramCount++;
    }

    if (filter.hourMax !== undefined) {
      query += ` AND EXTRACT(HOUR FROM s.created_at) <= $${paramCount}`;
      params.push(filter.hourMax);
      paramCount++;
    }

    query += ` GROUP BY DATE(s.created_at) ORDER BY date ASC`;

    const result = await this.pool.query(query, params);
    return result.rows;
  }

  /**
   * Get sales by hour
   */
  async getSalesByHour(filter: QueryFilter): Promise<any[]> {
    let query = `
      SELECT
        EXTRACT(HOUR FROM s.created_at)::INTEGER as hour,
        COUNT(*) as sales,
        SUM(s.total_amount) as revenue
      FROM sales s
      WHERE 1=1
    `;
    const params: any[] = [];
    let paramCount = 1;

    if (filter.saleStatus && filter.saleStatus !== 'ALL') {
      query += ` AND s.sale_status_desc = $${paramCount}`;
      params.push(filter.saleStatus);
      paramCount++;
    }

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

    if (filter.paymentTypeId) {
      query += ` AND EXISTS (SELECT 1 FROM payments WHERE payments.sale_id = s.id AND payments.payment_type_id = $${paramCount})`;
      params.push(filter.paymentTypeId);
      paramCount++;
    }

    if (filter.dayOfWeek !== undefined) {
      const pgDayOfWeek = convertDayOfWeekForPostgreSQL(filter.dayOfWeek);
      query += ` AND EXTRACT(DOW FROM s.created_at) = $${paramCount}`;
      params.push(pgDayOfWeek);
      paramCount++;
    }

    if (filter.hourMin !== undefined) {
      query += ` AND EXTRACT(HOUR FROM s.created_at) >= $${paramCount}`;
      params.push(filter.hourMin);
      paramCount++;
    }

    if (filter.hourMax !== undefined) {
      query += ` AND EXTRACT(HOUR FROM s.created_at) <= $${paramCount}`;
      params.push(filter.hourMax);
      paramCount++;
    }

    query += ` GROUP BY hour ORDER BY hour ASC`;

    const result = await this.pool.query(query, params);
    return result.rows;
  }

  /**
   * Get delivery metrics
   */
  async getDeliveryMetrics(filter: QueryFilter): Promise<any[]> {
    let query = `
      SELECT
        da.neighborhood,
        da.city,
        COUNT(*) as deliveries,
        AVG(s.delivery_seconds / 60.0) as avg_delivery_minutes,
        PERCENTILE_CONT(0.9) WITHIN GROUP (ORDER BY s.delivery_seconds) / 60.0 as p90_delivery_minutes
      FROM sales s
      JOIN delivery_addresses da ON da.sale_id = s.id
      WHERE 1=1 AND s.delivery_seconds IS NOT NULL
    `;
    const params: any[] = [];
    let paramCount = 1;

    if (filter.saleStatus && filter.saleStatus !== 'ALL') {
      query += ` AND s.sale_status_desc = $${paramCount}`;
      params.push(filter.saleStatus);
      paramCount++;
    }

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

    if (filter.paymentTypeId) {
      query += ` AND EXISTS (SELECT 1 FROM payments WHERE payments.sale_id = s.id AND payments.payment_type_id = $${paramCount})`;
      params.push(filter.paymentTypeId);
      paramCount++;
    }

    if (filter.dayOfWeek !== undefined) {
      const pgDayOfWeek = convertDayOfWeekForPostgreSQL(filter.dayOfWeek);
      query += ` AND EXTRACT(DOW FROM s.created_at) = $${paramCount}`;
      params.push(pgDayOfWeek);
      paramCount++;
    }

    if (filter.hourMin !== undefined) {
      query += ` AND EXTRACT(HOUR FROM s.created_at) >= $${paramCount}`;
      params.push(filter.hourMin);
      paramCount++;
    }

    if (filter.hourMax !== undefined) {
      query += ` AND EXTRACT(HOUR FROM s.created_at) <= $${paramCount}`;
      params.push(filter.hourMax);
      paramCount++;
    }

    query += ` GROUP BY da.neighborhood, da.city HAVING COUNT(*) >= 10 ORDER BY avg_delivery_minutes DESC`;

    const result = await this.pool.query(query, params);
    return result.rows;
  }

  /**
   * Get product margin (estimated)
   * Calcula margem baseado na relação entre preço base e preço final
   */
  async getProductMargin(filter: QueryFilter, limit = 50): Promise<any> {
    // Primeira query: contar total de produtos (para paginação)
    let countQuery = `
      SELECT COUNT(*) as total
      FROM (
        SELECT p.id
        FROM product_sales ps
        JOIN products p ON ps.product_id = p.id
        JOIN sales s ON ps.sale_id = s.id
        WHERE 1=1
    `;
    const countParams: any[] = [];
    let countParamCount = 1;

    if (filter.saleStatus && filter.saleStatus !== 'ALL') {
      countQuery += ` AND s.sale_status_desc = $${countParamCount}`;
      countParams.push(filter.saleStatus);
      countParamCount++;
    }

    if (filter.startDate) {
      countQuery += ` AND DATE(s.created_at) >= $${countParamCount}`;
      countParams.push(filter.startDate);
      countParamCount++;
    }

    if (filter.endDate) {
      countQuery += ` AND DATE(s.created_at) <= $${countParamCount}`;
      countParams.push(filter.endDate);
      countParamCount++;
    }

    if (filter.storeId) {
      countQuery += ` AND s.store_id = $${countParamCount}`;
      countParams.push(filter.storeId);
      countParamCount++;
    }

    if (filter.channelId) {
      countQuery += ` AND s.channel_id = $${countParamCount}`;
      countParams.push(filter.channelId);
      countParamCount++;
    }

    if (filter.paymentTypeId) {
      countQuery += ` AND EXISTS (SELECT 1 FROM payments WHERE payments.sale_id = s.id AND payments.payment_type_id = $${countParamCount})`;
      countParams.push(filter.paymentTypeId);
      countParamCount++;
    }

    if (filter.dayOfWeek !== undefined) {
      countQuery += ` AND EXTRACT(DOW FROM s.created_at) = $${countParamCount}`;
      countParams.push(filter.dayOfWeek);
      countParamCount++;
    }

    if (filter.hourMin !== undefined) {
      countQuery += ` AND EXTRACT(HOUR FROM s.created_at) >= $${countParamCount}`;
      countParams.push(filter.hourMin);
      countParamCount++;
    }

    if (filter.hourMax !== undefined) {
      countQuery += ` AND EXTRACT(HOUR FROM s.created_at) <= $${countParamCount}`;
      countParams.push(filter.hourMax);
      countParamCount++;
    }

    countQuery += `
        GROUP BY p.id, p.name
        HAVING COUNT(*) >= 5
      ) as counted
    `;

    const countResult = await this.pool.query(countQuery, countParams);
    const total = parseInt(countResult.rows[0].total, 10);

    // Segunda query: dados com paginação
    let query = `
      SELECT
        p.id,
        p.name,
        COUNT(*) as quantity_sold,
        SUM(ps.total_price) as total_revenue,
        AVG(ps.base_price) as avg_base_price,
        AVG(ps.total_price / NULLIF(ps.quantity, 0)) as avg_unit_price,
        -- Margem estimada = (Preço Final - Preço Base) / Preço Final * 100
        AVG((ps.total_price - ps.base_price) / NULLIF(ps.total_price, 0) * 100) as estimated_margin_percent,
        -- Margem absoluta em reais
        AVG(ps.total_price - ps.base_price) as avg_margin_value
      FROM product_sales ps
      JOIN products p ON ps.product_id = p.id
      JOIN sales s ON ps.sale_id = s.id
      WHERE 1=1
    `;
    const params: any[] = [];
    let paramCount = 1;

    if (filter.saleStatus && filter.saleStatus !== 'ALL') {
      query += ` AND s.sale_status_desc = $${paramCount}`;
      params.push(filter.saleStatus);
      paramCount++;
    }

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

    if (filter.paymentTypeId) {
      query += ` AND EXISTS (SELECT 1 FROM payments WHERE payments.sale_id = s.id AND payments.payment_type_id = $${paramCount})`;
      params.push(filter.paymentTypeId);
      paramCount++;
    }

    if (filter.dayOfWeek !== undefined) {
      const pgDayOfWeek = convertDayOfWeekForPostgreSQL(filter.dayOfWeek);
      query += ` AND EXTRACT(DOW FROM s.created_at) = $${paramCount}`;
      params.push(pgDayOfWeek);
      paramCount++;
    }

    if (filter.hourMin !== undefined) {
      query += ` AND EXTRACT(HOUR FROM s.created_at) >= $${paramCount}`;
      params.push(filter.hourMin);
      paramCount++;
    }

    if (filter.hourMax !== undefined) {
      query += ` AND EXTRACT(HOUR FROM s.created_at) <= $${paramCount}`;
      params.push(filter.hourMax);
      paramCount++;
    }

    // Validar e construir ORDER BY
    let orderBy = 'estimated_margin_percent ASC'; // Default
    if (filter.sortBy) {
      // Whitelist de colunas permitidas para ordenação
      const allowedColumns = ['id', 'name', 'productName', 'quantity_sold', 'quantitySold', 'total_revenue', 'totalRevenue', 'avg_base_price', 'avgBasePrice', 'avg_unit_price', 'avgUnitPrice', 'estimated_margin_percent', 'estimatedMarginPercent', 'avg_margin_value', 'avgMarginValue'];
      let sanitizedSortBy = filter.sortBy;

      // Mapear nomes do frontend para nomes do banco
      const columnMap: {[key: string]: string} = {
        'productName': 'p.name',
        'quantitySold': 'quantity_sold',
        'totalRevenue': 'total_revenue',
        'avgBasePrice': 'avg_base_price',
        'avgUnitPrice': 'avg_unit_price',
        'estimatedMarginPercent': 'estimated_margin_percent',
        'avgMarginValue': 'avg_margin_value',
      };

      sanitizedSortBy = columnMap[filter.sortBy] || (allowedColumns.includes(filter.sortBy) ? filter.sortBy : 'estimated_margin_percent');
      const direction = filter.sortOrder === 'desc' ? 'DESC' : 'ASC';
      orderBy = `${sanitizedSortBy} ${direction}`;
    }

    query += ` GROUP BY p.id, p.name 
              HAVING COUNT(*) >= 5
              ORDER BY ${orderBy}
              LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    params.push(limit);
    params.push(filter.offset || 0);

    const result = await this.pool.query(query, params);
    
    return {
      items: result.rows,
      total,
      limit,
      offset: filter.offset || 0,
      page: Math.floor((filter.offset || 0) / limit) + 1,
      totalPages: Math.ceil(total / limit),
    };
  }
}
