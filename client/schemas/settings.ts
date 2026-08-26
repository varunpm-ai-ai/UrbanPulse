import { z } from 'zod';

export const userProfileSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
});

export const appPreferencesSchema = z.object({
  preferredRouteType: z.enum(['fastest', 'balanced', 'bike_friendly', 'scenic']),
  avoidHighways: z.boolean(),
  avoidHills: z.boolean(),
  voiceNavigation: z.boolean(),
  theme: z.enum(['light', 'dark', 'system']),
  mapStyle: z.enum(['vector', 'satellite', 'dark', 'light']),
  speedUnit: z.enum(['kmh', 'mph']),
});

export type UserProfileFormData = z.infer<typeof userProfileSchema>;
export type AppPreferencesFormData = z.infer<typeof appPreferencesSchema>;
