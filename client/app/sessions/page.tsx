'use client';

import { AppShell } from '@/layouts/AppShell';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MOCK_SESSIONS } from '@/constants/mock-data';
import { UserSession } from '@/types/user';
import { ShieldCheck, Laptop, Smartphone, Globe, Clock, Trash2, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

export default function ActiveSessionsPage() {
  const [sessions, setSessions] = useState<UserSession[]>(MOCK_SESSIONS);

  const handleRevokeSession = (sessionId: string) => {
    setSessions(sessions.filter((s) => s.id !== sessionId));
    toast.success('Session revoked successfully.');
  };

  const handleRevokeAllOther = () => {
    setSessions(sessions.filter((s) => s.isCurrent));
    toast.success('All other active sessions have been revoked.');
  };

  return (
    <AppShell>
      <div className="space-y-6 max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border/40 pb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="success" className="text-[11px] gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5" /> Session Governance
              </Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Active Login Sessions</h1>
            <p className="text-sm text-muted-foreground">
              Manage devices and locations currently logged into your UrbanPulse account.
            </p>
          </div>

          <Button
            variant="outline"
            onClick={handleRevokeAllOther}
            className="text-xs text-destructive hover:bg-destructive/10 border-destructive/30 font-semibold gap-2"
          >
            <ShieldAlert className="h-4 w-4" /> Revoke All Other Sessions
          </Button>
        </div>

        {/* Sessions List */}
        <div className="space-y-4">
          {sessions.map((sess) => (
            <Card key={sess.id} className="border-border/60 shadow-sm bg-card">
              <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="h-12 w-12 rounded-xl bg-muted/60 flex items-center justify-center text-foreground shrink-0">
                    {sess.deviceName.toLowerCase().includes('iphone') || sess.deviceName.toLowerCase().includes('mobile') ? (
                      <Smartphone className="h-6 w-6 text-cyan-500" />
                    ) : (
                      <Laptop className="h-6 w-6 text-emerald-500" />
                    )}
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-base text-foreground">{sess.deviceName}</h3>
                      {sess.isCurrent ? (
                        <Badge variant="success" className="text-[10px]">
                          Current Device
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-[10px]">
                          Active
                        </Badge>
                      )}
                    </div>

                    <p className="text-xs text-muted-foreground">
                      {sess.browser} · {sess.os}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground pt-1">
                      <span className="flex items-center gap-1 font-mono">
                        <Globe className="h-3.5 w-3.5 text-emerald-500" /> {sess.ipAddress}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" /> Last active {sess.lastActive}
                      </span>
                    </div>
                  </div>
                </div>

                {!sess.isCurrent && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRevokeSession(sess.id)}
                    className="text-xs text-muted-foreground hover:text-destructive gap-1.5 self-end sm:self-center"
                  >
                    <Trash2 className="h-4 w-4" /> Revoke Session
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
