import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  Tag,
  Key,
  Eye,
  RefreshCw,
  Loader2,
  AlertCircle,
  AlertTriangle,
  RotateCcw,
  X,
  ExternalLink,
  MapPin,
  IndianRupee,
  Home as HomeIcon,
  Check,
  ShieldCheck,
  User,
  Mail,
  SlidersHorizontal,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getAdminProperties, updateAdminPropertyStatus } from '../../api/services';

const STATUS_BADGES = {
  pending: {
    bg: 'bg-amber-950/80',
    border: 'border-amber-800',
    text: 'text-amber-400',
    label: 'Pending',
    icon: Clock,
  },
  approved: {
    bg: 'bg-emerald-950/80',
    border: 'border-emerald-800',
    text: 'text-emerald-400',
    label: 'Approved',
    icon: CheckCircle2,
  },
  rejected: {
    bg: 'bg-rose-950/80',
    border: 'border-rose-800',
    text: 'text-rose-400',
    label: 'Rejected',
    icon: XCircle,
  },
  sold: {
    bg: 'bg-indigo-950/80',
    border: 'border-indigo-800',
    text: 'text-indigo-400',
    label: 'Sold',
    icon: Tag,
  },
  rented: {
    bg: 'bg-purple-950/80',
    border: 'border-purple-800',
    text: 'text-purple-400',
    label: 'Rented',
    icon: Key,
  },
};

const PROPERTY_TYPES = [
  'All',
  'Residential',
  'Commercial',
  'Land',
  'Apartment',
  'Other',
];

const BHK_OPTIONS = ['All', '1BHK', '2BHK', '3BHK', '4BHK', '5BHK+'];

const AdminProperties = () => {
  const { user } = useAuth();

  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  // Filters state
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('All');
  const [bhkFilter, setBhkFilter] = useState('All');

  // Confirmation modal state
  const [statusModal, setStatusModal] = useState({
    isOpen: false,
    property: null,
    targetStatus: '',
    isProcessing: false,
    modalError: '',
  });

  // Fetch all properties
  const fetchProperties = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await getAdminProperties();
      setProperties(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      if (err.response?.status === 403) {
        setError('Access denied: You do not have permission to view property management.');
      } else if (err.response?.status === 401) {
        setError('Your session has expired. Please sign in again.');
      } else {
        setError(
          err.response?.data?.message ||
            'Failed to load properties. Please check your network connection.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  // Compute status summary counts
  const summaryCounts = useMemo(() => {
    return {
      total: properties.length,
      pending: properties.filter((p) => p.status === 'pending').length,
      approved: properties.filter((p) => p.status === 'approved').length,
      rejected: properties.filter((p) => p.status === 'rejected').length,
      sold: properties.filter((p) => p.status === 'sold').length,
      rented: properties.filter((p) => p.status === 'rented').length,
    };
  }, [properties]);

  // Client-side search and filtering
  const filteredProperties = useMemo(() => {
    return properties.filter((prop) => {
      // Status filter
      if (statusFilter !== 'all' && prop.status !== statusFilter) {
        return false;
      }

      // Type filter
      if (typeFilter !== 'All' && prop.type !== typeFilter) {
        return false;
      }

      // BHK filter
      if (bhkFilter !== 'All' && prop.bhk_type !== bhkFilter) {
        return false;
      }

      // Search query (Title, City, Owner Name)
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const titleMatch = prop.title?.toLowerCase().includes(query);
        const cityMatch = prop.city?.toLowerCase().includes(query);
        const ownerMatch = prop.owner_id?.name?.toLowerCase().includes(query);
        return titleMatch || cityMatch || ownerMatch;
      }

      return true;
    });
  }, [properties, statusFilter, typeFilter, bhkFilter, searchTerm]);

  // Reset all filters
  const handleResetFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setTypeFilter('All');
    setBhkFilter('All');
  };

  // Open status change confirmation modal
  const openStatusConfirm = (property, targetStatus) => {
    setStatusModal({
      isOpen: true,
      property,
      targetStatus,
      isProcessing: false,
      modalError: '',
    });
  };

  // Close modal
  const closeStatusConfirm = () => {
    setStatusModal({
      isOpen: false,
      property: null,
      targetStatus: '',
      isProcessing: false,
      modalError: '',
    });
  };

  // Execute status update
  const handleConfirmStatusChange = async () => {
    const { property, targetStatus } = statusModal;
    if (!property || !targetStatus) return;

    try {
      setStatusModal((prev) => ({ ...prev, isProcessing: true, modalError: '' }));

      const res = await updateAdminPropertyStatus(property._id, targetStatus);

      // Update state locally immediately
      setProperties((prev) =>
        prev.map((p) =>
          p._id === property._id ? { ...p, status: targetStatus } : p
        )
      );

      setFeedback(
        res.data?.message ||
          `Property status updated to "${targetStatus}" successfully.`
      );
      setTimeout(() => setFeedback(''), 4000);
      closeStatusConfirm();
    } catch (err) {
      setStatusModal((prev) => ({
        ...prev,
        isProcessing: false,
        modalError:
          err.response?.data?.message ||
          'Failed to update property status. Please try again.',
      }));
    }
  };

  // Format price
  const formatPrice = (price) => {
    if (price === undefined || price === null) return 'N/A';
    return `₹${Number(price).toLocaleString('en-IN')}`;
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-950 px-4 py-8 sm:px-6 lg:px-8 text-gray-100">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* ======================================================
            HEADER
            ====================================================== */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-800/80 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <Building2 className="w-3.5 h-3.5" />
              <span>Listing Moderation</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight flex items-center gap-3">
              <span>Property Management</span>
              {summaryCounts.pending > 0 && (
                <span className="text-xs bg-amber-950 border border-amber-800 text-amber-300 font-bold px-3 py-1 rounded-full">
                  {summaryCounts.pending} Pending Review
                </span>
              )}
            </h1>
            <p className="mt-1 text-sm text-gray-400">
              Audit owner submissions, verify documentation, and approve listings for platform discovery.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={fetchProperties}
              disabled={loading}
              className="inline-flex items-center gap-2 py-2.5 px-4 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-gray-300 hover:text-white rounded-xl text-xs font-semibold transition cursor-pointer disabled:opacity-50"
              title="Refresh property listings"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh Properties</span>
            </button>
          </div>
        </div>

        {/* FEEDBACK BANNER */}
        {feedback && (
          <div className="flex items-center justify-between p-4 bg-emerald-950/40 border border-emerald-800/60 text-emerald-300 rounded-2xl text-sm animate-in fade-in">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
              <span>{feedback}</span>
            </div>
            <button
              onClick={() => setFeedback('')}
              className="text-emerald-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ERROR STATE */}
        {error && (
          <div className="flex items-start justify-between p-4 bg-rose-950/40 border border-rose-800/60 text-rose-400 rounded-2xl text-sm">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span>{error}</span>
            </div>
            <button
              onClick={fetchProperties}
              className="px-3 py-1 bg-rose-900/60 hover:bg-rose-800 rounded-lg text-xs font-semibold text-rose-200 transition cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* ======================================================
            STATUS METRICS SUMMARY CARDS
            ====================================================== */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {/* Total */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-md flex items-center justify-between">
            <div>
              <span className="text-[11px] uppercase font-bold text-gray-400 tracking-wider">
                Total
              </span>
              <div className="text-2xl font-extrabold text-white mt-0.5">
                {summaryCounts.total}
              </div>
            </div>
            <div className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-gray-300">
              <Building2 className="w-4 h-4" />
            </div>
          </div>

          {/* Pending */}
          <div
            onClick={() => setStatusFilter('pending')}
            className={`rounded-2xl p-4 shadow-md flex items-center justify-between cursor-pointer transition border ${
              statusFilter === 'pending'
                ? 'bg-amber-950 border-amber-600 ring-2 ring-amber-500/30'
                : 'bg-slate-900/90 border-slate-800 hover:border-amber-700'
            }`}
          >
            <div>
              <span className="text-[11px] uppercase font-bold text-amber-400 tracking-wider">
                Pending
              </span>
              <div className="text-2xl font-extrabold text-amber-400 mt-0.5">
                {summaryCounts.pending}
              </div>
            </div>
            <div className="w-9 h-9 rounded-xl bg-amber-950/60 border border-amber-800 flex items-center justify-center text-amber-400">
              <Clock className="w-4 h-4" />
            </div>
          </div>

          {/* Approved */}
          <div
            onClick={() => setStatusFilter('approved')}
            className={`rounded-2xl p-4 shadow-md flex items-center justify-between cursor-pointer transition border ${
              statusFilter === 'approved'
                ? 'bg-emerald-950 border-emerald-600 ring-2 ring-emerald-500/30'
                : 'bg-slate-900/90 border-slate-800 hover:border-emerald-700'
            }`}
          >
            <div>
              <span className="text-[11px] uppercase font-bold text-emerald-400 tracking-wider">
                Approved
              </span>
              <div className="text-2xl font-extrabold text-emerald-400 mt-0.5">
                {summaryCounts.approved}
              </div>
            </div>
            <div className="w-9 h-9 rounded-xl bg-emerald-950/60 border border-emerald-800 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>

          {/* Rejected */}
          <div
            onClick={() => setStatusFilter('rejected')}
            className={`rounded-2xl p-4 shadow-md flex items-center justify-between cursor-pointer transition border ${
              statusFilter === 'rejected'
                ? 'bg-rose-950 border-rose-600 ring-2 ring-rose-500/30'
                : 'bg-slate-900/90 border-slate-800 hover:border-rose-700'
            }`}
          >
            <div>
              <span className="text-[11px] uppercase font-bold text-rose-400 tracking-wider">
                Rejected
              </span>
              <div className="text-2xl font-extrabold text-rose-400 mt-0.5">
                {summaryCounts.rejected}
              </div>
            </div>
            <div className="w-9 h-9 rounded-xl bg-rose-950/60 border border-rose-800 flex items-center justify-center text-rose-400">
              <XCircle className="w-4 h-4" />
            </div>
          </div>

          {/* Sold */}
          <div
            onClick={() => setStatusFilter('sold')}
            className={`rounded-2xl p-4 shadow-md flex items-center justify-between cursor-pointer transition border ${
              statusFilter === 'sold'
                ? 'bg-indigo-950 border-indigo-600 ring-2 ring-indigo-500/30'
                : 'bg-slate-900/90 border-slate-800 hover:border-indigo-700'
            }`}
          >
            <div>
              <span className="text-[11px] uppercase font-bold text-indigo-400 tracking-wider">
                Sold
              </span>
              <div className="text-2xl font-extrabold text-indigo-400 mt-0.5">
                {summaryCounts.sold}
              </div>
            </div>
            <div className="w-9 h-9 rounded-xl bg-indigo-950/60 border border-indigo-800 flex items-center justify-center text-indigo-400">
              <Tag className="w-4 h-4" />
            </div>
          </div>

          {/* Rented */}
          <div
            onClick={() => setStatusFilter('rented')}
            className={`rounded-2xl p-4 shadow-md flex items-center justify-between cursor-pointer transition border ${
              statusFilter === 'rented'
                ? 'bg-purple-950 border-purple-600 ring-2 ring-purple-500/30'
                : 'bg-slate-900/90 border-slate-800 hover:border-purple-700'
            }`}
          >
            <div>
              <span className="text-[11px] uppercase font-bold text-purple-400 tracking-wider">
                Rented
              </span>
              <div className="text-2xl font-extrabold text-purple-400 mt-0.5">
                {summaryCounts.rented}
              </div>
            </div>
            <div className="w-9 h-9 rounded-xl bg-purple-950/60 border border-purple-800 flex items-center justify-center text-purple-400">
              <Key className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* ======================================================
            CONTROLS: SEARCH & MULTI-FILTER BAR
            ====================================================== */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-md space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
            {/* Search Input */}
            <div className="lg:col-span-5 relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                placeholder="Search by title, city, or owner name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-10 pr-9 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-blue-500 transition"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Status Filter */}
            <div className="lg:col-span-3">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3 text-white text-sm focus:outline-none focus:border-blue-500 transition cursor-pointer"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending Review</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="sold">Sold</option>
                <option value="rented">Rented</option>
              </select>
            </div>

            {/* Type Filter */}
            <div className="lg:col-span-2">
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3 text-white text-sm focus:outline-none focus:border-blue-500 transition cursor-pointer"
              >
                {PROPERTY_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type === 'All' ? 'All Types' : type}
                  </option>
                ))}
              </select>
            </div>

            {/* BHK Filter */}
            <div className="lg:col-span-2">
              <select
                value={bhkFilter}
                onChange={(e) => setBhkFilter(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3 text-white text-sm focus:outline-none focus:border-blue-500 transition cursor-pointer"
              >
                {BHK_OPTIONS.map((bhk) => (
                  <option key={bhk} value={bhk}>
                    {bhk === 'All' ? 'All BHK' : bhk}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Active Filter Indicators */}
          {(searchTerm ||
            statusFilter !== 'all' ||
            typeFilter !== 'All' ||
            bhkFilter !== 'All') && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/60 text-xs text-gray-400">
              <div className="flex items-center gap-2">
                <span>Filtering:</span>
                {searchTerm && (
                  <span className="px-2 py-0.5 rounded-md bg-slate-800 text-gray-200">
                    "{searchTerm}"
                  </span>
                )}
                {statusFilter !== 'all' && (
                  <span className="px-2 py-0.5 rounded-md bg-slate-800 text-gray-200">
                    Status: {statusFilter}
                  </span>
                )}
                {typeFilter !== 'All' && (
                  <span className="px-2 py-0.5 rounded-md bg-slate-800 text-gray-200">
                    Type: {typeFilter}
                  </span>
                )}
                {bhkFilter !== 'All' && (
                  <span className="px-2 py-0.5 rounded-md bg-slate-800 text-gray-200">
                    BHK: {bhkFilter}
                  </span>
                )}
                <span className="text-gray-500">
                  ({filteredProperties.length} of {properties.length} match)
                </span>
              </div>

              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 font-medium cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Filters</span>
              </button>
            </div>
          )}
        </div>

        {/* ======================================================
            PROPERTIES DATA TABLE
            ====================================================== */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 bg-slate-900 border border-slate-800 rounded-2xl">
            <Loader2 className="w-10 h-10 text-emerald-500 animate-spin mb-4" />
            <p className="text-gray-400 text-sm">Loading properties catalog...</p>
          </div>
        ) : filteredProperties.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-16 text-center shadow-xl">
            <Building2 className="w-14 h-14 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">
              {properties.length === 0
                ? 'No properties found.'
                : 'No matching properties found.'}
            </h3>
            <p className="text-sm text-gray-400 max-w-md mx-auto mb-6">
              {properties.length === 0
                ? 'No properties have been listed on EstateSphere yet.'
                : 'No property records match the selected status, type, or search terms.'}
            </p>
            {properties.length > 0 && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="py-2.5 px-5 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl text-xs transition cursor-pointer"
              >
                Clear Search & Filters
              </button>
            )}
          </div>
        ) : (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm text-gray-300">
                <thead className="bg-slate-950/80 text-[11px] uppercase tracking-wider text-gray-400 border-b border-slate-800 font-semibold">
                  <tr>
                    <th scope="col" className="px-5 py-4">Property</th>
                    <th scope="col" className="px-5 py-4">Owner</th>
                    <th scope="col" className="px-5 py-4">Attributes</th>
                    <th scope="col" className="px-5 py-4">Price</th>
                    <th scope="col" className="px-5 py-4">Status</th>
                    <th scope="col" className="px-5 py-4">Listed</th>
                    <th scope="col" className="px-5 py-4 text-right">Moderation Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {filteredProperties.map((prop) => {
                    const statusConfig =
                      STATUS_BADGES[prop.status] || STATUS_BADGES.pending;
                    const StatusIcon = statusConfig.icon;

                    return (
                      <tr
                        key={prop._id}
                        className="hover:bg-slate-800/40 transition duration-150"
                      >
                        {/* Property Image & Title */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-14 h-14 rounded-xl bg-slate-950 overflow-hidden flex-shrink-0 border border-slate-800">
                              {prop.image_urls && prop.image_urls.length > 0 ? (
                                <img
                                  src={prop.image_urls[0]}
                                  alt={prop.title}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-600">
                                  <HomeIcon className="w-5 h-5" />
                                </div>
                              )}
                            </div>
                            <div className="min-w-0 max-w-xs">
                              <Link
                                to={`/properties/${prop._id}`}
                                className="font-semibold text-white hover:text-blue-400 transition truncate block"
                                title={prop.title}
                              >
                                {prop.title}
                              </Link>
                              <div className="flex items-center gap-1 text-xs text-gray-400 mt-0.5">
                                <MapPin className="w-3 h-3 text-gray-500" />
                                <span>{prop.city}</span>
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Owner Column */}
                        <td className="px-5 py-4">
                          {prop.owner_id ? (
                            <div className="space-y-0.5">
                              <div className="font-medium text-white flex items-center gap-1.5">
                                <User className="w-3.5 h-3.5 text-blue-400" />
                                <span>{prop.owner_id.name || 'Owner'}</span>
                              </div>
                              <div className="text-xs text-gray-400 truncate max-w-[160px]">
                                {prop.owner_id.email}
                              </div>
                            </div>
                          ) : (
                            <span className="text-gray-500 italic">Unknown Owner</span>
                          )}
                        </td>

                        {/* Attributes (Type, BHK, Furnished) */}
                        <td className="px-5 py-4">
                          <div className="space-y-1 text-xs">
                            <span className="px-2 py-0.5 rounded-md bg-slate-950 border border-slate-800 text-gray-300 font-medium inline-block">
                              {prop.type}
                            </span>
                            <div className="text-gray-400 flex items-center gap-2">
                              {prop.bhk_type && <span>{prop.bhk_type}</span>}
                              {prop.bhk_type && prop.furnished_status && <span>•</span>}
                              {prop.furnished_status && (
                                <span>{prop.furnished_status}</span>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Price */}
                        <td className="px-5 py-4 font-extrabold text-emerald-400 whitespace-nowrap">
                          {formatPrice(prop.price)}
                        </td>

                        {/* Status Badge */}
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider border ${statusConfig.bg} ${statusConfig.border} ${statusConfig.text}`}
                          >
                            <StatusIcon className="w-3 h-3" />
                            <span>{statusConfig.label}</span>
                          </span>
                        </td>

                        {/* Listed Date */}
                        <td className="px-5 py-4 text-xs text-gray-400 whitespace-nowrap">
                          {formatDate(prop.createdAt)}
                        </td>

                        {/* Moderation Actions */}
                        <td className="px-5 py-4 text-right">
                          <div className="flex items-center justify-end gap-1.5 flex-wrap">
                            {/* Inspect Property Details */}
                            <Link
                              to={`/properties/${prop._id}`}
                              className="p-2 bg-slate-800 hover:bg-slate-700 text-gray-300 hover:text-white rounded-xl transition cursor-pointer"
                              title="Inspect full listing details"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </Link>

                            {/* PENDING ACTIONS: Approve & Reject */}
                            {prop.status === 'pending' && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => openStatusConfirm(prop, 'approved')}
                                  className="py-1.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold transition flex items-center gap-1 shadow-md shadow-emerald-900/30 cursor-pointer"
                                  title="Approve listing"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Approve</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => openStatusConfirm(prop, 'rejected')}
                                  className="py-1.5 px-3 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-semibold transition flex items-center gap-1 shadow-md shadow-rose-900/30 cursor-pointer"
                                  title="Reject listing"
                                >
                                  <X className="w-3.5 h-3.5" />
                                  <span>Reject</span>
                                </button>
                              </>
                            )}

                            {/* APPROVED ACTIONS: Mark Sold, Mark Rented, Reject */}
                            {prop.status === 'approved' && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => openStatusConfirm(prop, 'sold')}
                                  className="py-1.5 px-2.5 bg-indigo-950 hover:bg-indigo-900 text-indigo-300 border border-indigo-800 rounded-xl text-xs font-semibold transition cursor-pointer"
                                  title="Mark as Sold"
                                >
                                  Sold
                                </button>

                                <button
                                  type="button"
                                  onClick={() => openStatusConfirm(prop, 'rented')}
                                  className="py-1.5 px-2.5 bg-purple-950 hover:bg-purple-900 text-purple-300 border border-purple-800 rounded-xl text-xs font-semibold transition cursor-pointer"
                                  title="Mark as Rented"
                                >
                                  Rented
                                </button>

                                <button
                                  type="button"
                                  onClick={() => openStatusConfirm(prop, 'rejected')}
                                  className="p-2 text-rose-400 hover:bg-rose-950/40 rounded-xl transition cursor-pointer"
                                  title="Revoke / Reject"
                                >
                                  <XCircle className="w-4 h-4" />
                                </button>
                              </>
                            )}

                            {/* REJECTED ACTIONS: Re-evaluate / Approve */}
                            {prop.status === 'rejected' && (
                              <button
                                type="button"
                                onClick={() => openStatusConfirm(prop, 'approved')}
                                className="py-1.5 px-3 bg-emerald-600/80 hover:bg-emerald-600 text-white rounded-xl text-xs font-semibold transition flex items-center gap-1 cursor-pointer"
                                title="Approve and make visible"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Re-approve</span>
                              </button>
                            )}

                            {/* SOLD / RENTED ACTIONS: Make Available / Approve */}
                            {(prop.status === 'sold' || prop.status === 'rented') && (
                              <button
                                type="button"
                                onClick={() => openStatusConfirm(prop, 'approved')}
                                className="py-1.5 px-3 bg-blue-600/80 hover:bg-blue-600 text-white rounded-xl text-xs font-semibold transition flex items-center gap-1 cursor-pointer"
                                title="Mark available again"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Make Available</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Table Footer */}
            <div className="p-4 bg-slate-950/60 border-t border-slate-800 text-xs text-gray-400 flex flex-wrap items-center justify-between gap-2">
              <span>
                Displaying <strong className="text-white">{filteredProperties.length}</strong> of{' '}
                <strong className="text-white">{properties.length}</strong> listed properties
              </span>
              <span>Sorted by newest submissions first</span>
            </div>
          </div>
        )}

        {/* ======================================================
            STATUS UPDATE CONFIRMATION DIALOG MODAL
            ====================================================== */}
        {statusModal.isOpen && statusModal.property && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in">
            <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4">
              <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
                <div
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center flex-shrink-0 ${
                    statusModal.targetStatus === 'approved'
                      ? 'bg-emerald-950 text-emerald-400 border-emerald-800'
                      : statusModal.targetStatus === 'rejected'
                      ? 'bg-rose-950 text-rose-400 border-rose-800'
                      : 'bg-blue-950 text-blue-400 border-blue-800'
                  }`}
                >
                  {statusModal.targetStatus === 'approved' ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : statusModal.targetStatus === 'rejected' ? (
                    <XCircle className="w-5 h-5" />
                  ) : (
                    <AlertTriangle className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <h3 className="text-base font-bold text-white capitalize">
                    Confirm {statusModal.targetStatus} Status
                  </h3>
                  <p className="text-xs text-gray-400">
                    Administrator action will update marketplace visibility
                  </p>
                </div>
              </div>

              {statusModal.modalError && (
                <div className="flex items-center gap-2 p-3 bg-rose-950/50 border border-rose-800 text-rose-400 rounded-xl text-xs">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{statusModal.modalError}</span>
                </div>
              )}

              <p className="text-xs text-gray-300 leading-relaxed">
                Are you sure you want to change the status of{' '}
                <strong className="text-white">
                  "{statusModal.property.title}"
                </strong>{' '}
                to{' '}
                <span className="font-bold uppercase text-white tracking-wider">
                  {statusModal.targetStatus}
                </span>
                ?
              </p>

              {/* Status change implication reminder */}
              <div className="p-3 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-gray-400">
                {statusModal.targetStatus === 'approved' && (
                  <span>
                    ✓ The property listing will become visible to all platform buyers and renters. The owner will be notified.
                  </span>
                )}
                {statusModal.targetStatus === 'rejected' && (
                  <span>
                    ⚠ The property will be hidden from search results. The owner will be notified to review their submission.
                  </span>
                )}
                {statusModal.targetStatus === 'sold' && (
                  <span>
                    ℹ The property will be marked as sold and closed to new inquiries or visits.
                  </span>
                )}
                {statusModal.targetStatus === 'rented' && (
                  <span>
                    ℹ The property will be marked as rented and closed to new inquiries or visits.
                  </span>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  disabled={statusModal.isProcessing}
                  onClick={closeStatusConfirm}
                  className="py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-gray-300 rounded-xl text-xs font-semibold transition cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={statusModal.isProcessing}
                  onClick={handleConfirmStatusChange}
                  className={`py-2.5 px-5 text-white rounded-xl text-xs font-semibold transition flex items-center gap-1.5 disabled:opacity-50 cursor-pointer shadow-lg ${
                    statusModal.targetStatus === 'approved'
                      ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-900/30'
                      : statusModal.targetStatus === 'rejected'
                      ? 'bg-rose-600 hover:bg-rose-500 shadow-rose-900/30'
                      : 'bg-blue-600 hover:bg-blue-500 shadow-blue-900/30'
                  }`}
                >
                  {statusModal.isProcessing ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Updating Status...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span className="capitalize">
                        Confirm {statusModal.targetStatus}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default AdminProperties;
