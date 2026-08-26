import { Router, Request, Response } from 'express';
import { asyncHandler } from '../utils/index.js';

export const createTrafficRouter = (): Router => {
  const router = Router();

  router.get(
    '/incidents',
    asyncHandler(async (_req: Request, res: Response) => {
      try {
        const response = await fetch('http://localhost:8000/incidents');
        if (response.ok) {
          const data = await response.json();
          if (data && data.data) {
            return res.json(data.data);
          }
        }
      } catch (err) {
        // Fallback
      }

      return res.json([
        {
          id: 'inc-blr-101',
          type: 'construction',
          title: 'Bellary Road Metro Construction',
          description: 'Lane diversion near Hebbal Flyover cycle lane due to Namma Metro work.',
          severity: 'moderate',
          location: { lat: 13.0320, lng: 77.5965 },
          affectedRoad: 'Bellary Road Southbound',
          delayMinutes: 4,
          reportedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          estimatedResolution: 'Underway',
          affectsBikes: true,
        },
        {
          id: 'inc-blr-102',
          type: 'congestion',
          title: 'High Peak Hour Cycling Volume',
          description: 'Heavy commuter bike traffic along Outer Ring Road Koramangala corridor.',
          severity: 'low',
          location: { lat: 12.9352, lng: 77.6245 },
          affectedRoad: 'Outer Ring Road (Koramangala)',
          delayMinutes: 2,
          reportedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          estimatedResolution: 'Ongoing Peak',
          affectsBikes: true,
        },
      ]);
    })
  );

  router.get(
    '/summary',
    asyncHandler(async (_req: Request, res: Response) => {
      return res.json({
        city: 'Bangalore, India',
        overallStatus: 'normal',
        activeIncidentsCount: 2,
        averageSpeedKmh: 18.5,
        roadClosuresCount: 0,
        topIncidents: [
          {
            id: 'inc-blr-101',
            type: 'construction',
            title: 'Bellary Road Metro Construction',
            description: 'Lane diversion near Hebbal Flyover cycle lane due to Namma Metro work.',
            severity: 'moderate',
            location: { lat: 13.0320, lng: 77.5965 },
            affectedRoad: 'Bellary Road Southbound',
            delayMinutes: 4,
            reportedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            estimatedResolution: 'Underway',
            affectsBikes: true,
          },
        ],
        updatedAt: new Date().toISOString(),
      });
    })
  );

  router.post(
    '/report',
    asyncHandler(async (req: Request, res: Response) => {
      const incident = req.body || {};
      return res.json({
        id: `inc-blr-${Date.now()}`,
        type: incident.type || 'hazard',
        title: incident.title || 'User Reported Incident',
        description: incident.description || 'Reported via bike client',
        severity: incident.severity || 'moderate',
        location: incident.location || { lat: 12.9716, lng: 77.5946 },
        affectedRoad: incident.affectedRoad || 'Bangalore City Road',
        delayMinutes: incident.delayMinutes || 3,
        reportedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        estimatedResolution: 'Under Inspection',
        affectsBikes: true,
      });
    })
  );

  return router;
};
