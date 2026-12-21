import React, { useState } from 'react';
import { HelpCircle, LogOut } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import type { ThemePreference } from '../types';

export function SettingsPage() {
  const { settings, updateSettings, navigate } = useApp();

  const [name, setName] = useState(settings.name);
  const [kitchenType, setKitchenType] = useState(settings.kitchenType);
  const [language, setLanguage] = useState(settings.language);
  const [theme, setTheme] = useState<ThemePreference>(settings.theme);
  const [expiringSoon, setExpiringSoon] = useState(settings.notifications.expiringSoon);
  const [highRisk, setHighRisk] = useState(settings.notifications.highRisk);
  const [weeklyDigest, setWeeklyDigest] = useState(settings.notifications.weeklyDigest);
  const [savedBanner, setSavedBanner] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      name: name.trim() || 'Maya Lin',
      kitchenType,
      language,
      theme,
      notifications: {
        expiringSoon,
        highRisk,
        weeklyDigest,
      },
    });
    setSavedBanner(true);
  };

  return (
    <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 flex flex-col gap-6">
      <div>
        <h1 className="font-headline text-[28px] sm:text-[32px] leading-[40px] font-semibold text-light-on-surface dark:text-dark-on-surface">
          Profile &amp; Settings
        </h1>
        <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Manage your account details, alert preferences, language, and support options.
        </p>
      </div>

      {savedBanner && (
        <div
          role="status"
          className="p-4 rounded-md bg-status-fresh-bg text-on-status-fresh-bg flex items-center justify-between"
        >
          <span className="text-sm">Preferences saved for this browser.</span>
          <button
            type="button"
            onClick={() => setSavedBanner(false)}
            className="text-xs font-semibold hover:underline"
          >
            Close
          </button>
        </div>
      )}

      {/* Identity Block */}
      <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <SafeImage
            src={settings.avatarUrl}
            alt={settings.name}
            variant="avatar"
            className="w-16 h-16 rounded-full object-cover shrink-0"
          />
          <div>
            <h2 className="font-headline text-[18px] font-semibold text-light-on-surface dark:text-dark-on-surface">
              {settings.name}
            </h2>
            <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {settings.email} · {settings.kitchenType}
            </p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-xs font-semibold whitespace-nowrap">
          Active Account
        </span>
      </section>

      {/* Account & Preferences Form */}
      <form
        onSubmit={handleSave}
        className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-6 shadow-sm flex flex-col gap-6"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1">
            <span className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
              Full Name
            </span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="px-3 py-2 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
              Kitchen Type
            </span>
            <select
              value={kitchenType}
              onChange={(e) => setKitchenType(e.target.value)}
              className="px-3 py-2 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-sm"
            >
              <option value="Household Kitchen">Household Kitchen</option>
              <option value="College Dorm / Shared Fridge">College Dorm / Shared Fridge</option>
              <option value="Restaurant / Café">Restaurant / Café</option>
              <option value="Grocery / Small Food Business">Grocery / Small Food Business</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
              Language
            </span>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="px-3 py-2 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-sm"
            >
              <option value="English (US)">English (US)</option>
              <option value="Spanish">Spanish</option>
              <option value="French">French</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
              Theme Preference
            </span>
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value as ThemePreference)}
              className="px-3 py-2 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-sm"
            >
              <option value="light">Clean Light &amp; Mint (Default)</option>
              <option value="high-contrast">High Contrast Light</option>
              <option value="dark">Deep Forest Dark</option>
            </select>
          </label>
        </div>

        <div className="border-t border-light-outline-variant dark:border-dark-outline-variant pt-4 flex flex-col gap-3">
          <h3 className="text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
            Notification Settings
          </h3>
          <label className="flex items-center justify-between py-1 cursor-pointer">
            <span className="text-sm text-light-on-surface dark:text-dark-on-surface">
              Expiring soon reminders (48 hours before)
            </span>
            <input
              type="checkbox"
              checked={expiringSoon}
              onChange={(e) => setExpiringSoon(e.target.checked)}
              className="w-4 h-4 rounded accent-light-primary"
            />
          </label>
          <label className="flex items-center justify-between py-1 cursor-pointer">
            <span className="text-sm text-light-on-surface dark:text-dark-on-surface">
              High-risk spoilage alerts
            </span>
            <input
              type="checkbox"
              checked={highRisk}
              onChange={(e) => setHighRisk(e.target.checked)}
              className="w-4 h-4 rounded accent-light-primary"
            />
          </label>
          <label className="flex items-center justify-between py-1 cursor-pointer">
            <span className="text-sm text-light-on-surface dark:text-dark-on-surface">
              Weekly food waste reduction digest
            </span>
            <input
              type="checkbox"
              checked={weeklyDigest}
              onChange={(e) => setWeeklyDigest(e.target.checked)}
              className="w-4 h-4 rounded accent-light-primary"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-light-outline-variant dark:border-dark-outline-variant pt-4">
          <a
            href="mailto:support@foodguard.ai"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-light-primary dark:text-dark-primary hover:underline"
          >
            <HelpCircle className="w-4 h-4" aria-hidden="true" />
            <span>Help &amp; Food Safety Support</span>
          </a>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            Save Preferences
          </button>
        </div>
      </form>

      {/* Logout Section */}
      <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-4 flex items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
            Sign out of FoodGuard AI
          </h3>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Return to the public landing page.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('landing')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-status-risk-bg text-on-status-risk-bg text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
          <span>Log Out</span>
        </button>
      </section>
    </div>
  );
}
