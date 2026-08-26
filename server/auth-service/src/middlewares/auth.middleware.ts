import { Request, Response, NextFunction } from 'express';
import { JwtUtils } from '../utils/jwt.js';
import { sessionRepository } from '../repositories/session.repository.js';
import { userRepository } from '../repositories/user.repository.js';
import { UnauthorizedError, ForbiddenError } from '../errors/AppError.js';
import { ErrorCode } from '../constants/http.js';
import { UserStatus } from '../interfaces/user.interface.js';

export const authenticate = async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError('Authentication token required', ErrorCode.UNAUTHORIZED);
    }

    const token = authHeader.split(' ')[1];
    const payload = JwtUtils.verifyAccessToken(token);

    // Verify Session validity
    const session = await sessionRepository.findBySessionId(payload.tenantId, payload.sessionId);
    if (!session || !session.isValid || session.expiresAt < new Date()) {
      throw new UnauthorizedError('Session has expired or been invalidated', ErrorCode.TOKEN_EXPIRED);
    }

    // Verify User account status
    const user = await userRepository.findById(payload.tenantId, payload.userId);
    if (!user || user.status !== UserStatus.ACTIVE) {
      throw new ForbiddenError('User account is suspended or inactive', ErrorCode.FORBIDDEN);
    }

    req.user = payload;
    next();
  } catch (error) {
    next(error);
  }
};
