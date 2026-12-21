import React, { useState } from 'react';
import { Bot, Calculator, Loader2 } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import type { FreshnessStatus } from '../types';

interface PredictionResult {
  remainingShelfLife: string;
  expiryRange: string;
  recommendedStorage: string;
  riskTier: FreshnessStatus;
  riskLabel: string;
  timeline: {
    peakWindow: string;
    peakLabel: string;
    warningWindow: string;
    warningLabel: string;
    riskWindow: string;
    riskLabel: string;
  };
  explanation: string;
}

const DEFAULT_PREDICTION: PredictionResult = {
  remainingShelfLife: '3–4 Days',
  expiryRange: 'Dec 24 – Dec 25, 2026',
  recommendedStorage: 'Refrigerator at 1–4°C',
  riskTier: 'Fresh',
  riskLabel: 'Low Risk (Illustrative)',
  timeline: {
    peakWindow: 'Days 1–3',
    peakLabel: 'Optimal Peak',
    warningWindow: 'Day 4',
    warningLabel: 'Use Soon',
    riskWindow: 'Day 5+',
    riskLabel: 'High Risk',
  },
  explanation:
    'At 4°C inside a refrigerator, microbial growth slows significantly compared to room temperature. Because the item is firm and stored in an airtight or breathable container, it retains peak quality for roughly 3–4 more days. Always inspect for odor or texture changes before consuming.',
};

export function ShelfLifePage() {
  const [foodType, setFoodType] = useState('Leafy Greens (Spinach / Lettuce)');
  const [purchaseDate, setPurchaseDate] = useState('2026-12-18');
  const [storageMethod, setStorageMethod] = useState('Refrigerator');
  const [storageTemp, setStorageTemp] = useState('4');
  const [packaging, setPackaging] = useState('Airtight Container');
  const [condition, setCondition] = useState('Firm & Fresh');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PredictionResult>(DEFAULT_PREDICTION);

  const handleMethodChange = (next: string) => {
    setStorageMethod(next);
    if (next === 'Freezer') setStorageTemp('-18');
    else if (next === 'Room Temperature') setStorageTemp('21');
    else setStorageTemp('4');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          foodType,
          purchaseDate,
          storageMethod,
          storageTemp: Number(storageTemp),
          packaging,
          condition,
        }),
      });
      const data = (await res.json()) as PredictionResult & { error?: string };
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Could not generate shelf-life prediction.');
      }
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to estimate shelf life right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 flex flex-col gap-6">
      <div>
        <h1 className="font-headline text-[28px] sm:text-[32px] leading-[40px] font-semibold text-light-on-surface dark:text-dark-on-surface">
          Smart Shelf-Life Prediction
        </h1>
        <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Estimate remaining shelf life and expiry range based on temperature, storage method, and packaging.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Input Parameters */}
        <section className="lg:col-span-5 bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-6 shadow-sm">
          <h2 className="font-headline text-[18px] font-semibold text-light-on-surface dark:text-dark-on-surface mb-4">
            Food &amp; Storage Parameters
          </h2>
          <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1">
              <span className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                Food Type
              </span>
              <select
                value={foodType}
                onChange={(e) => setFoodType(e.target.value)}
                className="w-full px-3 py-2.5 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-sm focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              >
                <option value="Leafy Greens (Spinach / Lettuce)">Leafy Greens (Spinach / Lettuce)</option>
                <option value="Fresh Dairy (Milk / Yogurt)">Fresh Dairy (Milk / Yogurt)</option>
                <option value="Cooked Rice / Pasta">Cooked Rice / Pasta</option>
                <option value="Fresh Poultry / Meat">Fresh Poultry / Meat</option>
                <option value="Berries & Soft Fruit">Berries &amp; Soft Fruit</option>
                <option value="Fresh Seafood / Fish">Fresh Seafood / Fish</option>
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                Purchase / Prep Date
              </span>
              <input
                type="date"
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
                required
                className="w-full px-3 py-2.5 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-sm tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1">
                <span className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Storage Method
                </span>
                <select
                  value={storageMethod}
                  onChange={(e) => handleMethodChange(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-sm focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                >
                  <option value="Refrigerator">Refrigerator</option>
                  <option value="Freezer">Freezer</option>
                  <option value="Room Temperature">Room Temperature</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Storage Temp (°C)
                </span>
                <input
                  type="number"
                  value={storageTemp}
                  onChange={(e) => setStorageTemp(e.target.value)}
                  min={-25}
                  max={40}
                  required
                  className="w-full px-3 py-2.5 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-sm tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                Packaging Type
              </span>
              <select
                value={packaging}
                onChange={(e) => setPackaging(e.target.value)}
                className="w-full px-3 py-2.5 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-sm focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              >
                <option value="Airtight Container">Airtight Container</option>
                <option value="Original Sealed Packaging">Original Sealed Packaging</option>
                <option value="Breathable Bag / Perforated">Breathable Bag / Perforated</option>
                <option value="Open / Uncovered">Open / Uncovered</option>
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                Current Food Condition
              </span>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                className="w-full px-3 py-2.5 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-sm focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              >
                <option value="Firm & Fresh">Firm &amp; Fresh</option>
                <option value="Slightly Soft / Opened">Slightly Soft / Opened</option>
                <option value="Bruised / Moisture Present">Bruised / Moisture Present</option>
              </select>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="mt-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-sm font-semibold shadow-sm hover:opacity-90 transition-opacity disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                  <span>Calculating Estimate...</span>
                </>
              ) : (
                <>
                  <Calculator className="w-5 h-5" aria-hidden="true" />
                  <span>Estimate Shelf Life</span>
                </>
              )}
            </button>
          </form>
        </section>

        {/* Prediction Output */}
        <section className="lg:col-span-7 flex flex-col gap-4">
          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-6 shadow-sm flex flex-col gap-5">
            {error && (
              <div role="alert" className="p-4 rounded-md bg-status-risk-bg text-on-status-risk-bg text-sm">
                {error}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Estimated Remaining Shelf Life
                </p>
                <p className="font-headline text-[32px] leading-[38px] font-bold text-light-primary dark:text-dark-primary tabular-nums mt-0.5">
                  {result.remainingShelfLife}
                </p>
              </div>
              <StatusBadge status={result.riskTier} label={result.riskLabel} size="md" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant">
                <p className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Predicted Expiry Range
                </p>
                <p className="text-base font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums mt-1">
                  {result.expiryRange}
                </p>
              </div>
              <div className="p-4 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant">
                <p className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Recommended Storage
                </p>
                <p className="text-base font-semibold text-light-on-surface dark:text-dark-on-surface mt-1">
                  {result.recommendedStorage}
                </p>
              </div>
            </div>

            {/* Freshness Timeline */}
            <div className="p-4 rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
              <h3 className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                Freshness Timeline
              </h3>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-3 rounded-md bg-status-fresh-bg text-on-status-fresh-bg">
                  <p className="text-xs font-semibold tabular-nums">{result.timeline.peakWindow}</p>
                  <p className="text-xs mt-0.5">{result.timeline.peakLabel}</p>
                </div>
                <div className="p-3 rounded-md bg-status-warning-bg text-on-status-warning-bg">
                  <p className="text-xs font-semibold tabular-nums">{result.timeline.warningWindow}</p>
                  <p className="text-xs mt-0.5">{result.timeline.warningLabel}</p>
                </div>
                <div className="p-3 rounded-md bg-status-risk-bg text-on-status-risk-bg">
                  <p className="text-xs font-semibold tabular-nums">{result.timeline.riskWindow}</p>
                  <p className="text-xs mt-0.5">{result.timeline.riskLabel}</p>
                </div>
              </div>
            </div>

            {/* AI Explanation */}
            <div className="p-4 rounded-md bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container flex flex-col gap-1.5">
              <h3 className="text-sm font-semibold flex items-center gap-1.5">
                <Bot className="w-4 h-4" aria-hidden="true" />
                AI-Generated Explanation (Illustrative)
              </h3>
              <p className="text-sm leading-relaxed">{result.explanation}</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
