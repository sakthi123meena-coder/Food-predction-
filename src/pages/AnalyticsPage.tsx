import { useMemo, useState } from 'react';
import { FileDown } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MONTHLY_WASTE_TREND } from '../data/seed';

export function AnalyticsPage() {
  const { inventory, counts } = useApp();
  const [toastVisible, setToastVisible] = useState(false);
  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);

  const freshnessCompliance = counts.total
    ? Math.round(((counts.fresh + counts.useSoon) / counts.total) * 100)
    : 89;

  const categoryBreakdown = useMemo(() => {
    const total = inventory.length || 1;
    const produce = inventory.filter((i) => i.category === 'Produce').length;
    const dairy = inventory.filter((i) => i.category === 'Dairy').length;
    const grains = inventory.filter((i) => i.category === 'Grains').length;
    const other = inventory.filter(
      (i) => i.category === 'Pantry' || i.category === 'Meat & Seafood'
    ).length;
    return [
      { label: 'Produce & Leafy Greens', pct: Math.round((produce / total) * 100), barClass: 'bg-light-primary dark:bg-dark-primary' },
      { label: 'Dairy & Eggs', pct: Math.round((dairy / total) * 100), barClass: 'bg-amber-accent' },
      { label: 'Cooked Grains & Leftovers', pct: Math.round((grains / total) * 100), barClass: 'bg-light-secondary dark:bg-dark-secondary' },
      { label: 'Pantry & Protein', pct: Math.round((other / total) * 100), barClass: 'bg-light-outline dark:bg-dark-outline' },
    ];
  }, [inventory]);

  const handleDownloadReport = () => {
    const lines = [
      'FoodGuard AI — Monthly Kitchen Summary Report',
      `Generated: ${new Date().toISOString().slice(0, 10)}`,
      '',
      `Total Monitored Items: ${counts.total}`,
      `Fresh: ${counts.fresh}`,
      `Use Soon: ${counts.useSoon}`,
      `High Risk: ${counts.highRisk}`,
      `Freshness Compliance: ${freshnessCompliance}%`,
      '',
      'Item,Category,Location,Purchase Date,Est. Expiry,Status',
      ...inventory.map(
        (it) =>
          `"${it.name}","${it.category}","${it.location}",${it.purchase},${it.expiry},"${it.status}"`
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `foodguard-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setToastVisible(true);
  };

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-headline text-[28px] sm:text-[32px] leading-[40px] font-semibold text-light-on-surface dark:text-dark-on-surface">
            Analytics &amp; Reports
          </h1>
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Illustrative kitchen freshness trends, waste reduction metrics, and category insights.
          </p>
        </div>
        <button
          type="button"
          onClick={handleDownloadReport}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-sm font-semibold shadow-sm hover:opacity-90 self-start whitespace-nowrap"
        >
          <FileDown className="w-4 h-4" aria-hidden="true" />
          <span>Download Report</span>
        </button>
      </div>

      {toastVisible && (
        <div
          role="status"
          className="p-4 rounded-md bg-status-fresh-bg text-on-status-fresh-bg flex items-center justify-between gap-4"
        >
          <span className="text-sm">
            Monthly FoodGuard AI Summary exported as CSV.
          </span>
          <button
            type="button"
            onClick={() => setToastVisible(false)}
            className="text-xs font-semibold hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* KPI Summary */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-6 shadow-sm">
          <p className="text-sm font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Monthly Waste Reduced
          </p>
          <p className="font-headline text-[32px] leading-[40px] font-semibold text-light-primary dark:text-dark-primary tabular-nums mt-1">
            34%
          </p>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            ~4.2 kg saved vs. October baseline
          </p>
        </article>
        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-6 shadow-sm">
          <p className="text-sm font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Freshness Compliance
          </p>
          <p className="font-headline text-[32px] leading-[40px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums mt-1">
            {freshnessCompliance}%
          </p>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            Items currently outside High Risk stage
          </p>
        </article>
        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-6 shadow-sm">
          <p className="text-sm font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Est. Monthly Savings
          </p>
          <p className="font-headline text-[32px] leading-[40px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums mt-1">
            $48.50
          </p>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            Illustrative household grocery savings
          </p>
        </article>
      </section>

      {/* Charts Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <article className="lg:col-span-7 bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-6 shadow-sm flex flex-col gap-4">
          <div>
            <h2 className="font-headline text-[18px] font-semibold text-light-on-surface dark:text-dark-on-surface">
              Monthly Food Waste Reduction (kg saved)
            </h2>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Illustrative 6-month trend from July to December
            </p>
          </div>
          <svg
            viewBox="0 0 520 200"
            className="w-full h-52"
            role="img"
            aria-label="Monthly waste reduction chart showing steady increase from 1.6kg in July to 4.2kg in December"
          >
            <line
              x1="40"
              y1="165"
              x2="500"
              y2="165"
              className="stroke-light-outline-variant dark:stroke-dark-outline-variant"
              strokeWidth="1.5"
            />
            {MONTHLY_WASTE_TREND.map((item, idx) => {
              const x = 65 + idx * 73;
              const height = Math.round((item.kg / 4.2) * 131);
              const y = 165 - height;
              const isHighlighted = hoveredMonth === item.month || (!hoveredMonth && item.month === 'Dec');
              return (
                <g
                  key={item.month}
                  onMouseEnter={() => setHoveredMonth(item.month)}
                  onMouseLeave={() => setHoveredMonth(null)}
                  className="cursor-pointer"
                >
                  <rect
                    x={x}
                    y={y}
                    width="44"
                    height={height}
                    rx="6"
                    fill={item.fill}
                    opacity={isHighlighted ? 1 : 0.88}
                  />
                  {isHighlighted && (
                    <text
                      x={x + 22}
                      y={y - 8}
                      textAnchor="middle"
                      fill="#15803D"
                      className="font-mono dark:fill-dark-primary"
                      fontSize="12"
                      fontWeight="600"
                    >
                      {item.kg.toFixed(1)}kg
                    </text>
                  )}
                  <text
                    x={x + 22}
                    y={185}
                    textAnchor="middle"
                    className={
                      isHighlighted
                        ? 'fill-light-on-surface dark:fill-dark-on-surface'
                        : 'fill-light-on-surface-variant dark:fill-dark-on-surface-variant'
                    }
                    fontSize="12"
                    fontWeight={isHighlighted ? '600' : '400'}
                  >
                    {item.month}
                  </text>
                </g>
              );
            })}
          </svg>
        </article>

        {/* Category Distribution */}
        <article className="lg:col-span-5 bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-6 shadow-sm flex flex-col justify-between gap-4">
          <div>
            <h2 className="font-headline text-[18px] font-semibold text-light-on-surface dark:text-dark-on-surface">
              Food Category Distribution
            </h2>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Live share of monitored items by category
            </p>
          </div>
          <div className="flex flex-col gap-4">
            {categoryBreakdown.map((cat) => (
              <div key={cat.label}>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span className="text-light-on-surface dark:text-dark-on-surface">{cat.label}</span>
                  <span className="font-mono tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {cat.pct}%
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high overflow-hidden">
                  <div
                    className={`h-2.5 rounded-full transition-all duration-300 ${cat.barClass}`}
                    style={{ width: `${cat.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}
