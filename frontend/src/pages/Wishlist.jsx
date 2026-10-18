import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Heart,
  Trash2,
  MapPin,
  IndianRupee,
  BedDouble,
  Maximize2,
  Home as HomeIcon,
  ArrowRight,
  Loader2,
  AlertCircle,
  Building,
} from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';

const Wishlist = () => {
  const { wishlist, loading, removeFromWishlist, fetchWishlist } = useWishlist();
  const { user } = useAuth();

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const formatPrice = (price) => {
    if (price === undefined || price === null) return 'Price on request';
    return `₹${Number(price).toLocaleString('en-IN')}`;
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-950 px-4 py-8 sm:px-6 lg:px-8 text-gray-100">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* ======================================================
            PAGE HEADER
            ====================================================== */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-950/60 border border-rose-800/80 text-rose-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <Heart className="w-3.5 h-3.5 fill-rose-400" />
              <span>Saved Listings</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              My Wishlist
            </h1>
            <p className="mt-1 text-sm text-gray-400">
              Manage your bookmarked properties, monitor price updates, and contact owners.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm bg-slate-900 border border-slate-800 px-4 py-2 rounded-xl text-gray-300">
              <strong className="text-white">{wishlist.length}</strong>{' '}
              {wishlist.length === 1 ? 'saved property' : 'saved properties'}
            </span>
          </div>
        </div>

        {/* ======================================================
            LOADING STATE
            ====================================================== */}
        {loading && wishlist.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24">
            <Loader2 className="w-10 h-10 text-rose-500 animate-spin mb-4" />
            <p className="text-gray-400 text-sm">Loading your saved properties...</p>
          </div>
        )}

        {/* ======================================================
            EMPTY WISHLIST STATE
            ====================================================== */}
        {!loading && wishlist.length === 0 && (
          <div className="max-w-md mx-auto text-center py-20 px-4 bg-slate-900/50 border border-slate-800 rounded-2xl shadow-xl">
            <div className="w-16 h-16 rounded-full bg-rose-950/40 border border-rose-900/60 flex items-center justify-center mx-auto mb-4 text-rose-400">
              <Heart className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">
              Your Wishlist is Empty
            </h2>
            <p className="text-sm text-gray-400 mb-6 leading-relaxed">
              You haven't saved any properties yet. Browse our curated listings and click the heart icon on any property to bookmark it here.
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 py-3 px-6 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-xl text-sm transition shadow-lg shadow-blue-900/30"
            >
              <span>Explore Properties</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {/* ======================================================
            WISHLIST PROPERTIES GRID
            ====================================================== */}
        {wishlist.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlist.map((property) => (
              <div
                key={property._id}
                className="group bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition duration-300 flex flex-col relative"
              >
                {/* Remove from Wishlist Button Overlay */}
                <button
                  type="button"
                  onClick={() => removeFromWishlist(property._id)}
                  className="absolute top-3 right-3 z-10 p-2.5 rounded-full bg-slate-950/80 hover:bg-rose-950/90 text-rose-400 border border-slate-700 hover:border-rose-700 backdrop-blur-md transition shadow-md cursor-pointer"
                  title="Remove from wishlist"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                {/* Property Image Container */}
                <Link
                  to={`/properties/${property._id}`}
                  className="block relative h-56 bg-slate-800 overflow-hidden"
                >
                  {property.image_urls && property.image_urls.length > 0 ? (
                    <img
                      src={property.image_urls[0]}
                      alt={property.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-gray-600 bg-slate-900">
                      <HomeIcon className="w-12 h-12" />
                      <span className="text-xs mt-2">No photo available</span>
                    </div>
                  )}

                  {/* Type Badge */}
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
                </Link>

                {/* Content */}
                <div className="p-5 flex-1 flex flex-col">
                  {/* Price */}
                  <div className="flex items-center gap-1 text-2xl font-bold text-white mb-2">
                    <IndianRupee className="w-5 h-5 text-blue-400" />
                    <span>{formatPrice(property.price).replace('₹', '')}</span>
                  </div>

                  {/* Title */}
                  <Link
                    to={`/properties/${property._id}`}
                    className="text-lg font-semibold text-white hover:text-blue-400 transition line-clamp-1 mb-2"
                  >
                    {property.title}
                  </Link>

                  {/* Location */}
                  <div className="flex items-center gap-1.5 text-gray-400 text-sm mb-4">
                    <MapPin className="w-4 h-4 text-gray-500 flex-shrink-0" />
                    <span className="truncate">
                      {property.city}
                      {property.address ? `, ${property.address}` : ''}
                    </span>
                  </div>

                  {/* Specs */}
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

                  {/* Action Buttons */}
                  <div className="mt-auto grid grid-cols-2 gap-2">
                    <Link
                      to={`/properties/${property._id}`}
                      className="py-2.5 px-3 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-xl text-xs text-center transition flex items-center justify-center gap-1 shadow-md shadow-blue-900/20"
                    >
                      <span>View Details</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => removeFromWishlist(property._id)}
                      className="py-2.5 px-3 bg-slate-950 hover:bg-rose-950/40 text-gray-400 hover:text-rose-400 border border-slate-800 hover:border-rose-900 rounded-xl text-xs font-medium text-center transition flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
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

export default Wishlist;
