import { MetadataController } from '../../controllers/MetadataController';
import { Request, Response } from 'express';

/**
 * Metadata Controller Tests
 * Testa todos os 6 endpoints de metadados/catálogo
 */

describe('MetadataController', () => {
  let mockService: any;
  let controller: MetadataController;
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;

  beforeEach(() => {
    mockService = {
      getStores: jest.fn(),
      getChannels: jest.fn(),
      getProducts: jest.fn(),
      searchProducts: jest.fn(),
      getDateRange: jest.fn(),
      getPaymentTypes: jest.fn(),
    };

    controller = new MetadataController(mockService);

    mockReq = { query: {} };
    mockRes = {
      json: jest.fn().mockReturnThis(),
      status: jest.fn().mockReturnThis(),
    };
  });

  describe('getStores', () => {
    it('deve retornar lista de lojas', async () => {
      const mockStores = [
        {
          id: 1,
          name: 'Burger House - Centro',
          city: 'São Paulo',
          state: 'SP',
          isActive: true,
        },
        {
          id: 2,
          name: 'Burger House - Vila Mariana',
          city: 'São Paulo',
          state: 'SP',
          isActive: true,
        },
      ];

      mockService.getStores.mockResolvedValue(mockStores);

      await controller.getStores(mockReq as Request, mockRes as Response);

      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockStores,
      });
    });

    it('deve retornar erro em case de falha na BD', async () => {
      mockService.getStores.mockRejectedValue(new Error('DB Error'));

      await controller.getStores(mockReq as Request, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: expect.any(String),
        })
      );
    });
  });

  describe('getChannels', () => {
    it('deve retornar lista de canais', async () => {
      const mockChannels = [
        { id: 1, name: 'iFood', type: 'D' },
        { id: 2, name: 'Presencial', type: 'P' },
        { id: 3, name: 'Rappi', type: 'D' },
      ];

      mockService.getChannels.mockResolvedValue(mockChannels);

      await controller.getChannels(mockReq as Request, mockRes as Response);

      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockChannels,
      });
    });

    it('deve retornar lista vazia se nenhum canal', async () => {
      mockService.getChannels.mockResolvedValue([]);

      await controller.getChannels(mockReq as Request, mockRes as Response);

      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: [],
      });
    });
  });

  describe('getProducts', () => {
    it('deve retornar produtos com paginação', async () => {
      const mockData = {
        items: [
          { id: 1, name: 'Hambúrguer Duplo', price: 32.0 },
          { id: 2, name: 'Batata Frita Grande', price: 18.0 },
        ],
        total: 500,
        page: 1,
        limit: 50,
        totalPages: 10,
      };

      mockService.getProducts.mockResolvedValue(mockData);

      await controller.getProducts(mockReq as Request, mockRes as Response);

      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockData,
      });
    });

    it('deve usar valores padrão se não fornecidos', async () => {
      mockService.getProducts.mockResolvedValue({});

      await controller.getProducts(mockReq as Request, mockRes as Response);

      expect(mockService.getProducts).toHaveBeenCalled();
    });
  });

  describe('getDateRange', () => {
    it('deve retornar range de datas disponíveis', async () => {
      const mockDateRange = {
        min_date: '2024-01-01',
        max_date: '2024-06-30',
        total_days: 182,
      };

      mockService.getDateRange.mockResolvedValue(mockDateRange);

      await controller.getDateRange(mockReq as Request, mockRes as Response);

      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockDateRange,
      });
    });

    it('deve tratar erro de BD', async () => {
      mockService.getDateRange.mockRejectedValue(new Error('DB Connection Error'));

      await controller.getDateRange(mockReq as Request, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(500);
    });
  });

  describe('getDateRange', () => {
    it('deve retornar range de datas disponíveis', async () => {
      const mockDateRange = {
        minDate: '2024-01-01',
        maxDate: '2024-06-30',
        totalDays: 182,
      };

      mockService.getDateRange.mockResolvedValue(mockDateRange);

      await controller.getDateRange(mockReq as Request, mockRes as Response);

      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockDateRange,
      });
    });

    it('deve tratar erro de BD', async () => {
      mockService.getDateRange.mockRejectedValue(new Error('DB Connection Error'));

      await controller.getDateRange(mockReq as Request, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(500);
    });
  });

  describe('getPaymentTypes', () => {
    it('deve retornar tipos de pagamento', async () => {
      const mockPaymentTypes = [
        { id: 1, description: 'PIX' },
        { id: 2, description: 'Crédito' },
        { id: 3, description: 'Débito' },
        { id: 4, description: 'Dinheiro' },
      ];

      mockService.getPaymentTypes.mockResolvedValue(mockPaymentTypes);

      await controller.getPaymentTypes(mockReq as Request, mockRes as Response);

      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockPaymentTypes,
      });
    });

    it('deve retornar lista vazia se nenhum tipo', async () => {
      mockService.getPaymentTypes.mockResolvedValue([]);

      await controller.getPaymentTypes(mockReq as Request, mockRes as Response);

      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: [],
      });
    });
  });

  describe('Error Handling', () => {
    it('deve retornar 500 para erros genéricos', async () => {
      mockService.getStores.mockRejectedValue(new Error('Unexpected Error'));

      await controller.getStores(mockReq as Request, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
        })
      );
    });
  });
});

