import { AppError } from './app.error.js';
import { HttpStatusCode, ErrorCode } from '../constants/index.js';

export class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized access', details?: unknown, code = ErrorCode.UNAUTHORIZED) {
    super(message, HttpStatusCode.UNAUTHORIZED, code, details);
  }
}
