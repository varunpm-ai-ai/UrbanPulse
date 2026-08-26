'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Navigation, Bike, ArrowLeft, Home, MapPin } from 'lucide-react';
import { ROUTES } from '@/constants/routes';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground p-6 text-center">
      <div className="max-w-md space-y-6">
        <div className="h-20 w-20 rounded-3xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto shadow-xl ring-4 ring-emerald-500/20">
          <Bike className="h-10 w-10 animate-pulse" />
        </div>

        <div className="space-y-2">
          <Badge variant="outline" className="text-xs uppercase tracking-wider text-emerald-500 border-emerald-500/30">
            Error 404
          </Badge>
          <h1 className="text-4xl font-extrabold tracking-tight">Off-Route Corridor</h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            The page or route segment you are trying to access does not exist or has been relocated by the city planning engine.
          </p>
        </div>

        <div className="flex items-center justify-center gap-3 pt-2">
          <Link href={ROUTES.DASHBOARD}>
            <Button size="lg" className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl gap-2 shadow-md">
              <Home className="h-4 w-4" /> Go to Dashboard
            </Button>
          </Link>
          <Link href={ROUTES.HOME}>
            <Button size="lg" variant="outline" className="rounded-xl font-medium">
              Back to Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
