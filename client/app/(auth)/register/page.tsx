'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerUserSchema, RegisterUserFormData } from '@/schemas/auth';
import { authService } from '@/services/authService';
import { useAuthStore } from '@/store/authStore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ROUTES } from '@/constants/routes';
import { User, Mail, Lock, Building2, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

export default function RegisterUserPage() {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterUserFormData>({
    resolver: zodResolver(registerUserSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      tenantSlug: 'nyc-transit',
    },
  });

  const onSubmit = async (data: RegisterUserFormData) => {
    setIsSubmitting(true);
    try {
      const response = await authService.registerUser(data);
      setAuth(response.user, response.tenant, response.tokens.accessToken, response.tokens.refreshToken);
      toast.success(`Account created successfully! Welcome to ${response.tenant.name}.`);
      router.push(ROUTES.DASHBOARD);
    } catch (err: any) {
      toast.error(err.message || 'Registration failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="border-border/60 shadow-2xl rounded-2xl bg-card">
      <CardHeader className="space-y-1 p-6 sm:p-8 pb-4">
        <Badge variant="outline" className="w-fit text-xs text-cyan-500 border-cyan-500/30">
          Rider Account
        </Badge>
        <CardTitle className="text-2xl font-bold tracking-tight">Join Tenant Fleet</CardTitle>
        <CardDescription className="text-xs text-muted-foreground">
          Create a rider or fleet operator account associated with your organization slug.
        </CardDescription>
      </CardHeader>

      <CardContent className="p-6 sm:p-8 pt-0 space-y-4">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="tenantSlug">Organization Tenant Slug Code *</Label>
            <div className="relative">
              <Input
                id="tenantSlug"
                placeholder="nyc-transit"
                className="pl-9"
                {...register('tenantSlug')}
              />
              <Building2 className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            </div>
            {errors.tenantSlug && <p className="text-xs text-destructive">{errors.tenantSlug.message}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="firstName">First Name *</Label>
              <Input id="firstName" placeholder="Alex" {...register('firstName')} />
              {errors.firstName && <p className="text-xs text-destructive">{errors.firstName.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="lastName">Last Name *</Label>
              <Input id="lastName" placeholder="Rider" {...register('lastName')} />
              {errors.lastName && <p className="text-xs text-destructive">{errors.lastName.message}</p>}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="email">Email Address *</Label>
            <div className="relative">
              <Input
                id="email"
                type="email"
                placeholder="alex.rider@domain.com"
                className="pl-9"
                {...register('email')}
              />
              <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            </div>
            {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password">Password *</Label>
            <div className="relative">
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                className="pl-9"
                {...register('password')}
              />
              <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            </div>
            {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
          </div>

          <Button type="submit" disabled={isSubmitting} className="w-full h-11 bg-cyan-600 hover:bg-cyan-700 text-white font-semibold rounded-xl gap-2 mt-2">
            {isSubmitting ? 'Creating Account...' : 'Create Rider Account'} <ArrowRight className="h-4 w-4" />
          </Button>
        </form>
      </CardContent>

      <CardFooter className="p-6 sm:p-8 pt-0 border-t border-border/40 text-center text-xs text-muted-foreground">
        Already registered?{' '}
        <Link href={ROUTES.LOGIN} className="font-semibold text-emerald-500 hover:underline ml-1">
          Sign In
        </Link>
      </CardFooter>
    </Card>
  );
}
