import { ITenantContext } from '../../types/index.js';

export interface IUserProfile {
  id: string;
  email: string;
  fullName: string;
  tenantId: string;
  preferences?: {
    cyclingSpeed?: string;
    avoidHills?: boolean;
    useBikeLanes?: boolean;
  };
  createdAt: string;
}

export interface IUserService {
  getUserProfile(userId: string, tenantContext: ITenantContext): Promise<IUserProfile>;
  updateUserProfile(userId: string, data: Partial<IUserProfile>, tenantContext: ITenantContext): Promise<IUserProfile>;
}
