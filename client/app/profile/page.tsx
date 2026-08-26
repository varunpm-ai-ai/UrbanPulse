'use client';

import { AppShell } from '@/layouts/AppShell';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { useAuthStore } from '@/store/authStore';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { changePasswordSchema, ChangePasswordFormData } from '@/schemas/auth';
import { userProfileSchema, UserProfileFormData } from '@/schemas/settings';
import { User, Building2, ShieldCheck, Lock, Mail, Phone, MapPin, Key, Save, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

export default function ProfilePage() {
  const { user, tenant, setUser } = useAuthStore();
  const [isSubmittingProfile, setIsSubmittingProfile] = useState(false);
  const [isSubmittingPassword, setIsSubmittingPassword] = useState(false);

  // Profile Form
  const {
    register: registerProfile,
    handleSubmit: handleSubmitProfile,
    formState: { errors: profileErrors },
  } = useForm<UserProfileFormData>({
    resolver: zodResolver(userProfileSchema),
    defaultValues: {
      firstName: user?.firstName || 'Alex',
      lastName: user?.lastName || 'Rider',
      email: user?.email || 'alex.rider@urbanpulse.io',
      phone: user?.phone || '+1 (555) 392-1049',
    },
  });

  // Password Form
  const {
    register: registerPassword,
    handleSubmit: handleSubmitPassword,
    reset: resetPasswordForm,
    formState: { errors: passwordErrors },
  } = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
  });

  const onUpdateProfile = (data: UserProfileFormData) => {
    setIsSubmittingProfile(true);
    setTimeout(() => {
      if (user) {
        setUser({ ...user, firstName: data.firstName, lastName: data.lastName, email: data.email, phone: data.phone });
      }
      setIsSubmittingProfile(false);
      toast.success('Profile details updated successfully!');
    }, 600);
  };

  const onChangePassword = (data: ChangePasswordFormData) => {
    setIsSubmittingPassword(true);
    setTimeout(() => {
      setIsSubmittingPassword(false);
      resetPasswordForm();
      toast.success('Your password has been changed successfully.');
    }, 800);
  };

  return (
    <AppShell>
      <div className="space-y-6 max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border/40 pb-5">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16 border-2 border-emerald-500/40">
              <AvatarImage src={user?.avatarUrl} />
              <AvatarFallback className="bg-emerald-500/10 text-emerald-500 text-xl font-bold">
                {user?.firstName?.[0] || 'A'}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-2xl font-extrabold tracking-tight">
                  {user?.firstName} {user?.lastName}
                </h1>
                <Badge variant="success" className="text-[10px] uppercase font-bold">
                  {user?.role || 'ADMIN'}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">{user?.email} · {tenant?.name}</p>
            </div>
          </div>
        </div>

        {/* Profile Tabs */}
        <Tabs defaultValue="details" className="w-full">
          <TabsList className="mb-6">
            <TabsTrigger value="details" className="gap-2 text-xs">
              <User className="h-3.5 w-3.5" /> User Details
            </TabsTrigger>
            <TabsTrigger value="tenant" className="gap-2 text-xs">
              <Building2 className="h-3.5 w-3.5" /> Tenant Workspace
            </TabsTrigger>
            <TabsTrigger value="security" className="gap-2 text-xs">
              <Lock className="h-3.5 w-3.5" /> Security & Password
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: USER DETAILS */}
          <TabsContent value="details">
            <Card className="border-border/60 shadow-md">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-bold">Personal Profile Information</CardTitle>
                <CardDescription className="text-xs">
                  Update your contact details and user identification.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 pt-2">
                <form onSubmit={handleSubmitProfile(onUpdateProfile)} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="firstName">First Name</Label>
                      <Input id="firstName" {...registerProfile('firstName')} />
                      {profileErrors.firstName && <p className="text-xs text-destructive">{profileErrors.firstName.message}</p>}
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input id="lastName" {...registerProfile('lastName')} />
                      {profileErrors.lastName && <p className="text-xs text-destructive">{profileErrors.lastName.message}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="email">Work Email</Label>
                      <div className="relative">
                        <Input id="email" type="email" className="pl-9" {...registerProfile('email')} />
                        <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      </div>
                      {profileErrors.email && <p className="text-xs text-destructive">{profileErrors.email.message}</p>}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="phone">Phone Number</Label>
                      <div className="relative">
                        <Input id="phone" className="pl-9" {...registerProfile('phone')} />
                        <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      </div>
                    </div>
                  </div>

                  <Button type="submit" disabled={isSubmittingProfile} className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs h-10 px-6 rounded-xl gap-2 mt-2">
                    <Save className="h-4 w-4" /> Save Profile Changes
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 2: TENANT WORKSPACE */}
          <TabsContent value="tenant">
            <Card className="border-border/60 shadow-md">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-bold">{tenant?.name || 'Metro Bike Transit NYC'}</CardTitle>
                  <Badge variant="success" className="uppercase text-[10px]">
                    {tenant?.plan || 'enterprise'}
                  </Badge>
                </div>
                <CardDescription className="text-xs">
                  Multi-Tenant Organization Configuration & Resource Allocation.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6 pt-2">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div className="p-3.5 rounded-xl bg-muted/40 border border-border/40 space-y-1">
                    <span className="text-muted-foreground block">Tenant Code Slug</span>
                    <span className="font-mono font-bold text-foreground">{tenant?.slug}</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-muted/40 border border-border/40 space-y-1">
                    <span className="text-muted-foreground block">Primary City Zone</span>
                    <span className="font-bold text-foreground">{tenant?.primaryCity}</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-muted/40 border border-border/40 space-y-1">
                    <span className="text-muted-foreground block">Active Fleet Riders</span>
                    <span className="font-bold text-emerald-500">{tenant?.activeRidersCount} / {tenant?.maxUsers}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>Monthly API Gateway Quota</span>
                    <span className="text-emerald-500">384,910 / 1,000,000 Calls (38.5%)</span>
                  </div>
                  <Progress value={38.5} className="h-3" />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 3: SECURITY & PASSWORD */}
          <TabsContent value="security">
            <Card className="border-border/60 shadow-md">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-bold">Change Password</CardTitle>
                <CardDescription className="text-xs">
                  Ensure your account is using a strong, unique password.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 pt-2">
                <form onSubmit={handleSubmitPassword(onChangePassword)} className="space-y-4 max-w-md">
                  <div className="space-y-1.5">
                    <Label htmlFor="currentPassword">Current Password</Label>
                    <Input id="currentPassword" type="password" placeholder="••••••••" {...registerPassword('currentPassword')} />
                    {passwordErrors.currentPassword && <p className="text-xs text-destructive">{passwordErrors.currentPassword.message}</p>}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="newPassword">New Password</Label>
                    <Input id="newPassword" type="password" placeholder="••••••••" {...registerPassword('newPassword')} />
                    {passwordErrors.newPassword && <p className="text-xs text-destructive">{passwordErrors.newPassword.message}</p>}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="confirmNewPassword">Confirm New Password</Label>
                    <Input id="confirmNewPassword" type="password" placeholder="••••••••" {...registerPassword('confirmNewPassword')} />
                    {passwordErrors.confirmNewPassword && <p className="text-xs text-destructive">{passwordErrors.confirmNewPassword.message}</p>}
                  </div>

                  <Button type="submit" disabled={isSubmittingPassword} className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs h-10 px-6 rounded-xl gap-2 mt-2">
                    <Key className="h-4 w-4" /> Update Password
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}
