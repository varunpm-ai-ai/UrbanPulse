import { Request, Response } from 'express';
import { IAuthService } from '../interfaces/services/auth-service.interface.js';
import { ResponseFormatter } from '../utils/index.js';
import { HttpStatusCode, HEADER_AUTHORIZATION } from '../constants/index.js';

export class AuthController {
  constructor(private readonly authService: IAuthService) {}

  public login = async (req: Request, res: Response): Promise<void> => {
    const tenantContext = req.tenantContext!;
    const result = await this.authService.login(req.body, tenantContext);

    ResponseFormatter.success(
      res,
      result,
      'User login successful',
      HttpStatusCode.OK,
    );
  };

  public register = async (req: Request, res: Response): Promise<void> => {
    const tenantContext = req.tenantContext!;
    const result = await this.authService.register(req.body, tenantContext);

    ResponseFormatter.success(
      res,
      result,
      'User registration successful',
      HttpStatusCode.CREATED,
    );
  };

  public logout = async (req: Request, res: Response): Promise<void> => {
    const tenantContext = req.tenantContext!;
    const userId = req.user?.userId || 'usr_unknown';
    const authHeader = req.headers[HEADER_AUTHORIZATION] || (req.headers.authorization as string) || '';
    const token = authHeader.replace('Bearer ', '');

    const result = await this.authService.logout(userId, token, tenantContext);

    ResponseFormatter.success(
      res,
      result,
      'User logout successful',
      HttpStatusCode.OK,
    );
  };
}
