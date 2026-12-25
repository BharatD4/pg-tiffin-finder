import { SlidersHorizontal, RotateCcw } from 'lucide-react';

const PG_AMENITIES = ['Wi-Fi', 'AC', 'Laundry', 'Food Included', 'Power Backup'];
const PG_GENDERS = ['Boys', 'Girls', 'Co-ed'];
const PG_ROOMS = ['Single', 'Double', 'Triple'];

const TIFFIN_MEALS = ['Veg', 'Non-Veg', 'Jain'];
const TIFFIN_PLANS = ['Monthly', 'Weekly', 'Trial'];
const TIFFIN_DELIVERY = ['Delivery', 'Dine-in', 'Both'];

export default function FilterSidebar({ activeType, filters, setFilters, onReset }) {
  const toggleAmenity = (amenity) => {
    const current = filters.amenities || [];
    const next = current.includes(amenity)
      ? current.filter((a) => a !== amenity)
      : [...current, amenity];
    setFilters((prev) => ({ ...prev, amenities: next }));
  };

  return (
    <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2 font-bold text-slate-900">
          <SlidersHorizontal className="h-4 w-4 text-indigo-600" />
          <span>Filters</span>
        </div>
        <button
          onClick={onReset}
          className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      {/* Price Range */}
      <div className="mt-4 space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Monthly Budget (₹)
        </label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            placeholder="Min ₹"
            value={filters.minPrice}
            onChange={(e) => setFilters((p) => ({ ...p, minPrice: e.target.value }))}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
          <input
            type="number"
            placeholder="Max ₹"
            value={filters.maxPrice}
            onChange={(e) => setFilters((p) => ({ ...p, maxPrice: e.target.value }))}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      {activeType === 'pg' ? (
        <>
          {/* Gender */}
          <div className="mt-5 space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Gender Preference
            </label>
            <div className="flex flex-wrap gap-2">
              {PG_GENDERS.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() =>
                    setFilters((p) => ({ ...p, gender: p.gender === g ? '' : g }))
                  }
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    filters.gender === g
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {/* Room Type */}
          <div className="mt-5 space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Room Sharing
            </label>
            <div className="flex flex-wrap gap-2">
              {PG_ROOMS.map((room) => (
                <button
                  key={room}
                  type="button"
                  onClick={() =>
                    setFilters((p) => ({ ...p, roomType: p.roomType === room ? '' : room }))
                  }
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    filters.roomType === room
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {room}
                </button>
              ))}
            </div>
          </div>

          {/* Amenities */}
          <div className="mt-5 space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Amenities
            </label>
            <div className="space-y-2">
              {PG_AMENITIES.map((amenity) => {
                const checked = (filters.amenities || []).includes(amenity);
                return (
                  <label
                    key={amenity}
                    className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleAmenity(amenity)}
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>{amenity}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </>
      ) : (
        <>
          {/* Meal Type */}
          <div className="mt-5 space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Meal Type
            </label>
            <div className="flex flex-wrap gap-2">
              {TIFFIN_MEALS.map((meal) => (
                <button
                  key={meal}
                  type="button"
                  onClick={() =>
                    setFilters((p) => ({ ...p, mealType: p.mealType === meal ? '' : meal }))
                  }
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    filters.mealType === meal
                      ? 'bg-amber-500 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {meal}
                </button>
              ))}
            </div>
          </div>

          {/* Plan */}
          <div className="mt-5 space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Subscription Plan
            </label>
            <div className="flex flex-wrap gap-2">
              {TIFFIN_PLANS.map((plan) => (
                <button
                  key={plan}
                  type="button"
                  onClick={() =>
                    setFilters((p) => ({ ...p, plan: p.plan === plan ? '' : plan }))
                  }
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    filters.plan === plan
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {plan}
                </button>
              ))}
            </div>
          </div>

          {/* Delivery Mode */}
          <div className="mt-5 space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Service Mode
            </label>
            <div className="flex flex-wrap gap-2">
              {TIFFIN_DELIVERY.map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() =>
                    setFilters((p) => ({
                      ...p,
                      deliveryMode: p.deliveryMode === mode ? '' : mode,
                    }))
                  }
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    filters.deliveryMode === mode
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </aside>
  );
}
