'use client';

import { ReactNode } from 'react';
import { Sidebar } from './Sidebar';
import { TopNav } from './TopNav';
import { CommandPalette } from './CommandPalette';
import { NotificationDrawer } from './NotificationDrawer';
import { useUIStore } from '@/store/uiStore';

export function AppShell({ children }: { children: ReactNode }) {
  const { isSidebarOpen } = useUIStore();

  return (
    <div className="min-h-screen flex bg-background text-foreground overflow-x-hidden">
      {/* Sidebar Navigation */}
      <div className={`${isSidebarOpen ? 'block' : 'hidden'} lg:block shrink-0`}>
        <Sidebar />
      </div>

      {/* Main Content Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <TopNav />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {children}
        </main>
      </div>

      {/* Global Modals & Drawers */}
      <CommandPalette />
      <NotificationDrawer />
    </div>
  );
}
