import { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors/AppError.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { ErrorCode, HttpStatusCode } from '../constants/http.js';
import { logger } from '../utils/logger.js';
import { env } from '../config/env.js';

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): Response => {
  if (err instanceof AppError) {
    if (err.statusCode >= 500) {
      logger.error(`Operational Error [${err.errorCode}]: ${err.message}`, { stack: err.stack });
    } else {
      logger.warn(`Client Error [${err.errorCode}]: ${err.message}`);
    }

    return ApiResponse.error(res, err.message, err.errorCode, err.statusCode);
  }

  // Unexpected runtime error
  logger.error('Unhandled System Error:', err);

  const message = env.NODE_ENV === 'production' ? 'An internal server error occurred' : err.message;

  return ApiResponse.error(res, message, ErrorCode.INTERNAL_SERVER_ERROR, HttpStatusCode.INTERNAL_SERVER_ERROR);
};
