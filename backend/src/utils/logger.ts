import winston from 'winston';
import path from 'path';

/**
 * Logger Configurado
 * Logging estruturado com Winston
 * Suporta: Console, Arquivo, JSON
 * Diferencia: Desenvolvimento vs Produção
 */

const isProduction = process.env.NODE_ENV === 'production';
const logLevel = process.env.LOG_LEVEL || (isProduction ? 'info' : 'debug');

// Formato personalizado para arquivo
const fileFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.json(),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    return JSON.stringify({
      timestamp,
      level: level.toUpperCase(),
      message,
      ...(Object.keys(meta).length && { meta }),
    });
  })
);

// Formato personalizado para console
const consoleFormat = winston.format.combine(
  winston.format.timestamp({ format: 'HH:mm:ss' }),
  winston.format.colorize(),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    const metaStr = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
    return `[${timestamp}] ${level}: ${message}${metaStr}`;
  })
);

// Configurar transports
const transports: winston.transport[] = [
  // Console sempre ativo
  new winston.transports.Console({
    level: isProduction ? 'warn' : logLevel,
    format: consoleFormat,
  }),
];

// Arquivo apenas em produção ou se LOG_TO_FILE=true
if (isProduction || process.env.LOG_TO_FILE === 'true') {
  transports.push(
    // Arquivo de erros
    new winston.transports.File({
      filename: path.join('logs', 'error.log'),
      level: 'error',
      format: fileFormat,
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),

    // Arquivo de todos os logs
    new winston.transports.File({
      filename: path.join('logs', 'combined.log'),
      level: logLevel,
      format: fileFormat,
      maxsize: 5242880, // 5MB
      maxFiles: 10,
    })
  );
}

// Criar logger
export const logger = winston.createLogger({
  level: logLevel,
  format: fileFormat,
  transports,
  exceptionHandlers: [
    new winston.transports.File({
      filename: path.join('logs', 'exceptions.log'),
      format: fileFormat,
    }),
  ],
  rejectionHandlers: [
    new winston.transports.File({
      filename: path.join('logs', 'rejections.log'),
      format: fileFormat,
    }),
  ],
  exitOnError: false,
});

// Helper para logs com contexto
export const logWithContext = (
  level: 'info' | 'warn' | 'error' | 'debug',
  message: string,
  context?: {
    endpoint?: string;
    method?: string;
    statusCode?: number;
    duration?: number;
    error?: Error;
    userId?: number;
    [key: string]: any;
  }
) => {
  logger[level](message, context || {});
};

