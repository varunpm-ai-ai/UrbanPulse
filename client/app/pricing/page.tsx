'use client';

import { MarketingNavbar } from '@/components/marketing/MarketingNavbar';
import { MarketingFooter } from '@/components/marketing/MarketingFooter';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Check, ArrowRight, Sparkles, Building2, Zap } from 'lucide-react';
import Link from 'next/link';
import { ROUTES } from '@/constants/routes';
import { useState } from 'react';

export default function PricingPage() {
  const [annualBilling, setAnnualBilling] = useState(true);

  const plans = [
    {
      name: 'Starter Fleet',
      badge: 'Free Tier',
      priceMonthly: 0,
      priceAnnual: 0,
      description: 'Ideal for local bike collectives and small delivery crews.',
      features: [
        'Up to 15 Active Riders',
        '100,000 API Requests / mo',
        'Standard Bike Routing Engine',
        'Basic Incident Reporting',
        'Community Support',
      ],
      buttonText: 'Deploy Free Tenant',
      variant: 'outline' as const,
      popular: false,
    },
    {
      name: 'Pro Municipality',
      badge: 'Most Popular',
      priceMonthly: 149,
      priceAnnual: 119,
      description: 'Built for city bike-transit systems and growing courier logistics.',
      features: [
        'Up to 250 Active Riders',
        '5,000,000 API Requests / mo',
        'Realtime Socket.IO Incident Stream',
        'Cycling Safety Index & Elevation profiles',
        'Multi-Dispatcher Dashboard',
        'Priority 24/7 SLA Support',
      ],
      buttonText: 'Start 14-Day Free Trial',
      variant: 'default' as const,
      popular: true,
    },
    {
      name: 'Enterprise Transit',
      badge: 'Unlimited Fleet',
      priceMonthly: 499,
      priceAnnual: 399,
      description: 'Dedicated infrastructure, custom map integrations, and SLA guarantees.',
      features: [
        'Unlimited Active Riders',
        'Unlimited API Gateway Quota',
        'Dedicated Socket.IO Microservice Instance',
        'Custom Map Tile Layer Integration',
        'Custom SSO & SAML Authentication',
        'Dedicated Account Manager & SLA',
      ],
      buttonText: 'Contact Enterprise Sales',
      variant: 'outline' as const,
      popular: false,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <MarketingNavbar />

      <main className="flex-1 py-16">
        <div className="container mx-auto max-w-6xl px-4 sm:px-6 space-y-16">
          {/* Header */}
          <div className="text-center space-y-4 max-w-3xl mx-auto">
            <Badge variant="outline" className="text-xs uppercase tracking-wider text-emerald-500 font-semibold">
              Flexible Multi-Tenant Plans
            </Badge>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
              Transparent Pricing for Any Fleet Size
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Scale your intelligent bike transit infrastructure seamlessly with pay-as-you-grow tenant subscriptions.
            </p>

            {/* Annual/Monthly Toggle */}
            <div className="pt-4 flex items-center justify-center gap-3">
              <span className={`text-sm font-medium ${!annualBilling ? 'text-foreground font-bold' : 'text-muted-foreground'}`}>
                Monthly Billing
              </span>
              <button
                type="button"
                onClick={() => setAnnualBilling(!annualBilling)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  annualBilling ? 'bg-emerald-500' : 'bg-muted'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-background shadow-lg transition duration-200 ease-in-out ${
                    annualBilling ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
              <span className={`text-sm font-medium ${annualBilling ? 'text-foreground font-bold' : 'text-muted-foreground'}`}>
                Annual Billing <Badge variant="success" className="ml-1 text-[10px]">Save 20%</Badge>
              </span>
            </div>
          </div>

          {/* Pricing Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {plans.map((plan, i) => {
              const price = annualBilling ? plan.priceAnnual : plan.priceMonthly;
              return (
                <Card
                  key={i}
                  className={`relative flex flex-col justify-between border-border/60 rounded-2xl ${
                    plan.popular
                      ? 'border-emerald-500/80 shadow-2xl ring-2 ring-emerald-500/30 bg-card/90'
                      : 'bg-card shadow-md'
                  }`}
                >
                  {plan.popular && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-emerald-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">
                      {plan.badge}
                    </div>
                  )}

                  <div>
                    <CardHeader className="p-6">
                      <CardTitle className="text-xl font-bold">{plan.name}</CardTitle>
                      <CardDescription className="text-xs text-muted-foreground min-h-[32px]">
                        {plan.description}
                      </CardDescription>

                      <div className="pt-4 flex items-baseline gap-1">
                        <span className="text-4xl font-extrabold text-foreground">${price}</span>
                        <span className="text-sm text-muted-foreground">/ month</span>
                      </div>
                    </CardHeader>

                    <CardContent className="px-6 pb-6 space-y-3">
                      <div className="text-xs font-semibold text-foreground uppercase tracking-wider">Features included:</div>
                      <ul className="space-y-2.5 text-sm">
                        {plan.features.map((feat, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-muted-foreground">
                            <Check className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </div>

                  <CardFooter className="p-6 pt-0">
                    <Link href={ROUTES.REGISTER_TENANT} className="w-full">
                      <Button
                        className={`w-full h-11 rounded-xl font-semibold gap-2 ${
                          plan.popular ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md' : ''
                        }`}
                        variant={plan.variant}
                      >
                        {plan.buttonText} <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        </div>
      </main>

      <MarketingFooter />
    </div>
  );
}
