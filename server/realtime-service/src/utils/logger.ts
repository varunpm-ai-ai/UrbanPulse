import winston from 'winston';
import { envConfig } from '../config/env.config';

const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.json()
);

const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({ format: 'HH:mm:ss.SSS' }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    const metaString = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
    return `[${timestamp}] ${level}: ${message}${metaString}`;
  })
);

export const logger = winston.createLogger({
  level: envConfig.logLevel,
  format: logFormat,
  defaultMeta: { service: 'realtime-service' },
  transports: [
    new winston.transports.Console({
      format: envConfig.nodeEnv === 'development' ? consoleFormat : logFormat,
    }),
  ],
});
