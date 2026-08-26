import { BaseAppError } from './base.error';

export class AuthenticationError extends BaseAppError {
  constructor(message: string = 'Authentication failed. Valid JWT token required.', code: string = 'UNAUTHORIZED') {
    super(message, 401, code);
  }
}

export class UnauthorizedTenantError extends BaseAppError {
  constructor(message: string = 'Access denied: Tenant ID mismatch or missing tenant context.', code: string = 'FORBIDDEN_TENANT') {
    super(message, 403, code);
  }
}

export class SessionExpiredError extends BaseAppError {
  constructor(message: string = 'Socket session expired or invalidated.', code: string = 'SESSION_EXPIRED') {
    super(message, 401, code);
  }
}
