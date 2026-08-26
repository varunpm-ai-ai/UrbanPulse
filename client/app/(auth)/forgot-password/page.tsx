'use client';

import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { forgotPasswordSchema, ForgotPasswordFormData } from '@/schemas/auth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';
import { Mail, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

export default function ForgotPasswordPage() {
  const [submitted, setSubmitted] = useState(false);
  const [sentEmail, setSentEmail] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = (data: ForgotPasswordFormData) => {
    setSentEmail(data.email);
    setSubmitted(true);
    toast.success('Password reset link sent! Please check your inbox.');
  };

  return (
    <Card className="border-border/60 shadow-2xl rounded-2xl bg-card">
      <CardHeader className="space-y-1 p-6 sm:p-8 pb-4">
        <CardTitle className="text-2xl font-bold tracking-tight">Forgot Password?</CardTitle>
        <CardDescription className="text-xs text-muted-foreground">
          Enter your registered email address and we will send you a password reset link.
        </CardDescription>
      </CardHeader>

      <CardContent className="p-6 sm:p-8 pt-0 space-y-4">
        {submitted ? (
          <div className="py-6 text-center space-y-4">
            <div className="h-12 w-12 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-lg">Reset Link Sent</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              We have sent instructions to <span className="font-semibold text-foreground">{sentEmail}</span>.
              Please follow the instructions in the email to set a new password.
            </p>
            <Link href={ROUTES.LOGIN} className="block pt-2">
              <Button variant="outline" className="w-full">
                Back to Sign In
              </Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Work Email Address</Label>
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

            <Button type="submit" className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl gap-2">
              Send Reset Link <ArrowRight className="h-4 w-4" />
            </Button>
          </form>
        )}
      </CardContent>

      <CardFooter className="p-6 sm:p-8 pt-0 border-t border-border/40 text-center text-xs text-muted-foreground">
        Remember your password?{' '}
        <Link href={ROUTES.LOGIN} className="font-semibold text-emerald-500 hover:underline ml-1">
          Back to Sign In
        </Link>
      </CardFooter>
    </Card>
  );
}
