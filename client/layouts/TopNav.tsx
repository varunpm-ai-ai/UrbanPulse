'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useUIStore } from '@/store/uiStore';
import { useAuthStore } from '@/store/authStore';
import { useTrafficStore } from '@/store/trafficStore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { useTheme } from 'next-themes';
import {
  Search,
  Bell,
  Sun,
  Moon,
  Radio,
  User,
  Settings,
  LogOut,
  ChevronRight,
  Menu,
  ShieldCheck,
} from 'lucide-react';
import { ROUTES } from '@/constants/routes';

export function TopNav() {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const { user, tenant, logout } = useAuthStore();
  const { setCommandPaletteOpen, setNotificationDrawerOpen, toggleSidebar } = useUIStore();
  const { incidents } = useTrafficStore();

  // Generate dynamic breadcrumb label
  const getBreadcrumb = () => {
    const segments = pathname.split('/').filter(Boolean);
    if (segments.length === 0) return 'Dashboard';
    const last = segments[segments.length - 1];
    return last.replace('-', ' ').toUpperCase();
  };

  return (
    <header className="sticky top-0 z-20 h-16 w-full border-b border-border/40 bg-background/80 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between">
      {/* Left: Mobile Toggle & Breadcrumbs */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleSidebar}
          className="lg:hidden text-muted-foreground"
        >
          <Menu className="h-5 w-5" />
        </Button>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link href={ROUTES.DASHBOARD} className="hover:text-foreground font-medium">
            {tenant?.name || 'UrbanPulse'}
          </Link>
          <ChevronRight className="h-4 w-4" />
          <span className="font-semibold text-foreground">{getBreadcrumb()}</span>
        </div>
      </div>

      {/* Center: Search Command Bar Trigger (Ctrl+K) */}
      <div className="hidden md:flex items-center flex-1 max-w-md mx-8">
        <button
          type="button"
          onClick={() => setCommandPaletteOpen(true)}
          className="w-full flex items-center justify-between px-3 py-1.5 rounded-xl border border-border/60 bg-muted/30 text-xs text-muted-foreground hover:bg-muted/60 transition-colors shadow-xs"
        >
          <span className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5" /> Search routes, incidents, or commands...
          </span>
          <kbd className="px-1.5 py-0.5 rounded bg-background border border-border text-[10px] font-mono">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Right: Socket Status, Theme, Notifications & User Menu */}
      <div className="flex items-center gap-3">
        {/* Realtime Socket Status Badge */}
        <Badge variant="success" className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 text-xs">
          <Radio className="h-3 w-3 text-emerald-400 animate-pulse" />
          <span>Realtime Socket Active</span>
        </Badge>

        {/* Theme Switcher */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="rounded-lg text-muted-foreground hover:text-foreground"
        >
          <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
        </Button>

        {/* Notification Bell Drawer Trigger */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setNotificationDrawerOpen(true)}
          className="relative rounded-lg text-muted-foreground hover:text-foreground"
        >
          <Bell className="h-4 w-4" />
          {incidents.length > 0 && (
            <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-background animate-ping" />
          )}
        </Button>

        {/* User Profile Dropdown */}
        <DropdownMenu
          trigger={
            <Avatar className="h-9 w-9 cursor-pointer ring-2 ring-primary/20 hover:ring-primary/50 transition-all">
              <AvatarImage src={user?.avatarUrl} />
              <AvatarFallback className="bg-emerald-500/10 text-emerald-500 font-bold text-xs">
                {user?.firstName?.[0] || 'A'}
              </AvatarFallback>
            </Avatar>
          }
        >
          <DropdownMenuLabel>
            <div className="flex flex-col space-y-0.5">
              <span className="font-bold text-sm text-foreground">
                {user?.firstName} {user?.lastName}
              </span>
              <span className="text-xs text-muted-foreground">{user?.email}</span>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <Link href={ROUTES.PROFILE}>
            <DropdownMenuItem className="gap-2">
              <User className="h-4 w-4 text-muted-foreground" /> Profile & Security
            </DropdownMenuItem>
          </Link>
          <Link href={ROUTES.SETTINGS}>
            <DropdownMenuItem className="gap-2">
              <Settings className="h-4 w-4 text-muted-foreground" /> App Preferences
            </DropdownMenuItem>
          </Link>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={logout} className="gap-2 text-destructive focus:text-destructive">
            <LogOut className="h-4 w-4" /> Sign Out
          </DropdownMenuItem>
        </DropdownMenu>
      </div>
    </header>
  );
}
