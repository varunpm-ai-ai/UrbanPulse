import { Request, Response } from 'express';
import { IRouteService } from '../interfaces/services/route-service.interface.js';
import { ResponseFormatter } from '../utils/index.js';
import { HttpStatusCode } from '../constants/index.js';

export class RouteController {
  constructor(private readonly routeService: IRouteService) {}

  public calculateRoute = async (req: Request, res: Response): Promise<void> => {
    const tenantContext = req.tenantContext!;
    const userId = req.user?.userId || 'usr_anonymous';

    const route = await this.routeService.calculateRoute(req.body, userId, tenantContext);

    ResponseFormatter.success(
      res,
      route,
      'Bike route calculated successfully',
      HttpStatusCode.CREATED,
    );
  };

  public getHistory = async (req: Request, res: Response): Promise<void> => {
    const tenantContext = req.tenantContext!;
    const userId = req.user?.userId || 'usr_mock_101';

    const history = await this.routeService.getRouteHistory(userId, tenantContext);

    ResponseFormatter.success(
      res,
      history,
      'Route history retrieved successfully',
      HttpStatusCode.OK,
    );
  };

  public getSaved = async (req: Request, res: Response): Promise<void> => {
    const tenantContext = req.tenantContext!;
    const userId = req.user?.userId || 'usr_mock_101';

    const saved = await this.routeService.getSavedRoutes(userId, tenantContext);

    ResponseFormatter.success(
      res,
      saved,
      'Saved routes retrieved successfully',
      HttpStatusCode.OK,
    );
  };
}
