import { z } from 'zod';

export const updateUserProfileSchema = z.object({
  fullName: z.string().min(2).optional(),
  preferences: z
    .object({
      cyclingSpeed: z.enum(['slow', 'moderate', 'fast']).optional(),
      avoidHills: z.boolean().optional(),
      useBikeLanes: z.boolean().optional(),
    })
    .optional(),
});
