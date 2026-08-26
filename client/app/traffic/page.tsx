'use client';

import { AppShell } from '@/layouts/AppShell';
import { UrbanMapWrapper } from '@/components/map/UrbanMapWrapper';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useTrafficStore } from '@/store/trafficStore';
import { trafficService } from '@/services/trafficService';
import { TrafficIncident, IncidentType, TrafficSeverity } from '@/types/traffic';
import { formatTimeAgo } from '@/utils/formatters';
import {
  AlertTriangle,
  Radio,
  Plus,
  Filter,
  MapPin,
  Clock,
  ShieldCheck,
  Building2,
  CheckCircle2,
  Send,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

export default function TrafficMonitorPage() {
  const {
    incidents,
    summary,
    selectedIncident,
    filterSeverity,
    filterType,
    setSelectedIncident,
    setFilterSeverity,
    setFilterType,
    addIncident,
  } = useTrafficStore();

  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // New incident report form state
  const [reportTitle, setReportTitle] = useState('');
  const [reportType, setReportType] = useState<IncidentType>('hazard');
  const [reportSeverity, setReportSeverity] = useState<TrafficSeverity>('moderate');
  const [reportRoad, setReportRoad] = useState('');
  const [reportDesc, setReportDesc] = useState('');

  // Filtered incidents logic
  const filteredIncidents = incidents.filter((inc) => {
    const matchesSeverity = filterSeverity === 'all' || inc.severity === filterSeverity;
    const matchesType = filterType === 'all' || inc.type === filterType;
    return matchesSeverity && matchesType;
  });

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTitle || !reportRoad) {
      toast.error('Please enter incident title and affected road.');
      return;
    }

    setIsSubmitting(true);
    try {
      const newIncident = await trafficService.reportIncident({
        title: reportTitle,
        type: reportType,
        severity: reportSeverity,
        affectedRoad: reportRoad,
        description: reportDesc || 'Reported by rider via mobile client.',
        location: { lat: 40.7380, lng: -73.9920 },
      });

      addIncident(newIncident);
      toast.success('Traffic Incident broadcasted to Socket.IO network!');
      setIsReportModalOpen(false);
      setReportTitle('');
      setReportRoad('');
      setReportDesc('');
    } catch {
      toast.error('Unable to broadcast incident report.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border/40 pb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="success" className="text-[11px] gap-1.5">
                <Radio className="h-3 w-3 text-emerald-400 animate-pulse" /> Realtime Socket Stream Active
              </Badge>
              <span className="text-xs text-muted-foreground font-mono">City: {summary?.city || 'New York City'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Realtime Traffic & Incident Monitor
            </h1>
            <p className="text-sm text-muted-foreground">
              Monitor active hazards, road closures, and cycling lane congestions across your city network.
            </p>
          </div>

          <Button
            onClick={() => setIsReportModalOpen(true)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold gap-2 shadow-md"
          >
            <Plus className="h-4 w-4" /> Report New Hazard
          </Button>
        </div>

        {/* INCIDENT FILTER TOOLBAR */}
        <Card className="border-border/60 shadow-xs bg-card p-4">
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-bold text-foreground flex items-center gap-1.5">
                <Filter className="h-4 w-4 text-emerald-500" /> Filter Hazards:
              </span>

              {/* Severity Filter */}
              <div className="flex items-center gap-1">
                {(['all', 'low', 'moderate', 'heavy', 'severe'] as const).map((sev) => (
                  <button
                    key={sev}
                    onClick={() => setFilterSeverity(sev)}
                    className={`px-2.5 py-1 rounded-lg uppercase font-bold text-[10px] transition-all ${
                      filterSeverity === sev
                        ? 'bg-emerald-500 text-white shadow-xs'
                        : 'bg-muted text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {sev}
                  </button>
                ))}
              </div>
            </div>

            <span className="text-xs text-muted-foreground font-medium">
              Showing <span className="font-bold text-foreground">{filteredIncidents.length}</span> of {incidents.length} incidents
            </span>
          </div>
        </Card>

        {/* SPLIT SCREEN WORKSPACE (Left: Feed, Right: Map) */}
        <div className="h-[calc(100vh-14rem)] flex flex-col lg:flex-row gap-6">
          {/* Left Column: Incidents List */}
          <div className="w-full lg:w-[420px] shrink-0 overflow-y-auto space-y-3 pr-1">
            {filteredIncidents.length === 0 ? (
              <Card className="p-8 text-center text-xs text-muted-foreground space-y-2">
                <CheckCircle2 className="h-8 w-8 text-emerald-500 mx-auto" />
                <p className="font-bold text-foreground text-sm">No Matching Traffic Incidents</p>
                <p>All monitored bike corridors are clear of hazards.</p>
              </Card>
            ) : (
              filteredIncidents.map((inc) => {
                const isSelected = selectedIncident?.id === inc.id;
                return (
                  <Card
                    key={inc.id}
                    onClick={() => setSelectedIncident(inc)}
                    className={`border-border/60 cursor-pointer transition-all ${
                      isSelected
                        ? 'border-emerald-500 ring-2 ring-emerald-500/30 bg-emerald-500/10'
                        : 'hover:border-border/90 bg-card shadow-xs'
                    }`}
                  >
                    <CardContent className="p-4 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-bold text-sm text-foreground flex items-center gap-1.5">
                          <AlertTriangle className={`h-4 w-4 ${inc.severity === 'severe' ? 'text-red-500' : 'text-amber-500'}`} />
                          {inc.title}
                        </span>
                        <Badge
                          variant={inc.severity === 'severe' ? 'destructive' : 'warning'}
                          className="text-[10px] uppercase font-bold"
                        >
                          {inc.severity}
                        </Badge>
                      </div>

                      <p className="text-xs text-muted-foreground leading-relaxed">{inc.description}</p>

                      <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-2 border-t border-border/40">
                        <span className="flex items-center gap-1 font-medium">
                          <MapPin className="h-3 w-3 text-emerald-500" /> {inc.affectedRoad}
                        </span>
                        <span className="flex items-center gap-1 font-mono">
                          +{inc.delayMinutes}m delay
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>

          {/* Right Column: Full Interactive Map */}
          <div className="flex-1 h-full min-h-[400px]">
            <UrbanMapWrapper
              origin={null}
              destination={null}
              routes={[]}
              incidents={filteredIncidents}
              interactive={true}
            />
          </div>
        </div>
      </div>

      {/* REPORT NEW HAZARD DIALOG MODAL */}
      <Dialog open={isReportModalOpen} onOpenChange={setIsReportModalOpen}>
        <DialogContent onClose={() => setIsReportModalOpen(false)}>
          <DialogHeader>
            <DialogTitle>Report Traffic Hazard or Road Closure</DialogTitle>
            <DialogDescription className="text-xs">
              Broadcast a real-time traffic update to all active riders in your tenant municipality.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleReportSubmit} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="title">Hazard Title *</Label>
              <Input
                id="title"
                placeholder="e.g. Debris on 5th Ave Bike Lane"
                value={reportTitle}
                onChange={(e) => setReportTitle(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="type">Incident Type</Label>
                <Select
                  options={[
                    { label: 'Hazard', value: 'hazard' },
                    { label: 'Congestion', value: 'congestion' },
                    { label: 'Road Closure', value: 'closure' },
                    { label: 'Construction', value: 'construction' },
                    { label: 'Accident', value: 'accident' },
                  ]}
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value as any)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="severity">Severity Level</Label>
                <Select
                  options={[
                    { label: 'Low', value: 'low' },
                    { label: 'Moderate', value: 'moderate' },
                    { label: 'Heavy', value: 'heavy' },
                    { label: 'Severe', value: 'severe' },
                  ]}
                  value={reportSeverity}
                  onChange={(e) => setReportSeverity(e.target.value as any)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="road">Affected Road / Street Name *</Label>
              <Input
                id="road"
                placeholder="e.g. 5th Avenue & W 23rd St"
                value={reportRoad}
                onChange={(e) => setReportRoad(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="desc">Description Details</Label>
              <textarea
                id="desc"
                rows={3}
                className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                placeholder="Provide details for approaching riders..."
                value={reportDesc}
                onChange={(e) => setReportDesc(e.target.value)}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsReportModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting} className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold gap-2">
                <Send className="h-4 w-4" /> Broadcast Incident
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
