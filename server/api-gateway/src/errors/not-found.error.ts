import { AppError } from './app.error.js';
import { HttpStatusCode, ErrorCode } from '../constants/index.js';

export class NotFoundError extends AppError {
  constructor(message = 'Resource not found', details?: unknown, code = ErrorCode.NOT_FOUND) {
    super(message, HttpStatusCode.NOT_FOUND, code, details);
  }
}
