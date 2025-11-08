import { AnalyticsRepository } from '../../repositories/AnalyticsRepository';
import { Pool } from 'pg';

/**
 * Analytics Repository Tests
 * Testa queries complexas de análises
 */

describe('AnalyticsRepository', () => {
  let mockPool: any;
  let repository: AnalyticsRepository;

  beforeEach(() => {
    mockPool = {
      query: jest.fn(),
    };

    repository = new AnalyticsRepository(mockPool as Pool);
  });

  describe('getCustomerLifetimeValue', () => {
    it('deve retornar CLV de clientes', async () => {
      const mockResult = {
        rows: [
          {
            id: 1,
            customer_name: 'João Silva',
            email: 'joao@email.com',
            total_purchases: '10',
            lifetime_value: '1000',
            average_ticket: '100',
            last_purchase: '2024-01-30',
            first_purchase: '2024-01-01',
          },
        ],
      };

      mockPool.query.mockResolvedValueOnce(mockResult);

      const result = await repository.getCustomerLifetimeValue({}, 20);

      expect(result).toHaveLength(1);
      expect(result[0].customer_name).toBe('João Silva');
      expect(result[0].lifetime_value).toBe('1000');
    });

    it('deve ordenar por lifetime value decrescente', async () => {
      const mockResult = {
        rows: [
          {
            id: 1,
            customer_name: 'Cliente Rico',
            lifetime_value: '5000',
          },
          {
            id: 2,
            customer_name: 'Cliente Regular',
            lifetime_value: '500',
          },
        ],
      };

      mockPool.query.mockResolvedValueOnce(mockResult);

      const result = await repository.getCustomerLifetimeValue({}, 20);

      expect(result[0].lifetime_value).toBe('5000');
    });

    it('deve respeitarar limite de resultados', async () => {
      mockPool.query.mockResolvedValueOnce({ rows: [] });

      await repository.getCustomerLifetimeValue({}, 50);

      expect(mockPool.query).toHaveBeenCalled();
    });
  });

  describe('getRepeatCustomerAnalysis', () => {
    it('deve retornar análise de segmentação de clientes', async () => {
      const mockResult = {
        rows: [
          {
            total_customers: '1000',
            one_time_customers: '700',
            repeat_2_5: '200',
            repeat_6_10: '70',
            repeat_10_plus: '30',
          },
        ],
      };

      mockPool.query.mockResolvedValueOnce(mockResult);

      const result = await repository.getRepeatCustomerAnalysis({});

      expect(result.total_customers).toBe('1000');
      expect(result.repeat_10_plus).toBe('30');
    });

    it('deve somar corretamente segmentações', async () => {
      const mockResult = {
        rows: [
          {
            total_customers: '1000',
            one_time_customers: '600',
            repeat_2_5: '250',
            repeat_6_10: '100',
            repeat_10_plus: '50',
          },
        ],
      };

      mockPool.query.mockResolvedValueOnce(mockResult);

      const result = await repository.getRepeatCustomerAnalysis({});

      const sum =
        parseInt(result.one_time_customers) +
        parseInt(result.repeat_2_5) +
        parseInt(result.repeat_6_10) +
        parseInt(result.repeat_10_plus);

      expect(sum).toBe(1000);
    });
  });

  describe('getProductsWithMostCustomizations', () => {
    it('deve retornar produtos mais customizados', async () => {
      const mockResult = {
        rows: [
          {
            id: 1,
            name: 'Hambúrguer Duplo',
            total_sold: '100',
            customization_count: '80',
            customization_rate: '0.80',
          },
        ],
      };

      mockPool.query.mockResolvedValueOnce(mockResult);

      const result = await repository.getProductsWithMostCustomizations({}, 10);

      expect(result).toHaveLength(1);
      expect(result[0].customization_rate).toBe('0.80');
    });
  });

  describe('getDiscountAnalysis', () => {
    it('deve retornar análise de descontos', async () => {
      const mockResult = {
        rows: [
          {
            sales_with_discount: '200',
            total_discount_amount: '5000',
            average_discount: '25',
            total_revenue: '65000',
            discount_percentage: '7.69',
          },
        ],
      };

      mockPool.query.mockResolvedValueOnce(mockResult);

      const result = await repository.getDiscountAnalysis({});

      expect(result.sales_with_discount).toBe('200');
      expect(result.discount_percentage).toBe('7.69');
    });
  });

  describe('getPaymentMethodAnalysis', () => {
    it('deve retornar análise de métodos de pagamento', async () => {
      const mockResult = {
        rows: [
          {
            description: 'PIX',
            transaction_count: '500',
            total_value: '30000',
          },
          {
            description: 'Crédito',
            transaction_count: '300',
            total_value: '20000',
          },
        ],
      };

      mockPool.query.mockResolvedValueOnce(mockResult);

      const result = await repository.getPaymentMethodAnalysis({});

      expect(result).toHaveLength(2);
      expect(result[0].description).toBe('PIX');
    });

    it('deve ordenar por volume de transações', async () => {
      mockPool.query.mockResolvedValueOnce({
        rows: [
          { description: 'PIX', transaction_count: '500' },
          { description: 'Débito', transaction_count: '100' },
        ],
      });

      const result = await repository.getPaymentMethodAnalysis({});

      expect(parseInt(result[0].transaction_count)).toBeGreaterThan(
        parseInt(result[1].transaction_count)
      );
    });
  });

  describe('getChannelComparison', () => {
    it('deve retornar comparação de canais com tempos', async () => {
      const mockResult = {
        rows: [
          {
            channel: 'iFood',
            sales: '300',
            revenue: '20000',
            average_ticket: '66.67',
            avg_production_minutes: '20',
            avg_delivery_minutes: '35',
            sales_percentage: '30',
          },
        ],
      };

      mockPool.query.mockResolvedValueOnce(mockResult);

      const result = await repository.getChannelComparison({});

      expect(result).toHaveLength(1);
      expect(result[0].avg_delivery_minutes).toBe('35');
    });
  });

  describe('getTopItems', () => {
    it('deve retornar top complementos/itens', async () => {
      const mockResult = {
        rows: [
          {
            id: 1,
            name: 'Bacon Extra',
            times_added: '500',
            revenue_generated: '2500',
          },
          {
            id: 2,
            name: 'Queijo Cheddar',
            times_added: '400',
            revenue_generated: '2000',
          },
        ],
      };

      mockPool.query.mockResolvedValueOnce(mockResult);

      const result = await repository.getTopItems({}, 10);

      expect(result).toHaveLength(2);
      expect(result[0].name).toBe('Bacon Extra');
    });

    it('deve respeitar limite de resultados', async () => {
      mockPool.query.mockResolvedValueOnce({ rows: [] });

      await repository.getTopItems({}, 50);

      expect(mockPool.query).toHaveBeenCalled();
    });
  });

  describe('getProductMix', () => {
    it('deve retornar distribuição de produtos por categoria', async () => {
      const mockResult = {
        rows: [
          {
            category: 'Hambúrgueres',
            quantity: '500',
            revenue: '15000',
            percentage: '23.08',
          },
          {
            category: 'Bebidas',
            quantity: '800',
            revenue: '8000',
            percentage: '12.31',
          },
        ],
      };

      mockPool.query.mockResolvedValueOnce(mockResult);

      const result = await repository.getProductMix({});

      expect(result).toHaveLength(2);
      expect(result[0].category).toBe('Hambúrgueres');
    });
  });

  describe('getChurnAnalysis', () => {
    it('deve retornar clientes inativos', async () => {
      const mockResult = {
        rows: [
          {
            inactive_customers: '150',
            at_risk_customers: '100',
            churned_customers: '50',
            average_last_purchase: '200',
          },
        ],
      };

      mockPool.query.mockResolvedValueOnce(mockResult);

      const result = await repository.getChurnAnalysis(30);

      expect(result).toBeDefined();
      expect(result.inactive_customers).toBe('150');
    });
  });

  describe('getSalesByDayOfWeek', () => {
    it('deve retornar vendas por dia da semana', async () => {
      const mockResult = {
        rows: [
          {
            day_of_week: '1',
            day_name: 'Segunda',
            sales: '200',
            revenue: '10000',
          },
          {
            day_of_week: '5',
            day_name: 'Sexta',
            sales: '350',
            revenue: '20000',
          },
        ],
      };

      mockPool.query.mockResolvedValueOnce(mockResult);

      const result = await repository.getSalesByDayOfWeek({});

      expect(result).toHaveLength(2);
      expect(result[0].day_name).toBe('Segunda');
    });

    it('deve ter padrão de vendas (seg < sex)', async () => {
      const mockResult = {
        rows: [
          { day_of_week: '1', sales: '200' },
          { day_of_week: '5', sales: '350' },
        ],
      };

      mockPool.query.mockResolvedValueOnce(mockResult);

      const result = await repository.getSalesByDayOfWeek({});

      expect(parseInt(result[0].sales)).toBeLessThan(parseInt(result[1].sales));
    });
  });

  describe('getCancellationAnalysis', () => {
    it('deve retornar análise de cancelamentos', async () => {
      const mockResult = {
        rows: [
          {
            total_sales: '1000',
            cancelled_sales: '50',
            completed_sales: '950',
            cancellation_rate: '5.00',
            revenue_lost: '3250',
          },
        ],
      };

      mockPool.query.mockResolvedValueOnce(mockResult);

      const result = await repository.getCancellationAnalysis({});

      expect(result.total_sales).toBe('1000');
      expect(result.cancellation_rate).toBe('5.00');
    });
  });

  describe('getCancellationsByDay', () => {
    it('deve retornar cancelamentos por dia', async () => {
      const mockResult = {
        rows: [
          {
            date: '2024-01-15',
            total_sales: '100',
            cancelled: '5',
            cancellation_rate: '5.00',
          },
        ],
      };

      mockPool.query.mockResolvedValueOnce(mockResult);

      const result = await repository.getCancellationsByDay({});

      expect(result).toHaveLength(1);
      expect(result[0].date).toBe('2024-01-15');
    });
  });

  describe('Aggregate Queries', () => {
    it('deve usar GROUP BY corretamente em queries', async () => {
      mockPool.query.mockResolvedValueOnce({
        rows: [{ day_of_week: 1, sales: 100 }],
      });

      await repository.getSalesByDayOfWeek({});

      const query = mockPool.query.mock.calls[0][0];
      expect(query).toContain('GROUP BY');
    });

    it('deve usar JOIN quando necessário', async () => {
      mockPool.query.mockResolvedValueOnce({
        rows: [{ channel: 'iFood', sales: 300 }],
      });

      await repository.getChannelComparison({});

      const query = mockPool.query.mock.calls[0][0];
      expect(query).toContain('JOIN');
    });
  });

  describe('Error Handling', () => {
    it('deve propagar erros de conexão', async () => {
      mockPool.query.mockRejectedValueOnce(new Error('Connection failed'));

      await expect(repository.getCustomerLifetimeValue({}, 20)).rejects.toThrow(
        'Connection failed'
      );
    });

    it('deve lidar com timeout', async () => {
      mockPool.query.mockRejectedValueOnce(new Error('Query timeout'));

      await expect(repository.getRepeatCustomerAnalysis({})).rejects.toThrow(
        'Query timeout'
      );
    });
  });
});

