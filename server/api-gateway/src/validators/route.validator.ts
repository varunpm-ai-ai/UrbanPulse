import { z } from 'zod';

const coordinateSchema = z.object({
  latitude: z.number().min(-90).max(90, 'Latitude must be between -90 and 90'),
  longitude: z.number().min(-180).max(180, 'Longitude must be between -180 and 180'),
  address: z.string().optional(),
});

export const calculateRouteSchema = z.object({
  origin: coordinateSchema,
  destination: coordinateSchema,
  preferences: z
    .object({
      avoidTraffic: z.boolean().optional(),
      elevationPreference: z.enum(['flat', 'balanced', 'steep']).optional(),
      safetyPriority: z.enum(['high', 'medium', 'low']).optional(),
    })
    .optional(),
});

export const saveRouteParamSchema = z.object({
  routeId: z.string().min(1, 'Route ID is required'),
});
