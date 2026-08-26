'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Navigation, Sun, Moon, ArrowRight, ShieldCheck, Menu, X } from 'lucide-react';
import { useTheme } from 'next-themes';
import { ROUTES } from '@/constants/routes';
import { useAuthStore } from '@/store/authStore';
import { useState } from 'react';

export function MarketingNavbar() {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const { isAuthenticated, user, logout } = useAuthStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: 'Features', href: ROUTES.FEATURES },
    { label: 'About', href: ROUTES.ABOUT },
    { label: 'Pricing', href: ROUTES.PRICING },
    { label: 'Contact', href: ROUTES.CONTACT },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md transition-all">
      <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Brand Logo */}
        <Link href={ROUTES.HOME} className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md transition-transform group-hover:scale-105">
            <Navigation className="h-5 w-5 text-emerald-400 animate-pulse" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-foreground via-foreground/90 to-muted-foreground bg-clip-text">
              Urban<span className="text-emerald-500">Pulse</span>
            </span>
            <span className="text-[10px] uppercase font-semibold tracking-widest text-muted-foreground -mt-1">
              Multi-Tenant Mobility
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                  isActive
                    ? 'text-primary bg-primary/10 font-semibold'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Action Controls & Auth State */}
        <div className="hidden md:flex items-center gap-3">
          {/* Theme Switcher */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="rounded-lg text-muted-foreground hover:text-foreground"
            aria-label="Toggle theme"
          >
            <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          </Button>

          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <Link href={ROUTES.DASHBOARD}>
                <Button variant="default" className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white shadow-md">
                  <ShieldCheck className="h-4 w-4" />
                  Dashboard ({user?.firstName})
                </Button>
              </Link>
              <Button variant="outline" size="sm" onClick={logout}>
                Sign Out
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              <Link href={ROUTES.LOGIN}>
                <Button variant="ghost" className="font-medium">
                  Sign In
                </Button>
              </Link>
              <Link href={ROUTES.REGISTER_TENANT}>
                <Button className="gap-2 bg-primary text-primary-foreground shadow-md hover:opacity-90">
                  Deploy Tenant <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex md:hidden items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="rounded-lg"
          >
            <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-border bg-background px-4 py-4 space-y-3 animate-in fade-in slide-in-from-top-2">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 text-base font-medium rounded-md hover:bg-muted text-foreground"
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-3 border-t border-border flex flex-col gap-2">
            {isAuthenticated ? (
              <Link href={ROUTES.DASHBOARD} onClick={() => setMobileMenuOpen(false)}>
                <Button className="w-full justify-center bg-emerald-600">Go to Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link href={ROUTES.LOGIN} onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" className="w-full justify-center">
                    Sign In
                  </Button>
                </Link>
                <Link href={ROUTES.REGISTER_TENANT} onClick={() => setMobileMenuOpen(false)}>
                  <Button className="w-full justify-center bg-primary">Deploy Tenant Platform</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
