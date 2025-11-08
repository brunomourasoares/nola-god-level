import { SalesService } from '../../services/SalesService';
import { QueryFilter } from '../../types/responses';

/**
 * Sales Service Tests
 * Testa lógica de negócio da camada Service
 */

describe('SalesService', () => {
  let mockRepository: any;
  let service: SalesService;

  beforeEach(() => {
    // Mock do repository
    mockRepository = {
      getSales: jest.fn(),
      getMetrics: jest.fn(),
      getSalesByChannel: jest.fn(),
      getSalesByStore: jest.fn(),
      getTopProducts: jest.fn(),
      getSalesByDate: jest.fn(),
      getSalesByHour: jest.fn(),
      getDeliveryMetrics: jest.fn(),
    };

    // Criar serviço com mock
    service = new SalesService(mockRepository);
  });

  describe('getSales', () => {
    it('deve retornar vendas com paginação', async () => {
      const filter: QueryFilter = {
        limit: 50,
        offset: 0,
      };

      const mockResult = {
        items: [{ id: 1, total_amount: 100 }],
        total: 1,
        page: 1,
        limit: 50,
        totalPages: 1,
      };

      mockRepository.getSales.mockResolvedValue(mockResult);

      const result = await service.getSales(filter);

      expect(result).toEqual(mockResult);
      expect(mockRepository.getSales).toHaveBeenCalledWith(filter, 50, 0);
    });

    it('deve usar valores padrão de limit e offset', async () => {
      const filter: QueryFilter = {};
      mockRepository.getSales.mockResolvedValue({});

      await service.getSales(filter);

      expect(mockRepository.getSales).toHaveBeenCalledWith(filter, 50, 0);
    });
  });

  describe('getDashboardMetrics', () => {
    it('deve retornar métricas do dashboard', async () => {
      const filter: QueryFilter = {};
      const mockMetrics = {
        total_sales: '1000',
        total_revenue: '65000.50',
        average_ticket: '65.00',
        total_customers: '1000',
      };

      mockRepository.getMetrics.mockResolvedValue(mockMetrics);

      const result = await service.getDashboardMetrics(filter);

      expect(result).toEqual({
        totalSales: 1000,
        totalRevenue: 65000.50,
        averageTicket: 65.0,
        totalCustomers: 1000,
      });
    });

    it('deve converter strings para números', async () => {
      const filter: QueryFilter = {};
      mockRepository.getMetrics.mockResolvedValue({
        total_sales: '500',
        total_revenue: '32500',
        average_ticket: '65',
        total_customers: '500',
      });

      const result = await service.getDashboardMetrics(filter);

      expect(typeof result.totalSales).toBe('number');
      expect(typeof result.totalRevenue).toBe('number');
    });
  });

  describe('getSalesByChannel', () => {
    it('deve retornar vendas por canal com percentual', async () => {
      const filter: QueryFilter = {};
      const mockChannels = [
        { channel: 'iFood', revenue: '65000', sales: '1000', average_ticket: '65' },
        { channel: 'Presencial', revenue: '35000', sales: '1000', average_ticket: '35' },
      ];

      mockRepository.getSalesByChannel.mockResolvedValue(mockChannels);

      const result = await service.getSalesByChannel(filter);

      expect(result).toHaveLength(2);
      expect(result[0]).toHaveProperty('percentage');
      expect(result[0].percentage).toBeCloseTo(65, 1);
    });
  });

  describe('getTopProducts', () => {
    it('deve retornar top produtos com limite', async () => {
      const filter: QueryFilter = { limit: 10 };
      const mockProducts = [
        { id: 1, name: 'Burger', quantity: '100', revenue: '5000' },
      ];

      mockRepository.getTopProducts.mockResolvedValue(mockProducts);

      const result = await service.getTopProducts(filter, 10);

      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('Burger');
    });
  });
});

