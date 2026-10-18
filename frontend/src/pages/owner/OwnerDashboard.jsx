import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  PlusCircle,
  Clock,
  CheckCircle2,
  XCircle,
  CheckCircle,
  Key,
  Eye,
  ArrowRight,
  TrendingUp,
  MapPin,
  IndianRupee,
  Loader2,
  AlertCircle,
  Home as HomeIcon,
  CalendarClock,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getProperties } from '../../api/services';

const ALL_STATUSES = ['pending', 'approved', 'rejected', 'sold', 'rented'];

const OwnerDashboard = () => {
  const { user } = useAuth();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch all properties belonging to this owner across all statuses
  useEffect(() => {
    const fetchOwnerData = async () => {
      try {
        setLoading(true);
        setError('');

        // Query each status to retrieve all listings
        const responses = await Promise.all(
          ALL_STATUSES.map((status) =>
            getProperties({ status }).catch(() => ({ data: [] }))
          )
        );

        const allProps = [];
        const seenIds = new Set();

        responses.forEach((res) => {
          const list = Array.isArray(res.data)
            ? res.data
            : res.data?.properties || [];

          list.forEach((prop) => {
            if (prop && !seenIds.has(prop._id)) {
              // Ensure this property belongs exclusively to the logged-in owner
              const propOwnerId = prop.owner_id?._id || prop.owner_id;
              if (propOwnerId === user?._id) {
                seenIds.add(prop._id);
                allProps.push(prop);
              }
            }
          });
        });

        // Sort latest first
        allProps.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
        setProperties(allProps);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            'Failed to load owner dashboard statistics.'
        );
      } finally {
        setLoading(false);
      }
    };

    if (user?._id) {
      fetchOwnerData();
    }
  }, [user]);

  // Compute statistics from owner properties
  const stats = {
    total: properties.length,
    approved: properties.filter((p) => p.status === 'approved').length,
    pending: properties.filter((p) => p.status === 'pending').length,
    rejected: properties.filter((p) => p.status === 'rejected').length,
    sold: properties.filter((p) => p.status === 'sold').length,
    rented: properties.filter((p) => p.status === 'rented').length,
    totalViews: properties.reduce((acc, p) => acc + (p.views || 0), 0),
  };

  const formatPrice = (price) => {
    if (price === undefined || price === null) return 'N/A';
    return `₹${Number(price).toLocaleString('en-IN')}`;
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-950 px-4 py-8 sm:px-6 lg:px-8 text-gray-100">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* ======================================================
            HEADER & QUICK ACTIONS
            ====================================================== */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-800/80 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <Building2 className="w-3.5 h-3.5" />
              <span>Owner Control Center</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Welcome back, {user?.name || 'Owner'}
            </h1>
            <p className="mt-1 text-sm text-gray-400">
              Manage your real estate listings, monitor approval status, and track buyer interest.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <Link
              to="/owner/appointments"
              className="inline-flex items-center gap-2 py-2.5 sm:py-3 px-3.5 sm:px-4 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-gray-200 font-medium rounded-xl text-xs sm:text-sm transition"
            >
              <CalendarClock className="w-4 h-4 text-blue-400" />
              <span>Appointments</span>
            </Link>

            <Link
              to="/owner/properties/new"
              className="inline-flex items-center gap-2 py-2.5 sm:py-3 px-4 sm:px-5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl text-xs sm:text-sm transition shadow-lg shadow-emerald-900/30 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add New Property</span>
            </Link>

            <Link
              to="/owner/properties"
              className="inline-flex items-center gap-2 py-2.5 sm:py-3 px-3.5 sm:px-4 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-gray-200 font-medium rounded-xl text-xs sm:text-sm transition"
            >
              <span>Manage Properties</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* ERROR STATE */}
        {error && (
          <div className="flex items-start gap-3 p-4 bg-rose-950/40 border border-rose-800/60 text-rose-400 rounded-xl text-sm">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* ======================================================
            OVERVIEW METRICS CARDS
            ====================================================== */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-10 h-10 text-emerald-500 animate-spin mb-4" />
            <p className="text-gray-400 text-sm">Calculating portfolio metrics...</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {/* Total Properties */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col justify-between">
                <div className="flex items-center justify-between text-gray-400 mb-3">
                  <span className="text-xs uppercase font-semibold">Total</span>
                  <Building2 className="w-4 h-4 text-blue-400" />
                </div>
                <div className="text-3xl font-extrabold text-white">
                  {stats.total}
                </div>
                <span className="text-[11px] text-gray-500 mt-1">Listed properties</span>
              </div>

              {/* Approved Properties */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col justify-between">
                <div className="flex items-center justify-between text-emerald-400 mb-3">
                  <span className="text-xs uppercase font-semibold">Approved</span>
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div className="text-3xl font-extrabold text-emerald-400">
                  {stats.approved}
                </div>
                <span className="text-[11px] text-emerald-500/80 mt-1">Active on market</span>
              </div>

              {/* Pending Approval */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col justify-between">
                <div className="flex items-center justify-between text-amber-400 mb-3">
                  <span className="text-xs uppercase font-semibold">Pending</span>
                  <Clock className="w-4 h-4" />
                </div>
                <div className="text-3xl font-extrabold text-amber-400">
                  {stats.pending}
                </div>
                <span className="text-[11px] text-amber-500/80 mt-1">Awaiting admin</span>
              </div>

              {/* Rejected */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col justify-between">
                <div className="flex items-center justify-between text-rose-400 mb-3">
                  <span className="text-xs uppercase font-semibold">Rejected</span>
                  <XCircle className="w-4 h-4" />
                </div>
                <div className="text-3xl font-extrabold text-rose-400">
                  {stats.rejected}
                </div>
                <span className="text-[11px] text-rose-500/80 mt-1">Requires review</span>
              </div>

              {/* Sold */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col justify-between">
                <div className="flex items-center justify-between text-indigo-400 mb-3">
                  <span className="text-xs uppercase font-semibold">Sold</span>
                  <CheckCircle className="w-4 h-4" />
                </div>
                <div className="text-3xl font-extrabold text-indigo-400">
                  {stats.sold}
                </div>
                <span className="text-[11px] text-indigo-500/80 mt-1">Closed deals</span>
              </div>

              {/* Rented */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col justify-between">
                <div className="flex items-center justify-between text-purple-400 mb-3">
                  <span className="text-xs uppercase font-semibold">Rented</span>
                  <Key className="w-4 h-4" />
                </div>
                <div className="text-3xl font-extrabold text-purple-400">
                  {stats.rented}
                </div>
                <span className="text-[11px] text-purple-500/80 mt-1">Occupied units</span>
              </div>
            </div>

            {/* Total Views Banner */}
            <div className="bg-gradient-to-r from-blue-950/40 via-slate-900 to-indigo-950/40 border border-slate-800 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
                  <Eye className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-white">
                    {stats.totalViews.toLocaleString('en-IN')}{' '}
                    <span className="text-sm font-normal text-gray-400">Total Views</span>
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Cumulative buyer & renter views across all your active property listings.
                  </p>
                </div>
              </div>

              <Link
                to="/owner/properties"
                className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1.5"
              >
                <span>View Full Inventory</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* ======================================================
                RECENT LISTINGS PREVIEW
                ====================================================== */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white">
                  Recent Properties
                </h2>
                <Link
                  to="/owner/properties"
                  className="text-sm text-blue-400 hover:text-blue-300 font-medium"
                >
                  View all ({properties.length})
                </Link>
              </div>

              {properties.length === 0 ? (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center">
                  <HomeIcon className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                  <h3 className="text-lg font-bold text-white mb-1">
                    No properties listed yet
                  </h3>
                  <p className="text-sm text-gray-400 mb-6">
                    Start listing your residential or commercial properties to connect with thousands of buyers.
                  </p>
                  <Link
                    to="/owner/properties/new"
                    className="inline-flex items-center gap-2 py-2.5 px-5 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-xl text-sm transition shadow-lg shadow-emerald-900/30"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Create Your First Listing</span>
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {properties.slice(0, 3).map((property) => (
                    <div
                      key={property._id}
                      className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-lg flex flex-col"
                    >
                      <div className="relative h-44 bg-slate-950">
                        {property.image_urls && property.image_urls.length > 0 ? (
                          <img
                            src={property.image_urls[0]}
                            alt={property.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-600">
                            <HomeIcon className="w-10 h-10" />
                          </div>
                        )}
                        <span
                          className={`absolute top-3 left-3 text-xs font-semibold px-2.5 py-1 rounded-md backdrop-blur-md border uppercase tracking-wider ${
                            property.status === 'approved'
                              ? 'bg-emerald-950/80 text-emerald-400 border-emerald-800'
                              : property.status === 'pending'
                              ? 'bg-amber-950/80 text-amber-400 border-amber-800'
                              : property.status === 'rejected'
                              ? 'bg-rose-950/80 text-rose-400 border-rose-800'
                              : 'bg-gray-800 text-gray-300 border-gray-700'
                          }`}
                        >
                          {property.status}
                        </span>
                      </div>

                      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                        <div>
                          <div className="text-lg font-bold text-white truncate">
                            {property.title}
                          </div>
                          <div className="flex items-center gap-1 text-xs text-gray-400 mt-1">
                            <MapPin className="w-3.5 h-3.5 text-gray-500" />
                            <span>{property.city}</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-3 border-t border-slate-800 text-sm">
                          <span className="font-extrabold text-blue-400">
                            {formatPrice(property.price)}
                          </span>
                          <Link
                            to={`/owner/properties/${property._id}/edit`}
                            className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold"
                          >
                            Edit Listing →
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

      </div>
    </div>
  );
};

export default OwnerDashboard;
