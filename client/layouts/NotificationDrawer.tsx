'use client';

import { useUIStore } from '@/store/uiStore';
import { useTrafficStore } from '@/store/trafficStore';
import { Sheet } from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Radio, CheckCircle2, Clock, MapPin, X } from 'lucide-react';
import { formatTimeAgo } from '@/utils/formatters';

export function NotificationDrawer() {
  const { isNotificationDrawerOpen, setNotificationDrawerOpen } = useUIStore();
  const { incidents } = useTrafficStore();

  return (
    <Sheet
      open={isNotificationDrawerOpen}
      onOpenChange={setNotificationDrawerOpen}
      side="right"
      className="w-full sm:max-w-md"
    >
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-border/50">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <Radio className="h-4 w-4 animate-pulse" />
            </div>
            <div>
              <h3 className="font-bold text-base">Realtime Alerts</h3>
              <p className="text-xs text-muted-foreground">Socket.IO Broadcast Feed</p>
            </div>
          </div>
          <Badge variant="outline" className="text-xs border-emerald-500/30 text-emerald-500">
            {incidents.length} Active
          </Badge>
        </div>

        {/* Incidents List */}
        <div className="flex-1 overflow-y-auto py-4 space-y-3">
          {incidents.length === 0 ? (
            <div className="py-12 text-center text-xs text-muted-foreground space-y-2">
              <CheckCircle2 className="h-8 w-8 text-emerald-500 mx-auto" />
              <p className="font-semibold text-foreground">No Traffic Hazards Reported</p>
              <p>All cycling corridors in your city zone are clear.</p>
            </div>
          ) : (
            incidents.map((incident) => (
              <div
                key={incident.id}
                className="p-3.5 rounded-xl border border-border/50 bg-card hover:bg-muted/30 transition-colors space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-semibold text-xs text-foreground flex items-center gap-1.5">
                    <AlertTriangle className={`h-4 w-4 ${incident.severity === 'severe' ? 'text-red-500' : 'text-amber-500'}`} />
                    {incident.title}
                  </span>
                  <Badge
                    variant={incident.severity === 'severe' ? 'destructive' : 'warning'}
                    className="text-[10px] uppercase font-bold"
                  >
                    {incident.severity}
                  </Badge>
                </div>

                <p className="text-xs text-muted-foreground leading-relaxed">{incident.description}</p>

                <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-1 border-t border-border/40">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-emerald-500" /> {incident.affectedRoad}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" /> {formatTimeAgo(incident.reportedAt)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-border/50">
          <Button variant="outline" className="w-full text-xs" onClick={() => setNotificationDrawerOpen(false)}>
            Close Drawer
          </Button>
        </div>
      </div>
    </Sheet>
  );
}
