import { ITenantContext, IUserContext } from '../../types/index.js';

export interface ILoginCredentials {
  email: string;
  password?: string;
}

export interface IRegisterData {
  email: string;
  password?: string;
  fullName: string;
}

export interface IAuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface IAuthResult {
  user: IUserContext;
  tokens: IAuthTokens;
}

export interface IAuthService {
  login(credentials: ILoginCredentials, tenantContext: ITenantContext): Promise<IAuthResult>;
  register(data: IRegisterData, tenantContext: ITenantContext): Promise<IAuthResult>;
  logout(userId: string, token: string, tenantContext: ITenantContext): Promise<{ success: boolean }>;
  refreshToken(refreshToken: string, tenantContext: ITenantContext): Promise<IAuthTokens>;
  verifyJWT(token: string, tenantContext: ITenantContext): Promise<IUserContext>;
  getCurrentUser(userId: string, tenantContext: ITenantContext): Promise<IUserContext>;
}
