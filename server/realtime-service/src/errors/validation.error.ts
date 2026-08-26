import { BaseAppError } from './base.error';

export class ValidationError extends BaseAppError {
  public readonly details: any;

  constructor(message: string = 'Validation failed for event payload or request parameter.', details?: any, code: string = 'VALIDATION_ERROR') {
    super(message, 400, code);
    this.details = details;
  }
}

export class InvalidSubscriptionError extends BaseAppError {
  constructor(message: string = 'Invalid subscription channel requested.', code: string = 'INVALID_SUBSCRIPTION') {
    super(message, 400, code);
  }
}

export class RateLimitExceededError extends BaseAppError {
  constructor(message: string = 'Too many requests or events emitted. Rate limit exceeded.', code: string = 'RATE_LIMIT_EXCEEDED') {
    super(message, 429, code);
  }
}
