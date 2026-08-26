import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { HEADER_REQUEST_ID } from '../constants/index.js';

export const requestIdMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  const existingRequestId = req.headers[HEADER_REQUEST_ID] as string;
  const requestId = existingRequestId || uuidv4();

  req.requestId = requestId;
  res.setHeader(HEADER_REQUEST_ID, requestId);
  next();
};
