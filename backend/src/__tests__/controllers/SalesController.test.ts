import { SalesController } from '../../controllers/SalesController';
import { Request, Response } from 'express';

/**
 * Sales Controller Tests
 */

describe('SalesController', () => {
  let mockService: any;
  let controller: SalesController;
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;

  beforeEach(() => {
    mockService = {
      getSales: jest.fn(),
      getDashboardMetrics: jest.fn(),
      getSalesByChannel: jest.fn(),
      getSalesByStore: jest.fn(),
      getTopProducts: jest.fn(),
      getSalesByDate: jest.fn(),
      getSalesByHour: jest.fn(),
      getDeliveryMetrics: jest.fn(),
    };

    controller = new SalesController(mockService);

    mockReq = {
      query: {},
    };

    mockRes = {
      json: jest.fn().mockReturnThis(),
      status: jest.fn().mockReturnThis(),
    };
  });

  describe('getSales', () => {
    it('deve retornar vendas com sucesso', async () => {
      const mockData = {
        items: [],
        total: 0,
        page: 1,
        limit: 50,
        totalPages: 1,
      };

      mockService.getSales.mockResolvedValue(mockData);

      await controller.getSales(mockReq as Request, mockRes as Response);

      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockData,
      });
    });

    it('deve retornar erro para data inválida', async () => {
      mockReq.query = { startDate: 'invalid-date' };

      await controller.getSales(mockReq as Request, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: expect.any(String),
        })
      );
    });

    it('deve validar limit máximo', async () => {
      mockReq.query = { limit: '2000' };

      await controller.getSales(mockReq as Request, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
        })
      );
    });
  });

  describe('getDashboardMetrics', () => {
    it('deve retornar métricas do dashboard', async () => {
      const mockMetrics = {
        totalSales: 1000,
        totalRevenue: 65000,
        averageTicket: 65,
        totalCustomers: 1000,
      };

      mockService.getDashboardMetrics.mockResolvedValue(mockMetrics);
      mockService.getSalesByChannel.mockResolvedValue([]);

      await controller.getDashboardMetrics(mockReq as Request, mockRes as Response);

      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: expect.objectContaining({
          totalSales: 1000,
        }),
      });
    });
  });

  describe('getTopProducts', () => {
    it('deve retornar top produtos com limite', async () => {
      mockReq.query = { limit: '10' };
      const mockProducts = [{ name: 'Burger', revenue: 5000 }];

      mockService.getTopProducts.mockResolvedValue(mockProducts);

      await controller.getTopProducts(mockReq as Request, mockRes as Response);

      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockProducts,
      });
    });
  });
});
