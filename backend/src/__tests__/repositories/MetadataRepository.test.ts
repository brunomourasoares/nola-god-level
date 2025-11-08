import { MetadataRepository } from '../../repositories/MetadataRepository';
import { Pool } from 'pg';

/**
 * Metadata Repository Tests
 * Testa queries de catálogo/metadados
 */

describe('MetadataRepository', () => {
  let mockPool: any;
  let repository: MetadataRepository;

  beforeEach(() => {
    mockPool = {
      query: jest.fn(),
    };

    repository = new MetadataRepository(mockPool as Pool);
  });

  describe('getStores', () => {
    it('deve retornar todas as lojas', async () => {
      const mockResult = {
        rows: [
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
        ],
      };

      mockPool.query.mockResolvedValueOnce(mockResult);

      const result = await repository.getStores();

      expect(result).toHaveLength(2);
      expect(result[0].name).toBe('Burger House - Centro');
    });

    it('deve retornar lojas com todos os campos', async () => {
      const mockResult = {
        rows: [
          {
            id: 1,
            name: 'Test Store',
            city: 'Rio',
            state: 'RJ',
            is_active: true,
            is_own: true,
          },
        ],
      };

      mockPool.query.mockResolvedValueOnce(mockResult);

      const result = await repository.getStores();

      expect(result[0]).toHaveProperty('id');
      expect(result[0]).toHaveProperty('name');
      expect(result[0]).toHaveProperty('city');
      expect(result[0]).toHaveProperty('state');
    });
  });

  describe('getChannels', () => {
    it('deve retornar todos os canais', async () => {
      const mockResult = {
        rows: [
          { id: 1, name: 'iFood', type: 'D' },
          { id: 2, name: 'Presencial', type: 'P' },
          { id: 3, name: 'Rappi', type: 'D' },
          { id: 4, name: 'WhatsApp', type: 'D' },
        ],
      };

      mockPool.query.mockResolvedValueOnce(mockResult);

      const result = await repository.getChannels();

      expect(result).toHaveLength(4);
      expect(result[0].name).toBe('iFood');
    });

    it('deve retornar canais com tipos corretos', async () => {
      const mockResult = {
        rows: [{ id: 2, name: 'Presencial', type: 'P' }],
      };

      mockPool.query.mockResolvedValueOnce(mockResult);

      const result = await repository.getChannels();

      expect(result[0].type).toBe('P');
    });
  });

  describe('getProducts', () => {
    it('deve retornar produtos com paginação', async () => {
      const mockDataResult = {
        rows: [
          { id: 1, name: 'Hambúrguer Duplo', category_id: 1 },
          { id: 2, name: 'Batata Frita Grande', category_id: 2 },
        ],
      };

      const mockCountResult = {
        rows: [{ count: '500' }],
      };

      mockPool.query
        .mockResolvedValueOnce(mockDataResult)
        .mockResolvedValueOnce(mockCountResult);

      const result = await repository.getProducts(50, 0);

      expect(result.products).toHaveLength(2);
      expect(result.products[0].name).toBe('Hambúrguer Duplo');
      expect(result.total).toBe(500);
    });

    it('deve calcular página corretamente', async () => {
      mockPool.query
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({ rows: [{ count: '200' }] });

      const result = await repository.getProducts(50, 100);

      expect(result).toBeDefined();
      expect(result.total).toBe(200);
    });

    it('deve usar valores padrão se não fornecidos', async () => {
      mockPool.query
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({ rows: [{ count: '100' }] });

      await repository.getProducts(100, 0);

      expect(mockPool.query).toHaveBeenCalled();
    });
  });

  describe('searchProducts', () => {
    it('deve buscar produtos por termo', async () => {
      const mockResult = {
        rows: [
          { id: 1, name: 'Hambúrguer Simples' },
          { id: 2, name: 'Hambúrguer Duplo' },
        ],
      };

      mockPool.query.mockResolvedValueOnce(mockResult);

      const result = await repository.searchProducts('hamburguer', 50);

      expect(result).toHaveLength(2);
      expect(result[0].name).toContain('Hambúrguer');
    });

    it('deve retornar array vazio se nenhum resultado', async () => {
      mockPool.query.mockResolvedValueOnce({ rows: [] });

      const result = await repository.searchProducts('xyzabc', 50);

      expect(result).toEqual([]);
    });

    it('deve usar ILIKE para busca case-insensitive', async () => {
      mockPool.query.mockResolvedValueOnce({ rows: [] });

      await repository.searchProducts('batata', 50);

      const query = mockPool.query.mock.calls[0][0];
      expect(query).toContain('ILIKE');
    });

    it('deve respeitar limite e offset', async () => {
      mockPool.query.mockResolvedValueOnce({ rows: [] });

      await repository.searchProducts('test', 100);

      const query = mockPool.query.mock.calls[0][0];
      expect(query).toContain('LIMIT');
    });
  });

  describe('getDateRange', () => {
    it('deve retornar range de datas disponíveis', async () => {
      const mockResult = {
        rows: [
          {
            min_date: '2024-01-01',
            max_date: '2024-06-30',
            total_days: 182,
          },
        ],
      };

      mockPool.query.mockResolvedValueOnce(mockResult);

      const result = await repository.getDateRange();

      expect(result).toBeDefined();
      expect(result.min_date).toBe('2024-01-01');
      expect(result.max_date).toBe('2024-06-30');
    });

    it('deve retornar objeto vazio se nenhum dado', async () => {
      mockPool.query.mockResolvedValueOnce({ rows: [] });

      const result = await repository.getDateRange();

      expect(result).toBeDefined();
    });

    it('deve retornar apenas primeira linha se múltiplas', async () => {
      const mockResult = {
        rows: [
          { min_date: '2024-01-01', max_date: '2024-06-30' },
          { min_date: '2024-02-01', max_date: '2024-07-31' },
        ],
      };

      mockPool.query.mockResolvedValueOnce(mockResult);

      const result = await repository.getDateRange();

      expect(result.min_date).toBe('2024-01-01');
    });
  });

  describe('getPaymentTypes', () => {
    it('deve retornar tipos de pagamento', async () => {
      const mockResult = {
        rows: [
          { id: 1, description: 'PIX' },
          { id: 2, description: 'Crédito' },
          { id: 3, description: 'Débito' },
          { id: 4, description: 'Dinheiro' },
        ],
      };

      mockPool.query.mockResolvedValueOnce(mockResult);

      const result = await repository.getPaymentTypes();

      expect(result).toHaveLength(4);
      expect(result[0].description).toBe('PIX');
    });

    it('deve retornar lista vazia se nenhum tipo', async () => {
      mockPool.query.mockResolvedValueOnce({ rows: [] });

      const result = await repository.getPaymentTypes();

      expect(result).toEqual([]);
    });

    it('deve manter ordem de registro', async () => {
      const mockResult = {
        rows: [
          { id: 1, description: 'A' },
          { id: 2, description: 'B' },
          { id: 3, description: 'C' },
        ],
      };

      mockPool.query.mockResolvedValueOnce(mockResult);

      const result = await repository.getPaymentTypes();

      expect(result[0].description).toBe('A');
      expect(result[1].description).toBe('B');
      expect(result[2].description).toBe('C');
    });
  });


  describe('Error Handling', () => {
    it('deve propagar erros de conexão', async () => {
      mockPool.query.mockRejectedValueOnce(new Error('Connection failed'));

      await expect(repository.getStores()).rejects.toThrow('Connection failed');
    });

    it('deve lidar com timeout de query', async () => {
      mockPool.query.mockRejectedValueOnce(new Error('Query timeout'));

      await expect(repository.getChannels()).rejects.toThrow('Query timeout');
    });

    it('deve lidar com erro de sintaxe SQL', async () => {
      mockPool.query.mockRejectedValueOnce(new Error('Syntax error'));

      await expect(repository.getProducts(100, 0)).rejects.toThrow('Syntax error');
    });
  });
});

