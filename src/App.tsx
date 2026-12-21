import { AppShell } from './components/AppShell';
import { AppProvider, useApp } from './context/AppContext';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { DashboardPage } from './pages/DashboardPage';
import { InventoryPage } from './pages/InventoryPage';
import { LandingPage } from './pages/LandingPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { ScannerPage } from './pages/ScannerPage';
import { SettingsPage } from './pages/SettingsPage';
import { ShelfLifePage } from './pages/ShelfLifePage';

function AppRouter() {
  const { route } = useApp();

  if (route === 'landing') {
    return <LandingPage />;
  }

  return (
    <AppShell>
      {route === 'dashboard' && <DashboardPage />}
      {route === 'scanner' && <ScannerPage />}
      {route === 'shelf-life' && <ShelfLifePage />}
      {route === 'inventory' && <InventoryPage />}
      {route === 'notifications' && <NotificationsPage />}
      {route === 'analytics' && <AnalyticsPage />}
      {route === 'settings' && <SettingsPage />}
    </AppShell>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
