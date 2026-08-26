import { AppError } from './app.error.js';
import { HttpStatusCode, ErrorCode } from '../constants/index.js';

export class ForbiddenError extends AppError {
  constructor(message = 'Access forbidden', details?: unknown, code = ErrorCode.FORBIDDEN) {
    super(message, HttpStatusCode.FORBIDDEN, code, details);
  }
}
