import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  IndianRupee,
  Home as HomeIcon,
  BedDouble,
  Loader2,
  AlertCircle,
  Building2,
  Sparkles,
  Maximize2,
  RotateCcw,
  Heart,
} from 'lucide-react';

import { getProperties } from '../api/services';
import PropertyFilter from '../components/PropertyFilter';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';

const INITIAL_FILTERS = {
  city: '',
  type: '',
  bhk_type: '',
  furnished_status: '',
  minPrice: '',
  maxPrice: '',
};

const Home = () => {
  const { user } = useAuth();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState(INITIAL_FILTERS);

  // Check if any filter is applied
  const hasActiveFilters = Boolean(
    filters.city.trim() ||
      filters.type ||
      filters.bhk_type ||
      filters.furnished_status ||
      filters.minPrice ||
      filters.maxPrice
  );

  // ============================================================
  // FETCH APPROVED PROPERTIES (WITH FILTERS)
  // ============================================================

  const fetchProperties = useCallback(async (activeFilters = filters) => {
    try {
      setLoading(true);
      setError('');

      // Build clean query params object
      const params = {};
      if (activeFilters.city?.trim()) {
        params.city = activeFilters.city.trim();
      }
      if (activeFilters.type) {
        params.type = activeFilters.type;
      }
      if (activeFilters.bhk_type) {
        params.bhk_type = activeFilters.bhk_type;
      }
      if (activeFilters.furnished_status) {
        params.furnished_status = activeFilters.furnished_status;
      }
      if (activeFilters.minPrice) {
        params.minPrice = Number(activeFilters.minPrice);
      }
      if (activeFilters.maxPrice) {
        params.maxPrice = Number(activeFilters.maxPrice);
      }

      // Backend getProperties automatically filters by status: 'approved' unless overridden
      const response = await getProperties(params);
      const data = response.data;

      if (Array.isArray(data)) {
        setProperties(data);
      } else {
        setProperties(data?.properties || []);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to load properties. Please check your connection and try again.'
      );
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchProperties(INITIAL_FILTERS);
  }, []);

  const handleSearch = () => {
    fetchProperties(filters);
  };

  const handleReset = () => {
    setFilters(INITIAL_FILTERS);
    fetchProperties(INITIAL_FILTERS);
  };

  // ============================================================
  // FORMAT PRICE
  // ============================================================

  const formatPrice = (price) => {
    if (price === undefined || price === null) {
      return 'Price on request';
    }
    return `₹${Number(price).toLocaleString('en-IN')}`;
  };

  // ============================================================
  // UI
  // ============================================================

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-950 px-4 py-8 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* ======================================================
            HERO HEADER
            ====================================================== */}
        <div className="text-center max-w-3xl mx-auto mb-10 pt-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-950/60 border border-blue-800/80 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Discover Verified Real Estate</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            Find Your Dream Home on{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">
              EstateSphere
            </span>
          </h1>

          <p className="mt-3 text-base sm:text-lg text-gray-400">
            Browse verified apartments, commercial spaces, and residential
            properties with transparent pricing and direct owner contacts.
          </p>
        </div>

        {/* ======================================================
            SEARCH & FILTER SECTION
            ====================================================== */}
        <PropertyFilter
          filters={filters}
          onChange={setFilters}
          onSearch={handleSearch}
          onReset={handleReset}
          hasActiveFilters={hasActiveFilters}
          totalCount={properties.length}
          loading={loading}
        />

        {/* ======================================================
            ERROR BANNER
            ====================================================== */}
        {error && (
          <div className="max-w-2xl mx-auto flex items-start gap-3 p-4 mb-8 text-rose-400 bg-rose-950/40 border border-rose-800/60 rounded-xl">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* ======================================================
            LOADING STATE
            ====================================================== */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
            <p className="mt-4 text-gray-400 text-sm">
              Finding matching properties...
            </p>
          </div>
        )}

        {/* ======================================================
            EMPTY STATE: NO RESULTS
            ====================================================== */}
        {!loading && !error && properties.length === 0 && (
          <div className="max-w-md mx-auto text-center py-16 px-4 bg-slate-900/50 border border-slate-800 rounded-2xl">
            <HomeIcon className="w-14 h-14 mx-auto text-gray-600 mb-4" />
            <h2 className="text-xl font-bold text-white mb-2">
              {hasActiveFilters
                ? 'No Matching Properties Found'
                : 'No Properties Available'}
            </h2>
            <p className="text-sm text-gray-400 mb-6">
              {hasActiveFilters
                ? 'We could not find any properties matching your current search criteria. Try loosening your filters or searching for a different city.'
                : 'There are currently no approved properties listed on the platform. Please check back later.'}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-2 py-2.5 px-5 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-xl text-sm transition"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset All Filters</span>
              </button>
            )}
          </div>
        )}

        {/* ======================================================
            PROPERTY GRID
            ====================================================== */}
        {!loading && !error && properties.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((property) => (
              <div
                key={property._id}
                className="group bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition duration-300 flex flex-col"
              >
                {/* Image Container with Badges */}
                <div className="relative h-56 bg-slate-800 overflow-hidden">
                  {property.image_urls?.length > 0 ? (
                    <img
                      src={property.image_urls[0]}
                      alt={property.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-gray-600 bg-slate-900">
                      <HomeIcon className="w-12 h-12" />
                      <span className="text-xs mt-2">No image provided</span>
                    </div>
                  )}

                  {/* Property Type Badge */}
                  {property.type && (
                    <span className="absolute top-3 left-3 bg-slate-950/80 backdrop-blur-md border border-slate-700 text-gray-200 text-xs font-semibold px-2.5 py-1 rounded-md">
                      {property.type}
                    </span>
                  )}

                  {/* Furnishing Badge */}
                  {property.furnished_status && (
                    <span className="absolute bottom-3 left-3 bg-blue-950/80 backdrop-blur-md border border-blue-700 text-blue-300 text-xs font-medium px-2.5 py-1 rounded-md">
                      {property.furnished_status}
                    </span>
                  )}

                  {/* Wishlist Toggle Button (Buyer / Renter or Guests) */}
                  {(!user || user.role === 'Buyer' || user.role === 'Renter') && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        toggleWishlist(property);
                      }}
                      className={`absolute top-3 right-3 z-10 p-2.5 rounded-full backdrop-blur-md border transition cursor-pointer shadow-md ${
                        isInWishlist(property._id)
                          ? 'bg-rose-950/90 border-rose-700 text-rose-500 hover:bg-rose-900/90'
                          : 'bg-slate-950/70 border-slate-700 text-gray-300 hover:text-rose-400 hover:border-slate-500'
                      }`}
                      title={
                        isInWishlist(property._id)
                          ? 'Remove from wishlist'
                          : 'Add to wishlist'
                      }
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          isInWishlist(property._id)
                            ? 'fill-rose-500 text-rose-500'
                            : ''
                        }`}
                      />
                    </button>
                  )}
                </div>

                {/* Content */}
                <div className="p-5 flex-1 flex flex-col">
                  {/* Price */}
                  <div className="flex items-center gap-1 text-2xl font-bold text-white mb-2">
                    <IndianRupee className="w-5 h-5 text-blue-400" />
                    <span>{formatPrice(property.price).replace('₹', '')}</span>
                  </div>

                  {/* Title */}
                  <h3 className="text-lg font-semibold text-white group-hover:text-blue-400 transition line-clamp-1 mb-2">
                    {property.title}
                  </h3>

                  {/* Location */}
                  <div className="flex items-center gap-1.5 text-gray-400 text-sm mb-4">
                    <MapPin className="w-4 h-4 text-gray-500 flex-shrink-0" />
                    <span className="truncate">
                      {property.city}
                      {property.address ? `, ${property.address}` : ''}
                    </span>
                  </div>

                  {/* Specifications (BHK, Area, Type) */}
                  <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-800 text-xs text-gray-300 mb-5">
                    {property.bhk_type && (
                      <div className="flex items-center gap-1">
                        <BedDouble className="w-4 h-4 text-blue-400" />
                        <span>{property.bhk_type}</span>
                      </div>
                    )}

                    {property.area_sqft > 0 && (
                      <div className="flex items-center gap-1">
                        <Maximize2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{property.area_sqft.toLocaleString('en-IN')} sq.ft</span>
                      </div>
                    )}
                  </div>

                  {/* View Details Button */}
                  <div className="mt-auto">
                    <Link
                      to={`/properties/${property._id}`}
                      className="block text-center w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-xl text-sm transition shadow-md shadow-blue-900/20"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;