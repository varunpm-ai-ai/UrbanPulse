import { AppError } from './app.error.js';
import { HttpStatusCode, ErrorCode } from '../constants/index.js';

export class ValidationError extends AppError {
  constructor(message = 'Validation failed', details?: unknown) {
    super(message, HttpStatusCode.BAD_REQUEST, ErrorCode.VALIDATION_ERROR, details);
  }
}
