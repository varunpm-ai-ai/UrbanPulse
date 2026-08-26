import { Request, Response, NextFunction } from 'express';
import { UserRole, ROLE_HIERARCHY } from '../constants/roles.js';
import { ForbiddenError, UnauthorizedError } from '../errors/AppError.js';
import { ErrorCode } from '../constants/http.js';

export const authorize = (allowedRoles: UserRole[], allowHigherHierarchy: boolean = true) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new UnauthorizedError('User authentication context missing', ErrorCode.UNAUTHORIZED));
    }

    const userRole = req.user.role;

    if (userRole === UserRole.SUPER_ADMIN) {
      return next(); // Super Admin bypasses all checks
    }

    if (allowedRoles.includes(userRole)) {
      return next();
    }

    if (allowHigherHierarchy) {
      const userLevel = ROLE_HIERARCHY[userRole] || 0;
      const minRequiredLevel = Math.min(...allowedRoles.map((role) => ROLE_HIERARCHY[role] || 100));

      if (userLevel >= minRequiredLevel) {
        return next();
      }
    }

    return next(new ForbiddenError('Insufficient permissions to perform this action', ErrorCode.FORBIDDEN));
  };
};
