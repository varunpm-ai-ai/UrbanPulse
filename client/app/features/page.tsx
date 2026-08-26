'use client';

import { MarketingNavbar } from '@/components/marketing/MarketingNavbar';
import { MarketingFooter } from '@/components/marketing/MarketingFooter';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Navigation,
  Building2,
  Radio,
  Bike,
  Shield,
  Layers,
  MapPin,
  TrendingUp,
  Sliders,
  Check,
  ArrowRight,
} from 'lucide-react';
import Link from 'next/link';
import { ROUTES } from '@/constants/routes';

export default function FeaturesPage() {
  const featureList = [
    {
      icon: Building2,
      title: 'Multi-Tenant Fleet Governance',
      color: 'text-emerald-500 bg-emerald-500/10',
      description:
        'Complete data isolation per organization. Define custom tenant subdomains, manage dispatcher access control, and track active riders per municipality.',
    },
    {
      icon: Radio,
      title: 'Realtime Socket.IO Incident Stream',
      color: 'text-cyan-500 bg-cyan-500/10',
      description:
        'Instant notifications for road closures, construction zones, and traffic congestion. Routes auto-recalculate live on rider handsets.',
    },
    {
      icon: Bike,
      title: 'Cycling Safety Scoring Index',
      color: 'text-emerald-500 bg-emerald-500/10',
      description:
        'Proprietary algorithm evaluating protected bike lane percentages, street lighting, intersection hazards, and traffic speeds for maximum safety.',
    },
    {
      icon: Sliders,
      title: 'Flexible Route Preferences',
      color: 'text-amber-500 bg-amber-500/10',
      description:
        'Choose between Fastest Direct, Balanced Commute, Dedicated Bike Friendly, or Waterfront Scenic options tailored for traditional or electric bikes.',
    },
    {
      icon: Layers,
      title: 'Dynamic Leaflet Map Overlays',
      color: 'text-purple-500 bg-purple-500/10',
      description:
        'Switch seamlessly between vector dark mode, high-res satellite, and outdoor topographic maps with elevation profile contours.',
    },
    {
      icon: Shield,
      title: 'JWT Interceptor Security & RBAC',
      color: 'text-blue-500 bg-blue-500/10',
      description:
        'Zero-trust API Gateway security with automatic refresh token rotation, session management, and granular role permissions (Admin, Dispatcher, Rider).',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <MarketingNavbar />

      <main className="flex-1 py-16">
        <div className="container mx-auto max-w-6xl px-4 sm:px-6 space-y-16">
          {/* Header */}
          <div className="text-center space-y-4 max-w-3xl mx-auto">
            <Badge variant="outline" className="text-xs uppercase tracking-wider text-emerald-500 font-semibold">
              Capabilities & Microservices
            </Badge>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
              Built for High-Scale Intelligent Transit
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Explore the full feature suite powering the UrbanPulse platform from API Gateway to Realtime Socket.IO broadcasts.
            </p>
          </div>

          {/* Feature Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featureList.map((feat, i) => {
              const Icon = feat.icon;
              return (
                <Card key={i} className="border-border/60 hover:border-border transition-all duration-300 shadow-sm hover:shadow-md">
                  <CardContent className="p-6 space-y-4">
                    <div className={`h-12 w-12 rounded-xl ${feat.color} flex items-center justify-center`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="text-xl font-bold">{feat.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{feat.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* CTA Box */}
          <div className="rounded-2xl bg-card border border-border p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
            <div className="space-y-2 text-center md:text-left">
              <h3 className="text-2xl font-bold">Ready to see UrbanPulse in action?</h3>
              <p className="text-sm text-muted-foreground">Test our route planning algorithms with real-time turn-by-turn guidance.</p>
            </div>
            <Link href={ROUTES.ROUTE_PLANNER}>
              <Button size="lg" className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold gap-2">
                Open Route Planner <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </main>

      <MarketingFooter />
    </div>
  );
}
