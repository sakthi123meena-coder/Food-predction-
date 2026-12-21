import React, { useState } from 'react';
import {
  BarChart3,
  Bell,
  Bot,
  LayoutDashboard,
  Menu,
  Package,
  ScanLine,
  Settings,
  ShieldCheck,
  TrendingUp,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { RouteId } from '../types';
import { AiAssistantDrawer } from './AiAssistantDrawer';
import { SafeImage } from './SafeImage';

interface NavItem {
  id: RouteId | 'assistant';
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'scanner', label: 'Food Scanner', icon: ScanLine },
  { id: 'shelf-life', label: 'Shelf-Life Prediction', icon: TrendingUp },
  { id: 'inventory', label: 'My Food Inventory', icon: Package },
  { id: 'assistant', label: 'AI Assistant', icon: Bot },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { route, navigate, unreadAlertsCount, settings, setAssistantOpen } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (id: RouteId | 'assistant') => {
    setMobileMenuOpen(false);
    if (id === 'assistant') {
      setAssistantOpen(true);
      return;
    }
    navigate(id);
  };

  return (
    <div className="min-h-screen flex bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-r border-light-outline-variant dark:border-dark-outline-variant sticky top-0 h-screen p-4 justify-between">
        <div className="flex flex-col gap-6 min-h-0 overflow-y-auto">
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="flex items-center gap-2 px-2 py-1 text-left rounded-sm hover:opacity-90 transition-opacity"
          >
            <div className="w-9 h-9 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </div>
            <span className="font-headline text-[18px] font-semibold tracking-tight text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
              FoodGuard AI
            </span>
          </button>

          <nav className="flex flex-col gap-1" aria-label="Main Navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = item.id !== 'assistant' && route === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-md text-sm font-semibold transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.id === 'notifications' && unreadAlertsCount > 0 && (
                    <span className="inline-flex items-center justify-center min-w-6 h-5 px-1.5 rounded-full bg-amber-accent text-on-amber-accent text-xs font-semibold tabular-nums">
                      {unreadAlertsCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <button
          type="button"
          onClick={() => navigate('settings')}
          className="flex items-center gap-2.5 p-2 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary transition-colors text-left"
        >
          <SafeImage
            src={settings.avatarUrl}
            alt={settings.name}
            variant="avatar"
            className="w-9 h-9 rounded-full object-cover shrink-0"
          />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
              {settings.name}
            </p>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              {settings.kitchenType}
            </p>
          </div>
        </button>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Mobile/Tablet Top Bar */}
        <header className="lg:hidden sticky top-0 z-30 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-b border-light-outline-variant dark:border-dark-outline-variant px-4 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="flex items-center gap-2"
          >
            <div className="w-8 h-8 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            </div>
            <span className="font-headline text-[17px] font-semibold text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
              FoodGuard AI
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="w-10 h-10 rounded-md border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center text-light-on-surface dark:text-dark-on-surface"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </header>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile Navigation"
            className="lg:hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-b border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col gap-1"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = item.id !== 'assistant' && route === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-md text-sm font-semibold ${
                    isActive
                      ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'notifications' && unreadAlertsCount > 0 && (
                    <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-amber-accent text-on-amber-accent text-xs font-semibold tabular-nums">
                      {unreadAlertsCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        )}

        <main className="flex-1 w-full">{children}</main>
      </div>

      {/* Floating AI Assistant */}
      <AiAssistantDrawer />
    </div>
  );
}
