import { AppError } from './app.error.js';
import { HttpStatusCode, ErrorCode } from '../constants/index.js';

export class InternalServerError extends AppError {
  constructor(message = 'Internal server error', details?: unknown) {
    super(message, HttpStatusCode.INTERNAL_SERVER_ERROR, ErrorCode.INTERNAL_SERVER_ERROR, details, false);
  }
}
