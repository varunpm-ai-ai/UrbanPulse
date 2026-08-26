import { Request, Response, NextFunction } from 'express';
import { JwtUtil } from '../utils/jwt.util';
import { AuthenticationError } from '../errors/auth.error';

export interface AuthenticatedRequest extends Request {
  user?: ReturnType<typeof JwtUtil.verifyToken>;
}

export const authenticateHttp = (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AuthenticationError('Missing or malformed Authorization header. Expected Bearer token.');
    }

    const token = authHeader.split(' ')[1];
    const user = JwtUtil.verifyToken(token);
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};
