'use client';

import { MarketingNavbar } from '@/components/marketing/MarketingNavbar';
import { MarketingFooter } from '@/components/marketing/MarketingFooter';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Navigation, Server, ShieldCheck, Cpu, Radio, MapPin, Award } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <MarketingNavbar />

      <main className="flex-1 py-16">
        <div className="container mx-auto max-w-5xl px-4 sm:px-6 space-y-12">
          {/* Header */}
          <div className="text-center space-y-4 max-w-3xl mx-auto">
            <Badge variant="outline" className="text-xs uppercase tracking-wider text-emerald-500 font-semibold">
              About UrbanPulse Platform
            </Badge>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
              Powering Intelligent & Sustainable Urban Micro-Mobility
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              UrbanPulse was designed from the ground up to solve complex bike routing challenges in dense urban environments using modern decoupled microservices.
            </p>
          </div>

          {/* Microservices Architecture Diagram Card */}
          <Card className="border-border/60 shadow-xl overflow-hidden rounded-2xl bg-card">
            <CardContent className="p-8 space-y-6">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                  <Server className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">Decoupled Microservice Architecture</h2>
                  <p className="text-xs text-muted-foreground">High scalability and zero single point of failure.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
                <div className="p-4 rounded-xl border border-border/50 bg-muted/40 space-y-2">
                  <Badge variant="info">API Gateway</Badge>
                  <h4 className="font-semibold text-sm">Unified Entrypoint</h4>
                  <p className="text-xs text-muted-foreground">Handles auth verification, rate limiting, and request routing.</p>
                </div>
                <div className="p-4 rounded-xl border border-border/50 bg-muted/40 space-y-2">
                  <Badge variant="success">Routing Service</Badge>
                  <h4 className="font-semibold text-sm">Cycling Engine</h4>
                  <p className="text-xs text-muted-foreground">Computes safety scores, elevation contours, and bike lane ratios.</p>
                </div>
                <div className="p-4 rounded-xl border border-border/50 bg-muted/40 space-y-2">
                  <Badge variant="warning">Realtime Service</Badge>
                  <h4 className="font-semibold text-sm">Socket.IO Server</h4>
                  <p className="text-xs text-muted-foreground">Pushes instantaneous traffic alerts and live rider coordinates.</p>
                </div>
                <div className="p-4 rounded-xl border border-border/50 bg-muted/40 space-y-2">
                  <Badge variant="secondary">Map Service</Badge>
                  <h4 className="font-semibold text-sm">Geospatial Tiles</h4>
                  <p className="text-xs text-muted-foreground">Provides geocoding, reverse lookups, and custom map layers.</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Mission & Impact */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
            <Card className="border-border/60 p-6 space-y-3">
              <div className="h-10 w-10 rounded-xl bg-cyan-500/10 text-cyan-500 flex items-center justify-center">
                <Award className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold">Green Urban Commuting</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                By optimizing bike routes to avoid heavy traffic and steep gradients, we help riders save energy and travel safely, encouraging sustainable micro-mobility over carbon-heavy transit.
              </p>
            </Card>

            <Card className="border-border/60 p-6 space-y-3">
              <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold">Enterprise Multi-Tenancy</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                City departments, private courier services, and bike-sharing operators can manage their independent fleets on isolated tenant workspaces with granular role-based permissions.
              </p>
            </Card>
          </div>
        </div>
      </main>

      <MarketingFooter />
    </div>
  );
}
