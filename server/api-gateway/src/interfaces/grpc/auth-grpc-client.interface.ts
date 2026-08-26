export interface IAuthGrpcClient {
  validateToken(request: { token: string; tenantId: string }): Promise<{ isValid: boolean; userId: string; email: string; role: string }>;
  authenticateUser(request: { email: string; passwordHash: string; tenantId: string }): Promise<{ userId: string; token: string }>;
}
