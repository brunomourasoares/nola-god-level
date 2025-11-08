import { Request, Response } from 'express';
import { SalesService } from '../services/SalesService';
import { ApiResponse } from '../types/responses';
import { QueryFilter } from '../types/responses';
import { logger } from '../utils/logger';
import { cacheService, cacheKeys, cacheTTLs } from '../utils/cache';

// Validation helpers
function validateDate(dateString: string | undefined): string | undefined {
  if (!dateString) return undefined;
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateString)) {
    throw new Error('Invalid date format. Use YYYY-MM-DD');
  }
  return dateString;
}

function validateNotFuture(dateString: string | undefined): void {
  if (!dateString) return;
  const input = new Date(dateString + 'T00:00:00Z');
  const today = new Date();
  const endOfToday = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate(), 23, 59, 59));
  if (input.getTime() > endOfToday.getTime()) {
    throw new Error('Date cannot be in the future');
  }
}

function validateDateRange(startDate: string | undefined, endDate: string | undefined): void {
  if (startDate && endDate) {
    if (new Date(startDate) > new Date(endDate)) {
      throw new Error('startDate must be before or equal to endDate');
    }
  }
}

function validateLimit(limit: number | undefined): number {
  if (!limit) return 50;
  if (limit < 1 || limit > 1000) {
    throw new Error('Limit must be between 1 and 1000');
  }
  return limit;
}

function validateOffset(offset: number | undefined): number {
  if (!offset) return 0;
  if (offset < 0) {
    throw new Error('Offset must be >= 0');
  }
  return offset;
}

function validateSaleStatus(status: string | undefined): 'COMPLETED' | 'CANCELLED' | 'ALL' {
  if (!status) return 'ALL';
  const validStatuses = ['COMPLETED', 'CANCELLED', 'ALL'];
  if (!validStatuses.includes(status.toUpperCase())) {
    throw new Error('saleStatus must be COMPLETED, CANCELLED, or ALL');
  }
  return status.toUpperCase() as 'COMPLETED' | 'CANCELLED' | 'ALL';
}

function validateDayOfWeek(day: string | undefined): number | undefined {
  if (!day) return undefined;
  const dayNum = parseInt(day);
  if (dayNum < 0 || dayNum > 6) {
    throw new Error('dayOfWeek must be between 0 (Sunday) and 6 (Saturday)');
  }
  return dayNum;
}

function validateHour(hour: string | undefined): number | undefined {
  if (!hour) return undefined;
  const hourNum = parseInt(hour);
  if (hourNum < 0 || hourNum > 23) {
    throw new Error('Hour must be between 0 and 23');
  }
  return hourNum;
}

function validateHourRange(hourMin?: number, hourMax?: number): void {
  if (hourMin !== undefined && hourMax !== undefined) {
    if (hourMin > hourMax) {
      throw new Error('hourMin must be less than or equal to hourMax');
    }
  }
}

/**
 * SalesController
 * Responsável por todas as requisições relacionadas a vendas
 */
export class SalesController {
  constructor(private salesService: SalesService) {}

  /**
   * GET /api/sales
   * Lista todas as vendas com paginação
   */
  getSales = async (req: Request, res: Response): Promise<void> => {
    try {
      const { startDate, endDate, storeId, channelId, saleStatus, paymentTypeId, dayOfWeek, hourMin, hourMax, limit, offset, sortBy, sortOrder } = req.query;

      // ...existing code...

      const validatedStartDate = validateDate(startDate as string | undefined);
      const validatedEndDate = validateDate(endDate as string | undefined);

      // Validar se startDate <= endDate
      validateDateRange(validatedStartDate, validatedEndDate);
      // Validar se não são futuras
      validateNotFuture(validatedStartDate);
      validateNotFuture(validatedEndDate);

      const filter: QueryFilter = {
        startDate: validatedStartDate,
        endDate: validatedEndDate,
        storeId: storeId ? parseInt(storeId as string) : undefined,
        channelId: channelId ? parseInt(channelId as string) : undefined,
        saleStatus: validateSaleStatus(saleStatus as string | undefined),
        paymentTypeId: paymentTypeId ? parseInt(paymentTypeId as string) : undefined,
        dayOfWeek: validateDayOfWeek(dayOfWeek as string | undefined),
        hourMin: validateHour(hourMin as string | undefined),
        hourMax: validateHour(hourMax as string | undefined),
        limit: validateLimit(limit ? parseInt(limit as string) : undefined),
        offset: validateOffset(offset ? parseInt(offset as string) : undefined),
        sortBy: sortBy as string | undefined,
        sortOrder: (sortOrder as string)?.toLowerCase() === 'desc' ? 'desc' : 'asc',
      };

      // Validar faixa de horas coerente
      validateHourRange(filter.hourMin, filter.hourMax);

      logger.info('getSales called', { filter });

      const result = await this.salesService.getSales(filter);
      const response: ApiResponse<any> = {
        success: true,
        data: result,
      };

      logger.info('getSales success', { total: result.total, page: result.page });
      res.json(response);
    } catch (error: any) {
      logger.error('getSales error', {
        message: error.message,
      });

      const statusCode = error.message?.includes('Invalid') || error.message?.includes('must') || error.message?.includes('future') ? 400 : 500;
      res.status(statusCode).json({
        success: false,
        error: error.message,
      });
    }
  };

  /**
   * GET /api/sales/metrics
   */
  getDashboardMetrics = async (req: Request, res: Response): Promise<void> => {
    try {
      const { startDate, endDate, storeId, channelId, saleStatus, paymentTypeId, dayOfWeek, hourMin, hourMax } = req.query;

      const filter: QueryFilter = {
        startDate: validateDate(startDate as string | undefined),
        endDate: validateDate(endDate as string | undefined),
        storeId: storeId ? parseInt(storeId as string) : undefined,
        channelId: channelId ? parseInt(channelId as string) : undefined,
        saleStatus: validateSaleStatus(saleStatus as string | undefined),
        paymentTypeId: paymentTypeId ? parseInt(paymentTypeId as string) : undefined,
        dayOfWeek: validateDayOfWeek(dayOfWeek as string | undefined),
        hourMin: validateHour(hourMin as string | undefined),
        hourMax: validateHour(hourMax as string | undefined),
      };

      validateDateRange(filter.startDate, filter.endDate);
      validateNotFuture(filter.startDate);
      validateNotFuture(filter.endDate);
      validateHourRange(filter.hourMin, filter.hourMax);

      const cacheKey = cacheKeys.salesMetrics(filter);

      // Tentar cache primeiro
      const data = await cacheService.getOrSet(
        cacheKey,
        async () => {
          const metrics = await this.salesService.getDashboardMetrics(filter);
          const channelPerformance = await this.salesService.getSalesByChannel(filter);
          return { ...metrics, topChannels: channelPerformance.slice(0, 5) };
        },
        cacheTTLs.MEDIUM
      );

      const response: ApiResponse<any> = {
        success: true,
        data,
      };

      res.json(response);
    } catch (error: any) {
      const statusCode = error.message?.includes('Invalid') || error.message?.includes('must') || error.message?.includes('future') ? 400 : 500;
      res.status(statusCode).json({
        success: false,
        error: error.message,
      });
    }
  };

  /**
   * GET /api/sales/by-channel
   */
  getSalesByChannel = async (req: Request, res: Response): Promise<void> => {
    try {
      const { startDate, endDate, storeId, channelId, saleStatus, paymentTypeId, dayOfWeek, hourMin, hourMax } = req.query;

      const filter: QueryFilter = {
        startDate: validateDate(startDate as string | undefined),
        endDate: validateDate(endDate as string | undefined),
        storeId: storeId ? parseInt(storeId as string) : undefined,
        channelId: channelId ? parseInt(channelId as string) : undefined,
        saleStatus: validateSaleStatus(saleStatus as string | undefined),
        paymentTypeId: paymentTypeId ? parseInt(paymentTypeId as string) : undefined,
        dayOfWeek: validateDayOfWeek(dayOfWeek as string | undefined),
        hourMin: validateHour(hourMin as string | undefined),
        hourMax: validateHour(hourMax as string | undefined),
      };

      validateDateRange(filter.startDate, filter.endDate);
      validateNotFuture(filter.startDate);
      validateNotFuture(filter.endDate);
      validateHourRange(filter.hourMin, filter.hourMax);

      const cacheKey = cacheKeys.salesByChannel(filter);

      // Cache com getOrSet
      const data = await cacheService.getOrSet(
        cacheKey,
        () => this.salesService.getSalesByChannel(filter),
        cacheTTLs.MEDIUM
      );

      const response: ApiResponse<any> = {
        success: true,
        data,
      };

      res.json(response);
    } catch (error: any) {
      const statusCode = error.message?.includes('Invalid') || error.message?.includes('must') || error.message?.includes('future') ? 400 : 500;
      res.status(statusCode).json({
        success: false,
        error: error.message,
      });
    }
  };

  /**
   * GET /api/sales/by-store
   */
  getSalesByStore = async (req: Request, res: Response): Promise<void> => {
    try {
      const { startDate, endDate, storeId, channelId, saleStatus, paymentTypeId, dayOfWeek, hourMin, hourMax } = req.query;

      const filter: QueryFilter = {
        startDate: validateDate(startDate as string | undefined),
        endDate: validateDate(endDate as string | undefined),
        storeId: storeId ? parseInt(storeId as string) : undefined,
        channelId: channelId ? parseInt(channelId as string) : undefined,
        saleStatus: validateSaleStatus(saleStatus as string | undefined),
        paymentTypeId: paymentTypeId ? parseInt(paymentTypeId as string) : undefined,
        dayOfWeek: validateDayOfWeek(dayOfWeek as string | undefined),
        hourMin: validateHour(hourMin as string | undefined),
        hourMax: validateHour(hourMax as string | undefined),
      };

      validateDateRange(filter.startDate, filter.endDate);
      validateNotFuture(filter.startDate);
      validateNotFuture(filter.endDate);
      validateHourRange(filter.hourMin, filter.hourMax);

      const cacheKey = cacheKeys.salesByStore(filter);

      const data = await cacheService.getOrSet(
        cacheKey,
        () => this.salesService.getSalesByStore(filter),
        cacheTTLs.MEDIUM
      );

      const response: ApiResponse<any> = {
        success: true,
        data,
      };

      res.json(response);
    } catch (error: any) {
      const statusCode = error.message?.includes('Invalid') || error.message?.includes('must') || error.message?.includes('future') ? 400 : 500;
      res.status(statusCode).json({
        success: false,
        error: error.message,
      });
    }
  };

  /**
   * GET /api/sales/top-products
   */
  getTopProducts = async (req: Request, res: Response): Promise<void> => {
    try {
      const { startDate, endDate, storeId, channelId, saleStatus, paymentTypeId, dayOfWeek, hourMin, hourMax, limit } = req.query;

      const filter: QueryFilter = {
        startDate: validateDate(startDate as string | undefined),
        endDate: validateDate(endDate as string | undefined),
        storeId: storeId ? parseInt(storeId as string) : undefined,
        channelId: channelId ? parseInt(channelId as string) : undefined,
        saleStatus: validateSaleStatus(saleStatus as string | undefined),
        paymentTypeId: paymentTypeId ? parseInt(paymentTypeId as string) : undefined,
        dayOfWeek: validateDayOfWeek(dayOfWeek as string | undefined),
        hourMin: validateHour(hourMin as string | undefined),
        hourMax: validateHour(hourMax as string | undefined),
      };

      validateDateRange(filter.startDate, filter.endDate);
      validateNotFuture(filter.startDate);
      validateNotFuture(filter.endDate);
      validateHourRange(filter.hourMin, filter.hourMax);

      const validLimit = validateLimit(limit ? parseInt(limit as string) : undefined);
      const cacheKey = cacheKeys.topProducts({ ...filter, limit: validLimit });

      const data = await cacheService.getOrSet(
        cacheKey,
        () => this.salesService.getTopProducts(filter, validLimit),
        cacheTTLs.MEDIUM
      );

      const response: ApiResponse<any> = {
        success: true,
        data,
      };

      res.json(response);
    } catch (error: any) {
      const statusCode = error.message?.includes('Invalid') || error.message?.includes('must') || error.message?.includes('future') ? 400 : 500;
      res.status(statusCode).json({
        success: false,
        error: error.message,
      });
    }
  };

  /**
   * GET /api/sales/by-date
   */
  getSalesByDate = async (req: Request, res: Response): Promise<void> => {
    try {
      const { startDate, endDate, storeId, channelId, saleStatus, paymentTypeId, dayOfWeek, hourMin, hourMax } = req.query;

      const filter: QueryFilter = {
        startDate: validateDate(startDate as string | undefined),
        endDate: validateDate(endDate as string | undefined),
        storeId: storeId ? parseInt(storeId as string) : undefined,
        channelId: channelId ? parseInt(channelId as string) : undefined,
        saleStatus: validateSaleStatus(saleStatus as string | undefined),
        paymentTypeId: paymentTypeId ? parseInt(paymentTypeId as string) : undefined,
        dayOfWeek: validateDayOfWeek(dayOfWeek as string | undefined),
        hourMin: validateHour(hourMin as string | undefined),
        hourMax: validateHour(hourMax as string | undefined),
      };

      validateDateRange(filter.startDate, filter.endDate);
      validateNotFuture(filter.startDate);
      validateNotFuture(filter.endDate);
      validateHourRange(filter.hourMin, filter.hourMax);

      const cacheKey = cacheKeys.salesByDate(filter);

      const data = await cacheService.getOrSet(
        cacheKey,
        () => this.salesService.getSalesByDate(filter),
        cacheTTLs.MEDIUM
      );

      const response: ApiResponse<any> = {
        success: true,
        data,
      };

      res.json(response);
    } catch (error: any) {
      const statusCode = error.message?.includes('Invalid') || error.message?.includes('must') || error.message?.includes('future') ? 400 : 500;
      res.status(statusCode).json({
        success: false,
        error: error.message,
      });
    }
  };

  /**
   * GET /api/sales/by-hour
   */
  getSalesByHour = async (req: Request, res: Response): Promise<void> => {
    try {
      const { startDate, endDate, storeId, channelId, saleStatus, paymentTypeId, dayOfWeek, hourMin, hourMax } = req.query;

      const filter: QueryFilter = {
        startDate: validateDate(startDate as string | undefined),
        endDate: validateDate(endDate as string | undefined),
        storeId: storeId ? parseInt(storeId as string) : undefined,
        channelId: channelId ? parseInt(channelId as string) : undefined,
        saleStatus: validateSaleStatus(saleStatus as string | undefined),
        paymentTypeId: paymentTypeId ? parseInt(paymentTypeId as string) : undefined,
        dayOfWeek: validateDayOfWeek(dayOfWeek as string | undefined),
        hourMin: validateHour(hourMin as string | undefined),
        hourMax: validateHour(hourMax as string | undefined),
      };

      validateDateRange(filter.startDate, filter.endDate);
      validateNotFuture(filter.startDate);
      validateNotFuture(filter.endDate);
      validateHourRange(filter.hourMin, filter.hourMax);

      const cacheKey = cacheKeys.salesByHour(filter);

      const data = await cacheService.getOrSet(
        cacheKey,
        () => this.salesService.getSalesByHour(filter),
        cacheTTLs.MEDIUM
      );

      const response: ApiResponse<any> = {
        success: true,
        data,
      };

      res.json(response);
    } catch (error: any) {
      const statusCode = error.message?.includes('Invalid') || error.message?.includes('must') || error.message?.includes('future') ? 400 : 500;
      res.status(statusCode).json({
        success: false,
        error: error.message,
      });
    }
  };

  /**
   * GET /api/sales/delivery-metrics
   */
  getDeliveryMetrics = async (req: Request, res: Response): Promise<void> => {
    try {
      const { startDate, endDate, storeId, channelId, saleStatus, paymentTypeId, dayOfWeek, hourMin, hourMax } = req.query;

      const filter: QueryFilter = {
        startDate: validateDate(startDate as string | undefined),
        endDate: validateDate(endDate as string | undefined),
        storeId: storeId ? parseInt(storeId as string) : undefined,
        channelId: channelId ? parseInt(channelId as string) : undefined,
        saleStatus: validateSaleStatus(saleStatus as string | undefined),
        paymentTypeId: paymentTypeId ? parseInt(paymentTypeId as string) : undefined,
        dayOfWeek: validateDayOfWeek(dayOfWeek as string | undefined),
        hourMin: validateHour(hourMin as string | undefined),
        hourMax: validateHour(hourMax as string | undefined),
      };

      validateDateRange(filter.startDate, filter.endDate);
      validateNotFuture(filter.startDate);
      validateNotFuture(filter.endDate);
      validateHourRange(filter.hourMin, filter.hourMax);

      const cacheKey = `sales:delivery:${JSON.stringify(filter)}`;

      const result = await cacheService.getOrSet(
        cacheKey,
        () => this.salesService.getDeliveryMetrics(filter),
        cacheTTLs.MEDIUM
      );

      const response: ApiResponse<any> = {
        success: true,
        data: result,
      };
      res.json(response);
    } catch (error: any) {
      const statusCode = error.message?.includes('Invalid') || error.message?.includes('must') || error.message?.includes('future') ? 400 : 500;
      res.status(statusCode).json({
        success: false,
        error: error.message || 'Internal server error',
      });
    }
  };

  /**
   * GET /api/sales/product-margin
   */
  getProductMargin = async (req: Request, res: Response): Promise<void> => {
    try {
      const { startDate, endDate, storeId, channelId, saleStatus, paymentTypeId, dayOfWeek, hourMin, hourMax, limit, offset, sortBy, sortOrder } = req.query;

      const filter: QueryFilter = {
        startDate: validateDate(startDate as string | undefined),
        endDate: validateDate(endDate as string | undefined),
        storeId: storeId ? parseInt(storeId as string) : undefined,
        channelId: channelId ? parseInt(channelId as string) : undefined,
        saleStatus: validateSaleStatus(saleStatus as string | undefined),
        paymentTypeId: paymentTypeId ? parseInt(paymentTypeId as string) : undefined,
        dayOfWeek: validateDayOfWeek(dayOfWeek as string | undefined),
        hourMin: validateHour(hourMin as string | undefined),
        hourMax: validateHour(hourMax as string | undefined),
        offset: validateOffset(offset ? parseInt(offset as string) : undefined),
        sortBy: sortBy as string | undefined,
        sortOrder: (sortOrder as string)?.toLowerCase() === 'desc' ? 'desc' : 'asc',
      };

      validateDateRange(filter.startDate, filter.endDate);
      validateNotFuture(filter.startDate);
      validateNotFuture(filter.endDate);
      validateHourRange(filter.hourMin, filter.hourMax);

      const marginLimit = validateLimit(limit ? parseInt(limit as string) : 50);

      const cacheKey = cacheKeys.productMargin({ ...filter, limit: marginLimit });
      const result = await cacheService.getOrSet(
        cacheKey,
        () => this.salesService.getProductMargin(filter, marginLimit),
        cacheTTLs.MEDIUM
      );

      const response: ApiResponse<any> = {
        success: true,
        data: result,
      };
      res.json(response);
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Internal server error',
      });
    }
  };
}
