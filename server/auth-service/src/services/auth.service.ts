import { v4 as uuidv4 } from 'uuid';
import { tenantRepository } from '../repositories/tenant.repository.js';
import { userRepository } from '../repositories/user.repository.js';
import { sessionRepository } from '../repositories/session.repository.js';
import { refreshTokenRepository } from '../repositories/refreshToken.repository.js';
import { passwordHistoryRepository } from '../repositories/passwordHistory.repository.js';
import { tokenRepository } from '../repositories/token.repository.js';
import { auditService } from './audit.service.js';
import { CryptoUtils } from '../utils/crypto.js';
import { JwtUtils } from '../utils/jwt.js';
import { env } from '../config/env.js';
import { UserRole } from '../constants/roles.js';
import { AuditAction } from '../constants/events.js';
import { TenantStatus, ITenantDocument } from '../interfaces/tenant.interface.js';
import { UserStatus, IUserDocument } from '../interfaces/user.interface.js';
import { ISessionDocument } from '../interfaces/session.interface.js';
import { IJwtPayload } from '../interfaces/token.interface.js';
import {
  BadRequestError,
  UnauthorizedError,
  NotFoundError,
  ConflictError,
  ForbiddenError,
} from '../errors/AppError.js';
import { ErrorCode } from '../constants/http.js';

export interface IRequestContext {
  ipAddress: string;
  userAgent: string;
  device?: string;
}

export interface IRegisterTenantInput {
  tenantName: string;
  tenantSlug: string;
  logo?: string;
  adminName: string;
  adminEmail: string;
  adminPassword: string;
}

export interface ILoginInput {
  tenantSlug: string;
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface IRegisterUserInput {
  tenantId: string;
  name: string;
  email: string;
  password: string;
  role?: UserRole;
}

export interface IAuthResult {
  user: IUserDocument;
  tenant: ITenantDocument;
  accessToken: string;
  refreshToken: string;
  session: ISessionDocument;
}

export class AuthService {
  /**
   * Enforces password security policy:
   * Min 12 chars, Uppercase, Lowercase, Number, Special Character.
   */
  public validatePasswordPolicy(password: string): void {
    if (password.length < 12) {
      throw new BadRequestError('Password must be at least 12 characters long');
    }
    if (!/[A-Z]/.test(password)) {
      throw new BadRequestError('Password must contain at least one uppercase letter');
    }
    if (!/[a-z]/.test(password)) {
      throw new BadRequestError('Password must contain at least one lowercase letter');
    }
    if (!/[0-9]/.test(password)) {
      throw new BadRequestError('Password must contain at least one digit');
    }
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      throw new BadRequestError('Password must contain at least one special character');
    }
  }

  /**
   * Registers a new Tenant and initializes its primary Tenant Admin user.
   */
  public async registerTenant(input: IRegisterTenantInput, ctx: IRequestContext): Promise<{ tenant: ITenantDocument; admin: IUserDocument }> {
    this.validatePasswordPolicy(input.adminPassword);

    const existingSlug = await tenantRepository.findBySlug(input.tenantSlug);
    if (existingSlug) {
      throw new ConflictError(`Tenant slug '${input.tenantSlug}' is already taken`);
    }

    const tenantId = `tenant_${uuidv4()}`;

    const tenant = await tenantRepository.create({
      tenantId,
      name: input.tenantName,
      slug: input.tenantSlug.toLowerCase(),
      logo: input.logo,
      status: TenantStatus.ACTIVE,
    });

    const passwordHash = await CryptoUtils.hashPassword(input.adminPassword);

    const admin = await userRepository.create({
      tenantId: tenant.tenantId,
      name: input.adminName,
      email: input.adminEmail.toLowerCase(),
      passwordHash,
      role: UserRole.TENANT_ADMIN,
      status: UserStatus.ACTIVE,
      emailVerified: true,
      failedLoginAttempts: 0,
    });

    await passwordHistoryRepository.add(tenant.tenantId, admin._id.toString(), passwordHash);

    await auditService.log({
      tenantId: tenant.tenantId,
      userId: admin._id.toString(),
      action: AuditAction.TENANT_CREATED,
      ipAddress: ctx.ipAddress,
      userAgent: ctx.userAgent,
      metadata: { tenantName: tenant.name, tenantSlug: tenant.slug },
    });

    return { tenant, admin };
  }

  /**
   * Tenant User Login with brute-force protection & account lockout.
   */
  public async login(input: ILoginInput, ctx: IRequestContext): Promise<IAuthResult> {
    const tenant = await tenantRepository.findBySlug(input.tenantSlug);
    if (!tenant) {
      throw new UnauthorizedError('Invalid tenant credentials', ErrorCode.INVALID_CREDENTIALS);
    }

    if (tenant.status !== TenantStatus.ACTIVE) {
      throw new ForbiddenError('Tenant account is inactive or suspended', ErrorCode.TENANT_INACTIVE);
    }

    const user = await userRepository.findByEmail(tenant.tenantId, input.email);
    if (!user) {
      throw new UnauthorizedError('Invalid email or password', ErrorCode.INVALID_CREDENTIALS);
    }

    // Check account lockout
    if (user.lockoutUntil && user.lockoutUntil > new Date()) {
      const minutesRemaining = Math.ceil((user.lockoutUntil.getTime() - Date.now()) / 60000);
      throw new ForbiddenError(
        `Account locked due to consecutive failed login attempts. Try again in ${minutesRemaining} minute(s).`,
        ErrorCode.ACCOUNT_LOCKED
      );
    }

    // Password comparison
    const isMatch = await CryptoUtils.comparePassword(input.password, user.passwordHash);

    if (!isMatch) {
      const updatedUser = await userRepository.incrementFailedAttempts(tenant.tenantId, user._id.toString());
      
      await auditService.log({
        tenantId: tenant.tenantId,
        userId: user._id.toString(),
        action: AuditAction.USER_LOGIN_FAILED,
        ipAddress: ctx.ipAddress,
        userAgent: ctx.userAgent,
      });

      if (updatedUser?.status === UserStatus.LOCKED) {
        await auditService.log({
          tenantId: tenant.tenantId,
          userId: user._id.toString(),
          action: AuditAction.ACCOUNT_LOCKED,
          ipAddress: ctx.ipAddress,
          userAgent: ctx.userAgent,
          metadata: { lockoutUntil: updatedUser.lockoutUntil },
        });
      }

      throw new UnauthorizedError('Invalid email or password', ErrorCode.INVALID_CREDENTIALS);
    }

    if (user.status !== UserStatus.ACTIVE) {
      throw new ForbiddenError('User account is disabled or locked', ErrorCode.FORBIDDEN);
    }

    // Reset failed login attempts on successful credentials match
    await userRepository.resetFailedAttemptsAndRecordLogin(tenant.tenantId, user._id.toString());

    // Create session
    const sessionId = `sess_${uuidv4()}`;
    const sessionDurationDays = input.rememberMe ? 30 : 1;
    const sessionExpiresAt = new Date(Date.now() + sessionDurationDays * 24 * 60 * 60 * 1000);

    const session = await sessionRepository.create({
      sessionId,
      userId: user._id.toString(),
      tenantId: tenant.tenantId,
      device: ctx.device || 'Unknown Device',
      ipAddress: ctx.ipAddress,
      userAgent: ctx.userAgent,
      isRememberMe: !!input.rememberMe,
      isValid: true,
      loginTime: new Date(),
      lastActiveAt: new Date(),
      expiresAt: sessionExpiresAt,
    });

    const jwtPayload: IJwtPayload = {
      userId: user._id.toString(),
      tenantId: tenant.tenantId,
      role: user.role,
      sessionId: session.sessionId,
    };

    const accessToken = JwtUtils.generateAccessToken(jwtPayload);
    const refreshTokenRaw = JwtUtils.generateRefreshToken(jwtPayload);
    const refreshTokenHash = CryptoUtils.hashToken(refreshTokenRaw);
    const tokenId = `tok_${uuidv4()}`;

    await refreshTokenRepository.create({
      tokenId,
      sessionId: session.sessionId,
      userId: user._id.toString(),
      tenantId: tenant.tenantId,
      tokenHash: refreshTokenHash,
      isRevoked: false,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    await auditService.log({
      tenantId: tenant.tenantId,
      userId: user._id.toString(),
      action: AuditAction.USER_LOGIN_SUCCESS,
      ipAddress: ctx.ipAddress,
      userAgent: ctx.userAgent,
      metadata: { sessionId: session.sessionId },
    });

    return { user, tenant, accessToken, refreshToken: refreshTokenRaw, session };
  }

  /**
   * Registers a user under an existing tenant.
   */
  public async registerUser(input: IRegisterUserInput, ctx: IRequestContext): Promise<IUserDocument> {
    this.validatePasswordPolicy(input.password);

    const tenant = await tenantRepository.findByTenantId(input.tenantId);
    if (!tenant || tenant.status !== TenantStatus.ACTIVE) {
      throw new BadRequestError('Invalid or inactive tenant');
    }

    const existingUser = await userRepository.findByEmail(input.tenantId, input.email);
    if (existingUser) {
      throw new ConflictError(`User with email '${input.email}' already exists in this tenant`);
    }

    const passwordHash = await CryptoUtils.hashPassword(input.password);

    const user = await userRepository.create({
      tenantId: input.tenantId,
      name: input.name,
      email: input.email.toLowerCase(),
      passwordHash,
      role: input.role || UserRole.USER,
      status: UserStatus.ACTIVE,
      emailVerified: false,
      failedLoginAttempts: 0,
    });

    await passwordHistoryRepository.add(input.tenantId, user._id.toString(), passwordHash);

    await auditService.log({
      tenantId: input.tenantId,
      userId: user._id.toString(),
      action: AuditAction.USER_REGISTERED,
      ipAddress: ctx.ipAddress,
      userAgent: ctx.userAgent,
      metadata: { role: user.role },
    });

    return user;
  }

  /**
   * Rotates Refresh Tokens & generates a new Access Token.
   * Includes Token Reuse Detection Architecture for security breach mitigation.
   */
  public async refreshTokens(rawRefreshToken: string, ctx: IRequestContext): Promise<{ accessToken: string; refreshToken: string }> {
    JwtUtils.verifyRefreshToken(rawRefreshToken);
    const tokenHash = CryptoUtils.hashToken(rawRefreshToken);

    const tokenRecord = await refreshTokenRepository.findByTokenHash(tokenHash);

    if (!tokenRecord) {
      throw new UnauthorizedError('Invalid refresh token', ErrorCode.TOKEN_INVALID);
    }

    // TOKEN REUSE DETECTION
    if (tokenRecord.isRevoked) {
      await sessionRepository.invalidateSession(tokenRecord.tenantId, tokenRecord.sessionId);
      await refreshTokenRepository.revokeAllSessionTokens(tokenRecord.sessionId);

      await auditService.log({
        tenantId: tokenRecord.tenantId,
        userId: tokenRecord.userId,
        action: AuditAction.TOKEN_REFRESH_REUSE_DETECTED,
        ipAddress: ctx.ipAddress,
        userAgent: ctx.userAgent,
        metadata: { attemptedTokenId: tokenRecord.tokenId, sessionId: tokenRecord.sessionId },
      });

      throw new UnauthorizedError('Revoked refresh token presented. Security reuse alert triggered. Session terminated.', ErrorCode.TOKEN_REUSED);
    }

    const session = await sessionRepository.findBySessionId(tokenRecord.tenantId, tokenRecord.sessionId);
    if (!session || !session.isValid || session.expiresAt < new Date()) {
      throw new UnauthorizedError('Session has expired or is invalid', ErrorCode.TOKEN_EXPIRED);
    }

    const user = await userRepository.findById(tokenRecord.tenantId, tokenRecord.userId);
    if (!user || user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedError('User account is inactive', ErrorCode.UNAUTHORIZED);
    }

    const newTokenId = `tok_${uuidv4()}`;
    const newPayload: IJwtPayload = {
      userId: user._id.toString(),
      tenantId: tokenRecord.tenantId,
      role: user.role,
      sessionId: session.sessionId,
    };

    const newAccessToken = JwtUtils.generateAccessToken(newPayload);
    const newRefreshTokenRaw = JwtUtils.generateRefreshToken(newPayload);
    const newRefreshTokenHash = CryptoUtils.hashToken(newRefreshTokenRaw);

    // Revoke old refresh token and link replacement
    await refreshTokenRepository.revokeToken(tokenRecord.tokenId, newTokenId);

    // Save rotated refresh token
    await refreshTokenRepository.create({
      tokenId: newTokenId,
      sessionId: session.sessionId,
      userId: user._id.toString(),
      tenantId: tokenRecord.tenantId,
      tokenHash: newRefreshTokenHash,
      isRevoked: false,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    await sessionRepository.updateLastActive(session.sessionId);

    await auditService.log({
      tenantId: tokenRecord.tenantId,
      userId: user._id.toString(),
      action: AuditAction.TOKEN_REFRESH_SUCCESS,
      ipAddress: ctx.ipAddress,
      userAgent: ctx.userAgent,
    });

    return { accessToken: newAccessToken, refreshToken: newRefreshTokenRaw };
  }

  /**
   * Invalidates session & revokes current refresh token.
   */
  public async logout(rawRefreshToken: string, ctx: IRequestContext): Promise<void> {
    try {
      JwtUtils.verifyRefreshToken(rawRefreshToken);
      const tokenHash = CryptoUtils.hashToken(rawRefreshToken);

      const tokenRecord = await refreshTokenRepository.findByTokenHash(tokenHash);
      if (tokenRecord) {
        await refreshTokenRepository.revokeToken(tokenRecord.tokenId);
        await sessionRepository.invalidateSession(tokenRecord.tenantId, tokenRecord.sessionId);

        await auditService.log({
          tenantId: tokenRecord.tenantId,
          userId: tokenRecord.userId,
          action: AuditAction.USER_LOGOUT,
          ipAddress: ctx.ipAddress,
          userAgent: ctx.userAgent,
        });
      }
    } catch {
      // Logout gracefully succeeds even if token was already expired
    }
  }

  /**
   * Changes user password, checks password history limit to prevent reuse, and revokes all active sessions.
   */
  public async changePassword(
    tenantId: string,
    userId: string,
    currentPass: string,
    newPass: string,
    ctx: IRequestContext
  ): Promise<void> {
    this.validatePasswordPolicy(newPass);

    const user = await userRepository.findById(tenantId, userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    const isMatch = await CryptoUtils.comparePassword(currentPass, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedError('Current password is incorrect', ErrorCode.INVALID_CREDENTIALS);
    }

    // Password Reuse Check against last N passwords
    const history = await passwordHistoryRepository.getRecentPasswords(tenantId, userId, env.PASSWORD_HISTORY_LIMIT);
    for (const entry of history) {
      const reused = await CryptoUtils.comparePassword(newPass, entry.passwordHash);
      if (reused) {
        throw new BadRequestError(`Cannot reuse any of your last ${env.PASSWORD_HISTORY_LIMIT} passwords`);
      }
    }

    const newPasswordHash = await CryptoUtils.hashPassword(newPass);
    await userRepository.updatePassword(tenantId, userId, newPasswordHash);
    await passwordHistoryRepository.add(tenantId, userId, newPasswordHash);

    // Invalidate all active sessions across devices
    await sessionRepository.invalidateAllUserSessions(tenantId, userId);
    await refreshTokenRepository.revokeAllUserTokens(tenantId, userId);

    await auditService.log({
      tenantId,
      userId,
      action: AuditAction.PASSWORD_CHANGE_SUCCESS,
      ipAddress: ctx.ipAddress,
      userAgent: ctx.userAgent,
    });
  }

  /**
   * Initiates forgot password flow by creating a hashed single-use token.
   */
  public async forgotPassword(tenantSlug: string, email: string, ctx: IRequestContext): Promise<string | null> {
    const tenant = await tenantRepository.findBySlug(tenantSlug);
    if (!tenant) return null; // Avoid leaking user existence

    const user = await userRepository.findByEmail(tenant.tenantId, email);
    if (!user) return null;

    const rawToken = CryptoUtils.generateRandomToken(32);
    const tokenHash = CryptoUtils.hashToken(rawToken);
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

    await tokenRepository.createPasswordResetToken(tenant.tenantId, user._id.toString(), tokenHash, expiresAt);

    await auditService.log({
      tenantId: tenant.tenantId,
      userId: user._id.toString(),
      action: AuditAction.PASSWORD_RESET_REQUESTED,
      ipAddress: ctx.ipAddress,
      userAgent: ctx.userAgent,
    });

    return rawToken;
  }

  /**
   * Resets password using valid reset token and invalidates all active sessions.
   */
  public async resetPassword(rawToken: string, newPass: string, ctx: IRequestContext): Promise<void> {
    this.validatePasswordPolicy(newPass);

    const tokenHash = CryptoUtils.hashToken(rawToken);
    const resetRecord = await tokenRepository.findPasswordResetToken(tokenHash);

    if (!resetRecord) {
      throw new BadRequestError('Invalid or expired password reset token');
    }

    // Password Reuse Check
    const history = await passwordHistoryRepository.getRecentPasswords(
      resetRecord.tenantId,
      resetRecord.userId,
      env.PASSWORD_HISTORY_LIMIT
    );
    for (const entry of history) {
      const reused = await CryptoUtils.comparePassword(newPass, entry.passwordHash);
      if (reused) {
        throw new BadRequestError(`Cannot reuse any of your last ${env.PASSWORD_HISTORY_LIMIT} passwords`);
      }
    }

    const newPasswordHash = await CryptoUtils.hashPassword(newPass);
    await userRepository.updatePassword(resetRecord.tenantId, resetRecord.userId, newPasswordHash);
    await passwordHistoryRepository.add(resetRecord.tenantId, resetRecord.userId, newPasswordHash);

    await tokenRepository.markPasswordResetTokenUsed(tokenHash);

    // Invalidate all active sessions for user security
    await sessionRepository.invalidateAllUserSessions(resetRecord.tenantId, resetRecord.userId);
    await refreshTokenRepository.revokeAllUserTokens(resetRecord.tenantId, resetRecord.userId);

    await auditService.log({
      tenantId: resetRecord.tenantId,
      userId: resetRecord.userId,
      action: AuditAction.PASSWORD_RESET_SUCCESS,
      ipAddress: ctx.ipAddress,
      userAgent: ctx.userAgent,
    });
  }
}

export const authService = new AuthService();
