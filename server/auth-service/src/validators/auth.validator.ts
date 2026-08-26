import { z } from 'zod';
import { UserRole } from '../constants/roles.js';

export const passwordSchema = z
  .string()
  .min(12, 'Password must be at least 12 characters long')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one digit')
  .regex(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/, 'Password must contain at least one special character');

export const registerTenantSchema = z.object({
  body: z.object({
    tenantName: z.string().min(2, 'Tenant name must be at least 2 characters').max(100),
    tenantSlug: z
      .string()
      .min(2)
      .max(50)
      .regex(/^[a-z0-9-]+$/, 'Tenant slug can only contain lowercase letters, numbers, and hyphens'),
    logo: z.string().url('Invalid logo URL').optional(),
    adminName: z.string().min(2, 'Admin name must be at least 2 characters').max(100),
    adminEmail: z.string().email('Invalid email address'),
    adminPassword: passwordSchema,
  }),
});

export const loginSchema = z.object({
  body: z.object({
    tenantSlug: z.string().min(1, 'Tenant slug is required'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
    rememberMe: z.boolean().optional().default(false),
  }),
});

export const registerUserSchema = z.object({
  body: z.object({
    tenantId: z.string().min(1, 'Tenant ID is required'),
    name: z.string().min(2, 'User name must be at least 2 characters').max(100),
    email: z.string().email('Invalid email address'),
    password: passwordSchema,
    role: z.nativeEnum(UserRole).optional().default(UserRole.USER),
  }),
});

export const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: passwordSchema,
  }),
});

export const forgotPasswordSchema = z.object({
  body: z.object({
    tenantSlug: z.string().min(1, 'Tenant slug is required'),
    email: z.string().email('Invalid email address'),
  }),
});

export const resetPasswordSchema = z.object({
  body: z.object({
    token: z.string().min(1, 'Reset token is required'),
    newPassword: passwordSchema,
  }),
});

export const refreshTokenSchema = z.object({
  body: z.object({
    refreshToken: z.string().optional(),
  }),
});
