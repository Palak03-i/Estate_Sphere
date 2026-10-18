import React, { useState } from 'react';
import {
  Search,
  MapPin,
  SlidersHorizontal,
  RotateCcw,
  X,
  IndianRupee,
  Building,
  Home,
  Check,
} from 'lucide-react';

const PROPERTY_TYPES = [
  'Residential',
  'Commercial',
  'Land',
  'Apartment',
  'Other',
];

const BHK_TYPES = ['1BHK', '2BHK', '3BHK', '4BHK', '5BHK+'];

const FURNISHED_STATUSES = ['Furnished', 'Semi-Furnished', 'Unfurnished'];

const PRICE_PRESETS = [
  { label: 'Under ₹25 Lakhs', min: '', max: '2500000' },
  { label: '₹25L - ₹50 Lakhs', min: '2500000', max: '5000000' },
  { label: '₹50L - ₹1 Crore', min: '5000000', max: '10000000' },
  { label: '₹1 Crore+', min: '10000000', max: '' },
];

const PropertyFilter = ({
  filters,
  onChange,
  onSearch,
  onReset,
  hasActiveFilters,
  totalCount,
  loading,
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleInputChange = (field, value) => {
    onChange({
      ...filters,
      [field]: value,
    });
  };

  const handleApplyPreset = (min, max) => {
    onChange({
      ...filters,
      minPrice: min,
      maxPrice: max,
    });
  };

  const removeFilter = (field) => {
    onChange({
      ...filters,
      [field]: '',
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch();
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 mb-8 shadow-2xl backdrop-blur-sm">
      {/* Primary Search Bar Form */}
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          {/* City / Location Input */}
          <div className="md:col-span-5 relative">
            <MapPin className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-blue-400" />
            <input
              type="text"
              placeholder="Search by city (e.g. Mumbai, Pune, Bangalore)..."
              value={filters.city || ''}
              onChange={(e) => handleInputChange('city', e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-11 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 text-sm transition"
            />
            {filters.city && (
              <button
                type="button"
                onClick={() => removeFilter('city')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Property Type Dropdown */}
          <div className="md:col-span-3 relative">
            <Building className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            <select
              value={filters.type || ''}
              onChange={(e) => handleInputChange('type', e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-11 pr-8 text-white focus:outline-none focus:border-blue-500 text-sm transition appearance-none cursor-pointer"
            >
              <option value="">All Property Types</option>
              {PROPERTY_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          {/* Action Buttons */}
          <div className="md:col-span-4 flex items-center gap-2">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 py-3 px-5 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-xl text-sm transition shadow-lg shadow-blue-900/30 disabled:opacity-60 cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span>Search</span>
            </button>

            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className={`flex items-center gap-1.5 py-3 px-3.5 rounded-xl border text-sm font-medium transition cursor-pointer ${
                showAdvanced || filters.bhk_type || filters.furnished_status || filters.minPrice || filters.maxPrice
                  ? 'bg-blue-950/60 border-blue-500 text-blue-300'
                  : 'bg-slate-950 border-slate-800 text-gray-300 hover:border-slate-700'
              }`}
              title="Toggle Advanced Filters"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span className="hidden sm:inline">Filters</span>
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={onReset}
                className="py-3 px-3.5 bg-slate-950 hover:bg-rose-950/50 text-gray-400 hover:text-rose-400 border border-slate-800 hover:border-rose-900 rounded-xl text-sm font-medium transition cursor-pointer"
                title="Reset All Filters"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </form>

      {/* Advanced Filters Drawer */}
      {showAdvanced && (
        <div className="mt-5 pt-5 border-t border-slate-800 space-y-4 animate-in fade-in duration-200">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* BHK Type */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
                BHK Type
              </label>
              <select
                value={filters.bhk_type || ''}
                onChange={(e) => handleInputChange('bhk_type', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3 text-white focus:outline-none focus:border-blue-500 text-sm"
              >
                <option value="">Any BHK</option>
                {BHK_TYPES.map((bhk) => (
                  <option key={bhk} value={bhk}>
                    {bhk}
                  </option>
                ))}
              </select>
            </div>

            {/* Furnished Status */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
                Furnished Status
              </label>
              <select
                value={filters.furnished_status || ''}
                onChange={(e) =>
                  handleInputChange('furnished_status', e.target.value)
                }
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3 text-white focus:outline-none focus:border-blue-500 text-sm"
              >
                <option value="">Any Furnishing</option>
                {FURNISHED_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            {/* Min Price */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
                Min Price (₹)
              </label>
              <div className="relative">
                <IndianRupee className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  type="number"
                  min="0"
                  placeholder="Min amount"
                  value={filters.minPrice || ''}
                  onChange={(e) => handleInputChange('minPrice', e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-9 pr-3 text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 text-sm"
                />
              </div>
            </div>

            {/* Max Price */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
                Max Price (₹)
              </label>
              <div className="relative">
                <IndianRupee className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  type="number"
                  min="0"
                  placeholder="Max amount"
                  value={filters.maxPrice || ''}
                  onChange={(e) => handleInputChange('maxPrice', e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-9 pr-3 text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Quick Price Range Presets */}
          <div>
            <span className="text-xs text-gray-400 block mb-2">
              Popular Price Ranges:
            </span>
            <div className="flex flex-wrap gap-2">
              {PRICE_PRESETS.map((preset, idx) => {
                const isActive =
                  filters.minPrice === preset.min &&
                  filters.maxPrice === preset.max;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleApplyPreset(preset.min, preset.max)}
                    className={`text-xs px-3 py-1.5 rounded-lg border transition ${
                      isActive
                        ? 'bg-blue-600 border-blue-500 text-white font-medium'
                        : 'bg-slate-950 border-slate-800 text-gray-400 hover:text-white hover:border-slate-700'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Active Filter Chips and Count Bar */}
      <div className="mt-4 pt-4 border-t border-slate-800/60 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-400">
        <div className="flex flex-wrap items-center gap-2">
          <span>Active Filters:</span>
          {!hasActiveFilters ? (
            <span className="text-gray-500 italic">None (showing all approved properties)</span>
          ) : (
            <>
              {filters.city && (
                <span className="inline-flex items-center gap-1.5 bg-blue-950/70 border border-blue-800 text-blue-300 px-2.5 py-1 rounded-full">
                  City: {filters.city}
                  <button
                    type="button"
                    onClick={() => removeFilter('city')}
                    className="hover:text-white"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {filters.type && (
                <span className="inline-flex items-center gap-1.5 bg-blue-950/70 border border-blue-800 text-blue-300 px-2.5 py-1 rounded-full">
                  Type: {filters.type}
                  <button
                    type="button"
                    onClick={() => removeFilter('type')}
                    className="hover:text-white"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {filters.bhk_type && (
                <span className="inline-flex items-center gap-1.5 bg-blue-950/70 border border-blue-800 text-blue-300 px-2.5 py-1 rounded-full">
                  BHK: {filters.bhk_type}
                  <button
                    type="button"
                    onClick={() => removeFilter('bhk_type')}
                    className="hover:text-white"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {filters.furnished_status && (
                <span className="inline-flex items-center gap-1.5 bg-blue-950/70 border border-blue-800 text-blue-300 px-2.5 py-1 rounded-full">
                  Furnished: {filters.furnished_status}
                  <button
                    type="button"
                    onClick={() => removeFilter('furnished_status')}
                    className="hover:text-white"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {(filters.minPrice || filters.maxPrice) && (
                <span className="inline-flex items-center gap-1.5 bg-blue-950/70 border border-blue-800 text-blue-300 px-2.5 py-1 rounded-full">
                  Price: ₹{filters.minPrice || '0'} - {filters.maxPrice ? `₹${filters.maxPrice}` : 'Any'}
                  <button
                    type="button"
                    onClick={() => {
                      removeFilter('minPrice');
                      removeFilter('maxPrice');
                    }}
                    className="hover:text-white"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              <button
                type="button"
                onClick={onReset}
                className="text-rose-400 hover:text-rose-300 hover:underline ml-2"
              >
                Clear all
              </button>
            </>
          )}
        </div>

        <div className="text-gray-400 font-medium">
          {loading ? (
            'Searching...'
          ) : (
            <span>
              <strong className="text-white">{totalCount}</strong>{' '}
              {totalCount === 1 ? 'property' : 'properties'} found
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default PropertyFilter;
