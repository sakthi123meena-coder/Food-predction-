import React, { useRef, useState } from 'react';
import {
  Camera,
  Eye,
  FlaskConical,
  Info,
  Loader2,
  PackagePlus,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Upload,
} from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { StatusBadge } from '../components/StatusBadge';
import { useApp } from '../context/AppContext';
import { SCANNER_SAMPLES } from '../data/seed';
import type { FreshnessStatus, InventoryCategory } from '../types';

interface ScanResult {
  name: string;
  category: string;
  status: FreshnessStatus;
  statusLabel: string;
  shelfLife: string;
  estimatedDays: number;
  confidence: number;
  warnings: string;
  storage: string;
  safety: string;
}

function mapCategoryToInventory(cat: string): InventoryCategory {
  const lower = cat.toLowerCase();
  if (lower.includes('dairy') || lower.includes('egg')) return 'Dairy';
  if (lower.includes('grain') || lower.includes('leftover') || lower.includes('rice')) return 'Grains';
  if (lower.includes('meat') || lower.includes('seafood') || lower.includes('poultry')) return 'Meat & Seafood';
  if (lower.includes('pantry') || lower.includes('packaged')) return 'Pantry';
  return 'Produce';
}

function addDays(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return new Date().toISOString().slice(0, 10);
  d.setDate(d.getDate() + Math.max(0, days));
  return d.toISOString().slice(0, 10);
}

export function ScannerPage() {
  const { addFoodItem, addScanRecord, navigate } = useApp();
  const [previewImg, setPreviewImg] = useState<string>(SCANNER_SAMPLES.spinach.img);
  const [uploadedDataUrl, setUploadedDataUrl] = useState<string | null>(null);
  const [foodName, setFoodName] = useState(SCANNER_SAMPLES.spinach.name);
  const [category, setCategory] = useState(SCANNER_SAMPLES.spinach.category);
  const [purchaseDate, setPurchaseDate] = useState(SCANNER_SAMPLES.spinach.purchaseDate);
  const [storageCondition, setStorageCondition] = useState(SCANNER_SAMPLES.spinach.storageCondition);
  const [isDragging, setIsDragging] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState(false);
  const [result, setResult] = useState<ScanResult>({
    name: SCANNER_SAMPLES.spinach.name,
    category: SCANNER_SAMPLES.spinach.category,
    status: SCANNER_SAMPLES.spinach.status,
    statusLabel: SCANNER_SAMPLES.spinach.statusLabel,
    shelfLife: SCANNER_SAMPLES.spinach.shelfLife,
    estimatedDays: SCANNER_SAMPLES.spinach.estimatedDays,
    confidence: SCANNER_SAMPLES.spinach.confidence,
    warnings: SCANNER_SAMPLES.spinach.warnings,
    storage: SCANNER_SAMPLES.spinach.storage,
    safety: SCANNER_SAMPLES.spinach.safety,
  });

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  const loadSample = (key: keyof typeof SCANNER_SAMPLES) => {
    const s = SCANNER_SAMPLES[key];
    setPreviewImg(s.img);
    setUploadedDataUrl(null);
    setFoodName(s.name);
    setCategory(s.category);
    setPurchaseDate(s.purchaseDate);
    setStorageCondition(s.storageCondition);
    setError(null);
    setSavedToast(false);
    setResult({
      name: s.name,
      category: s.category,
      status: s.status,
      statusLabel: s.statusLabel,
      shelfLife: s.shelfLife,
      estimatedDays: s.estimatedDays,
      confidence: s.confidence,
      warnings: s.warnings,
      storage: s.storage,
      safety: s.safety,
    });
  };

  const handleFile = (file?: File) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result;
      if (typeof dataUrl === 'string') {
        setPreviewImg(dataUrl);
        setUploadedDataUrl(dataUrl);
        setSavedToast(false);
        setError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSavedToast(false);
    try {
      const res = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          foodName: foodName.trim(),
          category,
          purchaseDate,
          storageCondition,
          imageDataUrl: uploadedDataUrl || undefined,
        }),
      });
      const data = (await res.json()) as ScanResult & { error?: string };
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Could not analyze food item.');
      }
      setResult(data);
      addScanRecord({
        name: data.name,
        category: data.category,
        shelfLife: data.shelfLife,
        status: data.status,
        confidence: data.confidence,
        scannedAt: new Date().toISOString().slice(0, 10),
        warnings: data.warnings,
        storage: data.storage,
        safety: data.safety,
        img: previewImg,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete freshness analysis.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToInventory = () => {
    const today = new Date().toISOString().slice(0, 10);
    const expiry = addDays(today, result.estimatedDays);
    addFoodItem({
      name: result.name,
      category: mapCategoryToInventory(result.category),
      location: storageCondition.split('(')[0].trim() || 'Refrigerator',
      purchase: purchaseDate,
      expiry,
      status: result.status,
      daysLabel: result.shelfLife,
      img: uploadedDataUrl ? previewImg : previewImg,
    });
    setSavedToast(true);
  };

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-headline text-[28px] sm:text-[32px] leading-[40px] font-semibold text-light-on-surface dark:text-dark-on-surface">
            AI Food Freshness Scanner
          </h1>
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Upload a food photo and storage details for an AI-assisted freshness &amp; shelf-life estimate.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-xs font-semibold self-start whitespace-nowrap">
          <FlaskConical className="w-4 h-4" aria-hidden="true" />
          Gemini Vision Analysis
        </span>
      </div>

      {/* Safety Disclaimer */}
      <div
        role="alert"
        className="flex items-start gap-3 p-4 rounded-md bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container border border-light-outline-variant dark:border-dark-outline-variant"
      >
        <Info className="w-5 h-5 text-light-primary dark:text-dark-primary mt-0.5 shrink-0" aria-hidden="true" />
        <span className="text-sm leading-relaxed">
          <strong>Important:</strong> Predictions shown here are illustrative AI estimates, not guaranteed safety certifications. An image alone cannot confirm food is safe to eat—always check odor, texture, and official food safety guidance.
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Upload & Form */}
        <section className="lg:col-span-6 bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-6 shadow-sm flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-headline text-[18px] font-semibold text-light-on-surface dark:text-dark-on-surface">
              1. Upload &amp; Food Details
            </h2>
            <div className="flex items-center gap-1.5">
              {(['spinach', 'rice', 'strawberries'] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => loadSample(key)}
                  className="px-2.5 py-1 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold hover:border-light-primary dark:hover:border-dark-primary transition-colors capitalize"
                >
                  {key === 'rice' ? 'Cooked Rice' : key}
                </button>
              ))}
            </div>
          </div>

          {/* Drag & Drop / Preview Area */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              handleFile(e.dataTransfer.files?.[0]);
            }}
            className={`border-2 border-dashed rounded-lg p-4 bg-light-surface-container-low dark:bg-dark-surface-container-high flex flex-col items-center justify-center text-center gap-3 transition-colors ${
              isDragging
                ? 'border-light-primary dark:border-dark-primary'
                : 'border-light-outline-variant dark:border-dark-outline-variant'
            }`}
          >
            <SafeImage
              src={previewImg}
              alt="Selected food preview"
              className="w-full h-52 object-cover rounded-md"
            />
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary transition-colors"
              >
                <Upload className="w-4 h-4" aria-hidden="true" />
                <span>Upload Image</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary transition-colors"
              >
                <Camera className="w-4 h-4" aria-hidden="true" />
                <span>Use Camera</span>
              </button>
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
            </div>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Drag and drop an image, snap a photo, or pick a quick sample above.
            </p>
          </div>

          <form onSubmit={(e) => void handleAnalyze(e)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                Food Name
              </span>
              <input
                type="text"
                required
                value={foodName}
                onChange={(e) => setFoodName(e.target.value)}
                className="w-full px-3 py-2.5 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-sm focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                Food Category
              </span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-sm focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              >
                <option value="Leafy Greens & Vegetables">Leafy Greens &amp; Vegetables</option>
                <option value="Berries & Fruits">Berries &amp; Fruits</option>
                <option value="Cooked Grains & Leftovers">Cooked Grains &amp; Leftovers</option>
                <option value="Dairy & Eggs">Dairy &amp; Eggs</option>
                <option value="Meat & Seafood">Meat &amp; Seafood</option>
                <option value="Pantry & Baked Goods">Pantry &amp; Baked Goods</option>
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                Date of Purchase
              </span>
              <input
                type="date"
                required
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-sm tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>

            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                Storage Condition
              </span>
              <select
                value={storageCondition}
                onChange={(e) => setStorageCondition(e.target.value)}
                className="w-full px-3 py-2.5 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-sm focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              >
                <option value="Refrigerator (Crisper Drawer, 2–4°C)">Refrigerator (Crisper Drawer, 2–4°C)</option>
                <option value="Refrigerator (Middle Shelf, 4°C)">Refrigerator (Middle Shelf, 4°C)</option>
                <option value="Freezer (-18°C)">Freezer (-18°C)</option>
                <option value="Room Temperature (20–24°C)">Room Temperature (20–24°C)</option>
              </select>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="sm:col-span-2 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm hover:opacity-90 active:scale-[0.98] transition-all text-sm font-semibold disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                  <span>Analyzing with AI...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" aria-hidden="true" />
                  <span>Analyze Food</span>
                </>
              )}
            </button>
          </form>
        </section>

        {/* Right: Analysis Result Interface */}
        <section className="lg:col-span-6 bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-6 shadow-sm flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-headline text-[18px] font-semibold text-light-on-surface dark:text-dark-on-surface">
              2. Illustrative Freshness Result
            </h2>
            <span className="font-mono text-[13px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              Confidence: {result.confidence}%
            </span>
          </div>

          {error && (
            <div role="alert" className="p-4 rounded-md bg-status-risk-bg text-on-status-risk-bg text-sm">
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex flex-col gap-4 py-6">
              <div className="flex items-center gap-2 text-light-primary dark:text-dark-primary">
                <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                <span className="text-sm font-semibold">Estimating freshness &amp; shelf life...</span>
              </div>
              <div className="h-16 rounded-md bg-light-surface-container dark:bg-dark-surface-container-high animate-pulse" />
              <div className="h-24 rounded-md bg-light-surface-container dark:bg-dark-surface-container-high animate-pulse" />
              <div className="h-24 rounded-md bg-light-surface-container dark:bg-dark-surface-container-high animate-pulse" />
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant">
                <div>
                  <p className="font-headline text-[24px] leading-[32px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                    {result.name}
                  </p>
                  <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {result.category}
                  </p>
                </div>
                <StatusBadge status={result.status} label={result.statusLabel} size="md" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant">
                  <p className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Estimated Remaining Shelf Life
                  </p>
                  <p className="font-headline text-[24px] leading-[32px] font-semibold text-light-primary dark:text-dark-primary tabular-nums mt-1">
                    {result.shelfLife}
                  </p>
                </div>
                <div className="p-4 rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant">
                  <p className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Model Confidence (Illustrative)
                  </p>
                  <p className="font-headline text-[24px] leading-[32px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums mt-1">
                    {result.confidence}%
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1">
                <h3 className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface flex items-center gap-1.5">
                  <Eye className="w-4 h-4 text-amber-accent" aria-hidden="true" />
                  Potential Spoilage Warning Signs
                </h3>
                <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                  {result.warnings}
                </p>
              </div>

              <div className="p-4 rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1">
                <h3 className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface flex items-center gap-1.5">
                  <Snowflake className="w-4 h-4 text-light-primary dark:text-dark-primary" aria-hidden="true" />
                  Storage Recommendations
                </h3>
                <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                  {result.storage}
                </p>
              </div>

              <div className="p-4 rounded-md bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container flex flex-col gap-1">
                <h3 className="text-sm font-semibold flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  Food Safety Tip
                </h3>
                <p className="text-sm leading-relaxed">{result.safety}</p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleSaveToInventory}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-sm font-semibold hover:opacity-90 transition-opacity"
                >
                  <PackagePlus className="w-4 h-4" aria-hidden="true" />
                  <span>Save to My Inventory</span>
                </button>
                {savedToast && (
                  <button
                    type="button"
                    onClick={() => navigate('inventory')}
                    className="text-xs font-semibold text-light-primary dark:text-dark-primary hover:underline"
                  >
                    Saved! View in Inventory →
                  </button>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
