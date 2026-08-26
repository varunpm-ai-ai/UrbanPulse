import helmet from 'helmet';
import cors from 'cors';
import express, { Express } from 'express';
import { envConfig } from '../config/env.config';

export const configureSecurityMiddlewares = (app: Express): void => {
  app.use(helmet({
    contentSecurityPolicy: envConfig.nodeEnv === 'production',
    crossOriginEmbedderPolicy: envConfig.nodeEnv === 'production',
  }));

  app.use(cors({
    origin: envConfig.corsOrigin === '*' ? '*' : envConfig.corsOrigin.split(','),
    methods: ['GET', 'POST', 'OPTIONS'],
    credentials: true,
  }));

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
};
