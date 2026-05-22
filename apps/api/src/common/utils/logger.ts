import pino from 'pino';

// This is a standalone logger for use outside of NestJS DI context
export const logger = pino({
  level: process.env.NODE_ENV !== 'production' ? 'debug' : 'info',
  transport: process.env.NODE_ENV !== 'production'
    ? { target: 'pino-pretty', options: { colorize: true } }
    : undefined,
});
