import { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors/index.js';
import { ResponseFormatter } from '../utils/index.js';
import { logger } from '../config/logger.js';
import { HttpStatusCode, ErrorCode } from '../constants/index.js';

export const globalErrorHandler = (
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  const requestId = req.requestId || 'N/A';
  const tenantId = req.tenantId || 'N/A';

  if (err instanceof AppError) {
    logger.warn(`Operational Error [Req: ${requestId}] [Tenant: ${tenantId}]: ${err.message}`, {
      statusCode: err.statusCode,
      code: err.code,
      details: err.details,
    });

    ResponseFormatter.error(res, err.message, err.code, err.statusCode, err.details);
    return;
  }

  if (err instanceof SyntaxError && 'body' in err) {
    logger.warn(`Malformed JSON payload received [Req: ${requestId}] [Tenant: ${tenantId}]`);
    ResponseFormatter.error(
      res,
      'Invalid JSON syntax in request payload',
      ErrorCode.BAD_REQUEST,
      HttpStatusCode.BAD_REQUEST,
    );
    return;
  }

  logger.error(`Unhandled Exception [Req: ${requestId}] [Tenant: ${tenantId}]: ${err.message}`, {
    stack: err.stack,
  });

  ResponseFormatter.error(
    res,
    'An unexpected internal server error occurred',
    ErrorCode.INTERNAL_SERVER_ERROR,
    HttpStatusCode.INTERNAL_SERVER_ERROR,
  );
};
