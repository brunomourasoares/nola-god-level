import express, { Express } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import routes from './routes/index';
import { logger } from './utils/logger';
import { requestLogger, errorLogger } from './middleware/logging';

dotenv.config();

// Criar pasta logs se não existir
const logsDir = path.join(process.cwd(), 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

const app: Express = express();
const port = process.env.SERVER_PORT || 3000;

// Middleware de parsing ANTES de logging
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Middleware de logging de requisições
app.use(requestLogger);

// Routes
app.use(routes);

// Middleware de logging de erros (ANTES dos handlers)
app.use(errorLogger);

// 404 handling
app.use((_req: express.Request, res: express.Response) => {
  logger.warn('Route not found', {
    path: _req.path,
    method: _req.method,
  });

  res.status(404).json({
    success: false,
    error: 'Route not found',
  });
});

// Error handling middleware (ÚLTIMO - deve ter 4 parâmetros)
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  logger.error('Unhandled error', {
    message: err.message,
    stack: err.stack,
  });

  res.status(500).json({
    success: false,
    error: 'Internal server error',
    message: err.message,
  });
});

// Start server
const server = app.listen(port, () => {
  logger.info(`ChefBI - API Server started`, {
    port,
    env: process.env.NODE_ENV || 'development',
  });
  logger.info(`API available at http://localhost:${port}/api`);
  logger.info(`Health check at http://localhost:${port}/health`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  logger.info('Shutting down gracefully...');
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});


