export type TenantPlan = 'free' | 'pro' | 'enterprise';

export interface TenantInfo {
  id: string;
  name: string;
  slug: string;
  domain?: string;
  logoUrl?: string;
  plan: TenantPlan;
  maxUsers: number;
  activeRidersCount: number;
  apiQuota: number;
  apiUsed: number;
  primaryCity: string;
  billingEmail: string;
  createdAt: string;
  features: {
    realtimeFleetTracking: boolean;
    customRoutingEngine: boolean;
    trafficHeatmaps: boolean;
    prioritySupport: boolean;
    customBranding: boolean;
  };
}
