export const APP_CONFIG = {
  appName: 'UrbanPulse',
  tagline: 'Intelligent Multi-Tenant Bike Routing & Realtime Urban Mobility',
  apiGatewayUrl: process.env.NEXT_PUBLIC_API_GATEWAY_URL || 'http://localhost:4000',
  socketUrl: process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:4000',
  defaultCenter: {
    lat: 12.9716,
    lng: 77.5946,
    name: 'Bangalore, India',
  },
  mapTileUrls: {
    light: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    dark: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    satellite: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    outdoors: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
  },
  mapAttribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
};
