import { IJwtPayload } from '../interfaces/token.interface.js';

declare global {
  namespace Express {
    interface Request {
      user?: IJwtPayload;
      requestId?: string;
    }
  }
}
