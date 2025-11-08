import { Request, Response } from 'express';
import { MetadataService } from '../services/MetadataService';
import { ApiResponse } from '../types/responses';
import { cacheService, cacheKeys, cacheTTLs } from '../utils/cache';

// Validation helpers
function validateLimit(limit: number | undefined): number {
  if (!limit) return 100;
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

/**
 * MetadataController
 * Responsável por requisições de catálogo e metadados
 */
export class MetadataController {
  constructor(private metadataService: MetadataService) {}

  getStores = async (_req: Request, res: Response): Promise<void> => {
    try {
      const data = await cacheService.getOrSet(
        cacheKeys.stores,
        () => this.metadataService.getStores(),
        cacheTTLs.METADATA
      );
      const response: ApiResponse<any> = { success: true, data };
      res.json(response);
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  };

  getChannels = async (_req: Request, res: Response): Promise<void> => {
    try {
      const data = await cacheService.getOrSet(
        cacheKeys.channels,
        () => this.metadataService.getChannels(),
        cacheTTLs.METADATA
      );
      const response: ApiResponse<any> = { success: true, data };
      res.json(response);
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  };

  getProducts = async (req: Request, res: Response): Promise<void> => {
    try {
      const { limit, offset } = req.query;
      const validLimit = validateLimit(limit ? parseInt(limit as string) : undefined);
      const validOffset = validateOffset(offset ? parseInt(offset as string) : undefined);

      const cacheKey = cacheKeys.products(validOffset, validLimit);
      const data = await cacheService.getOrSet(
        cacheKey,
        () => this.metadataService.getProducts(validLimit, validOffset),
        cacheTTLs.METADATA
      );

      const response: ApiResponse<any> = { success: true, data };
      res.json(response);
    } catch (error: any) {
      const statusCode = error.message?.includes('Invalid') ? 400 : 500;
      res.status(statusCode).json({ success: false, error: error.message });
    }
  };

  searchProducts = async (req: Request, res: Response): Promise<void> => {
    try {
      const { q, limit } = req.query;
      if (!q) {
        res.status(400).json({ success: false, error: 'Query parameter "q" is required' });
        return;
      }
      const validLimit = validateLimit(limit ? parseInt(limit as string) : undefined);

      const cacheKey = `metadata:search-products:${q}:${validLimit}`;
      const data = await cacheService.getOrSet(
        cacheKey,
        () => this.metadataService.searchProducts(q as string, validLimit),
        cacheTTLs.MEDIUM
      );

      const response: ApiResponse<any> = { success: true, data };
      res.json(response);
    } catch (error: any) {
      const statusCode = error.message?.includes('Invalid') ? 400 : 500;
      res.status(statusCode).json({ success: false, error: error.message });
    }
  };

  getDateRange = async (_req: Request, res: Response): Promise<void> => {
    try {
      const data = await cacheService.getOrSet(
        cacheKeys.dateRange,
        () => this.metadataService.getDateRange(),
        cacheTTLs.METADATA
      );
      const response: ApiResponse<any> = { success: true, data };
      res.json(response);
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  };

  getPaymentTypes = async (_req: Request, res: Response): Promise<void> => {
    try {
      const data = await cacheService.getOrSet(
        'metadata:payment-types',
        () => this.metadataService.getPaymentTypes(),
        cacheTTLs.METADATA
      );
      const response: ApiResponse<any> = { success: true, data };
      res.json(response);
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  };
}

