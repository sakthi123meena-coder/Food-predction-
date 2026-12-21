import React, { useEffect, useMemo, useState } from 'react';
import { Package, Plus, Search, X } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { StatusBadge } from '../components/StatusBadge';
import { useApp } from '../context/AppContext';
import { DESIGN_IMAGES } from '../data/seed';
import type { FoodItem, FreshnessStatus, InventoryCategory } from '../types';

function computeDaysLabel(expiry: string, status: FreshnessStatus): string {
  if (status === 'High Risk') return 'Inspect now';
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${expiry}T00:00:00`);
  if (Number.isNaN(target.getTime())) return 'Check date';
  const diff = Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (diff <= 0) return 'Use today';
  if (diff === 1) return '~1 day left';
  if (diff > 60) return `${Math.round(diff / 30)}+ months`;
  return `${diff} days left`;
}

function defaultImageForCategory(cat: InventoryCategory): string {
  if (cat === 'Dairy') return DESIGN_IMAGES.milk;
  if (cat === 'Grains') return DESIGN_IMAGES.rice;
  if (cat === 'Produce') return DESIGN_IMAGES.avocado;
  return '';
}

export function InventoryPage() {
  const {
    inventory,
    addFoodItem,
    updateFoodItem,
    deleteFoodItem,
    openAddInventoryModalOnVisit,
    setOpenAddInventoryModalOnVisit,
    inventorySearchSeed,
    setInventorySearchSeed,
  } = useApp();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | InventoryCategory>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | FreshnessStatus>('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<FoodItem | null>(null);

  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState<InventoryCategory>('Produce');
  const [formLocation, setFormLocation] = useState('Refrigerator');
  const [formPurchase, setFormPurchase] = useState('2026-12-20');
  const [formExpiry, setFormExpiry] = useState('2026-12-25');
  const [formStatus, setFormStatus] = useState<FreshnessStatus>('Fresh');

  useEffect(() => {
    if (openAddInventoryModalOnVisit) {
      setOpenAddInventoryModalOnVisit(false);
      openAddModal();
    }
  }, [openAddInventoryModalOnVisit, setOpenAddInventoryModalOnVisit]);

  useEffect(() => {
    if (inventorySearchSeed) {
      setSearch(inventorySearchSeed);
      setInventorySearchSeed('');
    }
  }, [inventorySearchSeed, setInventorySearchSeed]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inventory.filter((it) => {
      const matchesCat = categoryFilter === 'all' || it.category === categoryFilter;
      const matchesStatus = statusFilter === 'all' || it.status === statusFilter;
      const matchesQuery =
        !q ||
        it.name.toLowerCase().includes(q) ||
        it.category.toLowerCase().includes(q) ||
        it.location.toLowerCase().includes(q);
      return matchesCat && matchesStatus && matchesQuery;
    });
  }, [inventory, search, categoryFilter, statusFilter]);

  function openAddModal() {
    setEditingItem(null);
    setFormName('');
    setFormCategory('Produce');
    setFormLocation('Refrigerator');
    setFormPurchase('2026-12-20');
    setFormExpiry('2026-12-25');
    setFormStatus('Fresh');
    setModalOpen(true);
  }

  function openEditModal(item: FoodItem) {
    setEditingItem(item);
    setFormName(item.name);
    setFormCategory(item.category);
    setFormLocation(item.location);
    setFormPurchase(item.purchase);
    setFormExpiry(item.expiry);
    setFormStatus(item.status);
    setModalOpen(true);
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const name = formName.trim();
    if (!name) return;
    const daysLabel = computeDaysLabel(formExpiry, formStatus);
    if (editingItem) {
      updateFoodItem(editingItem.id, {
        name,
        category: formCategory,
        location: formLocation.trim() || 'Refrigerator',
        purchase: formPurchase,
        expiry: formExpiry,
        status: formStatus,
        daysLabel,
      });
    } else {
      addFoodItem({
        name,
        category: formCategory,
        location: formLocation.trim() || 'Refrigerator',
        purchase: formPurchase,
        expiry: formExpiry,
        status: formStatus,
        daysLabel,
        img: defaultImageForCategory(formCategory),
      });
    }
    setModalOpen(false);
  }

  const resetFilters = () => {
    setSearch('');
    setCategoryFilter('all');
    setStatusFilter('all');
  };

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-[28px] sm:text-[32px] leading-[40px] font-semibold text-light-on-surface dark:text-dark-on-surface">
            My Food Inventory
          </h1>
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Track purchase dates, estimated expiry windows, and freshness status across your kitchen.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-sm font-semibold shadow-sm hover:opacity-90 self-start whitespace-nowrap"
        >
          <Plus className="w-5 h-5" aria-hidden="true" />
          <span>Add Food Item</span>
        </button>
      </div>

      {/* Search & Filter Bar */}
      <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-4 shadow-sm flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="relative flex-1 flex items-center">
          <Search
            className="w-5 h-5 absolute left-3 text-light-on-surface-variant dark:text-dark-on-surface-variant pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search food items (e.g., spinach, rice, milk)..."
            className="w-full pl-10 pr-3 py-2 rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-sm focus:border-light-primary focus:ring-1 focus:ring-light-primary"
          />
        </div>
        <select
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as 'all' | InventoryCategory)}
          className="px-3 py-2 rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-sm focus:border-light-primary focus:ring-1 focus:ring-light-primary"
        >
          <option value="all">All Categories</option>
          <option value="Produce">Produce</option>
          <option value="Dairy">Dairy</option>
          <option value="Grains">Grains &amp; Leftovers</option>
          <option value="Meat & Seafood">Meat &amp; Seafood</option>
          <option value="Pantry">Pantry</option>
        </select>
        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | FreshnessStatus)}
          className="px-3 py-2 rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-sm focus:border-light-primary focus:ring-1 focus:ring-light-primary"
        >
          <option value="all">All Statuses</option>
          <option value="Fresh">Fresh</option>
          <option value="Use Soon">Use Soon</option>
          <option value="High Risk">High Risk</option>
        </select>
      </section>

      {/* Food Cards Grid or Empty State */}
      {filtered.length === 0 ? (
        <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-12 text-center flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-primary flex items-center justify-center">
            <Package className="w-6 h-6" aria-hidden="true" />
          </div>
          <h2 className="font-headline text-[18px] font-semibold text-light-on-surface dark:text-dark-on-surface">
            No food items match your filter
          </h2>
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md">
            Try clearing your search or add a new item to start tracking estimated freshness.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-2 px-4 py-2 rounded-md bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-sm font-semibold"
          >
            Reset Filters
          </button>
        </section>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 items-stretch">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg overflow-hidden shadow-sm flex flex-col justify-between h-full"
            >
              <div>
                <SafeImage
                  src={item.img}
                  alt={item.name}
                  className="w-full h-40 object-cover"
                />
                <div className="p-4 flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                        {item.name}
                      </h3>
                      <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                        {item.category} · {item.location}
                      </p>
                    </div>
                    <StatusBadge status={item.status} />
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-1 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <div>
                      <span>Purchased:</span>
                      <br />
                      <strong className="font-mono text-[13px] font-medium text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        {item.purchase}
                      </strong>
                    </div>
                    <div>
                      <span>Est. Expiry:</span>
                      <br />
                      <strong className="font-mono text-[13px] font-medium text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        {item.expiry}
                      </strong>
                    </div>
                  </div>
                </div>
              </div>
              <footer className="px-4 py-3 bg-light-surface-container-low dark:bg-dark-surface-container-high border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {item.daysLabel}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(item)}
                    className="px-3 py-1.5 rounded-sm bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteFoodItem(item.id)}
                    className="px-3 py-1.5 rounded-sm bg-status-risk-bg text-on-status-risk-bg text-xs font-semibold hover:opacity-90 transition-opacity"
                  >
                    Delete
                  </button>
                </div>
              </footer>
            </article>
          ))}
        </section>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="inventory-modal-title"
          className="fixed inset-0 z-50 bg-dark-surface/50 flex items-center justify-center p-4"
        >
          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-xl p-6 w-full max-w-md shadow-xl flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2
                id="inventory-modal-title"
                className="font-headline text-[18px] font-semibold text-light-on-surface dark:text-dark-on-surface"
              >
                {editingItem ? 'Edit Food Item' : 'Add Food Item'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-full hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high flex items-center justify-center"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSave} className="flex flex-col gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Food Name
                </span>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g., Fresh Blueberries"
                  className="px-3 py-2 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-sm"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-light-on-surface dark:text-dark-on-surface">
                    Category
                  </span>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as InventoryCategory)}
                    className="px-3 py-2 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-sm"
                  >
                    <option value="Produce">Produce</option>
                    <option value="Dairy">Dairy</option>
                    <option value="Grains">Grains</option>
                    <option value="Meat & Seafood">Meat &amp; Seafood</option>
                    <option value="Pantry">Pantry</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-light-on-surface dark:text-dark-on-surface">
                    Storage Location
                  </span>
                  <input
                    type="text"
                    value={formLocation}
                    onChange={(e) => setFormLocation(e.target.value)}
                    placeholder="Crisper Drawer"
                    className="px-3 py-2 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-sm"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-light-on-surface dark:text-dark-on-surface">
                    Purchase Date
                  </span>
                  <input
                    type="date"
                    required
                    value={formPurchase}
                    onChange={(e) => setFormPurchase(e.target.value)}
                    className="px-3 py-2 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-sm tabular-nums"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-light-on-surface dark:text-dark-on-surface">
                    Est. Expiry
                  </span>
                  <input
                    type="date"
                    required
                    value={formExpiry}
                    onChange={(e) => setFormExpiry(e.target.value)}
                    className="px-3 py-2 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-sm tabular-nums"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Freshness Status
                </span>
                <select
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value as FreshnessStatus)}
                  className="px-3 py-2 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-sm"
                >
                  <option value="Fresh">Fresh</option>
                  <option value="Use Soon">Use Soon</option>
                  <option value="High Risk">High Risk</option>
                </select>
              </label>

              <div className="flex justify-end gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-md bg-light-surface-container dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-sm font-semibold hover:opacity-90"
                >
                  Save Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
