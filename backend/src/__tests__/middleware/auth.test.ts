import { publicRoute } from '../../middleware/auth';
import { Request, Response } from 'express';

/**
 * Auth Middleware Tests
 * Testa autenticação e autorização
 */

describe.skip('Auth Middleware (desativado)', () => {
  it('autenticação via API key foi removida do projeto no momento', () => {
    expect(true).toBe(true);
  });
});

describe('publicRoute', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: jest.Mock;

  beforeEach(() => {
    mockReq = { headers: {} };
    mockRes = { status: jest.fn().mockReturnThis(), json: jest.fn().mockReturnThis() };
    mockNext = jest.fn();
  });

  it('permite requisição sem autenticação', () => {
    publicRoute(mockReq as Request, mockRes as Response, mockNext);
    expect(mockNext).toHaveBeenCalled();
  });
});
