import { AppError } from './app.error.js';
import { HttpStatusCode, ErrorCode } from '../constants/index.js';

export class BadRequestError extends AppError {
  constructor(message = 'Bad request', details?: unknown, code = ErrorCode.BAD_REQUEST) {
    super(message, HttpStatusCode.BAD_REQUEST, code, details);
  }
}
