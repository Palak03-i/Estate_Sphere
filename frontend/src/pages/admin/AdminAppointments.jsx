import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarClock,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  XCircle,
  CheckCheck,
  Eye,
  RefreshCw,
  Loader2,
  AlertCircle,
  RotateCcw,
  X,
  ExternalLink,
  MapPin,
  IndianRupee,
  Home as HomeIcon,
  User,
  Mail,
  Phone,
  Calendar,
  Building2,
  FileText,
  ShieldCheck,
  Info,
  CalendarDays,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getAdminAppointments } from '../../api/services';

const STATUS_BADGES = {
  pending: {
    bg: 'bg-amber-950/80',
    border: 'border-amber-800',
    text: 'text-amber-400',
    label: 'Pending',
    icon: Clock,
  },
  confirmed: {
    bg: 'bg-emerald-950/80',
    border: 'border-emerald-800',
    text: 'text-emerald-400',
    label: 'Confirmed',
    icon: CheckCircle2,
  },
  cancelled: {
    bg: 'bg-rose-950/80',
    border: 'border-rose-800',
    text: 'text-rose-400',
    label: 'Cancelled',
    icon: XCircle,
  },
  completed: {
    bg: 'bg-blue-950/80',
    border: 'border-blue-800',
    text: 'text-blue-400',
    label: 'Completed',
    icon: CheckCheck,
  },
};

const AdminAppointments = () => {
  const { user } = useAuth();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters state
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [propertyFilter, setPropertyFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all'); // 'all', 'today', 'upcoming', 'past'

  // Details modal state
  const [selectedAppointment, setSelectedAppointment] = useState(null);

  // Fetch all appointments
  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await getAdminAppointments();
      setAppointments(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      if (err.response?.status === 403) {
        setError('Access denied: You do not have permission to view appointment management.');
      } else if (err.response?.status === 401) {
        setError('Your session has expired. Please sign in again as Administrator.');
      } else {
        setError(
          err.response?.data?.message ||
            'Failed to load platform appointments. Please check your network connection.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  // Summary counts
  const summaryCounts = useMemo(() => {
    const total = appointments.length;
    let pending = 0;
    let confirmed = 0;
    let cancelled = 0;
    let completed = 0;

    appointments.forEach((item) => {
      const st = (item.status || '').toLowerCase();
      if (st === 'pending') pending++;
      else if (st === 'confirmed') confirmed++;
      else if (st === 'cancelled') cancelled++;
      else if (st === 'completed') completed++;
    });

    return { total, pending, confirmed, cancelled, completed };
  }, [appointments]);

  // Unique property list for property filter
  const uniqueProperties = useMemo(() => {
    const map = new Map();
    appointments.forEach((item) => {
      if (item.property_id && item.property_id._id) {
        map.set(item.property_id._id, item.property_id.title || 'Untitled Property');
      }
    });
    return Array.from(map.entries()).map(([id, title]) => ({ id, title }));
  }, [appointments]);

  // Filtered appointments
  const filteredAppointments = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return appointments.filter((item) => {
      // 1. Status Filter
      if (statusFilter !== 'all' && (item.status || '').toLowerCase() !== statusFilter) {
        return false;
      }

      // 2. Property Filter
      if (propertyFilter !== 'all' && item.property_id?._id !== propertyFilter) {
        return false;
      }

      // 3. Date Filter
      if (dateFilter !== 'all' && item.appointment_date) {
        const appDate = new Date(item.appointment_date);
        appDate.setHours(0, 0, 0, 0);
        const diffDays = Math.round((appDate - today) / (1000 * 60 * 60 * 24));

        if (dateFilter === 'today' && diffDays !== 0) {
          return false;
        } else if (dateFilter === 'upcoming' && diffDays < 0) {
          return false;
        } else if (dateFilter === 'past' && diffDays >= 0) {
          return false;
        }
      }

      // 4. Search term
      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase();
        const propTitle = (item.property_id?.title || '').toLowerCase();
        const propCity = (item.property_id?.city || '').toLowerCase();
        const reqName = (item.requester_id?.name || '').toLowerCase();
        const reqEmail = (item.requester_id?.email || '').toLowerCase();
        const ownerName = (item.owner_id?.name || '').toLowerCase();
        const ownerEmail = (item.owner_id?.email || '').toLowerCase();
        const purpose = (item.purpose || '').toLowerCase();
        const notes = (item.notes || '').toLowerCase();
        const time = (item.appointment_time || '').toLowerCase();

        const matches =
          propTitle.includes(term) ||
          propCity.includes(term) ||
          reqName.includes(term) ||
          reqEmail.includes(term) ||
          ownerName.includes(term) ||
          ownerEmail.includes(term) ||
          purpose.includes(term) ||
          notes.includes(term) ||
          time.includes(term);

        if (!matches) return false;
      }

      return true;
    });
  }, [appointments, statusFilter, propertyFilter, dateFilter, searchTerm]);

  // Reset all filters
  const resetFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setPropertyFilter('all');
    setDateFilter('all');
  };

  const isFiltered =
    searchTerm !== '' ||
    statusFilter !== 'all' ||
    propertyFilter !== 'all' ||
    dateFilter !== 'all';

  // Format date helper
  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  const formatFullDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-gray-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* ======================================================
            PAGE HEADER
            ====================================================== */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              <span>Admin Control Center</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3 mt-1">
              <CalendarClock className="w-8 h-8 text-amber-400" />
              <span>Appointment Management</span>
              {!loading && (
                <span className="text-xs bg-slate-800 text-gray-400 font-mono px-2.5 py-1 rounded-full border border-slate-700">
                  {appointments.length}
                </span>
              )}
            </h1>
            <p className="mt-1 text-sm text-gray-400">
              Audit scheduled property tours, verified inspections, and client walkthroughs across all platform listings.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={fetchAppointments}
              disabled={loading}
              className="inline-flex items-center gap-2 py-2.5 px-4 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-gray-300 hover:text-white rounded-xl text-xs font-semibold transition cursor-pointer disabled:opacity-50"
              title="Refresh appointments"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh Appointments</span>
            </button>
          </div>
        </div>

        {/* ERROR STATE */}
        {error && (
          <div className="flex items-start justify-between p-4 bg-rose-950/40 border border-rose-800/60 text-rose-400 rounded-2xl text-sm">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span>{error}</span>
            </div>
            <button
              onClick={fetchAppointments}
              className="px-3 py-1 bg-rose-900/60 hover:bg-rose-800 rounded-lg text-xs font-semibold text-rose-200 transition cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* ======================================================
            STATUS SUMMARY COUNTER CARDS
            ====================================================== */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4">
          {/* Total */}
          <div
            onClick={() => setStatusFilter('all')}
            className={`rounded-2xl p-4 sm:p-5 shadow-md flex items-center justify-between cursor-pointer transition border ${
              statusFilter === 'all'
                ? 'bg-slate-900 border-amber-500/50 ring-2 ring-amber-500/20'
                : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
            }`}
          >
            <div>
              <span className="text-xs uppercase font-bold text-gray-400 tracking-wider">
                Total
              </span>
              <div className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
                {summaryCounts.total}
              </div>
            </div>
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-gray-300">
              <CalendarClock className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400" />
            </div>
          </div>

          {/* Pending */}
          <div
            onClick={() => setStatusFilter('pending')}
            className={`rounded-2xl p-4 sm:p-5 shadow-md flex items-center justify-between cursor-pointer transition border ${
              statusFilter === 'pending'
                ? 'bg-amber-950 border-amber-600 ring-2 ring-amber-500/30'
                : 'bg-slate-900/90 border-slate-800 hover:border-amber-700'
            }`}
          >
            <div>
              <span className="text-xs uppercase font-bold text-amber-400 tracking-wider">
                Pending
              </span>
              <div className="text-2xl sm:text-3xl font-extrabold text-amber-400 mt-1">
                {summaryCounts.pending}
              </div>
            </div>
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amber-950/60 border border-amber-800 flex items-center justify-center text-amber-400">
              <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>

          {/* Confirmed */}
          <div
            onClick={() => setStatusFilter('confirmed')}
            className={`rounded-2xl p-4 sm:p-5 shadow-md flex items-center justify-between cursor-pointer transition border ${
              statusFilter === 'confirmed'
                ? 'bg-emerald-950 border-emerald-600 ring-2 ring-emerald-500/30'
                : 'bg-slate-900/90 border-slate-800 hover:border-emerald-700'
            }`}
          >
            <div>
              <span className="text-xs uppercase font-bold text-emerald-400 tracking-wider">
                Confirmed
              </span>
              <div className="text-2xl sm:text-3xl font-extrabold text-emerald-400 mt-1">
                {summaryCounts.confirmed}
              </div>
            </div>
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-950/60 border border-emerald-800 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>

          {/* Completed */}
          <div
            onClick={() => setStatusFilter('completed')}
            className={`rounded-2xl p-4 sm:p-5 shadow-md flex items-center justify-between cursor-pointer transition border ${
              statusFilter === 'completed'
                ? 'bg-blue-950 border-blue-600 ring-2 ring-blue-500/30'
                : 'bg-slate-900/90 border-slate-800 hover:border-blue-700'
            }`}
          >
            <div>
              <span className="text-xs uppercase font-bold text-blue-400 tracking-wider">
                Completed
              </span>
              <div className="text-2xl sm:text-3xl font-extrabold text-blue-400 mt-1">
                {summaryCounts.completed}
              </div>
            </div>
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-blue-950/60 border border-blue-800 flex items-center justify-center text-blue-400">
              <CheckCheck className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>

          {/* Cancelled */}
          <div
            onClick={() => setStatusFilter('cancelled')}
            className={`col-span-2 sm:col-span-1 rounded-2xl p-4 sm:p-5 shadow-md flex items-center justify-between cursor-pointer transition border ${
              statusFilter === 'cancelled'
                ? 'bg-rose-950 border-rose-600 ring-2 ring-rose-500/30'
                : 'bg-slate-900/90 border-slate-800 hover:border-rose-700'
            }`}
          >
            <div>
              <span className="text-xs uppercase font-bold text-rose-400 tracking-wider">
                Cancelled
              </span>
              <div className="text-2xl sm:text-3xl font-extrabold text-rose-400 mt-1">
                {summaryCounts.cancelled}
              </div>
            </div>
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-rose-950/60 border border-rose-800 flex items-center justify-center text-rose-400">
              <XCircle className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
        </div>

        {/* ======================================================
            CONTROLS: SEARCH & FILTERS BAR
            ====================================================== */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-md space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            {/* Search Input */}
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                placeholder="Search property, participant, email, purpose, notes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-10 pr-9 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-amber-500 transition"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white cursor-pointer"
                  title="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Status Filter */}
            <div className="md:col-span-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3 text-white text-sm focus:outline-none focus:border-amber-500 transition cursor-pointer"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            {/* Date Quick Filter */}
            <div className="md:col-span-2">
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3 text-white text-sm focus:outline-none focus:border-amber-500 transition cursor-pointer"
              >
                <option value="all">All Dates</option>
                <option value="today">Today</option>
                <option value="upcoming">Upcoming</option>
                <option value="past">Past</option>
              </select>
            </div>

            {/* Property Filter */}
            <div className="md:col-span-3">
              <select
                value={propertyFilter}
                onChange={(e) => setPropertyFilter(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3 text-white text-sm focus:outline-none focus:border-amber-500 transition cursor-pointer truncate"
              >
                <option value="all">All Properties ({uniqueProperties.length})</option>
                {uniqueProperties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* ACTIVE FILTER PILLS & RESET BUTTON */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-gray-400 font-medium">
                Showing{' '}
                <strong className="text-white">
                  {filteredAppointments.length}
                </strong>{' '}
                of {appointments.length} appointments
              </span>

              {statusFilter !== 'all' && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-950/60 border border-amber-800 text-amber-300 font-semibold">
                  Status: {statusFilter.toUpperCase()}
                  <button
                    onClick={() => setStatusFilter('all')}
                    className="hover:text-white cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              {dateFilter !== 'all' && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-950/60 border border-blue-800 text-blue-300 font-semibold">
                  Date: {dateFilter.toUpperCase()}
                  <button
                    onClick={() => setDateFilter('all')}
                    className="hover:text-white cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              {propertyFilter !== 'all' && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-cyan-300 font-semibold max-w-xs truncate">
                  Property: {uniqueProperties.find((p) => p.id === propertyFilter)?.title || propertyFilter}
                  <button
                    onClick={() => setPropertyFilter('all')}
                    className="hover:text-white cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              {searchTerm && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-gray-300 font-semibold">
                  Search: "{searchTerm}"
                  <button
                    onClick={() => setSearchTerm('')}
                    className="hover:text-white cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
            </div>

            {isFiltered && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-800 hover:bg-slate-700 text-gray-300 hover:text-white rounded-lg font-medium transition cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Filters</span>
              </button>
            )}
          </div>
        </div>

        {/* ======================================================
            APPOINTMENTS DATA TABLE & RESPONSIVE CARDS
            ====================================================== */}
        {loading ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-16 flex flex-col items-center justify-center space-y-4">
            <Loader2 className="w-10 h-10 text-amber-400 animate-spin" />
            <p className="text-gray-400 text-sm font-medium">
              Loading platform appointments...
            </p>
          </div>
        ) : filteredAppointments.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center space-y-4">
            <div className="w-14 h-14 bg-slate-800 text-gray-400 rounded-2xl flex items-center justify-center mx-auto border border-slate-700">
              <CalendarClock className="w-7 h-7 text-gray-500" />
            </div>
            <div className="max-w-md mx-auto">
              <h3 className="text-lg font-bold text-white">
                {isFiltered
                  ? 'No matching appointments found'
                  : 'No appointments found'}
              </h3>
              <p className="text-sm text-gray-400 mt-1">
                {isFiltered
                  ? 'Try modifying your search criteria, adjusting status or date filters, or clearing them completely.'
                  : 'There are currently no scheduled appointments recorded on the platform.'}
              </p>
            </div>
            {isFiltered && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold rounded-xl text-xs transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Filters</span>
              </button>
            )}
          </div>
        ) : (
          <>
            {/* DESKTOP TABLE VIEW */}
            <div className="hidden lg:block bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-950/80 border-b border-slate-800 text-gray-400 uppercase text-xs font-bold tracking-wider">
                      <th className="py-4 px-5">Property</th>
                      <th className="py-4 px-5">Requester</th>
                      <th className="py-4 px-5">Owner</th>
                      <th className="py-4 px-5">Schedule</th>
                      <th className="py-4 px-5">Purpose</th>
                      <th className="py-4 px-5 text-center">Status</th>
                      <th className="py-4 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {filteredAppointments.map((app) => {
                      const badgeInfo =
                        STATUS_BADGES[app.status?.toLowerCase()] ||
                        STATUS_BADGES.pending;
                      const StatusIcon = badgeInfo.icon;
                      const propImage =
                        app.property_id?.image_urls &&
                        app.property_id.image_urls.length > 0
                          ? app.property_id.image_urls[0]
                          : null;

                      return (
                        <tr
                          key={app._id}
                          className="hover:bg-slate-800/40 transition group"
                        >
                          {/* Property Info */}
                          <td className="py-4 px-5">
                            <div className="flex items-center gap-3">
                              {propImage ? (
                                <img
                                  src={propImage}
                                  alt={app.property_id?.title || 'Property'}
                                  className="w-12 h-12 rounded-xl object-cover border border-slate-700 flex-shrink-0"
                                />
                              ) : (
                                <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-gray-500 flex-shrink-0">
                                  <HomeIcon className="w-5 h-5 text-gray-400" />
                                </div>
                              )}
                              <div className="min-w-0 max-w-xs">
                                <Link
                                  to={
                                    app.property_id?._id
                                      ? `/properties/${app.property_id._id}`
                                      : '#'
                                  }
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="font-bold text-white hover:text-amber-400 transition truncate block flex items-center gap-1 group/link"
                                >
                                  <span className="truncate">
                                    {app.property_id?.title || 'Property (Unavailable)'}
                                  </span>
                                  {app.property_id?._id && (
                                    <ExternalLink className="w-3 h-3 opacity-0 group-hover/link:opacity-100 transition text-amber-400 flex-shrink-0" />
                                  )}
                                </Link>
                                <div className="flex items-center gap-2 text-xs text-gray-400 mt-0.5">
                                  <span className="flex items-center gap-1 truncate">
                                    <MapPin className="w-3 h-3 text-gray-500 flex-shrink-0" />
                                    {app.property_id?.city || 'Location N/A'}
                                  </span>
                                  {app.property_id?.price && (
                                    <span className="text-amber-400 font-semibold font-mono">
                                      ₹{Number(app.property_id.price).toLocaleString('en-IN')}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* Requester Info */}
                          <td className="py-4 px-5">
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-1.5 font-semibold text-white">
                                <span>{app.requester_id?.name || 'Unknown User'}</span>
                                {app.requester_id?.role && (
                                  <span className="text-[10px] uppercase font-bold px-1.5 py-0.2 rounded bg-slate-800 border border-slate-700 text-blue-300">
                                    {app.requester_id.role}
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-gray-400 flex items-center gap-1 truncate max-w-[200px]">
                                <Mail className="w-3 h-3 text-gray-500 flex-shrink-0" />
                                <span className="truncate">{app.requester_id?.email || 'No email'}</span>
                              </div>
                              {app.requester_id?.phone && (
                                <div className="text-xs text-gray-500 flex items-center gap-1">
                                  <Phone className="w-3 h-3 text-gray-600 flex-shrink-0" />
                                  <span>{app.requester_id.phone}</span>
                                </div>
                              )}
                            </div>
                          </td>

                          {/* Owner Info */}
                          <td className="py-4 px-5">
                            <div className="space-y-0.5">
                              <div className="font-semibold text-white">
                                {app.owner_id?.name || 'Unknown Owner'}
                              </div>
                              <div className="text-xs text-gray-400 flex items-center gap-1 truncate max-w-[200px]">
                                <Mail className="w-3 h-3 text-gray-500 flex-shrink-0" />
                                <span className="truncate">{app.owner_id?.email || 'No email'}</span>
                              </div>
                              {app.owner_id?.phone && (
                                <div className="text-xs text-gray-500 flex items-center gap-1">
                                  <Phone className="w-3 h-3 text-gray-600 flex-shrink-0" />
                                  <span>{app.owner_id.phone}</span>
                                </div>
                              )}
                            </div>
                          </td>

                          {/* Schedule (Date & Time) */}
                          <td className="py-4 px-5">
                            <div className="space-y-1">
                              <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                                <Calendar className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                                <span>{formatDate(app.appointment_date)}</span>
                              </div>
                              <div className="flex items-center gap-1.5 text-xs text-amber-300 font-mono">
                                <Clock className="w-3.5 h-3.5 text-gray-500 flex-shrink-0" />
                                <span>{app.appointment_time || 'Time unspecified'}</span>
                              </div>
                            </div>
                          </td>

                          {/* Purpose */}
                          <td className="py-4 px-5">
                            <div className="max-w-xs">
                              <span className="text-xs text-gray-300 line-clamp-2" title={app.purpose || 'Property inspection'}>
                                {app.purpose || <span className="text-gray-500 italic">Property tour / inspection</span>}
                              </span>
                            </div>
                          </td>

                          {/* Status Badge */}
                          <td className="py-4 px-5 text-center">
                            <span
                              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${badgeInfo.bg} ${badgeInfo.border} ${badgeInfo.text}`}
                            >
                              <StatusIcon className="w-3.5 h-3.5" />
                              <span>{badgeInfo.label}</span>
                            </span>
                          </td>

                          {/* Actions */}
                          <td className="py-4 px-5 text-right">
                            <button
                              type="button"
                              onClick={() => setSelectedAppointment(app)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-gray-200 hover:text-white rounded-xl text-xs font-medium border border-slate-700 transition cursor-pointer shadow-sm hover:border-amber-500/50"
                              title="View full appointment details"
                            >
                              <Eye className="w-3.5 h-3.5 text-amber-400" />
                              <span>View Details</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* MOBILE & TABLET RESPONSIVE CARDS VIEW */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:hidden gap-4">
              {filteredAppointments.map((app) => {
                const badgeInfo =
                  STATUS_BADGES[app.status?.toLowerCase()] ||
                  STATUS_BADGES.pending;
                const StatusIcon = badgeInfo.icon;
                const propImage =
                  app.property_id?.image_urls &&
                  app.property_id.image_urls.length > 0
                    ? app.property_id.image_urls[0]
                    : null;

                return (
                  <div
                    key={app._id}
                    className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4 hover:border-slate-700 transition"
                  >
                    {/* Header: Property + Status */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {propImage ? (
                          <img
                            src={propImage}
                            alt={app.property_id?.title || 'Property'}
                            className="w-12 h-12 rounded-xl object-cover border border-slate-700 flex-shrink-0"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-gray-500 flex-shrink-0">
                            <HomeIcon className="w-5 h-5 text-gray-400" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <Link
                            to={
                              app.property_id?._id
                                ? `/properties/${app.property_id._id}`
                                : '#'
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-bold text-white hover:text-amber-400 transition truncate block text-sm"
                          >
                            {app.property_id?.title || 'Property (Unavailable)'}
                          </Link>
                          <div className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3 text-gray-500" />
                            <span>{app.property_id?.city || 'Location N/A'}</span>
                          </div>
                        </div>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border flex-shrink-0 ${badgeInfo.bg} ${badgeInfo.border} ${badgeInfo.text}`}
                      >
                        <StatusIcon className="w-3 h-3" />
                        <span>{badgeInfo.label}</span>
                      </span>
                    </div>

                    {/* Schedule block */}
                    <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-amber-400" />
                        <span className="font-semibold text-white">
                          {formatDate(app.appointment_date)}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-amber-300 font-mono">
                        <Clock className="w-3.5 h-3.5 text-gray-400" />
                        <span>{app.appointment_time || 'Time N/A'}</span>
                      </div>
                    </div>

                    {/* Requester & Owner Info */}
                    <div className="grid grid-cols-2 gap-2 text-xs bg-slate-950/40 p-3 rounded-xl border border-slate-800/60">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-gray-500 block mb-0.5">
                          Requester ({app.requester_id?.role || 'User'})
                        </span>
                        <div className="font-semibold text-white truncate">
                          {app.requester_id?.name || 'Unknown'}
                        </div>
                        <div className="text-gray-400 truncate text-[11px]">
                          {app.requester_id?.email || 'No email'}
                        </div>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-gray-500 block mb-0.5">
                          Owner
                        </span>
                        <div className="font-semibold text-white truncate">
                          {app.owner_id?.name || 'Unknown'}
                        </div>
                        <div className="text-gray-400 truncate text-[11px]">
                          {app.owner_id?.email || 'No email'}
                        </div>
                      </div>
                    </div>

                    {/* Purpose preview */}
                    {app.purpose && (
                      <div className="text-xs text-gray-300 bg-slate-950/30 p-2.5 rounded-xl border border-slate-800/50">
                        <span className="text-gray-400 font-semibold block text-[10px] uppercase mb-0.5">
                          Purpose
                        </span>
                        <p className="line-clamp-2">{app.purpose}</p>
                      </div>
                    )}

                    {/* View Details Button */}
                    <button
                      type="button"
                      onClick={() => setSelectedAppointment(app)}
                      className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-gray-200 hover:text-white rounded-xl text-xs font-semibold border border-slate-700 transition flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:border-amber-500/50"
                    >
                      <Eye className="w-3.5 h-3.5 text-amber-400" />
                      <span>View Full Details</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* ======================================================
            APPOINTMENT DETAILS MODAL
            ====================================================== */}
        {selectedAppointment && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl p-6 sm:p-8 space-y-6 relative my-8">
              {/* Close Button */}
              <button
                type="button"
                onClick={() => setSelectedAppointment(null)}
                className="absolute top-6 right-6 w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-gray-400 hover:text-white flex items-center justify-center transition border border-slate-700 cursor-pointer"
                title="Close modal"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Modal Header */}
              <div className="pr-12">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider">
                  <CalendarClock className="w-4 h-4" />
                  <span>Platform Appointment Audit</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-white mt-1">
                  Appointment Details
                </h2>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  {(() => {
                    const badgeInfo =
                      STATUS_BADGES[selectedAppointment.status?.toLowerCase()] ||
                      STATUS_BADGES.pending;
                    const StatusIcon = badgeInfo.icon;
                    return (
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${badgeInfo.bg} ${badgeInfo.border} ${badgeInfo.text}`}
                      >
                        <StatusIcon className="w-3.5 h-3.5" />
                        <span>Status: {badgeInfo.label}</span>
                      </span>
                    );
                  })()}

                  <span className="text-xs text-gray-500 font-mono">
                    ID: {selectedAppointment._id}
                  </span>
                </div>
              </div>

              {/* Read-Only Notice Banner */}
              <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 flex items-start gap-3 text-xs text-gray-400">
                <Info className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-gray-300">
                    Administrator Inspection Mode:
                  </strong>{' '}
                  Appointments are arranged directly between the prospective client (Buyer/Renter) and the verified property owner. This record is provided for audit, verification, and monitoring purposes.
                </div>
              </div>

              {/* 1. Property Card */}
              <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-5 space-y-4">
                <div className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-amber-400" />
                  <span>Property Details</span>
                </div>

                <div className="flex flex-col sm:flex-row items-start gap-4">
                  {selectedAppointment.property_id?.image_urls &&
                  selectedAppointment.property_id.image_urls.length > 0 ? (
                    <img
                      src={selectedAppointment.property_id.image_urls[0]}
                      alt={selectedAppointment.property_id.title}
                      className="w-full sm:w-32 h-24 rounded-xl object-cover border border-slate-700 flex-shrink-0"
                    />
                  ) : (
                    <div className="w-full sm:w-32 h-24 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-gray-500 flex-shrink-0">
                      <HomeIcon className="w-8 h-8 text-gray-400" />
                    </div>
                  )}

                  <div className="space-y-1.5 flex-1 min-w-0">
                    <h3 className="text-base font-bold text-white">
                      {selectedAppointment.property_id?.title ||
                        'Property information unavailable'}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-gray-400">
                      <MapPin className="w-3.5 h-3.5 text-gray-500 flex-shrink-0" />
                      <span>{selectedAppointment.property_id?.city || 'Location N/A'}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      {selectedAppointment.property_id?.price && (
                        <div className="text-sm font-bold text-amber-400 font-mono">
                          ₹{Number(selectedAppointment.property_id.price).toLocaleString('en-IN')}
                        </div>
                      )}
                      {selectedAppointment.property_id?.status && (
                        <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-gray-300">
                          Listing: {selectedAppointment.property_id.status}
                        </span>
                      )}
                    </div>

                    {selectedAppointment.property_id?._id && (
                      <div className="pt-2">
                        <Link
                          to={`/properties/${selectedAppointment.property_id._id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs text-amber-400 hover:text-amber-300 font-semibold"
                        >
                          <span>Open listing in new tab</span>
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* 2. Schedule Card */}
              <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-5 space-y-4">
                <div className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-2">
                  <CalendarDays className="w-4 h-4 text-amber-400" />
                  <span>Scheduled Date & Time</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-slate-900 border border-slate-800/80 rounded-xl p-3.5">
                    <div className="text-[11px] uppercase font-bold text-gray-400 mb-1 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-amber-400" />
                      <span>Appointment Date</span>
                    </div>
                    <div className="text-sm font-bold text-white">
                      {formatFullDate(selectedAppointment.appointment_date)}
                    </div>
                  </div>

                  <div className="bg-slate-900 border border-slate-800/80 rounded-xl p-3.5">
                    <div className="text-[11px] uppercase font-bold text-gray-400 mb-1 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-amber-400" />
                      <span>Appointment Time</span>
                    </div>
                    <div className="text-sm font-bold text-amber-300 font-mono">
                      {selectedAppointment.appointment_time || 'Time unspecified'}
                    </div>
                  </div>
                </div>

                {/* Purpose */}
                <div className="space-y-1">
                  <span className="text-[11px] uppercase font-bold text-gray-400 block">
                    Purpose / Visit Goal
                  </span>
                  <div className="bg-slate-900 border border-slate-800/80 rounded-xl p-3 text-sm text-gray-200">
                    {selectedAppointment.purpose || (
                      <span className="text-gray-500 italic">
                        In-person property walkthrough and tour
                      </span>
                    )}
                  </div>
                </div>

                {/* Notes (if any) */}
                {selectedAppointment.notes && (
                  <div className="space-y-1">
                    <span className="text-[11px] uppercase font-bold text-gray-400 block">
                      Additional Notes
                    </span>
                    <div className="bg-slate-900 border border-slate-800/80 rounded-xl p-3 text-sm text-gray-200 whitespace-pre-line">
                      {selectedAppointment.notes}
                    </div>
                  </div>
                )}

                {/* Cancellation Reason (if cancelled) */}
                {selectedAppointment.status?.toLowerCase() === 'cancelled' && (
                  <div className="space-y-1">
                    <span className="text-[11px] uppercase font-bold text-rose-400 flex items-center gap-1">
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Reason for Cancellation</span>
                    </span>
                    <div className="bg-rose-950/40 border border-rose-800/60 rounded-xl p-3 text-sm text-rose-300">
                      {selectedAppointment.cancellation_reason ||
                        'No specific cancellation reason was recorded.'}
                    </div>
                  </div>
                )}
              </div>

              {/* 3. Requester & Owner Participants */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Requester */}
                <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-blue-400" />
                      <span>Requester</span>
                    </span>
                    {selectedAppointment.requester_id?.role && (
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-blue-950 border border-blue-800 text-blue-300">
                        {selectedAppointment.requester_id.role}
                      </span>
                    )}
                  </div>

                  <div className="space-y-2 text-xs">
                    <div>
                      <div className="text-gray-400 text-[11px]">Full Name</div>
                      <div className="text-sm font-semibold text-white">
                        {selectedAppointment.requester_id?.name || 'Unknown'}
                      </div>
                    </div>

                    <div>
                      <div className="text-gray-400 text-[11px]">Email Address</div>
                      <div className="text-gray-200 flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-gray-500" />
                        <span>{selectedAppointment.requester_id?.email || 'N/A'}</span>
                      </div>
                    </div>

                    <div>
                      <div className="text-gray-400 text-[11px]">Phone Number</div>
                      <div className="text-gray-200 flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-gray-500" />
                        <span>{selectedAppointment.requester_id?.phone || 'Not provided'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Owner */}
                <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Property Owner</span>
                    </span>
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-emerald-950 border border-emerald-800 text-emerald-300">
                      Owner
                    </span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div>
                      <div className="text-gray-400 text-[11px]">Full Name</div>
                      <div className="text-sm font-semibold text-white">
                        {selectedAppointment.owner_id?.name || 'Unknown'}
                      </div>
                    </div>

                    <div>
                      <div className="text-gray-400 text-[11px]">Email Address</div>
                      <div className="text-gray-200 flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-gray-500" />
                        <span>{selectedAppointment.owner_id?.email || 'N/A'}</span>
                      </div>
                    </div>

                    <div>
                      <div className="text-gray-400 text-[11px]">Phone Number</div>
                      <div className="text-gray-200 flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-gray-500" />
                        <span>{selectedAppointment.owner_id?.phone || 'Not provided'}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 4. Timestamps & Audit Log */}
              <div className="bg-slate-950/40 border border-slate-800/60 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 text-xs text-gray-400 font-mono">
                <div>
                  <span className="text-gray-500 font-sans text-[11px] block">Created On</span>
                  <span>{formatDate(selectedAppointment.createdAt)}</span>
                </div>
                <div>
                  <span className="text-gray-500 font-sans text-[11px] block">Last Updated</span>
                  <span>{formatDate(selectedAppointment.updatedAt)}</span>
                </div>
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setSelectedAppointment(null)}
                  className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl text-xs transition cursor-pointer"
                >
                  Close Window
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminAppointments;
