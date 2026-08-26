'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerTenantSchema, RegisterTenantFormData } from '@/schemas/auth';
import { authService } from '@/services/authService';
import { useAuthStore } from '@/store/authStore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/select';
import { ROUTES } from '@/constants/routes';
import { Building2, Lock, Mail, User, MapPin, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

export default function RegisterTenantPage() {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<RegisterTenantFormData>({
    resolver: zodResolver(registerTenantSchema),
    defaultValues: {
      tenantName: '',
      tenantSlug: '',
      adminFirstName: '',
      adminLastName: '',
      adminEmail: '',
      adminPassword: '',
      primaryCity: 'New York City',
      plan: 'pro',
    },
  });

  const tenantNameValue = watch('tenantName');

  // Auto generate slug from name
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setValue('tenantName', val);
    const slugified = val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    setValue('tenantSlug', slugified);
  };

  const onSubmit = async (data: RegisterTenantFormData) => {
    setIsSubmitting(true);
    try {
      const response = await authService.registerTenant(data);
      setAuth(response.user, response.tenant, response.tokens.accessToken, response.tokens.refreshToken);
      toast.success(`Tenant Organization "${response.tenant.name}" created successfully!`);
      router.push(ROUTES.DASHBOARD);
    } catch (err: any) {
      toast.error(err.message || 'Tenant registration failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="border-border/60 shadow-2xl rounded-2xl bg-card">
      <CardHeader className="space-y-1 p-6 sm:p-8 pb-4">
        <Badge variant="outline" className="w-fit text-xs text-emerald-500 border-emerald-500/30">
          Organization Onboarding
        </Badge>
        <CardTitle className="text-2xl font-bold tracking-tight">Deploy Tenant Workspace</CardTitle>
        <CardDescription className="text-xs text-muted-foreground">
          Register your municipal transit agency, bike courier fleet, or logistics team on UrbanPulse.
        </CardDescription>
      </CardHeader>

      <CardContent className="p-6 sm:p-8 pt-0 space-y-4">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Tenant Name */}
          <div className="space-y-1.5">
            <Label htmlFor="tenantName">Organization / City Name *</Label>
            <div className="relative">
              <Input
                id="tenantName"
                placeholder="Metro Bike Transit NYC"
                className="pl-9"
                {...register('tenantName', { onChange: handleNameChange })}
              />
              <Building2 className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            </div>
            {errors.tenantName && <p className="text-xs text-destructive">{errors.tenantName.message}</p>}
          </div>

          {/* Subdomain Slug & Primary City */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="tenantSlug">Tenant Slug Code *</Label>
              <Input
                id="tenantSlug"
                placeholder="nyc-transit"
                {...register('tenantSlug')}
              />
              {errors.tenantSlug && <p className="text-xs text-destructive">{errors.tenantSlug.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="primaryCity">Operational City *</Label>
              <div className="relative">
                <Input
                  id="primaryCity"
                  placeholder="New York City"
                  className="pl-9"
                  {...register('primaryCity')}
                />
                <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              </div>
              {errors.primaryCity && <p className="text-xs text-destructive">{errors.primaryCity.message}</p>}
            </div>
          </div>

          {/* Admin Name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="adminFirstName">Admin First Name *</Label>
              <Input id="adminFirstName" placeholder="Alex" {...register('adminFirstName')} />
              {errors.adminFirstName && <p className="text-xs text-destructive">{errors.adminFirstName.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="adminLastName">Admin Last Name *</Label>
              <Input id="adminLastName" placeholder="Rider" {...register('adminLastName')} />
              {errors.adminLastName && <p className="text-xs text-destructive">{errors.adminLastName.message}</p>}
            </div>
          </div>

          {/* Admin Email */}
          <div className="space-y-1.5">
            <Label htmlFor="adminEmail">Admin Work Email *</Label>
            <div className="relative">
              <Input
                id="adminEmail"
                type="email"
                placeholder="admin@metrobike-nyc.com"
                className="pl-9"
                {...register('adminEmail')}
              />
              <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            </div>
            {errors.adminEmail && <p className="text-xs text-destructive">{errors.adminEmail.message}</p>}
          </div>

          {/* Admin Password */}
          <div className="space-y-1.5">
            <Label htmlFor="adminPassword">Admin Password *</Label>
            <div className="relative">
              <Input
                id="adminPassword"
                type="password"
                placeholder="••••••••"
                className="pl-9"
                {...register('adminPassword')}
              />
              <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            </div>
            {errors.adminPassword && <p className="text-xs text-destructive">{errors.adminPassword.message}</p>}
          </div>

          {/* Select Tier Plan */}
          <div className="space-y-1.5">
            <Label htmlFor="plan">Subscription Plan</Label>
            <Select
              options={[
                { label: 'Free Tier (15 Riders)', value: 'free' },
                { label: 'Pro Municipality ($149/mo - Recommended)', value: 'pro' },
                { label: 'Enterprise Transit (Unlimited)', value: 'enterprise' },
              ]}
              value={watch('plan')}
              onChange={(e) => setValue('plan', e.target.value as any)}
            />
          </div>

          <Button type="submit" disabled={isSubmitting} className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl gap-2 mt-2">
            {isSubmitting ? 'Deploying Tenant Infrastructure...' : 'Deploy Tenant Workspace'} <ArrowRight className="h-4 w-4" />
          </Button>
        </form>
      </CardContent>

      <CardFooter className="p-6 sm:p-8 pt-0 border-t border-border/40 text-center text-xs text-muted-foreground">
        Already registered?{' '}
        <Link href={ROUTES.LOGIN} className="font-semibold text-emerald-500 hover:underline ml-1">
          Sign In to Workspace
        </Link>
      </CardFooter>
    </Card>
  );
}
