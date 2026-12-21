import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_ALERTS,
  INITIAL_CHAT_MESSAGES,
  INITIAL_INVENTORY,
  INITIAL_SCAN_HISTORY,
  INITIAL_SETTINGS,
} from '../data/seed';
import type {
  AlertItem,
  ChatMessage,
  FoodItem,
  FreshnessStatus,
  RouteId,
  ScanRecord,
  UserSettings,
} from '../types';

const STORAGE_KEYS = {
  inventory: 'foodguard_inventory_v1',
  scans: 'foodguard_scans_v1',
  alerts: 'foodguard_alerts_v1',
  settings: 'foodguard_settings_v1',
};

const VALID_ROUTES: RouteId[] = [
  'landing',
  'dashboard',
  'scanner',
  'shelf-life',
  'inventory',
  'notifications',
  'analytics',
  'settings',
];

function getInitialRoute(): RouteId {
  const hash = window.location.hash.replace(/^#\/?/, '').trim() as RouteId;
  if (VALID_ROUTES.includes(hash)) return hash;
  return 'landing';
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface AppContextValue {
  route: RouteId;
  navigate: (to: RouteId) => void;
  inventory: FoodItem[];
  addFoodItem: (item: Omit<FoodItem, 'id'>) => void;
  updateFoodItem: (id: string, updates: Partial<FoodItem>) => void;
  deleteFoodItem: (id: string) => void;
  scanHistory: ScanRecord[];
  addScanRecord: (record: Omit<ScanRecord, 'id'>) => void;
  alerts: AlertItem[];
  unreadAlertsCount: number;
  markAlertRead: (id: string) => void;
  markAllAlertsRead: () => void;
  settings: UserSettings;
  updateSettings: (updates: Partial<UserSettings>) => void;
  assistantOpen: boolean;
  setAssistantOpen: (open: boolean) => void;
  chatMessages: ChatMessage[];
  chatLoading: boolean;
  chatError: string | null;
  sendChatMessage: (text: string) => Promise<void>;
  openAddInventoryModalOnVisit: boolean;
  setOpenAddInventoryModalOnVisit: (v: boolean) => void;
  inventorySearchSeed: string;
  setInventorySearchSeed: (v: string) => void;
  counts: {
    total: number;
    fresh: number;
    useSoon: number;
    highRisk: number;
  };
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<RouteId>(getInitialRoute);
  const [inventory, setInventory] = useState<FoodItem[]>(() =>
    loadJson<FoodItem[]>(STORAGE_KEYS.inventory, INITIAL_INVENTORY)
  );
  const [scanHistory, setScanHistory] = useState<ScanRecord[]>(() =>
    loadJson<ScanRecord[]>(STORAGE_KEYS.scans, INITIAL_SCAN_HISTORY)
  );
  const [alerts, setAlerts] = useState<AlertItem[]>(() =>
    loadJson<AlertItem[]>(STORAGE_KEYS.alerts, INITIAL_ALERTS)
  );
  const [settings, setSettings] = useState<UserSettings>(() =>
    loadJson<UserSettings>(STORAGE_KEYS.settings, INITIAL_SETTINGS)
  );
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(INITIAL_CHAT_MESSAGES);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [openAddInventoryModalOnVisit, setOpenAddInventoryModalOnVisit] = useState(false);
  const [inventorySearchSeed, setInventorySearchSeed] = useState('');

  // Persist slices to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.inventory, JSON.stringify(inventory));
    } catch {
      // ignore storage quota errors
    }
  }, [inventory]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.scans, JSON.stringify(scanHistory));
    } catch {
      // ignore
    }
  }, [scanHistory]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.alerts, JSON.stringify(alerts));
    } catch {
      // ignore
    }
  }, [alerts]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  // Apply theme class to document element
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'high-contrast');
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else if (settings.theme === 'high-contrast') {
      root.classList.add('high-contrast');
    }
  }, [settings.theme]);

  // Sync hash changes (browser back/forward)
  useEffect(() => {
    const onHashChange = () => {
      setRoute(getInitialRoute());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((to: RouteId) => {
    setRoute(to);
    window.location.hash = to === 'landing' ? '/' : `/${to}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const createAlertForItem = useCallback((item: FoodItem, prefix: string) => {
    const severityMap: Record<FreshnessStatus, AlertItem['severity']> = {
      Fresh: 'fresh',
      'Use Soon': 'warning',
      'High Risk': 'risk',
    };
    const typeMap: Record<FreshnessStatus, AlertItem['type']> = {
      Fresh: 'Inventory Update',
      'Use Soon': 'Approaching Expiry',
      'High Risk': 'Safety Warning',
    };
    const newAlert: AlertItem = {
      id: `alert-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: typeMap[item.status],
      severity: severityMap[item.status],
      title: `${item.name} — ${prefix}`,
      message:
        item.status === 'High Risk'
          ? `Marked High Risk in ${item.location}. Inspect carefully for mold, odor, or texture changes before using.`
          : item.status === 'Use Soon'
          ? `Estimated expiry ${item.expiry}. Prioritize in meals over the next 48 hours.`
          : `Added to ${item.location} with estimated expiry on ${item.expiry}.`,
      timestamp: 'Just now',
      read: false,
      actionLabel: 'View Item',
      actionRoute: 'inventory',
      itemId: item.id,
    };
    setAlerts((prev) => [newAlert, ...prev]);
  }, []);

  const addFoodItem = useCallback(
    (item: Omit<FoodItem, 'id'>) => {
      const created: FoodItem = {
        ...item,
        id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      };
      setInventory((prev) => [created, ...prev]);
      createAlertForItem(
        created,
        created.status === 'High Risk'
          ? 'High Spoilage Risk'
          : created.status === 'Use Soon'
          ? 'Use Soon'
          : 'Added to Inventory'
      );
    },
    [createAlertForItem]
  );

  const updateFoodItem = useCallback((id: string, updates: Partial<FoodItem>) => {
    setInventory((prev) => prev.map((it) => (it.id === id ? { ...it, ...updates } : it)));
  }, []);

  const deleteFoodItem = useCallback((id: string) => {
    setInventory((prev) => prev.filter((it) => it.id !== id));
  }, []);

  const addScanRecord = useCallback((record: Omit<ScanRecord, 'id'>) => {
    const created: ScanRecord = {
      ...record,
      id: `scan-${Date.now()}`,
    };
    setScanHistory((prev) => [created, ...prev].slice(0, 20));
  }, []);

  const markAlertRead = useCallback((id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, read: true } : a)));
  }, []);

  const markAllAlertsRead = useCallback(() => {
    setAlerts((prev) => prev.map((a) => ({ ...a, read: true })));
  }, []);

  const updateSettings = useCallback((updates: Partial<UserSettings>) => {
    setSettings((prev) => ({
      ...prev,
      ...updates,
      notifications: updates.notifications
        ? { ...prev.notifications, ...updates.notifications }
        : prev.notifications,
    }));
  }, []);

  const sendChatMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || chatLoading) return;
      setAssistantOpen(true);
      setChatError(null);
      const userMsg: ChatMessage = {
        id: `msg-${Date.now()}-u`,
        role: 'user',
        text: trimmed,
      };
      const updated = [...chatMessages, userMsg];
      setChatMessages(updated);
      setChatLoading(true);
      try {
        const res = await fetch('/api/assistant', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: updated.map((m) => ({ role: m.role, text: m.text })),
            inventory: inventory.map((it) => ({
              name: it.name,
              category: it.category,
              purchase: it.purchase,
              expiry: it.expiry,
              status: it.status,
            })),
            userName: settings.name.split(' ')[0] || settings.name,
          }),
        });
        const data = (await res.json()) as { reply?: string; error?: string };
        if (!res.ok || !data.reply) {
          throw new Error(data.error || 'Unable to reach FoodGuard AI Assistant.');
        }
        setChatMessages((prev) => [
          ...prev,
          { id: `msg-${Date.now()}-a`, role: 'assistant', text: data.reply! },
        ]);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Network error contacting AI assistant.';
        setChatError(message);
      } finally {
        setChatLoading(false);
      }
    },
    [chatLoading, chatMessages, inventory, settings.name]
  );

  const counts = useMemo(() => {
    const fresh = inventory.filter((i) => i.status === 'Fresh').length;
    const useSoon = inventory.filter((i) => i.status === 'Use Soon').length;
    const highRisk = inventory.filter((i) => i.status === 'High Risk').length;
    return {
      total: inventory.length,
      fresh,
      useSoon,
      highRisk,
    };
  }, [inventory]);

  const unreadAlertsCount = useMemo(() => alerts.filter((a) => !a.read).length, [alerts]);

  const value = useMemo<AppContextValue>(
    () => ({
      route,
      navigate,
      inventory,
      addFoodItem,
      updateFoodItem,
      deleteFoodItem,
      scanHistory,
      addScanRecord,
      alerts,
      unreadAlertsCount,
      markAlertRead,
      markAllAlertsRead,
      settings,
      updateSettings,
      assistantOpen,
      setAssistantOpen,
      chatMessages,
      chatLoading,
      chatError,
      sendChatMessage,
      openAddInventoryModalOnVisit,
      setOpenAddInventoryModalOnVisit,
      inventorySearchSeed,
      setInventorySearchSeed,
      counts,
    }),
    [
      route,
      navigate,
      inventory,
      addFoodItem,
      updateFoodItem,
      deleteFoodItem,
      scanHistory,
      addScanRecord,
      alerts,
      unreadAlertsCount,
      markAlertRead,
      markAllAlertsRead,
      settings,
      updateSettings,
      assistantOpen,
      chatMessages,
      chatLoading,
      chatError,
      sendChatMessage,
      openAddInventoryModalOnVisit,
      inventorySearchSeed,
      counts,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
