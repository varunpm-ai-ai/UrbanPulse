import { Router, Request, Response } from 'express';
import { asyncHandler } from '../utils/index.js';

export const createMapRouter = (): Router => {
  const router = Router();

  // Forward Geocoding Endpoint
  router.get(
    '/geocode',
    asyncHandler(async (req: Request, res: Response) => {
      const query = (req.query.q as string) || '';
      if (!query.trim()) {
        return res.json([]);
      }

      try {
        // Forward request to Python Map Service if running
        const response = await fetch(`http://localhost:8000/geocode/forward?query=${encodeURIComponent(query)}`);
        if (response.ok) {
          const data = await response.json();
          if (data && data.data) {
            return res.json(data.data);
          }
        }
      } catch (err) {
        // Fallback to local Bangalore geocoder if upstream map-service is syncing graph
      }

      const qLower = query.toLowerCase();
      const bangaloreLocations = [
        {
          lat: 13.0358,
          lng: 77.5970,
          name: 'Hebbal, Bangalore',
          address: 'Hebbal Flyover, NH 44, Bengaluru, Karnataka 560024',
        },
        {
          lat: 12.9716,
          lng: 77.5946,
          name: 'MG Road Metro Station',
          address: 'MG Road, Shanthala Nagar, Ashok Nagar, Bengaluru, Karnataka 560001',
        },
        {
          lat: 12.9352,
          lng: 77.6245,
          name: 'Koramangala 5th Block',
          address: 'Koramangala 5th Block, Bengaluru, Karnataka 560095',
        },
        {
          lat: 12.9784,
          lng: 77.6408,
          name: 'Indiranagar 100ft Road',
          address: '100 Feet Rd, HAL 2nd Stage, Indiranagar, Bengaluru, Karnataka 560038',
        },
        {
          lat: 12.9141,
          lng: 77.6411,
          name: 'HSR Layout Sector 1',
          address: 'HSR Layout, Bengaluru, Karnataka 560102',
        },
      ];

      const matches = bangaloreLocations.filter(
        (loc) => loc.name.toLowerCase().includes(qLower) || loc.address.toLowerCase().includes(qLower)
      );

      return res.json(matches.length > 0 ? matches : [
        {
          lat: 13.0358,
          lng: 77.5970,
          name: `${query}, Bangalore`,
          address: `${query}, Bengaluru, Karnataka, India`,
        }
      ]);
    })
  );

  // Reverse Geocoding Endpoint
  router.get(
    '/reverse',
    asyncHandler(async (req: Request, res: Response) => {
      const lat = parseFloat(req.query.lat as string) || 12.9716;
      const lng = parseFloat(req.query.lng as string) || 77.5946;

      try {
        const response = await fetch(`http://localhost:8000/geocode/reverse?lat=${lat}&lng=${lng}`);
        if (response.ok) {
          const data = await response.json();
          if (data && data.data) {
            return res.json(data.data);
          }
        }
      } catch (err) {
        // Fallback
      }

      return res.json({
        lat,
        lng,
        name: 'Selected Location (Bangalore)',
        address: `${lat.toFixed(4)}, ${lng.toFixed(4)}, Bengaluru, Karnataka, India`,
      });
    })
  );

  return router;
};
