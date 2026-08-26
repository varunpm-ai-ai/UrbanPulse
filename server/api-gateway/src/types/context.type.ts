export interface ITenantContext {
  tenantId: string;
  source: 'HEADER' | 'JWT' | 'QUERY' | 'DEFAULT';
}

export interface IUserContext {
  userId: string;
  email: string;
  role?: string;
  tenantId: string;
}

export interface IRequestContext {
  requestId: string;
  tenantContext: ITenantContext;
  user?: IUserContext;
}
