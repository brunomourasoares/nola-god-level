import { Request, Response } from 'express';
import { AnalyticsService } from '../services/AnalyticsService';
import { QueryFilter } from '../types/responses';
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

function validateLimit(limit: number | undefined): number {
  if (!limit) return 20;
  if (limit < 1 || limit > 1000) {
    throw new Error('Limit must be between 1 and 1000');
  }
  return limit;
}

/**
 * AnalyticsController
 * Responsável por requisições de análises avançadas
 */
export class AnalyticsController {
  constructor(private analyticsService: AnalyticsService) {}

  getCustomerLifetimeValue = async (req: Request, res: Response): Promise<void> => {
    try {
      const { startDate, endDate, limit } = req.query;
      const filter: QueryFilter = {
        startDate: validateDate(startDate as string | undefined),
        endDate: validateDate(endDate as string | undefined),
      };
      validateNotFuture(filter.startDate);
      validateNotFuture(filter.endDate);
      const validLimit = validateLimit(limit ? parseInt(limit as string) : undefined);

      const cacheKey = cacheKeys.clv({ ...filter, limit: validLimit });
      const data = await cacheService.getOrSet(
        cacheKey,
        () => this.analyticsService.getCustomerLifetimeValue(filter, validLimit),
        cacheTTLs.MEDIUM
      );

      res.json({ success: true, data });
    } catch (error: any) {
      const statusCode = error.message?.includes('Invalid') || error.message?.includes('future') ? 400 : 500;
      res.status(statusCode).json({ success: false, error: error.message });
    }
  };

  getRepeatCustomerAnalysis = async (req: Request, res: Response): Promise<void> => {
    try {
      const { startDate, endDate, storeId, channelId } = req.query;
      const filter: QueryFilter = {
        startDate: validateDate(startDate as string | undefined),
        endDate: validateDate(endDate as string | undefined),
        storeId: storeId ? parseInt(storeId as string) : undefined,
        channelId: channelId ? parseInt(channelId as string) : undefined,
      };
      validateNotFuture(filter.startDate);
      validateNotFuture(filter.endDate);

      const cacheKey = cacheKeys.repeatCustomers(filter);
      const data = await cacheService.getOrSet(
        cacheKey,
        () => this.analyticsService.getRepeatCustomerAnalysis(filter),
        cacheTTLs.MEDIUM
      );

      res.json({ success: true, data });
    } catch (error: any) {
      const statusCode = error.message?.includes('Invalid') || error.message?.includes('future') ? 400 : 500;
      res.status(statusCode).json({ success: false, error: error.message });
    }
  };

  getProductsWithMostCustomizations = async (req: Request, res: Response): Promise<void> => {
    try {
      const { startDate, endDate, limit, storeId, channelId } = req.query;
      const filter: QueryFilter = {
        startDate: validateDate(startDate as string | undefined),
        endDate: validateDate(endDate as string | undefined),
        storeId: storeId ? parseInt(storeId as string) : undefined,
        channelId: channelId ? parseInt(channelId as string) : undefined,
      };
      validateNotFuture(filter.startDate);
      validateNotFuture(filter.endDate);
      const validLimit = validateLimit(limit ? parseInt(limit as string) : undefined);

      const cacheKey = `analytics:customizations:${JSON.stringify({ ...filter, limit: validLimit })}`;
      const data = await cacheService.getOrSet(
        cacheKey,
        () => this.analyticsService.getProductsWithMostCustomizations(filter, validLimit),
        cacheTTLs.MEDIUM
      );

      res.json({ success: true, data });
    } catch (error: any) {
      const statusCode = error.message?.includes('Invalid') || error.message?.includes('future') ? 400 : 500;
      res.status(statusCode).json({ success: false, error: error.message });
    }
  };

  getDiscountAnalysis = async (req: Request, res: Response): Promise<void> => {
    try {
      const { startDate, endDate, storeId, channelId } = req.query;
      const filter: QueryFilter = {
        startDate: validateDate(startDate as string | undefined),
        endDate: validateDate(endDate as string | undefined),
        storeId: storeId ? parseInt(storeId as string) : undefined,
        channelId: channelId ? parseInt(channelId as string) : undefined,
      };
      validateNotFuture(filter.startDate);
      validateNotFuture(filter.endDate);

      const cacheKey = `analytics:discount:${JSON.stringify(filter)}`;
      const data = await cacheService.getOrSet(
        cacheKey,
        () => this.analyticsService.getDiscountAnalysis(filter),
        cacheTTLs.MEDIUM
      );

      res.json({ success: true, data });
    } catch (error: any) {
      const statusCode = error.message?.includes('Invalid') || error.message?.includes('future') ? 400 : 500;
      res.status(statusCode).json({ success: false, error: error.message });
    }
  };

  getPaymentMethodAnalysis = async (req: Request, res: Response): Promise<void> => {
    try {
      const { startDate, endDate, storeId, channelId } = req.query;
      const filter: QueryFilter = {
        startDate: validateDate(startDate as string | undefined),
        endDate: validateDate(endDate as string | undefined),
        storeId: storeId ? parseInt(storeId as string) : undefined,
        channelId: channelId ? parseInt(channelId as string) : undefined,
      };
      validateNotFuture(filter.startDate);
      validateNotFuture(filter.endDate);

      const cacheKey = `analytics:payment:${JSON.stringify(filter)}`;
      const data = await cacheService.getOrSet(
        cacheKey,
        () => this.analyticsService.getPaymentMethodAnalysis(filter),
        cacheTTLs.MEDIUM
      );

      res.json({ success: true, data });
    } catch (error: any) {
      const statusCode = error.message?.includes('Invalid') || error.message?.includes('future') ? 400 : 500;
      res.status(statusCode).json({ success: false, error: error.message });
    }
  };

  getChannelComparison = async (req: Request, res: Response): Promise<void> => {
    try {
      const { startDate, endDate, storeId, channelId } = req.query;
      const filter: QueryFilter = {
        startDate: validateDate(startDate as string | undefined),
        endDate: validateDate(endDate as string | undefined),
        storeId: storeId ? parseInt(storeId as string) : undefined,
        channelId: channelId ? parseInt(channelId as string) : undefined,
      };
      validateNotFuture(filter.startDate);
      validateNotFuture(filter.endDate);

      const cacheKey = `analytics:channel-comp:${JSON.stringify(filter)}`;
      const data = await cacheService.getOrSet(
        cacheKey,
        () => this.analyticsService.getChannelComparison(filter),
        cacheTTLs.MEDIUM
      );

      res.json({ success: true, data });
    } catch (error: any) {
      const statusCode = error.message?.includes('Invalid') || error.message?.includes('future') ? 400 : 500;
      res.status(statusCode).json({ success: false, error: error.message });
    }
  };

  getTopItems = async (req: Request, res: Response): Promise<void> => {
    try {
      const { startDate, endDate, limit, storeId, channelId } = req.query;
      const filter: QueryFilter = {
        startDate: validateDate(startDate as string | undefined),
        endDate: validateDate(endDate as string | undefined),
        storeId: storeId ? parseInt(storeId as string) : undefined,
        channelId: channelId ? parseInt(channelId as string) : undefined,
      };
      validateNotFuture(filter.startDate);
      validateNotFuture(filter.endDate);
      const validLimit = validateLimit(limit ? parseInt(limit as string) : undefined);

      const cacheKey = `analytics:top-items:${JSON.stringify({ ...filter, limit: validLimit })}`;
      const data = await cacheService.getOrSet(
        cacheKey,
        () => this.analyticsService.getTopItems(filter, validLimit),
        cacheTTLs.MEDIUM
      );

      res.json({ success: true, data });
    } catch (error: any) {
      const statusCode = error.message?.includes('Invalid') || error.message?.includes('future') ? 400 : 500;
      res.status(statusCode).json({ success: false, error: error.message });
    }
  };

  getProductMix = async (req: Request, res: Response): Promise<void> => {
    try {
      const { startDate, endDate, storeId, channelId } = req.query;
      const filter: QueryFilter = {
        startDate: validateDate(startDate as string | undefined),
        endDate: validateDate(endDate as string | undefined),
        storeId: storeId ? parseInt(storeId as string) : undefined,
        channelId: channelId ? parseInt(channelId as string) : undefined,
      };
      validateNotFuture(filter.startDate);
      validateNotFuture(filter.endDate);

      const cacheKey = `analytics:product-mix:${JSON.stringify(filter)}`;
      const data = await cacheService.getOrSet(
        cacheKey,
        () => this.analyticsService.getProductMix(filter),
        cacheTTLs.MEDIUM
      );

      res.json({ success: true, data });
    } catch (error: any) {
      const statusCode = error.message?.includes('Invalid') || error.message?.includes('future') ? 400 : 500;
      res.status(statusCode).json({ success: false, error: error.message });
    }
  };

  getChurnAnalysis = async (req: Request, res: Response): Promise<void> => {
    try {
      const { inactiveDays, startDate, endDate, storeId, channelId } = req.query;
      const validDays = inactiveDays ? parseInt(inactiveDays as string) : 30;
      if (validDays < 1 || validDays > 365) {
        res.status(400).json({ success: false, error: 'inactiveDays must be between 1 and 365' });
        return;
      }

      const filter: QueryFilter = {
        startDate: validateDate(startDate as string | undefined),
        endDate: validateDate(endDate as string | undefined),
        storeId: storeId ? parseInt(storeId as string) : undefined,
        channelId: channelId ? parseInt(channelId as string) : undefined,
      };
      validateNotFuture(filter.startDate);
      validateNotFuture(filter.endDate);

      const cacheKey = cacheKeys.churn(validDays);
      const data = await cacheService.getOrSet(
        cacheKey,
        () => this.analyticsService.getChurnAnalysis(validDays, filter),
        cacheTTLs.LONG
      );

      res.json({ success: true, data });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  };

  getSalesByDayOfWeek = async (req: Request, res: Response): Promise<void> => {
    try {
      const { startDate, endDate, channelId } = req.query;
      const filter: QueryFilter = {
        startDate: validateDate(startDate as string | undefined),
        endDate: validateDate(endDate as string | undefined),
        channelId: channelId ? parseInt(channelId as string) : undefined,
      };
      validateNotFuture(filter.startDate);
      validateNotFuture(filter.endDate);

      const cacheKey = `analytics:day-of-week:${JSON.stringify(filter)}`;
      const data = await cacheService.getOrSet(
        cacheKey,
        () => this.analyticsService.getSalesByDayOfWeek(filter),
        cacheTTLs.MEDIUM
      );

      res.json({ success: true, data });
    } catch (error: any) {
      const statusCode = error.message?.includes('Invalid') || error.message?.includes('future') ? 400 : 500;
      res.status(statusCode).json({ success: false, error: error.message });
    }
  };

  getCancellationAnalysis = async (req: Request, res: Response): Promise<void> => {
    try {
      const { startDate, endDate, storeId, channelId } = req.query;
    const filter: QueryFilter = {
        startDate: validateDate(startDate as string | undefined),
        endDate: validateDate(endDate as string | undefined),
        storeId: storeId ? parseInt(storeId as string) : undefined,
        channelId: channelId ? parseInt(channelId as string) : undefined,
      };
      validateNotFuture(filter.startDate);
      validateNotFuture(filter.endDate);

      const cacheKey = cacheKeys.cancellationAnalysis(filter);
      const data = await cacheService.getOrSet(
        cacheKey,
        () => this.analyticsService.getCancellationAnalysis(filter),
        cacheTTLs.MEDIUM
      );

      res.json({ success: true, data });
    } catch (error: any) {
      const statusCode = error.message?.includes('Invalid') || error.message?.includes('future') ? 400 : 500;
      res.status(statusCode).json({ success: false, error: error.message });
    }
  };

  getCancellationsByDay = async (req: Request, res: Response): Promise<void> => {
    try {
      const { startDate, endDate, storeId, channelId } = req.query;
      const filter: QueryFilter = {
        startDate: validateDate(startDate as string | undefined),
        endDate: validateDate(endDate as string | undefined),
        storeId: storeId ? parseInt(storeId as string) : undefined,
        channelId: channelId ? parseInt(channelId as string) : undefined,
      };
      validateNotFuture(filter.startDate);
      validateNotFuture(filter.endDate);

      const cacheKey = `analytics:cancellations-by-day:${JSON.stringify(filter)}`;
      const data = await cacheService.getOrSet(
        cacheKey,
        () => this.analyticsService.getCancellationsByDay(filter),
        cacheTTLs.MEDIUM
      );

      res.json({ success: true, data });
    } catch (error: any) {
      const statusCode = error.message?.includes('Invalid') || error.message?.includes('future') ? 400 : 500;
      res.status(statusCode).json({ success: false, error: error.message });
    }
  };

  getDeliveryTimeAnalysis = async (req: Request, res: Response): Promise<void> => {
    try {
      const { startDate, endDate, storeId, channelId } = req.query;
      const filter: QueryFilter = {
        startDate: validateDate(startDate as string | undefined),
        endDate: validateDate(endDate as string | undefined),
        storeId: storeId ? parseInt(storeId as string) : undefined,
        channelId: channelId ? parseInt(channelId as string) : undefined,
      };
      validateNotFuture(filter.startDate);
      validateNotFuture(filter.endDate);

      const cacheKey = `analytics:delivery-time:${JSON.stringify(filter)}`;
      const data = await cacheService.getOrSet(
        cacheKey,
        () => this.analyticsService.getDeliveryTimeAnalysis(filter),
        cacheTTLs.MEDIUM
      );

      res.json({ success: true, data });
    } catch (error: any) {
      const statusCode = error.message?.includes('Invalid') || error.message?.includes('future') ? 400 : 500;
      res.status(statusCode).json({ success: false, error: error.message });
    }
  };
}
