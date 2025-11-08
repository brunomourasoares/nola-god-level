import { AnalyticsService } from '../../services/AnalyticsService';
import { QueryFilter } from '../../types/responses';

/**
 * Analytics Service Tests
 */

describe('AnalyticsService', () => {
  let mockRepository: any;
  let service: AnalyticsService;

  beforeEach(() => {
    mockRepository = {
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

    service = new AnalyticsService(mockRepository);
  });

  describe('getCustomerLifetimeValue', () => {
    it('deve retornar CLV de clientes', async () => {
      const filter: QueryFilter = {};
      const mockCLV = [
        {
          id: 1,
          customer_name: 'João',
          email: 'joao@email.com',
          total_purchases: '5',
          lifetime_value: '500',
          average_ticket: '100',
          last_purchase: '2024-01-15',
          first_purchase: '2024-01-01',
        },
      ];

      mockRepository.getCustomerLifetimeValue.mockResolvedValue(mockCLV);

      const result = await service.getCustomerLifetimeValue(filter, 20);

      expect(result).toHaveLength(1);
      expect(result[0].lifetimeValue).toBe(500);
      expect(result[0].totalPurchases).toBe(5);
    });
  });

  describe('getRepeatCustomerAnalysis', () => {
    it('deve retornar análise de retenção de clientes', async () => {
      const filter: QueryFilter = {};
      const mockAnalysis = {
        total_customers: '1000',
        one_time_customers: '700',
        repeat_2_5: '200',
        repeat_6_10: '70',
        repeat_10_plus: '30',
      };

      mockRepository.getRepeatCustomerAnalysis.mockResolvedValue(mockAnalysis);

      const result = await service.getRepeatCustomerAnalysis(filter);

      expect(result.totalCustomers).toBe(1000);
      expect(result.oneTimeCustomers).toBe(700);
      expect(result.repeat10Plus).toBe(30);
    });
  });

  describe('getDiscountAnalysis', () => {
    it('deve retornar análise de descontos', async () => {
      const filter: QueryFilter = {};
      const mockDiscount = {
        sales_with_discount: '200',
        total_discount_amount: '5000',
        average_discount: '25',
        total_revenue: '65000',
        discount_percentage: '7.69',
      };

      mockRepository.getDiscountAnalysis.mockResolvedValue(mockDiscount);

      const result = await service.getDiscountAnalysis(filter);

      expect(result.salesWithDiscount).toBe(200);
      expect(result.discountPercentage).toBeCloseTo(7.69, 1);
    });
  });

  describe('getChurnAnalysis', () => {
    it('deve retornar análise de clientes inativos', async () => {
      const mockChurn = {
        inactive_customers: '150',
        at_risk_customers: '100',
        churned_customers: '50',
        average_last_purchase: '200',
      };

      mockRepository.getChurnAnalysis.mockResolvedValue(mockChurn);

      const result = await service.getChurnAnalysis(30);

      expect(result.inactiveCustomers).toBe(150);
      expect(result.inactiveDays).toBe(30);
    });
  });

  describe('getCancellationAnalysis', () => {
    it('deve retornar análise de cancelamentos', async () => {
      const mockCancellation = {
        total_sales: '1000',
        cancelled_sales: '50',
        completed_sales: '950',
        cancellation_rate: '5.00',
        revenue_lost: '3250',
      };

      mockRepository.getCancellationAnalysis.mockResolvedValue(mockCancellation);

      const result = await service.getCancellationAnalysis({});

      expect(result.cancellationRate).toBe(5.0);
      expect(result.revenueLost).toBe(3250);
      expect(result.totalSales).toBe(1000);
    });
  });

  describe('getPaymentMethodAnalysis', () => {
    it('deve retornar análise de métodos de pagamento', async () => {
      const filter: QueryFilter = {};
      const mockPayment = [
        {
          description: 'PIX',
          transaction_count: '500',
          total_value: '30000',
        },
      ];

      mockRepository.getPaymentMethodAnalysis.mockResolvedValue(mockPayment);

      const result = await service.getPaymentMethodAnalysis(filter);

      expect(result).toHaveLength(1);
      expect(result[0].transactionCount).toBe(500);
      expect(result[0].revenuePercentage).toBeGreaterThan(0);
    });
  });

  describe('getChannelComparison', () => {
    it('deve retornar comparação de desempenho por canal', async () => {
      const filter: QueryFilter = {};
      const mockChannels = [
        {
          channel: 'iFood',
          sales: '300',
          revenue: '20000',
          average_ticket: '66.67',
          avg_production_minutes: '20',
          avg_delivery_minutes: '35',
          sales_percentage: '30',
        },
      ];

      mockRepository.getChannelComparison.mockResolvedValue(mockChannels);

      const result = await service.getChannelComparison(filter);

      expect(result).toHaveLength(1);
      expect(result[0].channel).toBe('iFood');
      expect(result[0].avgProductionMinutes).toBe(20);
    });
  });

  describe('getTopItems', () => {
    it('deve retornar top itens/complementos vendidos', async () => {
      const filter: QueryFilter = {};
      const mockItems = [
        {
          id: 1,
          name: 'Bacon Extra',
          times_added: '500',
          revenue_generated: '2500',
        },
      ];

      mockRepository.getTopItems.mockResolvedValue(mockItems);

      const result = await service.getTopItems(filter, 10);

      expect(result).toHaveLength(1);
      expect(result[0].itemName).toBe('Bacon Extra');
      expect(result[0].timesAdded).toBe(500);
    });
  });

  describe('getProductMix', () => {
    it('deve retornar mix de produtos por categoria', async () => {
      const filter: QueryFilter = {};
      const mockMix = [
        {
          product1: 'Hambúrgueres',
          product2: 'Bebidas',
          times_together: '150',
          revenue: '15000',
        },
      ];

      mockRepository.getProductMix.mockResolvedValue(mockMix);

      const result = await service.getProductMix(filter);

      expect(result).toHaveLength(1);
      expect(result[0].product1).toBe('Hambúrgueres');
      expect(result[0].timesTogether).toBe(150);
      expect(result[0].revenue).toBe(15000);
    });
  });

  describe('getProductsWithMostCustomizations', () => {
    it('deve retornar produtos com mais customizações', async () => {
      const filter: QueryFilter = {};
      const mockCustomizations = [
        {
          id: 1,
          name: 'Hambúrguer Duplo',
          total_sold: '100',
          customization_count: '80',
          customization_rate: '0.80',
        },
      ];

      mockRepository.getProductsWithMostCustomizations.mockResolvedValue(mockCustomizations);

      const result = await service.getProductsWithMostCustomizations(filter, 10);

      expect(result).toHaveLength(1);
      expect(result[0].customizationRate).toBeCloseTo(0.8, 2);
    });
  });

  describe('getSalesByDayOfWeek', () => {
    it('deve retornar vendas por dia da semana', async () => {
      const filter: QueryFilter = {};
      const mockDayOfWeek = [
        {
          day_of_week: '5',
          day_name: 'Sexta',
          sales: '350',
          revenue: '20000',
        },
      ];

      mockRepository.getSalesByDayOfWeek.mockResolvedValue(mockDayOfWeek);

      const result = await service.getSalesByDayOfWeek(filter);

      expect(result).toHaveLength(1);
      expect(result[0]).toBeDefined();
      expect(result[0].sales).toBe(350);
    });
  });

  describe('getCancellationsByDay', () => {
    it('deve retornar cancelamentos por dia', async () => {
      const mockData = [
        {
          date: '2024-01-15',
          total_sales: '100',
          cancelled: '5',
          cancellation_rate: '5.00',
        },
      ];

      mockRepository.getCancellationsByDay.mockResolvedValue(mockData);

      const result = await service.getCancellationsByDay({});

      expect(result).toHaveLength(1);
      expect(result[0].cancellationRate).toBe(5.0);
    });
  });
});

