import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarClock,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  Check,
  X,
  User,
  MapPin,
  IndianRupee,
  Loader2,
  AlertCircle,
  Home as HomeIcon,
  Search,
  AlertTriangle,
  Mail,
  Phone,
  ArrowRight,
  ShieldCheck,
  FileText,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  getRequesterAppointments,
  getOwnerAppointments,
  confirmAppointment,
  completeAppointment,
  cancelAppointment,
} from '../api/services';

const Appointments = () => {
  const { user } = useAuth();
  const isOwner = user?.role === 'Owner';

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Cancellation modal state
  const [cancellingAppointment, setCancellingAppointment] = useState(null);
  const [cancellationReason, setCancellationReason] = useState('');
  const [submittingCancel, setSubmittingCancel] = useState(false);
  const [cancelError, setCancelError] = useState('');

  // Processing state for individual action buttons
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [actionSuccess, setActionSuccess] = useState('');

  // Fetch appointments based on role
  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError('');
      const res = isOwner
        ? await getOwnerAppointments()
        : await getRequesterAppointments();

      setAppointments(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to load your appointments schedule.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchAppointments();
    }
  }, [user, isOwner]);

  // Owner: Confirm Appointment
  const handleConfirm = async (appointmentId) => {
    try {
      setActionLoadingId(appointmentId);
      const res = await confirmAppointment(appointmentId);

      setAppointments((prev) =>
        prev.map((app) =>
          app._id === appointmentId ? { ...app, status: 'confirmed' } : app
        )
      );

      setActionSuccess('Appointment confirmed successfully. The requester has been notified.');
      setTimeout(() => setActionSuccess(''), 4000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to confirm appointment.');
    } finally {
      setActionLoadingId(null);
    }
  };

  // Owner: Mark Completed
  const handleComplete = async (appointmentId) => {
    try {
      setActionLoadingId(appointmentId);
      const res = await completeAppointment(appointmentId);

      setAppointments((prev) =>
        prev.map((app) =>
          app._id === appointmentId ? { ...app, status: 'completed' } : app
        )
      );

      setActionSuccess('Appointment marked as completed.');
      setTimeout(() => setActionSuccess(''), 4000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to complete appointment.');
    } finally {
      setActionLoadingId(null);
    }
  };

  // Requester or Owner: Cancel Appointment
  const handleCancelSubmit = async (e) => {
    e.preventDefault();
    if (!cancellingAppointment) return;

    try {
      setSubmittingCancel(true);
      setCancelError('');

      await cancelAppointment(
        cancellingAppointment._id,
        cancellationReason.trim()
      );

      // Update state without full reload
      setAppointments((prev) =>
        prev.map((app) =>
          app._id === cancellingAppointment._id
            ? {
                ...app,
                status: 'cancelled',
                cancellation_reason: cancellationReason.trim(),
              }
            : app
        )
      );

      setActionSuccess('Appointment has been cancelled.');
      setCancellingAppointment(null);
      setCancellationReason('');
      setTimeout(() => setActionSuccess(''), 4000);
    } catch (err) {
      setCancelError(
        err.response?.data?.message || 'Failed to cancel appointment.'
      );
    } finally {
      setSubmittingCancel(false);
    }
  };

  // Filter appointments
  const filteredAppointments = appointments.filter((app) => {
    const matchesStatus =
      statusFilter === 'all' ? true : app.status === statusFilter;

    const propTitle = app.property_id?.title || '';
    const otherPartyName = isOwner
      ? app.requester_id?.name || ''
      : app.owner_id?.name || '';

    const matchesSearch =
      propTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      otherPartyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.purpose?.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesStatus && matchesSearch;
  });

  const formatDate = (dateString) => {
    if (!dateString) return 'Date not specified';
    return new Date(dateString).toLocaleDateString('en-IN', {
      weekday: 'short',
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
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-950/60 border border-blue-800/80 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <CalendarClock className="w-3.5 h-3.5" />
              <span>
                {isOwner ? 'Owner Tour Schedule' : 'My Visits & Appointments'}
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              {isOwner ? 'Property Appointments' : 'My Appointments'}
            </h1>
            <p className="mt-1 text-sm text-gray-400">
              {isOwner
                ? 'Manage visiting requests, confirm schedules, and record completed walkthroughs.'
                : 'Keep track of scheduled property visits and meetings with owners.'}
            </p>
          </div>

          <div className="text-sm bg-slate-900 border border-slate-800 px-4 py-2 rounded-xl text-gray-300">
            <strong className="text-white">{appointments.length}</strong>{' '}
            {appointments.length === 1 ? 'appointment' : 'appointments'}
          </div>
        </div>

        {/* SUCCESS NOTIFICATION */}
        {actionSuccess && (
          <div className="flex items-center justify-between p-4 bg-emerald-950/40 border border-emerald-800/60 text-emerald-300 rounded-xl text-sm animate-in fade-in">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
              <span>{actionSuccess}</span>
            </div>
            <button
              onClick={() => setActionSuccess('')}
              className="text-emerald-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ERROR BANNER */}
        {error && (
          <div className="flex items-start gap-3 p-4 bg-rose-950/40 border border-rose-800/60 text-rose-400 rounded-xl text-sm">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* ======================================================
            CONTROLS: SEARCH & STATUS TABS
            ====================================================== */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-md">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              type="text"
              placeholder="Search by property, person, or purpose..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-blue-500"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Status Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map(
              (status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`text-xs px-3.5 py-2 rounded-xl font-medium capitalize transition cursor-pointer ${
                    statusFilter === status
                      ? 'bg-blue-600 text-white font-semibold shadow-md'
                      : 'bg-slate-950 text-gray-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {status}
                </button>
              )
            )}
          </div>
        </div>

        {/* ======================================================
            APPOINTMENTS LIST
            ====================================================== */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-10 h-10 text-blue-500 animate-spin mb-4" />
            <p className="text-gray-400 text-sm">Loading appointment schedule...</p>
          </div>
        ) : filteredAppointments.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-16 text-center shadow-xl">
            <CalendarClock className="w-14 h-14 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">
              {searchTerm || statusFilter !== 'all'
                ? 'No appointments match your filter criteria'
                : isOwner
                ? 'No appointment requests yet'
                : 'You have not scheduled any visits yet'}
            </h3>
            <p className="text-sm text-gray-400 max-w-md mx-auto mb-6">
              {searchTerm || statusFilter !== 'all'
                ? 'Try adjusting your search query or switching to another status tab.'
                : isOwner
                ? 'When prospective buyers or renters request appointments to inspect your properties, they will appear here.'
                : 'Browse our approved listings and click "Schedule Appointment" on any property to request a visit.'}
            </p>
            {!isOwner && (
              <Link
                to="/"
                className="inline-flex items-center gap-2 py-3 px-6 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl text-sm transition shadow-lg shadow-blue-900/30"
              >
                <span>Browse Properties</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredAppointments.map((appointment) => {
              const property = appointment.property_id;
              const otherParty = isOwner
                ? appointment.requester_id
                : appointment.owner_id;

              return (
                <div
                  key={appointment._id}
                  className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-6 shadow-lg transition space-y-5"
                >
                  {/* Top Bar: Property info & Status Badge */}
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800/80 pb-4">
                    <div className="flex items-center gap-4">
                      {/* Property Image */}
                      <div className="w-16 h-16 rounded-xl bg-slate-950 overflow-hidden flex-shrink-0 border border-slate-800">
                        {property?.image_urls && property.image_urls.length > 0 ? (
                          <img
                            src={property.image_urls[0]}
                            alt={property.title || 'Property'}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-600">
                            <HomeIcon className="w-6 h-6" />
                          </div>
                        )}
                      </div>

                      <div>
                        {property ? (
                          <Link
                            to={`/properties/${property._id}`}
                            className="text-base sm:text-lg font-bold text-white hover:text-blue-400 transition line-clamp-1"
                          >
                            {property.title}
                          </Link>
                        ) : (
                          <span className="text-gray-400 text-base">
                            Property no longer available
                          </span>
                        )}

                        <div className="flex flex-wrap items-center gap-3 text-xs text-gray-400 mt-1">
                          {property?.city && (
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-blue-400" />
                              <span>{property.city}</span>
                            </span>
                          )}
                          {property?.price !== undefined && (
                            <span className="font-semibold text-emerald-400">
                              ₹{Number(property.price).toLocaleString('en-IN')}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Status Badge */}
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider border ${
                          appointment.status === 'confirmed'
                            ? 'bg-emerald-950/80 text-emerald-400 border-emerald-800'
                            : appointment.status === 'pending'
                            ? 'bg-amber-950/80 text-amber-400 border-amber-800'
                            : appointment.status === 'completed'
                            ? 'bg-blue-950/80 text-blue-400 border-blue-800'
                            : 'bg-rose-950/80 text-rose-400 border-rose-800'
                        }`}
                      >
                        {appointment.status}
                      </span>
                    </div>
                  </div>

                  {/* Scheduled Date, Time, and Purpose Highlight Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {/* Date */}
                    <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-3 flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 flex-shrink-0">
                        <Calendar className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-[10px] text-gray-400 uppercase font-semibold">
                          Appointment Date
                        </div>
                        <div className="text-xs sm:text-sm font-bold text-white">
                          {formatDate(appointment.appointment_date)}
                        </div>
                      </div>
                    </div>

                    {/* Time */}
                    <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-3 flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 flex-shrink-0">
                        <Clock className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-[10px] text-gray-400 uppercase font-semibold">
                          Appointment Time
                        </div>
                        <div className="text-xs sm:text-sm font-bold text-white">
                          {appointment.appointment_time}
                        </div>
                      </div>
                    </div>

                    {/* Purpose */}
                    <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-3 flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400 flex-shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="truncate">
                        <div className="text-[10px] text-gray-400 uppercase font-semibold">
                          Visit Purpose
                        </div>
                        <div className="text-xs sm:text-sm font-bold text-white truncate">
                          {appointment.purpose || 'Viewing / Tour'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Notes / Special Instructions if any */}
                  {appointment.notes && (
                    <div className="p-3 bg-slate-950/60 rounded-xl text-xs text-gray-300 border border-slate-800/60 break-words">
                      <span className="text-gray-500 block mb-0.5">Notes:</span>
                      {appointment.notes}
                    </div>
                  )}

                  {/* Contact info bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950/70 border border-slate-800/80 rounded-xl p-3 text-xs">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-blue-400 flex-shrink-0" />
                      <span className="text-gray-400">
                        {isOwner ? 'Prospective Visitor:' : 'Property Owner:'}
                      </span>
                      <strong className="text-white">
                        {otherParty?.name || 'User'}
                      </strong>
                      {otherParty?.role && (
                        <span className="px-1.5 py-0.5 bg-slate-800 text-gray-300 rounded text-[10px]">
                          {otherParty.role}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-4 text-gray-300">
                      {otherParty?.email && (
                        <a
                          href={`mailto:${otherParty.email}`}
                          className="flex items-center gap-1 hover:text-blue-400 transition"
                        >
                          <Mail className="w-3.5 h-3.5 text-gray-500" />
                          <span>{otherParty.email}</span>
                        </a>
                      )}
                      {otherParty?.phone && (
                        <a
                          href={`tel:${otherParty.phone}`}
                          className="flex items-center gap-1 hover:text-blue-400 transition"
                        >
                          <Phone className="w-3.5 h-3.5 text-gray-500" />
                          <span>{otherParty.phone}</span>
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Cancellation Reason Notice (If cancelled) */}
                  {appointment.status === 'cancelled' && (
                    <div className="p-3 bg-rose-950/30 border border-rose-800/60 rounded-xl text-xs text-rose-300 break-words">
                      <strong className="block font-semibold mb-0.5">
                        Cancellation Details:
                      </strong>
                      <span>
                        {appointment.cancellation_reason ||
                          'Appointment was cancelled without a specified reason.'}
                      </span>
                    </div>
                  )}

                  {/* Actions Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800">
                    <div className="text-xs text-gray-500 font-mono">
                      Appointment ID: {appointment._id}
                    </div>

                    <div className="flex items-center gap-2">
                      {/* OWNER ACTIONS */}
                      {isOwner && (
                        <>
                          {/* Confirm Button (Pending only) */}
                          {appointment.status === 'pending' && (
                            <button
                              type="button"
                              disabled={actionLoadingId === appointment._id}
                              onClick={() => handleConfirm(appointment._id)}
                              className="py-2 px-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer shadow-md shadow-emerald-900/30 disabled:opacity-50"
                            >
                              {actionLoadingId === appointment._id ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Check className="w-3.5 h-3.5" />
                              )}
                              <span>Confirm Appointment</span>
                            </button>
                          )}

                          {/* Complete Button (Confirmed only) */}
                          {appointment.status === 'confirmed' && (
                            <button
                              type="button"
                              disabled={actionLoadingId === appointment._id}
                              onClick={() => handleComplete(appointment._id)}
                              className="py-2 px-3.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer shadow-md shadow-blue-900/30 disabled:opacity-50"
                            >
                              {actionLoadingId === appointment._id ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              )}
                              <span>Mark Completed</span>
                            </button>
                          )}
                        </>
                      )}

                      {/* CANCEL ACTION (Available for either party if pending or confirmed) */}
                      {(appointment.status === 'pending' ||
                        appointment.status === 'confirmed') && (
                        <button
                          type="button"
                          onClick={() => {
                            setCancellingAppointment(appointment);
                            setCancellationReason('');
                            setCancelError('');
                          }}
                          className="py-2 px-3 bg-slate-800 hover:bg-rose-950/40 text-gray-300 hover:text-rose-400 border border-slate-700 hover:border-rose-900 rounded-xl text-xs font-medium transition flex items-center gap-1 cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Cancel Appointment</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ======================================================
            CANCELLATION REASON MODAL
            ====================================================== */}
        {cancellingAppointment && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in">
            <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4">
              <div className="flex items-center gap-3 text-rose-400 border-b border-slate-800 pb-3">
                <div className="w-10 h-10 rounded-xl bg-rose-950/70 border border-rose-800 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    Cancel Appointment
                  </h3>
                  <p className="text-xs text-gray-400">
                    The other party will be notified immediately
                  </p>
                </div>
              </div>

              {cancelError && (
                <div className="flex items-center gap-2 p-3 bg-rose-950/50 border border-rose-800 text-rose-400 rounded-xl text-xs">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{cancelError}</span>
                </div>
              )}

              <p className="text-xs text-gray-300">
                Are you sure you want to cancel the appointment for{' '}
                <strong className="text-white">
                  "{cancellingAppointment.property_id?.title}"
                </strong>{' '}
                on {formatDate(cancellingAppointment.appointment_date)} at{' '}
                {cancellingAppointment.appointment_time}?
              </p>

              <form onSubmit={handleCancelSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
                    Reason for Cancellation (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={cancellationReason}
                    onChange={(e) => setCancellationReason(e.target.value)}
                    placeholder="e.g. Schedule conflict, property already finalized, unable to attend..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white placeholder-gray-500 text-xs focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800">
                  <button
                    type="button"
                    disabled={submittingCancel}
                    onClick={() => setCancellingAppointment(null)}
                    className="py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-gray-300 rounded-xl text-xs font-semibold transition"
                  >
                    Keep Appointment
                  </button>

                  <button
                    type="submit"
                    disabled={submittingCancel}
                    className="py-2.5 px-5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-semibold transition flex items-center gap-1.5 disabled:opacity-50 cursor-pointer shadow-lg shadow-rose-900/30"
                  >
                    {submittingCancel ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Cancelling...</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Confirm Cancellation</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default Appointments;
