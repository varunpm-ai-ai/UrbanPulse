'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, RotateCcw, Home } from 'lucide-react';
import Link from 'next/link';
import { ROUTES } from '@/constants/routes';

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[UrbanPulse Error Boundary]:', error);
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground p-6 text-center">
      <div className="max-w-md space-y-6">
        <div className="h-20 w-20 rounded-3xl bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto shadow-xl ring-4 ring-amber-500/20">
          <AlertTriangle className="h-10 w-10 animate-bounce" />
        </div>

        <div className="space-y-2">
          <Badge variant="destructive" className="text-xs uppercase tracking-wider">
            System Error 500
          </Badge>
          <h1 className="text-3xl font-extrabold tracking-tight">Something Went Wrong</h1>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {error.message || 'An unexpected exception occurred in the UrbanPulse application runtime.'}
          </p>
        </div>

        <div className="flex items-center justify-center gap-3 pt-2">
          <Button onClick={() => reset()} className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl gap-2 shadow-md">
            <RotateCcw className="h-4 w-4" /> Try Again
          </Button>
          <Link href={ROUTES.DASHBOARD}>
            <Button variant="outline" className="rounded-xl font-medium">
              <Home className="h-4 w-4" /> Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
