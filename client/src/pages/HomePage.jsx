import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Building2,
  UtensilsCrossed,
  ShieldCheck,
  MapPin,
  ArrowUpDown,
  Map as MapIcon,
  LayoutGrid,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import api from '../api/axios';
import ListingCard from '../components/ListingCard';
import FilterSidebar from '../components/FilterSidebar';
import MapView from '../components/MapView';

const INITIAL_FILTERS = {
  minPrice: '',
  maxPrice: '',
  gender: '',
  roomType: '',
  amenities: [],
  mealType: '',
  plan: '',
  deliveryMode: '',
};

export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialType = searchParams.get('type') === 'tiffin' ? 'tiffin' : 'pg';

  const [activeType, setActiveType] = useState(initialType);
  const [searchInput, setSearchInput] = useState('');
  const [cityInput, setCityInput] = useState('');
  const [sortBy, setSortBy] = useState('verified_desc');
  const [viewMode, setViewMode] = useState('list');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [filters, setFilters] = useState(INITIAL_FILTERS);

  const activeFilterCount =
    (filters.minPrice ? 1 : 0) +
    (filters.maxPrice ? 1 : 0) +
    (filters.gender ? 1 : 0) +
    (filters.roomType ? 1 : 0) +
    (filters.amenities?.length || 0) +
    (filters.mealType ? 1 : 0) +
    (filters.plan ? 1 : 0) +
    (filters.deliveryMode ? 1 : 0);

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const paramType = searchParams.get('type');
    if (paramType === 'pg' || paramType === 'tiffin') {
      setActiveType(paramType);
    }
  }, [searchParams]);

  const fetchListings = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        type: activeType,
        sort: sortBy,
      };
      if (searchInput.trim()) params.search = searchInput.trim();
      if (cityInput.trim()) params.city = cityInput.trim();
      if (filters.minPrice) params.minPrice = filters.minPrice;
      if (filters.maxPrice) params.maxPrice = filters.maxPrice;

      if (activeType === 'pg') {
        if (filters.gender) params.gender = filters.gender;
        if (filters.roomType) params.roomType = filters.roomType;
        if (filters.amenities?.length > 0) params.amenities = filters.amenities.join(',');
      } else {
        if (filters.mealType) params.mealType = filters.mealType;
        if (filters.plan) params.plan = filters.plan;
        if (filters.deliveryMode) params.deliveryMode = filters.deliveryMode;
      }

      const { data } = await api.get('/listings', { params });
      setListings(data.listings || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [activeType, searchInput, cityInput, sortBy, filters]);

  useEffect(() => {
    const timer = setTimeout(fetchListings, 200);
    return () => clearTimeout(timer);
  }, [fetchListings]);

  const switchTab = (tab) => {
    setActiveType(tab);
    setFilters(INITIAL_FILTERS);
    setSearchParams({ type: tab });
  };

  const resetAll = () => {
    setSearchInput('');
    setCityInput('');
    setFilters(INITIAL_FILTERS);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-700 py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
              <ShieldCheck className="h-4 w-4 text-emerald-300" />
              100% Receipt & Owner-Verified Resident Reviews
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
              Find Trusted PGs, Hostels & Homestyle Tiffins Near You
            </h1>
            <p className="mt-3 text-base text-indigo-100 sm:text-lg">
              Search by locality, college, or tech park. Compare transparent pricing and read
              reviews only from verified residents and subscribers.
            </p>
          </div>

          {/* Search Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchListings();
            }}
            className="mt-8 grid gap-3 rounded-2xl bg-white p-3 text-slate-900 shadow-xl md:grid-cols-12"
          >
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 md:col-span-5">
              <Search className="h-5 w-5 shrink-0 text-slate-400" />
              <input
                type="text"
                placeholder="Search area, college, office (e.g., Koramangala, MIT-WPU)"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full text-sm focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 md:col-span-3">
              <MapPin className="h-5 w-5 shrink-0 text-slate-400" />
              <input
                type="text"
                placeholder="City (Bengaluru, Pune, Delhi)"
                value={cityInput}
                onChange={(e) => setCityInput(e.target.value)}
                className="w-full text-sm focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 md:col-span-2">
              <span className="text-sm font-semibold text-slate-400">₹</span>
              <input
                type="number"
                placeholder="Max Budget"
                value={filters.maxPrice}
                onChange={(e) => setFilters((p) => ({ ...p, maxPrice: e.target.value }))}
                className="w-full text-sm focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-700 md:col-span-2"
            >
              Search
            </button>
          </form>

          {/* Quick Cities */}
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-indigo-100">
            <span className="font-medium">Popular:</span>
            {['Bengaluru', 'Pune', 'Delhi', 'Hyderabad'].map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => setCityInput((prev) => (prev === city ? '' : city))}
                className={`rounded-full px-3 py-1 font-medium transition ${
                  cityInput === city
                    ? 'bg-white text-indigo-700'
                    : 'bg-white/15 hover:bg-white/25'
                }`}
              >
                {city}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Category Tabs & Sort */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-center">
          <div className="inline-flex rounded-xl bg-slate-200/70 p-1">
            <button
              onClick={() => switchTab('pg')}
              className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-bold transition ${
                activeType === 'pg'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Building2 className="h-4 w-4" />
              PG / Hostels
            </button>
            <button
              onClick={() => switchTab('tiffin')}
              className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-bold transition ${
                activeType === 'tiffin'
                  ? 'bg-white text-amber-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UtensilsCrossed className="h-4 w-4" />
              Tiffin Services
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 shadow-sm hover:bg-slate-50 lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4 text-indigo-600" />
              Filters
              {activeFilterCount > 0 && (
                <span className="rounded-full bg-indigo-600 px-1.5 py-0.5 text-[10px] text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <span className="text-sm text-slate-500">
              <strong className="text-slate-900">{listings.length}</strong> results
            </span>
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm">
              <ArrowUpDown className="h-4 w-4 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent font-medium text-slate-700 focus:outline-none"
              >
                <option value="verified_desc">Most Verified Reviews</option>
                <option value="rating_desc">Highest Rated</option>
                <option value="price_asc">Lowest Price</option>
                <option value="newest">Newest First</option>
              </select>
            </div>

            {/* List / Map View Toggle */}
            <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  viewMode === 'list'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                List
              </button>
              <button
                type="button"
                onClick={() => setViewMode('map')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  viewMode === 'map'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <MapIcon className="h-3.5 w-3.5" />
                Map View
              </button>
            </div>
          </div>
        </div>

        {/* Grid: Sidebar + Results */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="hidden lg:col-span-3 lg:block">
            <FilterSidebar
              activeType={activeType}
              filters={filters}
              setFilters={setFilters}
              onReset={resetAll}
            />
          </div>

          <div className="lg:col-span-9">
            {loading ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div
                    key={n}
                    className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                  >
                    <div className="h-44 w-full animate-pulse rounded-xl bg-slate-200" />
                    <div className="mt-4 h-5 w-3/4 animate-pulse rounded bg-slate-200" />
                    <div className="mt-2 h-3.5 w-1/2 animate-pulse rounded bg-slate-100" />
                    <div className="mt-4 flex gap-2">
                      <div className="h-5 w-14 animate-pulse rounded bg-slate-100" />
                      <div className="h-5 w-16 animate-pulse rounded bg-slate-100" />
                    </div>
                    <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-3">
                      <div className="h-6 w-24 animate-pulse rounded bg-slate-200" />
                      <div className="h-4 w-16 animate-pulse rounded bg-slate-100" />
                    </div>
                  </div>
                ))}
              </div>
            ) : listings.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
                <p className="text-base font-semibold text-slate-800">
                  No matching {activeType === 'pg' ? 'PGs / Hostels' : 'Tiffin Services'} found
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Try clearing some filters or searching another city/locality.
                </p>
                <button
                  onClick={resetAll}
                  className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Reset All Filters
                </button>
              </div>
            ) : viewMode === 'map' ? (
              <MapView listings={listings} />
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {listings.map((item) => (
                  <ListingCard key={item._id} listing={item} />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Mobile Slide-Over Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            onClick={() => setMobileFiltersOpen(false)}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm"
          />
          <div className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col bg-slate-50 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3.5">
              <span className="text-base font-bold text-slate-900">Filter Listings</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <FilterSidebar
                activeType={activeType}
                filters={filters}
                setFilters={setFilters}
                onReset={resetAll}
              />
            </div>
            <div className="border-t border-slate-200 bg-white p-4">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"
              >
                Show {listings.length} Results
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
