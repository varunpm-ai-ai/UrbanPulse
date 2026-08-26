'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useUIStore } from '@/store/uiStore';
import { useAuthStore } from '@/store/authStore';
import { ROUTES } from '@/constants/routes';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Navigation,
  LayoutDashboard,
  Route,
  Navigation2,
  AlertTriangle,
  Users,
  Bell,
  Settings,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Building2,
  Radio,
} from 'lucide-react';

export function Sidebar() {
  const pathname = usePathname();
  const { isSidebarCollapsed, toggleSidebarCollapse } = useUIStore();
  const { user, tenant, logout } = useAuthStore();

  const navItems = [
    { label: 'Dashboard', href: ROUTES.DASHBOARD, icon: LayoutDashboard },
    { label: 'Route Planner', href: ROUTES.ROUTE_PLANNER, icon: Route },
    { label: 'Live Navigation', href: ROUTES.LIVE_NAVIGATION, icon: Navigation2 },
    { label: 'Traffic Monitor', href: ROUTES.TRAFFIC, icon: AlertTriangle },
    { label: 'Active Sessions', href: ROUTES.SESSIONS, icon: Users },
    { label: 'Notifications', href: ROUTES.NOTIFICATIONS, icon: Bell },
    { label: 'Settings', href: ROUTES.SETTINGS, icon: Settings },
    { label: 'Help & Support', href: ROUTES.HELP, icon: HelpCircle },
  ];

  return (
    <aside
      className={`relative z-30 h-screen border-r border-border/50 bg-card text-card-foreground flex flex-col justify-between transition-all duration-300 ${
        isSidebarCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="p-4 border-b border-border/50 flex items-center justify-between">
        <Link href={ROUTES.DASHBOARD} className="flex items-center gap-3 overflow-hidden">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md">
            <Navigation className="h-5 w-5 text-emerald-400" />
          </div>
          {!isSidebarCollapsed && (
            <div className="flex flex-col truncate">
              <span className="font-extrabold text-base tracking-tight">
                Urban<span className="text-emerald-500">Pulse</span>
              </span>
              <span className="text-[10px] text-muted-foreground truncate font-mono">
                {tenant?.name || 'Multi-Tenant Platform'}
              </span>
            </div>
          )}
        </Link>

        <Button
          variant="ghost"
          size="icon"
          onClick={toggleSidebarCollapse}
          className="h-8 w-8 text-muted-foreground hover:text-foreground hidden lg:flex"
        >
          {isSidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </Button>
      </div>

      {/* Tenant Indicator Pill */}
      {!isSidebarCollapsed && (
        <div className="px-4 py-3 bg-muted/40 mx-3 my-2 rounded-xl border border-border/40 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 truncate">
            <Building2 className="h-4 w-4 text-emerald-500 shrink-0" />
            <span className="font-medium truncate">{tenant?.slug || 'nyc-transit'}</span>
          </div>
          <Badge variant="success" className="text-[10px] uppercase font-bold">
            {tenant?.plan || 'pro'}
          </Badge>
        </div>
      )}

      {/* Main Navigation Links */}
      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <div
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-emerald-500/15 text-emerald-500 font-semibold shadow-xs border border-emerald-500/20'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                }`}
                title={isSidebarCollapsed ? item.label : undefined}
              >
                <Icon className={`h-5 w-5 shrink-0 ${isActive ? 'text-emerald-500' : ''}`} />
                {!isSidebarCollapsed && <span className="truncate">{item.label}</span>}
              </div>
            </Link>
          );
        })}
      </div>

      {/* User Footer Profile */}
      <div className="p-3 border-t border-border/50 bg-muted/20">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 truncate">
            <Avatar className="h-9 w-9 shrink-0">
              <AvatarImage src={user?.avatarUrl} />
              <AvatarFallback className="bg-primary/10 text-primary font-bold">
                {user?.firstName?.[0] || 'U'}
              </AvatarFallback>
            </Avatar>
            {!isSidebarCollapsed && (
              <div className="flex flex-col truncate text-xs">
                <span className="font-bold text-foreground truncate">
                  {user?.firstName || 'Alex'} {user?.lastName || 'Rider'}
                </span>
                <span className="text-muted-foreground truncate">{user?.email || 'user@urbanpulse.io'}</span>
              </div>
            )}
          </div>

          {!isSidebarCollapsed && (
            <Button
              variant="ghost"
              size="icon"
              onClick={logout}
              className="h-8 w-8 text-muted-foreground hover:text-destructive"
              title="Sign Out"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </aside>
  );
}
