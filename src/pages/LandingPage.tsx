import { useState } from 'react';
import {
  Bot,
  Camera,
  CheckCircle2,
  Info,
  Menu,
  Package,
  ScanLine,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { DESIGN_IMAGES } from '../data/seed';

export function LandingPage() {
  const { navigate } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollTo = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => scrollTo('home')}
            className="flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm whitespace-nowrap shrink-0"
          >
            <div className="w-9 h-9 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </div>
            <span className="font-headline text-[18px] font-semibold tracking-tight text-light-on-surface dark:text-dark-on-surface">
              FoodGuard AI
            </span>
          </button>

          <nav className="hidden md:flex items-center gap-6" aria-label="Primary">
            <button
              type="button"
              onClick={() => scrollTo('home')}
              className="text-sm font-semibold text-light-primary dark:text-dark-primary whitespace-nowrap shrink-0"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => scrollTo('features')}
              className="text-sm font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary transition-colors whitespace-nowrap shrink-0"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollTo('how-it-works')}
              className="text-sm font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => scrollTo('about')}
              className="text-sm font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary transition-colors whitespace-nowrap shrink-0"
            >
              About
            </button>
          </nav>

          <div className="hidden md:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className="px-4 py-2 rounded-md text-sm font-semibold text-light-on-surface dark:text-dark-on-surface hover:bg-light-primary-container dark:hover:bg-dark-primary-container transition-colors whitespace-nowrap shrink-0"
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => navigate('scanner')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
            >
              <span>Check Food Freshness</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-t border-light-outline-variant dark:border-dark-outline-variant px-4 py-4 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => scrollTo('home')}
              className="py-2 text-left text-sm font-semibold text-light-primary dark:text-dark-primary"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => scrollTo('features')}
              className="py-2 text-left text-sm font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollTo('how-it-works')}
              className="py-2 text-left text-sm font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => scrollTo('about')}
              className="py-2 text-left text-sm font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              About
            </button>
            <div className="pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2">
              <button
                type="button"
                onClick={() => navigate('dashboard')}
                className="w-full text-center py-2.5 rounded-md bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-sm font-semibold"
              >
                Login to Dashboard
              </button>
              <button
                type="button"
                onClick={() => navigate('scanner')}
                className="w-full text-center py-2.5 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-sm font-semibold"
              >
                Check Food Freshness
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section id="home" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 flex flex-col gap-6">
              <div className="inline-flex items-center gap-1.5 self-start px-3 py-1.5 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container">
                <Sparkles className="w-4 h-4 text-light-primary dark:text-dark-primary" aria-hidden="true" />
                <span className="text-xs font-semibold">Smart Food Safety &amp; Shelf-Life Intelligence</span>
              </div>

              <h1 className="font-headline text-[32px] leading-[38px] md:text-[48px] md:leading-[56px] font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface text-balance">
                Know Your Food. Protect Your Health.
              </h1>

              <p className="text-base leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose">
                FoodGuard AI helps households, students, restaurants, and food businesses monitor food freshness, estimate remaining shelf life, spot early spoilage risks, and get smart storage recommendations.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => navigate('scanner')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm hover:opacity-90 active:scale-[0.98] transition-all text-sm font-semibold whitespace-nowrap"
                >
                  <ScanLine className="w-5 h-5" aria-hidden="true" />
                  <span>Check Food Freshness</span>
                </button>
                <button
                  type="button"
                  onClick={() => scrollTo('features')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container hover:bg-light-secondary-container dark:hover:bg-dark-secondary-container transition-colors text-sm font-semibold whitespace-nowrap"
                >
                  <span>Explore Features</span>
                </button>
              </div>

              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant flex items-center gap-1.5">
                <Info className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0" aria-hidden="true" />
                <span>Predictions are illustrative AI estimates — never a substitute for food safety inspection.</span>
              </p>
            </div>

            {/* Hero Visual with AI Scanning Card */}
            <div className="lg:col-span-6">
              <div className="relative bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-xl p-4 shadow-md">
                <div className="relative overflow-hidden rounded-lg">
                  <SafeImage
                    src={DESIGN_IMAGES.heroFoodScan}
                    alt="Fresh organic produce being analyzed by FoodGuard AI freshness scanner"
                    className="w-full h-72 sm:h-96 object-cover"
                  />
                  <div className="absolute bottom-4 left-4 right-4 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-lowest/95 backdrop-blur-sm border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-4 shadow-sm flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-full bg-status-fresh-bg text-on-status-fresh-bg flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
                          Organic Leafy Greens &amp; Berries
                        </p>
                        <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          Est. 4–5 days remaining · Store at 2–4°C
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-status-fresh-bg text-on-status-fresh-bg text-xs font-semibold whitespace-nowrap">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Fresh (Est. 92%)</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Statistics Section */}
        <section className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-y border-light-outline-variant dark:border-dark-outline-variant py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-6">
              <p className="font-headline text-[32px] leading-[40px] font-semibold text-light-primary dark:text-dark-primary tabular-nums">
                32%
              </p>
              <p className="text-base font-semibold text-light-on-surface dark:text-dark-on-surface mt-1">
                Average Waste Reduction
              </p>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                Target household and kitchen savings by prioritizing items marked Use Soon.
              </p>
            </div>
            <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-6">
              <p className="font-headline text-[32px] leading-[40px] font-semibold text-light-primary dark:text-dark-primary tabular-nums">
                140+
              </p>
              <p className="text-base font-semibold text-light-on-surface dark:text-dark-on-surface mt-1">
                Food Profiles Modeled
              </p>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                Covers produce, dairy, cooked grains, meats, and packaged pantry staples.
              </p>
            </div>
            <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-6">
              <p className="font-headline text-[32px] leading-[40px] font-semibold text-light-primary dark:text-dark-primary tabular-nums">
                3-Tier
              </p>
              <p className="text-base font-semibold text-light-on-surface dark:text-dark-on-surface mt-1">
                Clear Safety Signals
              </p>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                Instant Fresh, Use Soon, and High Risk indicators with storage tips.
              </p>
            </div>
          </div>
        </section>

        {/* Key Benefits Section */}
        <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="max-w-2xl mb-8">
            <h2 className="font-headline text-[28px] sm:text-[32px] leading-[40px] font-semibold text-light-on-surface dark:text-dark-on-surface">
              Built for smarter kitchens and food teams
            </h2>
            <p className="text-base text-light-on-surface-variant dark:text-dark-on-surface-variant mt-2">
              Whether you are managing a college dorm fridge, a family pantry, or a neighborhood café, FoodGuard AI turns guesswork into clear daily actions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            <button
              type="button"
              onClick={() => navigate('scanner')}
              className="text-left bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-6 shadow-sm hover:border-light-primary dark:hover:border-dark-primary transition-colors flex flex-col gap-3 h-full"
            >
              <div className="w-11 h-11 rounded-md bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-primary flex items-center justify-center">
                <Camera className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="font-headline text-[18px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                AI Freshness Scanner
              </h3>
              <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                Upload or capture food photos with purchase date and storage context to estimate freshness and spot spoilage cues.
              </p>
            </button>

            <button
              type="button"
              onClick={() => navigate('shelf-life')}
              className="text-left bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-6 shadow-sm hover:border-light-primary dark:hover:border-dark-primary transition-colors flex flex-col gap-3 h-full"
            >
              <div className="w-11 h-11 rounded-md bg-status-warning-bg text-status-warning flex items-center justify-center">
                <TrendingUp className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="font-headline text-[18px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                Shelf-Life Prediction
              </h3>
              <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                Model remaining days based on temperature, refrigerator vs. freezer storage, packaging, and current condition.
              </p>
            </button>

            <button
              type="button"
              onClick={() => navigate('inventory')}
              className="text-left bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-6 shadow-sm hover:border-light-primary dark:hover:border-dark-primary transition-colors flex flex-col gap-3 h-full"
            >
              <div className="w-11 h-11 rounded-md bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-primary flex items-center justify-center">
                <Package className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="font-headline text-[18px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                Smart Inventory &amp; Alerts
              </h3>
              <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                Track every item in one searchable catalog with automatic reminders before ingredients approach expiry.
              </p>
            </button>

            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className="text-left bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-6 shadow-sm hover:border-light-primary dark:hover:border-dark-primary transition-colors flex flex-col gap-3 h-full"
            >
              <div className="w-11 h-11 rounded-md bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-primary flex items-center justify-center">
                <Bot className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="font-headline text-[18px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                FoodGuard AI Assistant
              </h3>
              <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                Ask plain-English questions about cooked rice storage, vegetable crispers, or which items to use first.
              </p>
            </button>
          </div>
        </section>

        {/* How It Works Section */}
        <section
          id="how-it-works"
          className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-t border-light-outline-variant dark:border-dark-outline-variant py-12"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-8">
              <h2 className="font-headline text-[28px] sm:text-[32px] leading-[40px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                How FoodGuard AI works in 3 steps
              </h2>
              <p className="text-base text-light-on-surface-variant dark:text-dark-on-surface-variant mt-2">
                Simple enough for a first-time user, structured enough for small food teams.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-6 flex flex-col gap-3">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-sm font-semibold tabular-nums">
                  1
                </span>
                <h3 className="font-headline text-[18px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Capture or log your food
                </h3>
                <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Snap a photo or enter food category, purchase date, and where it is stored.
                </p>
              </div>
              <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-6 flex flex-col gap-3">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-sm font-semibold tabular-nums">
                  2
                </span>
                <h3 className="font-headline text-[18px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Review AI freshness estimate
                </h3>
                <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Get an estimated remaining shelf-life window, confidence indicator, and spoilage warning signs to check.
                </p>
              </div>
              <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-6 flex flex-col gap-3">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-sm font-semibold tabular-nums">
                  3
                </span>
                <h3 className="font-headline text-[18px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Store smarter &amp; waste less
                </h3>
                <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Save items to your inventory, receive timely Use Soon alerts, and ask the AI Assistant for safe storage tips.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* About / Audience CTA */}
        <section id="about" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container rounded-xl p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <h2 className="font-headline text-[28px] sm:text-[32px] leading-[40px] font-semibold">
                Ready to monitor your kitchen with confidence?
              </h2>
              <p className="text-base mt-2 opacity-95">
                Designed for college students, families, grocery stores, restaurants, and small food businesses.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <button
                type="button"
                onClick={() => navigate('dashboard')}
                className="px-6 py-3 rounded-md bg-light-surface-container-lowest text-light-on-surface text-sm font-semibold hover:bg-light-primary-container transition-colors whitespace-nowrap"
              >
                Open Dashboard
              </button>
              <button
                type="button"
                onClick={() => navigate('scanner')}
                className="px-6 py-3 rounded-md bg-amber-accent text-on-amber-accent text-sm font-semibold hover:opacity-95 transition-opacity whitespace-nowrap"
              >
                Try Food Scanner
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-t border-light-outline-variant dark:border-dark-outline-variant py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-light-primary dark:text-dark-primary" aria-hidden="true" />
              <span className="text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
                FoodGuard AI
              </span>
            </div>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1 max-w-md">
              Safety, Security &amp; Smart Systems for Future. Demo predictions are illustrative and do not replace official food safety guidance.
            </p>
          </div>
          <div className="flex flex-wrap gap-6 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className="hover:text-light-primary dark:hover:text-dark-primary"
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => navigate('scanner')}
              className="hover:text-light-primary dark:hover:text-dark-primary"
            >
              Food Scanner
            </button>
            <button
              type="button"
              onClick={() => navigate('shelf-life')}
              className="hover:text-light-primary dark:hover:text-dark-primary"
            >
              Shelf-Life
            </button>
            <button
              type="button"
              onClick={() => navigate('inventory')}
              className="hover:text-light-primary dark:hover:text-dark-primary"
            >
              Inventory
            </button>
            <a
              href="mailto:hello@foodguard.ai"
              className="hover:text-light-primary dark:hover:text-dark-primary"
            >
              hello@foodguard.ai
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
