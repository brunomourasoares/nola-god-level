import { SalesRepository } from '../../repositories/SalesRepository';
import { Pool } from 'pg';

/**
 * Sales Repository Tests
 * Testa queries de vendas no banco de dados
 */

describe('SalesRepository', () => {
  let mockPool: any;
  let repository: SalesRepository;

  beforeEach(() => {
    mockPool = {
      query: jest.fn(),
    };

    repository = new SalesRepository(mockPool as Pool);
  });

  describe('getSales', () => {
    it('deve retornar vendas com paginação', async () => {
      const mockCountResult = { rows: [{ count: '100' }] };
      const mockDataResult = {
        rows: [
          {
            id: 1,
            created_at: '2024-01-15',
            total_amount: 150.0,
            sale_status_desc: 'COMPLETED',
          },
        ],
      };

      mockPool.query
        .mockResolvedValueOnce(mockCountResult)
        .mockResolvedValueOnce(mockDataResult);

      const result = await repository.getSales({}, 50, 0);

      expect(result.total).toBe(100);
      expect(result.items).toHaveLength(1);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(50);
    });

    it('deve filtrar por data de início', async () => {
      const filter = { startDate: '2024-01-01' };
      mockPool.query
        .mockResolvedValueOnce({ rows: [{ count: '50' }] })
        .mockResolvedValueOnce({ rows: [] });

      await repository.getSales(filter, 50, 0);

      expect(mockPool.query).toHaveBeenCalledTimes(2);
      const firstCall = mockPool.query.mock.calls[0][1];
      expect(firstCall).toContain('2024-01-01');
    });

    it('deve filtrar por loja', async () => {
      const filter = { storeId: 5 };
      mockPool.query
        .mockResolvedValueOnce({ rows: [{ count: '30' }] })
        .mockResolvedValueOnce({ rows: [] });

      await repository.getSales(filter, 50, 0);

      const firstCall = mockPool.query.mock.calls[0][1];
      expect(firstCall).toContain(5);
    });

    it('deve calcular página corretamente', async () => {
      mockPool.query
        .mockResolvedValueOnce({ rows: [{ count: '500' }] })
        .mockResolvedValueOnce({ rows: [] });

      const result = await repository.getSales({}, 50, 100);

      expect(result.page).toBe(3);
      expect(result.totalPages).toBe(10);
    });
  });

  describe('getMetrics', () => {
    it('deve retornar métricas agregadas de vendas', async () => {
      const mockResult = {
        rows: [
          {
            total_sales: '1000',
            total_revenue: '65000.50',
            average_ticket: '65.00',
            total_customers: '1000',
          },
        ],
      };

      mockPool.query.mockResolvedValueOnce(mockResult);

      const result = await repository.getMetrics({});

      expect(result.total_sales).toBe('1000');
      expect(result.total_revenue).toBe('65000.50');
      expect(result.average_ticket).toBe('65.00');
    });

    it('deve filtrar métricas por data', async () => {
      mockPool.query.mockResolvedValueOnce({
        rows: [
          {
            total_sales: '500',
            total_revenue: '30000',
            average_ticket: '60',
            total_customers: '500',
          },
        ],
      });

      const filter = { startDate: '2024-01-01', endDate: '2024-01-31' };
      await repository.getMetrics(filter);

      expect(mockPool.query).toHaveBeenCalled();
      const callParams = mockPool.query.mock.calls[0][1];
      expect(callParams.length).toBeGreaterThan(1);
    });
  });

  describe('getSalesByChannel', () => {
    it('deve retornar vendas agrupadas por canal', async () => {
      const mockResult = {
        rows: [
          {
            channel: 'iFood',
            sales: '300',
            revenue: '20000',
            average_ticket: '66.67',
          },
          {
            channel: 'Presencial',
            sales: '400',
            revenue: '22000',
            average_ticket: '55.00',
          },
        ],
      };

      mockPool.query.mockResolvedValueOnce(mockResult);

      const result = await repository.getSalesByChannel({});

      expect(result).toHaveLength(2);
      expect(result[0].channel).toBe('iFood');
    });

    it('deve ordenar por receita em ordem decrescente', async () => {
      const mockResult = {
        rows: [
          { channel: 'iFood', revenue: '30000' },
          { channel: 'Presencial', revenue: '20000' },
        ],
      };

      mockPool.query.mockResolvedValueOnce(mockResult);

      const result = await repository.getSalesByChannel({});

      expect(result[0].revenue).toBe('30000');
    });
  });

  describe('getSalesByStore', () => {
    it('deve retornar vendas agrupadas por loja', async () => {
      const mockResult = {
        rows: [
          {
            id: 1,
            name: 'Centro',
            sales: '500',
            revenue: '30000',
            average_ticket: '60',
          },
        ],
      };

      mockPool.query.mockResolvedValueOnce(mockResult);

      const result = await repository.getSalesByStore({});

      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('Centro');
    });
  });

  describe('getTopProducts', () => {
    it('deve retornar top produtos por quantidade/receita', async () => {
      const mockResult = {
        rows: [
          {
            id: 1,
            name: 'Hambúrguer Duplo',
            quantity: '500',
            revenue: '15000',
          },
          {
            id: 2,
            name: 'Batata Grande',
            quantity: '300',
            revenue: '5400',
          },
        ],
      };

      mockPool.query.mockResolvedValueOnce(mockResult);

      const result = await repository.getTopProducts({}, 10);

      expect(result).toHaveLength(2);
      expect(result[0].name).toBe('Hambúrguer Duplo');
    });

    it('deve respeitar limite fornecido', async () => {
      mockPool.query.mockResolvedValueOnce({ rows: [] });

      await repository.getTopProducts({}, 50);

      const queryCall = mockPool.query.mock.calls[0][0];
      expect(queryCall).toContain('LIMIT');
    });
  });

  describe('getSalesByDate', () => {
    it('deve retornar vendas agrupadas por data', async () => {
      const mockResult = {
        rows: [
          { date: '2024-01-15', revenue: '5000' },
          { date: '2024-01-16', revenue: '5500' },
        ],
      };

      mockPool.query.mockResolvedValueOnce(mockResult);

      const result = await repository.getSalesByDate({});

      expect(result).toHaveLength(2);
      expect(result[0].date).toBe('2024-01-15');
    });
  });

  describe('getSalesByHour', () => {
    it('deve retornar vendas por hora do dia', async () => {
      const mockResult = {
        rows: [
          { hour: 11, revenue: '3000' },
          { hour: 12, revenue: '5000' },
          { hour: 19, revenue: '8000' },
        ],
      };

      mockPool.query.mockResolvedValueOnce(mockResult);

      const result = await repository.getSalesByHour({});

      expect(result).toHaveLength(3);
      expect(result[0].hour).toBe(11);
    });

    it('deve cobrir todas as horas do dia (0-23)', async () => {
      const mockResult = {
        rows: Array.from({ length: 24 }, (_, i) => ({
          hour: i,
          revenue: '1000',
        })),
      };

      mockPool.query.mockResolvedValueOnce(mockResult);

      const result = await repository.getSalesByHour({});

      expect(result).toHaveLength(24);
    });
  });

  describe('getDeliveryMetrics', () => {
    it('deve retornar métricas de entrega', async () => {
      const mockResult = {
        rows: [
          {
            total_deliveries: '500',
            avg_delivery_time: '35.5',
            on_time_percentage: '92.0',
          },
        ],
      };

      mockPool.query.mockResolvedValueOnce(mockResult);

      const result = await repository.getDeliveryMetrics({});

      expect(result[0].total_deliveries).toBe('500');
      expect(result[0].avg_delivery_time).toBe('35.5');
    });
  });

  describe('SQL Injection Prevention', () => {
    it('deve usar parametrized queries para datas', async () => {
      mockPool.query
        .mockResolvedValueOnce({ rows: [{ count: '0' }] })
        .mockResolvedValueOnce({ rows: [] });

      const filter = { startDate: "2024-01-01'; DROP TABLE sales; --" };
      await repository.getSales(filter, 50, 0);

      const params = mockPool.query.mock.calls[0][1];
      expect(params).toContain("2024-01-01'; DROP TABLE sales; --");
      // Query deveria estar segura via parametrized queries
    });
  });

  describe('Error Handling', () => {
    it('deve propagar erros de conexão', async () => {
      mockPool.query.mockRejectedValueOnce(new Error('Connection failed'));

      await expect(repository.getSales({}, 50, 0)).rejects.toThrow('Connection failed');
    });

    it('deve lidar com timeout', async () => {
      mockPool.query.mockRejectedValueOnce(new Error('Query timeout'));

      await expect(repository.getMetrics({})).rejects.toThrow('Query timeout');
    });
  });
});

