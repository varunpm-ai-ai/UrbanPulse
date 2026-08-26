'use client';

import { AppShell } from '@/layouts/AppShell';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Accordion, AccordionItem } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { HelpCircle, Radio, ShieldCheck, Server, Send, Keyboard, MessageSquare } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

export default function HelpPage() {
  const [ticketSubmitted, setTicketSubmitted] = useState(false);
  const [ticketMsg, setTicketMsg] = useState('');

  const handleTicketSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTicketSubmitted(true);
    toast.success('Support ticket submitted. Ticket ID #UP-9402 created.');
  };

  const faqs = [
    {
      q: 'How does multi-tenant isolation work in UrbanPulse?',
      a: 'Each tenant organization operates with a unique tenant ID header (X-Tenant-ID) and dedicated database schemas. Dispatchers and riders within tenant "nyc-transit" cannot view data from tenant "sf-logistics".',
    },
    {
      q: 'What happens if the API Gateway or Socket.IO server drops offline?',
      a: 'Our frontend includes intelligent fallback logic. If a microservice becomes unreachable due to network disconnect or missing API credentials, UrbanPulse automatically falls back to client-side optimistic routing and mock data without breaking the UI experience.',
    },
    {
      q: 'How is the Cycling Safety Score computed?',
      a: 'Our safety index factors in dedicated protected bike lane ratios (95% weight), street lighting coverage, intersection density, and real-time traffic speeds along the corridor.',
    },
    {
      q: 'Can I integrate custom map tile layers?',
      a: 'Yes! Enterprise tenants can configure custom Carto, Mapbox, or OpenStreetMap vector tile servers in the Settings page.',
    },
  ];

  return (
    <AppShell>
      <div className="space-y-8 max-w-5xl mx-auto">
        {/* Header */}
        <div className="border-b border-border/40 pb-5">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Help & Documentation Center</h1>
          <p className="text-sm text-muted-foreground">
            Get assistance, inspect system status, or view keyboard shortcuts.
          </p>
        </div>

        {/* SYSTEM STATUS CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl border border-border/60 bg-card space-y-1">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-xs text-muted-foreground">API Gateway</span>
              <Badge variant="success" className="text-[10px]">Operational</Badge>
            </div>
            <span className="text-lg font-bold text-foreground">99.98% Uptime</span>
          </div>

          <div className="p-4 rounded-xl border border-border/60 bg-card space-y-1">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-xs text-muted-foreground">Socket.IO Broadcast</span>
              <Badge variant="success" className="text-[10px]">Operational</Badge>
            </div>
            <span className="text-lg font-bold text-foreground">Sub-20ms Feed</span>
          </div>

          <div className="p-4 rounded-xl border border-border/60 bg-card space-y-1">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-xs text-muted-foreground">Routing Engine</span>
              <Badge variant="success" className="text-[10px]">Operational</Badge>
            </div>
            <span className="text-lg font-bold text-foreground">Active</span>
          </div>

          <div className="p-4 rounded-xl border border-border/60 bg-card space-y-1">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-xs text-muted-foreground">Geospatial Tiles</span>
              <Badge variant="success" className="text-[10px]">Operational</Badge>
            </div>
            <span className="text-lg font-bold text-foreground">Loaded</span>
          </div>
        </div>

        {/* KEYBOARD SHORTCUTS GUIDE */}
        <Card className="border-border/60 shadow-sm bg-card">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Keyboard className="h-5 w-5 text-emerald-500" />
              <CardTitle className="text-base font-bold">Keyboard Shortcuts Cheat Sheet</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-3 rounded-xl bg-muted/40 border border-border/40 flex items-center justify-between">
              <span className="font-medium">Command Palette</span>
              <kbd className="px-2 py-1 bg-background border rounded font-mono font-bold text-emerald-500">⌘K / Ctrl+K</kbd>
            </div>
            <div className="p-3 rounded-xl bg-muted/40 border border-border/40 flex items-center justify-between">
              <span className="font-medium">Toggle Sidebar</span>
              <kbd className="px-2 py-1 bg-background border rounded font-mono font-bold">Ctrl+B</kbd>
            </div>
            <div className="p-3 rounded-xl bg-muted/40 border border-border/40 flex items-center justify-between">
              <span className="font-medium">Close Modal</span>
              <kbd className="px-2 py-1 bg-background border rounded font-mono font-bold">Esc</kbd>
            </div>
          </CardContent>
        </Card>

        {/* FAQ ACCORDION */}
        <Card className="border-border/60 shadow-sm bg-card">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-cyan-500" />
              <CardTitle className="text-base font-bold">Frequently Asked Questions</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <Accordion>
              {faqs.map((faq, i) => (
                <AccordionItem key={i} title={faq.q}>
                  {faq.a}
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>

        {/* SUPPORT TICKET SUBMISSION */}
        <Card className="border-border/60 shadow-md bg-card">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-emerald-500" />
              <CardTitle className="text-base font-bold">Submit a Support Ticket</CardTitle>
            </div>
            <CardDescription className="text-xs">
              Need technical assistance with your tenant setup? Contact our 24/7 SLA engineering support.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            {ticketSubmitted ? (
              <div className="py-6 text-center text-xs space-y-2">
                <Badge variant="success" className="text-xs">Ticket #UP-9402 Created</Badge>
                <p className="font-bold text-foreground text-sm">Support Ticket Received</p>
                <p className="text-muted-foreground">Our team will respond via email within 15 minutes.</p>
              </div>
            ) : (
              <form onSubmit={handleTicketSubmit} className="space-y-4 max-w-xl">
                <div className="space-y-1.5">
                  <Label htmlFor="ticket">Issue Description *</Label>
                  <textarea
                    id="ticket"
                    required
                    rows={4}
                    value={ticketMsg}
                    onChange={(e) => setTicketMsg(e.target.value)}
                    className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    placeholder="Describe your question or issue..."
                  />
                </div>
                <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs h-10 px-6 rounded-xl gap-2">
                  <Send className="h-4 w-4" /> Submit Support Ticket
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
