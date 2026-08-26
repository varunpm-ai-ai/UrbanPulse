'use client';

import { MarketingNavbar } from '@/components/marketing/MarketingNavbar';
import { MarketingFooter } from '@/components/marketing/MarketingFooter';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Mail, Phone, MapPin, Send, MessageSquare } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    organization: '',
    message: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      toast.error('Please fill out all required fields.');
      return;
    }

    setSubmitted(true);
    toast.success('Thank you! Your message has been sent to our enterprise transit team.');
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <MarketingNavbar />

      <main className="flex-1 py-16">
        <div className="container mx-auto max-w-5xl px-4 sm:px-6 space-y-12">
          {/* Header */}
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <Badge variant="outline" className="text-xs uppercase tracking-wider text-emerald-500 font-semibold">
              Get in Touch
            </Badge>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
              Contact UrbanPulse Transit Team
            </h1>
            <p className="text-muted-foreground text-base">
              Have questions about deploying multi-tenant bike routing for your municipality or courier fleet? We are here to help.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Contact Information cards */}
            <div className="space-y-4">
              <Card className="border-border/60 p-6 space-y-3">
                <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                  <Mail className="h-5 w-5" />
                </div>
                <h3 className="font-bold text-base">Enterprise Sales</h3>
                <p className="text-xs text-muted-foreground">sales@urbanpulse.io</p>
                <p className="text-xs text-muted-foreground">+1 (800) 492-9018</p>
              </Card>

              <Card className="border-border/60 p-6 space-y-3">
                <div className="h-10 w-10 rounded-xl bg-cyan-500/10 text-cyan-500 flex items-center justify-center">
                  <MapPin className="h-5 w-5" />
                </div>
                <h3 className="font-bold text-base">Global HQ</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  500 Hudson Street, Suite 1200<br />
                  New York, NY 10014, USA
                </p>
              </Card>

              <Card className="border-border/60 p-6 space-y-3">
                <div className="h-10 w-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
                  <MessageSquare className="h-5 w-5" />
                </div>
                <h3 className="font-bold text-base">API Gateway Status</h3>
                <p className="text-xs text-muted-foreground">99.98% Uptime SLA Guaranteed</p>
              </Card>
            </div>

            {/* Contact Form */}
            <Card className="md:col-span-2 border-border/60 shadow-xl p-8 rounded-2xl bg-card">
              {submitted ? (
                <div className="py-12 text-center space-y-4">
                  <div className="h-16 w-16 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto">
                    <Send className="h-8 w-8" />
                  </div>
                  <h3 className="text-2xl font-bold">Message Received</h3>
                  <p className="text-sm text-muted-foreground max-w-md mx-auto">
                    Our transit solutions team will review your inquiry and get back to you at <span className="font-semibold text-foreground">{formData.email}</span> within 4 business hours.
                  </p>
                  <Button variant="outline" onClick={() => setSubmitted(false)}>
                    Send Another Message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Your Name *</Label>
                      <Input
                        id="name"
                        required
                        placeholder="Alex Rider"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Work Email *</Label>
                      <Input
                        id="email"
                        type="email"
                        required
                        placeholder="alex@transit.gov"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="org">Organization / Tenant Name</Label>
                    <Input
                      id="org"
                      placeholder="e.g. Metro Bike Logistics NYC"
                      value={formData.organization}
                      onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="msg">Message / Requirements *</Label>
                    <textarea
                      id="msg"
                      required
                      rows={5}
                      className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      placeholder="Describe your fleet size, operational city, or API Gateway routing requirements..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    />
                  </div>

                  <Button type="submit" size="lg" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold gap-2">
                    <Send className="h-4 w-4" /> Send Inquiry
                  </Button>
                </form>
              )}
            </Card>
          </div>
        </div>
      </main>

      <MarketingFooter />
    </div>
  );
}
