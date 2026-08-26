import { HttpStatusCode, ErrorCode } from '../constants/http.js';

export class AppError extends Error {
  public readonly statusCode: HttpStatusCode;
  public readonly errorCode: ErrorCode;
  public readonly isOperational: boolean;

  constructor(
    message: string,
    statusCode: HttpStatusCode = HttpStatusCode.INTERNAL_SERVER_ERROR,
    errorCode: ErrorCode = ErrorCode.INTERNAL_SERVER_ERROR,
    isOperational: boolean = true
  ) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.isOperational = isOperational;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class BadRequestError extends AppError {
  constructor(message: string = 'Bad request', errorCode: ErrorCode = ErrorCode.BAD_REQUEST) {
    super(message, HttpStatusCode.BAD_REQUEST, errorCode);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = 'Unauthorized', errorCode: ErrorCode = ErrorCode.UNAUTHORIZED) {
    super(message, HttpStatusCode.UNAUTHORIZED, errorCode);
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string = 'Access denied', errorCode: ErrorCode = ErrorCode.FORBIDDEN) {
    super(message, HttpStatusCode.FORBIDDEN, errorCode);
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = 'Resource not found', errorCode: ErrorCode = ErrorCode.NOT_FOUND) {
    super(message, HttpStatusCode.NOT_FOUND, errorCode);
  }
}

export class ConflictError extends AppError {
  constructor(message: string = 'Resource conflict', errorCode: ErrorCode = ErrorCode.CONFLICT) {
    super(message, HttpStatusCode.CONFLICT, errorCode);
  }
}

export class TooManyRequestsError extends AppError {
  constructor(message: string = 'Too many requests', errorCode: ErrorCode = ErrorCode.TOO_MANY_REQUESTS) {
    super(message, HttpStatusCode.TOO_MANY_REQUESTS, errorCode);
  }
}
