import { Request, Response } from 'express';
import { IUserService } from '../interfaces/services/user-service.interface.js';
import { ResponseFormatter } from '../utils/index.js';
import { HttpStatusCode } from '../constants/index.js';

export class UserController {
  constructor(private readonly userService: IUserService) {}

  public getProfile = async (req: Request, res: Response): Promise<void> => {
    const tenantContext = req.tenantContext!;
    const userId = req.user?.userId || 'usr_mock_101';

    const profile = await this.userService.getUserProfile(userId, tenantContext);

    ResponseFormatter.success(
      res,
      profile,
      'User profile fetched successfully',
      HttpStatusCode.OK,
    );
  };
}
