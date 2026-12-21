import {
  AlertTriangle,
  Bot,
  Camera,
  CheckCircle2,
  Clock,
  Package,
  Plus,
  TrendingUp,
} from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { StatusBadge } from '../components/StatusBadge';
import { useApp } from '../context/AppContext';

export function DashboardPage() {
  const {
    navigate,
    inventory,
    scanHistory,
    counts,
    settings,
    setAssistantOpen,
    sendChatMessage,
    setOpenAddInventoryModalOnVisit,
    setInventorySearchSeed,
  } = useApp();

  const firstName = settings.name.split(' ')[0] || 'there';
  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const expiringItems = [...inventory]
    .filter((i) => i.status === 'High Risk' || i.status === 'Use Soon')
    .sort((a, b) => (a.status === 'High Risk' ? -1 : b.status === 'High Risk' ? 1 : a.expiry.localeCompare(b.expiry)))
    .slice(0, 3);

  const circumference = 2 * Math.PI * 46;
  const freshPct = counts.total ? Math.round((counts.fresh / counts.total) * 100) : 0;
  const warnPct = counts.total ? Math.round((counts.useSoon / counts.total) * 100) : 0;
  const riskPct = counts.total ? Math.max(0, 100 - freshPct - warnPct) : 0;

  const freshDash = counts.total ? (counts.fresh / counts.total) * circumference : 0;
  const warnDash = counts.total ? (counts.useSoon / counts.total) * circumference : 0;
  const riskDash = counts.total ? (counts.highRisk / counts.total) * circumference : 0;

  const handleAddItem = () => {
    setOpenAddInventoryModalOnVisit(true);
    navigate('inventory');
  };

  const handleInspectItem = (name: string) => {
    setInventorySearchSeed(name);
    navigate('inventory');
  };

  const priorityItem = expiringItems[0];

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 flex flex-col gap-6">
      {/* Welcome Header & Quick Actions */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-[28px] sm:text-[32px] leading-[40px] font-semibold text-light-on-surface dark:text-dark-on-surface">
            Good morning, {firstName}
          </h1>
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Your kitchen safety overview for {todayLabel} — {counts.highRisk}{' '}
            {counts.highRisk === 1 ? 'item needs' : 'items need'} immediate attention today.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('scanner')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm hover:opacity-90 transition-opacity text-sm font-semibold whitespace-nowrap"
          >
            <Camera className="w-4 h-4" aria-hidden="true" />
            <span>Scan Food</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('shelf-life')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container hover:bg-light-secondary-container dark:hover:bg-dark-secondary-container transition-colors text-sm font-semibold whitespace-nowrap"
          >
            <TrendingUp className="w-4 h-4" aria-hidden="true" />
            <span>Predict Shelf Life</span>
          </button>
          <button
            type="button"
            onClick={handleAddItem}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary transition-colors text-sm font-semibold whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add Item</span>
          </button>
        </div>
      </section>

      {/* Overview Metric Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
        <button
          type="button"
          onClick={() => navigate('inventory')}
          className="text-left bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-6 shadow-sm hover:border-light-primary dark:hover:border-dark-primary transition-colors flex flex-col justify-between gap-2 h-full"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-sm font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Total Monitored
            </span>
            <Package className="w-5 h-5 text-light-primary dark:text-dark-primary" aria-hidden="true" />
          </div>
          <p className="font-headline text-[32px] leading-[40px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {counts.total}
          </p>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Across fridge, freezer &amp; pantry
          </p>
        </button>

        <button
          type="button"
          onClick={() => navigate('inventory')}
          className="text-left bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-6 shadow-sm hover:border-light-primary dark:hover:border-dark-primary transition-colors flex flex-col justify-between gap-2 h-full"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-sm font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Fresh Items
            </span>
            <CheckCircle2 className="w-5 h-5 text-status-fresh" aria-hidden="true" />
          </div>
          <p className="font-headline text-[32px] leading-[40px] font-semibold text-status-fresh tabular-nums">
            {counts.fresh}
          </p>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {freshPct}% of inventory in optimal range
          </p>
        </button>

        <button
          type="button"
          onClick={() => navigate('notifications')}
          className="text-left bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-6 shadow-sm hover:border-light-primary dark:hover:border-dark-primary transition-colors flex flex-col justify-between gap-2 h-full"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-sm font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Needs Attention
            </span>
            <Clock className="w-5 h-5 text-status-warning" aria-hidden="true" />
          </div>
          <p className="font-headline text-[32px] leading-[40px] font-semibold text-status-warning tabular-nums">
            {counts.useSoon}
          </p>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Prioritize in meals over 48 hrs
          </p>
        </button>

        <button
          type="button"
          onClick={() => navigate('notifications')}
          className="text-left bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-6 shadow-sm hover:border-light-primary dark:hover:border-dark-primary transition-colors flex flex-col justify-between gap-2 h-full"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-sm font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              High Risk / Expiring
            </span>
            <AlertTriangle className="w-5 h-5 text-status-risk" aria-hidden="true" />
          </div>
          <p className="font-headline text-[32px] leading-[40px] font-semibold text-status-risk tabular-nums">
            {counts.highRisk}
          </p>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Inspect carefully before use
          </p>
        </button>
      </section>

      {/* Middle Row: Freshness Distribution + Expiring Soon */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <article className="lg:col-span-5 bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-6 shadow-sm flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-headline text-[18px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                Freshness Distribution
              </h2>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Live breakdown from your inventory
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('analytics')}
              className="text-xs font-semibold text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap"
            >
              Full Report
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6 my-auto">
            <svg
              viewBox="0 0 120 120"
              className="w-36 h-36 shrink-0"
              role="img"
              aria-label={`Freshness distribution: ${freshPct}% Fresh, ${warnPct}% Use Soon, ${riskPct}% High Risk`}
            >
              <circle
                cx="60"
                cy="60"
                r="46"
                fill="none"
                className="stroke-light-surface-container dark:stroke-dark-surface-container-high"
                strokeWidth="16"
              />
              {freshDash > 0 && (
                <circle
                  cx="60"
                  cy="60"
                  r="46"
                  fill="none"
                  stroke="#15803D"
                  strokeWidth="16"
                  strokeDasharray={`${freshDash} ${circumference}`}
                  strokeDashoffset="0"
                  transform="rotate(-90 60 60)"
                />
              )}
              {warnDash > 0 && (
                <circle
                  cx="60"
                  cy="60"
                  r="46"
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="16"
                  strokeDasharray={`${warnDash} ${circumference}`}
                  strokeDashoffset={-freshDash}
                  transform="rotate(-90 60 60)"
                />
              )}
              {riskDash > 0 && (
                <circle
                  cx="60"
                  cy="60"
                  r="46"
                  fill="none"
                  stroke="#BA1A1A"
                  strokeWidth="16"
                  strokeDasharray={`${riskDash} ${circumference}`}
                  strokeDashoffset={-(freshDash + warnDash)}
                  transform="rotate(-90 60 60)"
                />
              )}
              <text
                x="60"
                y="57"
                textAnchor="middle"
                className="fill-light-on-surface dark:fill-dark-on-surface font-headline"
                fontSize="18"
                fontWeight="700"
              >
                {counts.total}
              </text>
              <text
                x="60"
                y="73"
                textAnchor="middle"
                className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant"
                fontSize="10"
              >
                Items
              </text>
            </svg>

            <div className="flex flex-col gap-3 w-full">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm text-light-on-surface dark:text-dark-on-surface">
                  <span className="w-3 h-3 rounded-full bg-status-fresh" aria-hidden="true" />
                  Fresh
                </span>
                <span className="font-mono text-[13px] font-medium text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {counts.fresh} ({freshPct}%)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm text-light-on-surface dark:text-dark-on-surface">
                  <span className="w-3 h-3 rounded-full bg-amber-accent" aria-hidden="true" />
                  Use Soon
                </span>
                <span className="font-mono text-[13px] font-medium text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {counts.useSoon} ({warnPct}%)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm text-light-on-surface dark:text-dark-on-surface">
                  <span className="w-3 h-3 rounded-full bg-status-risk" aria-hidden="true" />
                  High Risk
                </span>
                <span className="font-mono text-[13px] font-medium text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {counts.highRisk} ({riskPct}%)
                </span>
              </div>
            </div>
          </div>
        </article>

        {/* Expiring Soon Section */}
        <article className="lg:col-span-7 bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-6 shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-headline text-[18px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                Expiring Soon — Act Today
              </h2>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Estimated windows based on storage method
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('inventory')}
              className="text-xs font-semibold text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap"
            >
              Manage Inventory
            </button>
          </div>

          {expiringItems.length === 0 ? (
            <div className="p-6 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high text-center text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Everything in your kitchen is currently marked Fresh. Great job minimizing waste!
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {expiringItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleInspectItem(item.name)}
                  className="w-full text-left flex flex-wrap items-center justify-between gap-3 p-3 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <SafeImage
                      src={item.img}
                      alt={item.name}
                      className="w-12 h-12 rounded-md object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-base font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                        {item.location} · Purchased {item.purchase}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`font-mono text-[13px] font-medium tabular-nums ${
                        item.status === 'High Risk'
                          ? 'text-status-risk'
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      {item.daysLabel}
                    </span>
                    <StatusBadge status={item.status} />
                  </div>
                </button>
              ))}
            </div>
          )}
        </article>
      </section>

      {/* Bottom Row: Recent Analysis History + AI Assistant Preview Card */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <article className="lg:col-span-7 bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-6 shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-[18px] font-semibold text-light-on-surface dark:text-dark-on-surface">
              Recent Food Analysis History
            </h2>
            <button
              type="button"
              onClick={() => navigate('scanner')}
              className="text-xs font-semibold text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap"
            >
              New Scan
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant text-xs font-semibold">
                  <th className="py-2 pr-4">Food Item</th>
                  <th className="py-2 pr-4">Category</th>
                  <th className="py-2 pr-4">Est. Shelf Life</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant text-sm">
                {scanHistory.slice(0, 5).map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-light-surface-container-low/60 dark:hover:bg-dark-surface-container-high/50 transition-colors"
                  >
                    <td className="py-3 pr-4 font-semibold text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                      {row.name}
                    </td>
                    <td className="py-3 pr-4 text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                      {row.category}
                    </td>
                    <td className="py-3 pr-4 font-mono text-[13px] tabular-nums whitespace-nowrap">
                      {row.shelfLife}
                    </td>
                    <td className="py-3">
                      <StatusBadge status={row.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        {/* AI Assistant Preview Card */}
        <article className="lg:col-span-5 bg-light-primary-container dark:bg-dark-primary-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-6 shadow-sm flex flex-col justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0">
              <Bot className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-headline text-[18px] font-semibold text-light-on-primary-container dark:text-dark-on-primary-container">
                FoodGuard AI Assistant
              </h2>
              <p className="text-xs text-light-on-primary-container/90 dark:text-dark-on-primary-container/90">
                Ask me about storage, spoilage signs, or what to cook first.
              </p>
            </div>
          </div>

          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container rounded-md p-4 border border-light-outline-variant dark:border-dark-outline-variant">
            <p className="text-sm leading-relaxed text-light-on-surface dark:text-dark-on-surface">
              {priorityItem
                ? `"You have ${priorityItem.name} marked ${priorityItem.status} (${priorityItem.location}). Inspect it carefully today, reheat leftovers to 74°C (165°F), or discard if uncertain."`
                : `"All logged items look fresh right now. Ask me how to extend shelf life for any ingredient in your kitchen."`}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => void sendChatMessage('Which food items should I use first?')}
              className="px-3 py-1.5 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-xs font-semibold hover:border-light-primary dark:hover:border-dark-primary transition-colors"
            >
              Which items should I use first?
            </button>
            <button
              type="button"
              onClick={() => void sendChatMessage('How long can cooked rice be stored?')}
              className="px-3 py-1.5 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-xs font-semibold hover:border-light-primary dark:hover:border-dark-primary transition-colors"
            >
              Cooked rice storage?
            </button>
          </div>

          <button
            type="button"
            onClick={() => setAssistantOpen(true)}
            className="w-full py-2.5 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            Chat with FoodGuard AI
          </button>
        </article>
      </section>
    </div>
  );
}
