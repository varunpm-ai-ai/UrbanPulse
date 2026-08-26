'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, LoginFormData } from '@/schemas/auth';
import { authService } from '@/services/authService';
import { useAuthStore } from '@/store/authStore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ROUTES } from '@/constants/routes';
import { Lock, Mail, ArrowRight, ShieldCheck, Zap } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);
  const useDemoAuth = useAuthStore((state) => state.useDemoAuth);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: true,
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsSubmitting(true);
    try {
      const response = await authService.login(data);
      setAuth(response.user, response.tenant, response.tokens.accessToken, response.tokens.refreshToken);
      toast.success(`Welcome back, ${response.user.firstName}!`);
      router.push(ROUTES.DASHBOARD);
    } catch (err: any) {
      toast.error(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoLogin = () => {
    useDemoAuth();
    toast.success('Logged in with Demo Tenant Admin account.');
    router.push(ROUTES.DASHBOARD);
  };

  return (
    <Card className="border-border/60 shadow-2xl rounded-2xl bg-card">
      <CardHeader className="space-y-1 text-center sm:text-left p-6 sm:p-8 pb-4">
        <div className="flex items-center justify-between">
          <Badge variant="outline" className="text-xs text-emerald-500 border-emerald-500/30">
            Tenant Login
          </Badge>
          <button
            type="button"
            onClick={handleDemoLogin}
            className="text-xs font-semibold text-cyan-500 hover:text-cyan-400 flex items-center gap-1 bg-cyan-500/10 px-2.5 py-1 rounded-md transition-colors"
          >
            <Zap className="h-3.5 w-3.5" /> Demo Login
          </button>
        </div>
        <CardTitle className="text-2xl font-bold tracking-tight">Sign in to UrbanPulse</CardTitle>
        <CardDescription className="text-xs text-muted-foreground">
          Enter your organization email and password to access your fleet dashboard.
        </CardDescription>
      </CardHeader>

      <CardContent className="p-6 sm:p-8 pt-0 space-y-4">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email">Work Email</Label>
            <div className="relative">
              <Input
                id="email"
                type="email"
                placeholder="alex.rider@urbanpulse.io"
                className="pl-9"
                {...register('email')}
              />
              <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            </div>
            {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Password</Label>
              <Link href={ROUTES.FORGOT_PASSWORD} className="text-xs text-emerald-500 hover:underline">
                Forgot password?
              </Link>
            </div>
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

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="remember"
              className="h-4 w-4 rounded border-input bg-background text-emerald-600 focus:ring-emerald-500"
              {...register('rememberMe')}
            />
            <label htmlFor="remember" className="text-xs text-muted-foreground cursor-pointer">
              Remember this device for 30 days
            </label>
          </div>

          <Button type="submit" disabled={isSubmitting} className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl gap-2 mt-2">
            {isSubmitting ? 'Authenticating...' : 'Sign In'} <ArrowRight className="h-4 w-4" />
          </Button>
        </form>
      </CardContent>

      <CardFooter className="flex flex-col space-y-3 p-6 sm:p-8 pt-0 border-t border-border/40 text-center text-xs text-muted-foreground">
        <div>
          Don&apos;t have a tenant organization yet?{' '}
          <Link href={ROUTES.REGISTER_TENANT} className="font-semibold text-emerald-500 hover:underline">
            Register Tenant
          </Link>
        </div>
        <div>
          Are you a rider joining an existing tenant?{' '}
          <Link href={ROUTES.REGISTER} className="font-semibold text-cyan-500 hover:underline">
            Register Rider Account
          </Link>
        </div>
      </CardFooter>
    </Card>
  );
}
