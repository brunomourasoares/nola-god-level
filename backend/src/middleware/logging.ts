import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

/**
 * Middleware de Logging
 * Registra todas as requisições HTTP com detalhes completos
 */
export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
  const startTime = Date.now();
  const { method, path, ip, body, query } = req;

  // Log da requisição
  const requestLog: any = {
    method,
    path,
    ip: ip || req.socket.remoteAddress,
  };

  // Adicionar query params se existirem
  if (Object.keys(query).length > 0) {
    requestLog.query = query;
  }

  // Adicionar body para POST/PUT/PATCH (sem dados sensíveis)
  if (['POST', 'PUT', 'PATCH'].includes(method) && body) {
    const sanitizedBody = { ...body };
    // Remover campos sensíveis
    delete sanitizedBody.password;
    delete sanitizedBody.token;
    delete sanitizedBody.apiKey;

    if (Object.keys(sanitizedBody).length > 0) {
      requestLog.body = sanitizedBody;
    }
  }

  logger.info(`Incoming ${method} request`, requestLog);

  // Capturar resposta original
  const originalJson = res.json.bind(res);
  res.json = function (data: any) {
    const duration = Date.now() - startTime;
    const statusCode = res.statusCode;

    // Log da resposta
    logger.info(`${method} request completed`, {
      path,
      statusCode,
      duration: `${duration}ms`,
      success: statusCode < 400,
      contentLength: JSON.stringify(data).length,
    });

    return originalJson(data);
  };

  next();
};

/**
 * Middleware de logging de erros
 * Captura erros não tratados e logged antes do handler de erro
 */
export const errorLogger = (err: any, req: Request, _res: Response, next: NextFunction) => {
  const errorLog: any = {
    message: err.message,
    method: req.method,
    path: req.path,
    ip: req.ip || req.socket.remoteAddress,
    statusCode: err.statusCode || 500,
  };

  // Adicionar stack trace em desenvolvimento
  if (process.env.NODE_ENV !== 'production') {
    errorLog.stack = err.stack;
  }

  logger.error(`Request error [${err.statusCode || 500}]`, errorLog);

  next(err);
};

