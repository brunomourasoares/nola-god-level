import { AnalyticsController } from '../../controllers/AnalyticsController';
import { Request, Response } from 'express';

/**
 * Analytics Controller Tests
 * Testa todos os 12 endpoints de análises avançadas
 */

describe('AnalyticsController', () => {
  let mockService: any;
  let controller: AnalyticsController;
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;

  beforeEach(() => {
    mockService = {
      getCustomerLifetimeValue: jest.fn(),
      getRepeatCustomerAnalysis: jest.fn(),
      getProductsWithMostCustomizations: jest.fn(),
      getDiscountAnalysis: jest.fn(),
      getPaymentMethodAnalysis: jest.fn(),
      getChannelComparison: jest.fn(),
      getTopItems: jest.fn(),
      getProductMix: jest.fn(),
      getChurnAnalysis: jest.fn(),
      getSalesByDayOfWeek: jest.fn(),
      getCancellationAnalysis: jest.fn(),
      getCancellationsByDay: jest.fn(),
    };

    controller = new AnalyticsController(mockService);

    mockReq = { query: {} };
    mockRes = {
      json: jest.fn().mockReturnThis(),
      status: jest.fn().mockReturnThis(),
    };
  });

  describe('getCustomerLifetimeValue', () => {
    it('deve retornar CLV ordenado por maior valor', async () => {
      const mockCLV = [
        {
          customerId: 1,
          customerName: 'João',
          email: 'joao@email.com',
          totalPurchases: 10,
          lifetimeValue: 1000,
          averageTicket: 100,
          lastPurchase: '2024-01-15',
          firstPurchase: '2024-01-01',
        },
      ];

      mockService.getCustomerLifetimeValue.mockResolvedValue(mockCLV);

      await controller.getCustomerLifetimeValue(mockReq as Request, mockRes as Response);

      expect(mockRes.json).toHaveBeenCalledWith({ success: true, data: mockCLV });
    });

    it('deve validar data inválida', async () => {
      mockReq.query = { startDate: 'invalid' };

      await controller.getCustomerLifetimeValue(mockReq as Request, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(400);
    });

    it('deve aceitar limite customizado', async () => {
      mockReq.query = { limit: '50' };
      mockService.getCustomerLifetimeValue.mockResolvedValue([]);

      await controller.getCustomerLifetimeValue(mockReq as Request, mockRes as Response);

      expect(mockService.getCustomerLifetimeValue).toHaveBeenCalledWith(
        expect.any(Object),
        50
      );
    });
  });

  describe('getRepeatCustomerAnalysis', () => {
    it('deve retornar análise de retenção', async () => {
      const mockAnalysis = {
        totalCustomers: 1000,
        oneTimeCustomers: 700,
        repeat2To5: 200,
        repeat6To10: 70,
        repeat10Plus: 30,
      };

      mockService.getRepeatCustomerAnalysis.mockResolvedValue(mockAnalysis);

      await controller.getRepeatCustomerAnalysis(mockReq as Request, mockRes as Response);

      expect(mockRes.json).toHaveBeenCalledWith({ success: true, data: mockAnalysis });
    });

    it('deve retornar com filtro de data', async () => {
      mockReq.query = { startDate: '2024-01-01', endDate: '2024-01-31' };
      mockService.getRepeatCustomerAnalysis.mockResolvedValue({});

      await controller.getRepeatCustomerAnalysis(mockReq as Request, mockRes as Response);

      expect(mockService.getRepeatCustomerAnalysis).toHaveBeenCalled();
    });
  });

  describe('getProductsWithMostCustomizations', () => {
    it('deve retornar produtos com mais customizações', async () => {
      const mockData = [
        {
          productId: 1,
          productName: 'Hambúrguer',
          totalSold: 100,
          customizationCount: 80,
          customizationRate: 0.8,
        },
      ];

      mockService.getProductsWithMostCustomizations.mockResolvedValue(mockData);

      await controller.getProductsWithMostCustomizations(
        mockReq as Request,
        mockRes as Response
      );

      expect(mockRes.json).toHaveBeenCalledWith({ success: true, data: mockData });
    });
  });

  describe('getDiscountAnalysis', () => {
    it('deve retornar análise de descontos', async () => {
      const mockData = {
        salesWithDiscount: 200,
        totalDiscountAmount: 5000,
        averageDiscount: 25,
        totalRevenue: 65000,
        discountPercentage: 7.69,
      };

      mockService.getDiscountAnalysis.mockResolvedValue(mockData);

      await controller.getDiscountAnalysis(mockReq as Request, mockRes as Response);

      expect(mockRes.json).toHaveBeenCalledWith({ success: true, data: mockData });
    });
  });

  describe('getPaymentMethodAnalysis', () => {
    it('deve retornar análise de métodos de pagamento', async () => {
      const mockData = [
        {
          paymentMethod: 'PIX',
          transactionCount: 500,
          totalValue: 30000,
          revenuePercentage: 46.15,
        },
        {
          paymentMethod: 'Crédito',
          transactionCount: 300,
          totalValue: 20000,
          revenuePercentage: 30.77,
        },
      ];

      mockService.getPaymentMethodAnalysis.mockResolvedValue(mockData);

      await controller.getPaymentMethodAnalysis(mockReq as Request, mockRes as Response);

      expect(mockRes.json).toHaveBeenCalledWith({ success: true, data: mockData });
    });
  });

  describe('getChannelComparison', () => {
    it('deve retornar comparação de canais', async () => {
      const mockData = [
        {
          channel: 'iFood',
          sales: 300,
          revenue: 20000,
          averageTicket: 66.67,
          avgProductionMinutes: 20,
          avgDeliveryMinutes: 35,
          salesPercentage: 30,
        },
      ];

      mockService.getChannelComparison.mockResolvedValue(mockData);

      await controller.getChannelComparison(mockReq as Request, mockRes as Response);

      expect(mockRes.json).toHaveBeenCalledWith({ success: true, data: mockData });
    });
  });

  describe('getTopItems', () => {
    it('deve retornar top itens/complementos', async () => {
      const mockData = [
        {
          itemId: 1,
          itemName: 'Bacon Extra',
          timesAdded: 500,
          revenueGenerated: 2500,
        },
      ];

      mockService.getTopItems.mockResolvedValue(mockData);

      await controller.getTopItems(mockReq as Request, mockRes as Response);

      expect(mockRes.json).toHaveBeenCalledWith({ success: true, data: mockData });
    });
  });

  describe('getProductMix', () => {
    it('deve retornar mix de produtos', async () => {
      const mockData = [
        {
          categoryName: 'Hambúrgueres',
          totalSold: 500,
          revenue: 15000,
          percentage: 23.08,
        },
      ];

      mockService.getProductMix.mockResolvedValue(mockData);

      await controller.getProductMix(mockReq as Request, mockRes as Response);

      expect(mockRes.json).toHaveBeenCalledWith({ success: true, data: mockData });
    });
  });

  describe('getChurnAnalysis', () => {
    it('deve retornar clientes inativos por período', async () => {
      const mockData = [
        {
          daysInactive: 30,
          customerCount: 150,
          percentage: 15,
        },
      ];

      mockService.getChurnAnalysis.mockResolvedValue(mockData);

      await controller.getChurnAnalysis(mockReq as Request, mockRes as Response);

      expect(mockRes.json).toHaveBeenCalledWith({ success: true, data: mockData });
    });
  });

  describe('getSalesByDayOfWeek', () => {
    it('deve retornar vendas por dia da semana', async () => {
      const mockData = [
        { dayOfWeek: 'Segunda', sales: 200, revenue: 10000 },
        { dayOfWeek: 'Sexta', sales: 350, revenue: 20000 },
      ];

      mockService.getSalesByDayOfWeek.mockResolvedValue(mockData);

      await controller.getSalesByDayOfWeek(mockReq as Request, mockRes as Response);

      expect(mockRes.json).toHaveBeenCalledWith({ success: true, data: mockData });
    });
  });

  describe('getCancellationAnalysis', () => {
    it('deve retornar análise de cancelamentos', async () => {
      const mockData = {
        totalSales: 1000,
        cancelledSales: 50,
        cancellationRate: 5,
        totalValueLost: 3000,
      };

      mockService.getCancellationAnalysis.mockResolvedValue(mockData);

      await controller.getCancellationAnalysis(mockReq as Request, mockRes as Response);

      expect(mockRes.json).toHaveBeenCalledWith({ success: true, data: mockData });
    });
  });

  describe('getCancellationsByDay', () => {
    it('deve retornar cancelamentos por dia', async () => {
      const mockData = [
        { date: '2024-01-01', cancellations: 5, cancellationRate: 5 },
      ];

      mockService.getCancellationsByDay.mockResolvedValue(mockData);

      await controller.getCancellationsByDay(mockReq as Request, mockRes as Response);

      expect(mockRes.json).toHaveBeenCalledWith({ success: true, data: mockData });
    });
  });

  describe('Error Handling', () => {
    it('deve retornar erro 500 em case de exceção', async () => {
      mockService.getCustomerLifetimeValue.mockRejectedValue(new Error('DB Error'));

      await controller.getCustomerLifetimeValue(mockReq as Request, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: expect.any(String),
        })
      );
    });
  });
});

