'use client';

import { AppShell } from '@/layouts/AppShell';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useTrafficStore } from '@/store/trafficStore';
import { Bell, Radio, AlertTriangle, CheckCircle2, Trash2, Check } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

export default function NotificationsPage() {
  const { incidents } = useTrafficStore();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [cleared, setCleared] = useState(false);

  const handleMarkAllRead = () => {
    toast.success('All notifications marked as read.');
  };

  const handleClearAll = () => {
    setCleared(true);
    toast.success('Notification history cleared.');
  };

  return (
    <AppShell>
      <div className="space-y-6 max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border/40 pb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="success" className="text-[11px] gap-1.5">
                <Radio className="h-3 w-3 text-emerald-400 animate-pulse" /> Socket.IO Feed
              </Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">System & Traffic Notifications</h1>
            <p className="text-sm text-muted-foreground">
              Review real-time traffic broadcasts, tenant announcements, and route updates.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleMarkAllRead} className="text-xs gap-1.5">
              <Check className="h-3.5 w-3.5" /> Mark All as Read
            </Button>
            <Button variant="ghost" size="sm" onClick={handleClearAll} className="text-xs text-muted-foreground hover:text-destructive gap-1.5">
              <Trash2 className="h-3.5 w-3.5" /> Clear All
            </Button>
          </div>
        </div>

        {/* Notifications List */}
        <div className="space-y-3">
          {cleared || incidents.length === 0 ? (
            <Card className="p-12 text-center text-xs text-muted-foreground space-y-2">
              <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto" />
              <p className="font-bold text-foreground text-sm">No Unread Notifications</p>
              <p>You are up to date on all traffic hazards and system updates.</p>
            </Card>
          ) : (
            incidents.map((inc) => (
              <Card key={inc.id} className="border-border/60 shadow-xs bg-card hover:bg-muted/30 transition-colors">
                <CardContent className="p-4 flex items-start gap-4">
                  <div className="h-10 w-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0 mt-0.5">
                    <AlertTriangle className="h-5 w-5" />
                  </div>

                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-foreground">{inc.title}</span>
                      <Badge variant="warning" className="text-[10px] uppercase font-bold">
                        {inc.severity}
                      </Badge>
                    </div>

                    <p className="text-xs text-muted-foreground">{inc.description}</p>

                    <div className="text-[11px] text-muted-foreground font-mono pt-1">
                      Affected Road: {inc.affectedRoad} · Delay: +{inc.delayMinutes}m
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </AppShell>
  );
}
