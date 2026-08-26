import Link from 'next/link';
import { Navigation, Globe, Share2, MessageSquare, ShieldCheck, Bike, Radio, MapPin } from 'lucide-react';
import { ROUTES } from '@/constants/routes';

export function MarketingFooter() {
  return (
    <footer className="border-t border-border/50 bg-card text-card-foreground">
      <div className="container mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 lg:gap-12">
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-4">
            <Link href={ROUTES.HOME} className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md">
                <Navigation className="h-5 w-5 text-emerald-400" />
              </div>
              <span className="font-bold text-xl tracking-tight">
                Urban<span className="text-emerald-500">Pulse</span>
              </span>
            </Link>
            <p className="text-sm text-muted-foreground max-w-sm leading-relaxed">
              Enterprise-grade multi-tenant intelligent bike routing and realtime traffic intelligence platform. Built for modern cities, courier fleets, and smart transit networks.
            </p>
            <div className="flex items-center gap-4 text-muted-foreground pt-2">
              <Link href="#" className="hover:text-foreground transition-colors"><Globe className="h-5 w-5" /></Link>
              <Link href="#" className="hover:text-foreground transition-colors"><Share2 className="h-5 w-5" /></Link>
              <Link href="#" className="hover:text-foreground transition-colors"><MessageSquare className="h-5 w-5" /></Link>
            </div>
          </div>

          {/* Solution Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-foreground tracking-wider uppercase">Platform Services</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href={ROUTES.FEATURES} className="hover:text-foreground transition-colors">Intelligent Bike Routing</Link></li>
              <li><Link href={ROUTES.FEATURES} className="hover:text-foreground transition-colors">Realtime Socket.IO Telemetry</Link></li>
              <li><Link href={ROUTES.FEATURES} className="hover:text-foreground transition-colors">Multi-Tenant Isolation</Link></li>
              <li><Link href={ROUTES.FEATURES} className="hover:text-foreground transition-colors">Safety Scoring Engine</Link></li>
              <li><Link href={ROUTES.FEATURES} className="hover:text-foreground transition-colors">Incident Heatmaps</Link></li>
            </ul>
          </div>

          {/* Enterprise & Tenant */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-foreground tracking-wider uppercase">Tenants & Fleets</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href={ROUTES.REGISTER_TENANT} className="hover:text-foreground transition-colors">Register Tenant</Link></li>
              <li><Link href={ROUTES.LOGIN} className="hover:text-foreground transition-colors">Fleet Dispatcher Portal</Link></li>
              <li><Link href={ROUTES.PRICING} className="hover:text-foreground transition-colors">Enterprise Pricing</Link></li>
              <li><Link href={ROUTES.ABOUT} className="hover:text-foreground transition-colors">API Gateway Docs</Link></li>
            </ul>
          </div>

          {/* Company & Support */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-foreground tracking-wider uppercase">Company</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href={ROUTES.ABOUT} className="hover:text-foreground transition-colors">About UrbanPulse</Link></li>
              <li><Link href={ROUTES.CONTACT} className="hover:text-foreground transition-colors">Contact Sales</Link></li>
              <li><Link href={ROUTES.HELP} className="hover:text-foreground transition-colors">Support & Status</Link></li>
              <li><Link href="#" className="hover:text-foreground transition-colors">Privacy Policy</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 border-t border-border/40 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-muted-foreground gap-4">
          <p>&copy; {new Date().getFullYear()} UrbanPulse Inc. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-emerald-500" /> Multi-Tenant Gateway Secure</span>
            <span className="flex items-center gap-1.5"><Radio className="h-4 w-4 text-cyan-500 animate-pulse" /> Socket.IO Realtime Active</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
