export type RouteId =
  | 'landing'
  | 'dashboard'
  | 'scanner'
  | 'shelf-life'
  | 'inventory'
  | 'notifications'
  | 'analytics'
  | 'settings';

export type FreshnessStatus = 'Fresh' | 'Use Soon' | 'High Risk';

export type InventoryCategory = 'Produce' | 'Dairy' | 'Grains' | 'Meat & Seafood' | 'Pantry';

export interface FoodItem {
  id: string;
  name: string;
  category: InventoryCategory;
  location: string;
  purchase: string;
  expiry: string;
  status: FreshnessStatus;
  daysLabel: string;
  img?: string;
}

export interface ScanRecord {
  id: string;
  name: string;
  category: string;
  shelfLife: string;
  status: FreshnessStatus;
  confidence: number;
  scannedAt: string;
  warnings: string;
  storage: string;
  safety: string;
  img?: string;
}

export interface AlertItem {
  id: string;
  type: 'Safety Warning' | 'Approaching Expiry' | 'Storage Reminder' | 'Inventory Update';
  severity: 'risk' | 'warning' | 'info' | 'fresh';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  actionLabel?: string;
  actionRoute?: RouteId;
  itemId?: string;
}

export type ThemePreference = 'light' | 'high-contrast' | 'dark';

export interface UserSettings {
  name: string;
  email: string;
  kitchenType: string;
  language: string;
  theme: ThemePreference;
  avatarUrl: string;
  notifications: {
    expiringSoon: boolean;
    highRisk: boolean;
    weeklyDigest: boolean;
  };
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}
