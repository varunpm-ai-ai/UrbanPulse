import { z } from 'zod';

export const routePlannerSchema = z.object({
  originName: z.string().min(2, 'Start location is required'),
  originLat: z.number(),
  originLng: z.number(),
  destinationName: z.string().min(2, 'Destination location is required'),
  destinationLat: z.number(),
  destinationLng: z.number(),
  preference: z.enum(['fastest', 'balanced', 'bike_friendly', 'scenic']),
  avoidHighways: z.boolean().default(true),
  avoidUnpaved: z.boolean().default(false),
  electricBike: z.boolean().default(false),
});

export type RoutePlannerFormData = z.infer<typeof routePlannerSchema>;
