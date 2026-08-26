'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUIStore } from '@/store/uiStore';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { ROUTES } from '@/constants/routes';
import {
  Search,
  Route,
  Navigation2,
  AlertTriangle,
  LayoutDashboard,
  Settings,
  Users,
  HelpCircle,
  ArrowRight,
} from 'lucide-react';

export function CommandPalette() {
  const router = useRouter();
  const { isCommandPaletteOpen, setCommandPaletteOpen } = useUIStore();
  const [query, setQuery] = useState('');

  // Keyboard shortcut listener Ctrl+K or Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(!isCommandPaletteOpen);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCommandPaletteOpen, setCommandPaletteOpen]);

  const commandItems = [
    { label: 'Go to Dashboard Overview', href: ROUTES.DASHBOARD, icon: LayoutDashboard },
    { label: 'Launch Route Planner', href: ROUTES.ROUTE_PLANNER, icon: Route },
    { label: 'Start Live Turn-by-Turn Navigation', href: ROUTES.LIVE_NAVIGATION, icon: Navigation2 },
    { label: 'View Realtime Traffic Monitor', href: ROUTES.TRAFFIC, icon: AlertTriangle },
    { label: 'Manage Active User Sessions', href: ROUTES.SESSIONS, icon: Users },
    { label: 'App Settings & Preferences', href: ROUTES.SETTINGS, icon: Settings },
    { label: 'Help & Support Guide', href: ROUTES.HELP, icon: HelpCircle },
  ];

  const filteredCommands = commandItems.filter((item) =>
    item.label.toLowerCase().includes(query.toLowerCase())
  );

  const handleSelect = (href: string) => {
    setCommandPaletteOpen(false);
    setQuery('');
    router.push(href);
  };

  return (
    <Dialog open={isCommandPaletteOpen} onOpenChange={setCommandPaletteOpen}>
      <DialogContent onClose={() => setCommandPaletteOpen(false)} className="p-0 overflow-hidden max-w-xl">
        <div className="flex items-center px-4 border-b border-border/50">
          <Search className="h-4 w-4 text-muted-foreground mr-2 shrink-0" />
          <input
            type="text"
            placeholder="Type a command or search..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full h-12 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
            autoFocus
          />
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          <div className="px-3 py-1.5 text-[10px] uppercase font-semibold text-muted-foreground tracking-wider">
            Quick Actions & Navigation
          </div>

          {filteredCommands.length === 0 ? (
            <div className="py-8 text-center text-sm text-muted-foreground">
              No matching actions found for &quot;{query}&quot;
            </div>
          ) : (
            filteredCommands.map((item, idx) => {
              const Icon = item.icon;
              return (
                <button
                  key={idx}
                  onClick={() => handleSelect(item.href)}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 text-emerald-500" />
                    <span>{item.label}</span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 opacity-50" />
                </button>
              );
            })
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
