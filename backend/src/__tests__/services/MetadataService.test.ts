import { MetadataService } from '../../services/MetadataService';

/**
 * Metadata Service Tests
 * Testa lógica de negócio de metadados/catálogo
 */

describe('MetadataService', () => {
  let mockRepository: any;
  let service: MetadataService;

  beforeEach(() => {
    mockRepository = {
      getStores: jest.fn(),
      getChannels: jest.fn(),
      getProducts: jest.fn(),
      searchProducts: jest.fn(),
      getDateRange: jest.fn(),
      getPaymentTypes: jest.fn(),
    };

    service = new MetadataService(mockRepository);
  });

  describe('getStores', () => {
    it('deve retornar todas as lojas ativas', async () => {
      const mockStores = [
        {
          id: 1,
          name: 'Burger House - Centro',
          city: 'São Paulo',
          state: 'SP',
          is_active: true,
          is_own: true,
        },
        {
          id: 2,
          name: 'Burger House - Vila Mariana',
          city: 'São Paulo',
          state: 'SP',
          is_active: true,
          is_own: false,
        },
      ];

      mockRepository.getStores.mockResolvedValue(mockStores);

      const result = await service.getStores();

      expect(result).toHaveLength(2);
      expect(result[0].name).toBe('Burger House - Centro');
    });

    it('deve retornar lista vazia se nenhuma loja', async () => {
      mockRepository.getStores.mockResolvedValue([]);

      const result = await service.getStores();

      expect(result).toEqual([]);
    });

    it('deve transformar nomes de campo corretamente', async () => {
      const mockStores = [
        {
          id: 5,
          name: 'Test Store',
          city: 'Rio',
          state: 'RJ',
          is_active: true,
          is_own: true,
        },
      ];

      mockRepository.getStores.mockResolvedValue(mockStores);

      const result = await service.getStores();

      expect(result[0]).toHaveProperty('id', 5);
      expect(result[0]).toHaveProperty('name');
    });
  });

  describe('getChannels', () => {
    it('deve retornar todos os canais', async () => {
      const mockChannels = [
        { id: 1, name: 'iFood', type: 'D' },
        { id: 2, name: 'Presencial', type: 'P' },
        { id: 3, name: 'Rappi', type: 'D' },
      ];

      mockRepository.getChannels.mockResolvedValue(mockChannels);

      const result = await service.getChannels();

      expect(result).toHaveLength(3);
      expect(result[0].name).toBe('iFood');
    });

    it('deve retornar lista vazia se sem canais', async () => {
      mockRepository.getChannels.mockResolvedValue([]);

      const result = await service.getChannels();

      expect(result).toEqual([]);
    });
  });

  describe('getProducts', () => {
    it('deve retornar produtos com paginação', async () => {
      const mockData = {
        items: [
          { id: 1, name: 'Hambúrguer Duplo', category_id: 1 },
          { id: 2, name: 'Batata Frita Grande', category_id: 2 },
        ],
        total: 500,
        page: 1,
        limit: 50,
        totalPages: 10,
      };

      mockRepository.getProducts.mockResolvedValue(mockData);

      const result = await service.getProducts(50, 0);

      expect(result.items).toHaveLength(2);
      expect(result.total).toBe(500);
      expect(result.totalPages).toBe(10);
    });

    it('deve usar limite padrão de 100', async () => {
      mockRepository.getProducts.mockResolvedValue({
        items: [],
        total: 0,
        page: 1,
        limit: 100,
        totalPages: 0,
      });

      await service.getProducts();

      expect(mockRepository.getProducts).toHaveBeenCalledWith(100, 0);
    });

    it('deve respeitar offset fornecido', async () => {
      mockRepository.getProducts.mockResolvedValue({
        items: [],
        total: 500,
        page: 3,
        limit: 50,
        totalPages: 10,
      });

      const result = await service.getProducts(50, 100);

      expect(result.page).toBe(3);
    });
  });

  describe('searchProducts', () => {
    it('deve buscar produtos por termo', async () => {
      const mockResults = [
        { id: 1, name: 'Hambúrguer Simples' },
        { id: 2, name: 'Hambúrguer Duplo' },
      ];

      mockRepository.searchProducts.mockResolvedValue(mockResults);

      const result = await service.searchProducts('hamburguer', 50);

      expect(result).toHaveLength(2);
      expect(result[0].name).toContain('Hambúrguer');
    });

    it('deve retornar array vazio se nenhum resultado', async () => {
      mockRepository.searchProducts.mockResolvedValue([]);

      const result = await service.searchProducts('xyz');

      expect(result).toEqual([]);
    });

    it('deve passar termo de busca correto para repository', async () => {
      mockRepository.searchProducts.mockResolvedValue([]);

      await service.searchProducts('batata', 100);

      expect(mockRepository.searchProducts).toHaveBeenCalledWith('batata', 100);
    });
  });

  describe('getDateRange', () => {
    it('deve retornar range de datas disponíveis', async () => {
      const mockRange = {
        start_date: '2024-01-01',
        end_date: '2024-06-30',
      };

      mockRepository.getDateRange.mockResolvedValue(mockRange);

      const result = await service.getDateRange();

      expect(result).toBeDefined();
      expect(result.startDate).toBe('2024-01-01');
      expect(result.endDate).toBe('2024-06-30');
    });
  });

  describe('getPaymentTypes', () => {
    it('deve retornar tipos de pagamento disponíveis', async () => {
      const mockTypes = [
        { id: 1, description: 'PIX' },
        { id: 2, description: 'Crédito' },
        { id: 3, description: 'Débito' },
        { id: 4, description: 'Dinheiro' },
      ];

      mockRepository.getPaymentTypes.mockResolvedValue(mockTypes);

      const result = await service.getPaymentTypes();

      expect(result).toHaveLength(4);
      expect(result[0].description).toBe('PIX');
    });

    it('deve retornar lista vazia se nenhum tipo', async () => {
      mockRepository.getPaymentTypes.mockResolvedValue([]);

      const result = await service.getPaymentTypes();

      expect(result).toEqual([]);
    });

    it('deve manter estrutura de dados', async () => {
      const mockTypes = [{ id: 99, description: 'Bitcoin' }];

      mockRepository.getPaymentTypes.mockResolvedValue(mockTypes);

      const result = await service.getPaymentTypes();

      expect(result[0]).toHaveProperty('id');
      expect(result[0]).toHaveProperty('description');
    });
  });

  describe('Error Handling', () => {
    it('deve propagar erros do repository', async () => {
      mockRepository.getStores.mockRejectedValue(new Error('Database error'));

      await expect(service.getStores()).rejects.toThrow('Database error');
    });

    it('deve lidar com conexão perdida', async () => {
      mockRepository.getChannels.mockRejectedValue(new Error('Connection timeout'));

      await expect(service.getChannels()).rejects.toThrow('Connection timeout');
    });
  });
});

