import { AlertTriangle, CheckCircle2, Clock, Snowflake } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { AlertItem } from '../types';

function alertStyles(severity: AlertItem['severity']) {
  switch (severity) {
    case 'risk':
      return {
        badge: 'bg-status-risk-bg text-on-status-risk-bg',
        iconBg: 'bg-status-risk-bg text-on-status-risk-bg',
        Icon: AlertTriangle,
      };
    case 'warning':
      return {
        badge: 'bg-status-warning-bg text-on-status-warning-bg',
        iconBg: 'bg-status-warning-bg text-on-status-warning-bg',
        Icon: Clock,
      };
    case 'info':
      return {
        badge: 'bg-light-primary-container text-light-on-primary-container',
        iconBg: 'bg-light-primary-container text-light-on-primary-container',
        Icon: Snowflake,
      };
    default:
      return {
        badge: 'bg-status-fresh-bg text-on-status-fresh-bg',
        iconBg: 'bg-status-fresh-bg text-on-status-fresh-bg',
        Icon: CheckCircle2,
      };
  }
}

export function NotificationsPage() {
  const {
    alerts,
    unreadAlertsCount,
    markAlertRead,
    markAllAlertsRead,
    navigate,
    inventory,
    setInventorySearchSeed,
  } = useApp();

  const handleAction = (alert: AlertItem) => {
    markAlertRead(alert.id);
    if (alert.itemId) {
      const target = inventory.find((i) => i.id === alert.itemId);
      if (target) setInventorySearchSeed(target.name);
    }
    if (alert.actionRoute) navigate(alert.actionRoute);
  };

  return (
    <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-headline text-[28px] sm:text-[32px] leading-[40px] font-semibold text-light-on-surface dark:text-dark-on-surface">
            Smart Alerts &amp; Notifications
          </h1>
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Stay ahead of expiring ingredients, storage reminders, and safety warnings.
            {unreadAlertsCount > 0 ? ` (${unreadAlertsCount} unread)` : ' (All caught up)'}
          </p>
        </div>
        <button
          type="button"
          onClick={markAllAlertsRead}
          disabled={unreadAlertsCount === 0}
          className="px-4 py-2 rounded-md bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-sm font-semibold hover:bg-light-secondary-container dark:hover:bg-dark-secondary-container self-start disabled:opacity-50 whitespace-nowrap transition-colors"
        >
          Mark all as read
        </button>
      </div>

      <div className="flex flex-col gap-4">
        {alerts.map((alert) => {
          const { badge, iconBg, Icon } = alertStyles(alert.severity);
          return (
            <article
              key={alert.id}
              onClick={() => markAlertRead(alert.id)}
              className={`bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-4 shadow-sm flex flex-col sm:flex-row sm:items-start justify-between gap-4 transition-opacity cursor-pointer ${
                alert.read ? 'opacity-65' : ''
              }`}
            >
              <div className="flex items-start gap-4 min-w-0">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${iconBg}`}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${badge}`}>
                      {alert.type}
                    </span>
                    <span className="font-mono text-[13px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      {alert.timestamp}
                    </span>
                  </div>
                  <h2 className="text-base font-semibold text-light-on-surface dark:text-dark-on-surface mt-1">
                    {alert.title}
                  </h2>
                  <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                    {alert.message}
                  </p>
                </div>
              </div>

              {alert.actionLabel && alert.actionRoute && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleAction(alert);
                  }}
                  className="px-3 py-1.5 rounded-md bg-light-surface-container dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface text-xs font-semibold shrink-0 self-start hover:bg-light-secondary-container dark:hover:bg-dark-primary-container transition-colors whitespace-nowrap"
                >
                  {alert.actionLabel}
                </button>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
