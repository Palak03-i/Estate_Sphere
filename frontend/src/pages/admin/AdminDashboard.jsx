import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Users,
  Building2,
  MessageSquare,
  CalendarClock,
  Clock,
  CheckCircle2,
  XCircle,
  Key,
  Tag,
  CheckCheck,
  CalendarCheck,
  CalendarX,
  TrendingUp,
  RefreshCw,
  Loader2,
  AlertCircle,
  ArrowRight,
  ExternalLink,
  Shield,
  BarChart3,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getAdminStats } from '../../api/services';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await getAdminStats();
      if (res.data) {
        setStats(res.data);
      }
    } catch (err) {
      if (err.response?.status === 403) {
        setError(
          'Access forbidden. You do not have administrator permissions to view this data.'
        );
      } else if (err.response?.status === 401) {
        setError('Your session has expired. Please sign in again as an Administrator.');
      } else {
        setError(
          err.response?.data?.message ||
            'Failed to fetch administrative platform statistics. Please check your network connection.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-950 px-4 py-8 sm:px-6 lg:px-8 text-gray-100">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* ======================================================
            HEADER & ACTIONS
            ====================================================== */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-950/60 border border-purple-800/80 text-purple-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Administrator Control Center</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight flex items-center gap-3">
              <span>Admin Dashboard</span>
              <span className="text-xs bg-purple-950 border border-purple-800 text-purple-300 font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                System Overview
              </span>
            </h1>
            <p className="mt-1 text-sm text-gray-400">
              Welcome back, <strong className="text-white">{user?.name || 'Administrator'}</strong>. Real-time platform oversight and moderation metrics.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={fetchStats}
              disabled={loading}
              className="inline-flex items-center gap-2 py-2.5 px-4 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-gray-300 hover:text-white rounded-xl text-xs font-semibold transition cursor-pointer disabled:opacity-50"
              title="Refresh platform statistics"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh Stats</span>
            </button>
          </div>
        </div>

        {/* ======================================================
            ERROR BANNER
            ====================================================== */}
        {error && (
          <div className="flex items-start justify-between p-4 bg-rose-950/40 border border-rose-800/60 text-rose-400 rounded-2xl text-sm">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span>{error}</span>
            </div>
            <button
              onClick={fetchStats}
              className="px-3 py-1 bg-rose-900/60 hover:bg-rose-800 rounded-lg text-xs font-semibold text-rose-200 transition cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* ======================================================
            LOADING SKELETON STATE
            ====================================================== */}
        {loading ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 h-32 animate-pulse flex flex-col justify-between"
                >
                  <div className="h-4 bg-slate-800 rounded w-1/3"></div>
                  <div className="h-8 bg-slate-800 rounded w-1/2"></div>
                </div>
              ))}
            </div>

            <div className="flex flex-col items-center justify-center py-20 bg-slate-900/40 border border-slate-800 rounded-2xl">
              <Loader2 className="w-10 h-10 text-purple-500 animate-spin mb-4" />
              <p className="text-gray-400 text-sm">Loading administrative statistics...</p>
            </div>
          </div>
        ) : stats ? (
          <>
            {/* ======================================================
                KEY HIGH-LEVEL SUMMARY METRICS
                ====================================================== */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Total Users */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between hover:border-slate-700 transition">
                <div className="flex items-center justify-between text-gray-400 mb-2">
                  <span className="text-xs uppercase font-bold tracking-wider">
                    Total Users
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
                    <Users className="w-4 h-4" />
                  </div>
                </div>
                <div>
                  <div className="text-3xl font-extrabold text-white">
                    {stats.users?.total ?? 0}
                  </div>
                  <p className="text-xs text-gray-400 mt-1">
                    Registered across all platform roles
                  </p>
                </div>
              </div>

              {/* Total Properties */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between hover:border-slate-700 transition">
                <div className="flex items-center justify-between text-gray-400 mb-2">
                  <span className="text-xs uppercase font-bold tracking-wider">
                    Total Properties
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                    <Building2 className="w-4 h-4" />
                  </div>
                </div>
                <div>
                  <div className="text-3xl font-extrabold text-emerald-400">
                    {stats.properties?.total ?? 0}
                  </div>
                  <p className="text-xs text-gray-400 mt-1">
                    Listed residential & commercial assets
                  </p>
                </div>
              </div>

              {/* Total Inquiries */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between hover:border-slate-700 transition">
                <div className="flex items-center justify-between text-gray-400 mb-2">
                  <span className="text-xs uppercase font-bold tracking-wider">
                    Total Inquiries
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-cyan-600/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                </div>
                <div>
                  <div className="text-3xl font-extrabold text-cyan-400">
                    {stats.inquiries?.total ?? 0}
                  </div>
                  <p className="text-xs text-gray-400 mt-1">
                    Buyer & renter property inquiries
                  </p>
                </div>
              </div>

              {/* Total Appointments */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between hover:border-slate-700 transition">
                <div className="flex items-center justify-between text-gray-400 mb-2">
                  <span className="text-xs uppercase font-bold tracking-wider">
                    Total Appointments
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-amber-600/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
                    <CalendarClock className="w-4 h-4" />
                  </div>
                </div>
                <div>
                  <div className="text-3xl font-extrabold text-amber-400">
                    {stats.appointments?.total ?? 0}
                  </div>
                  <p className="text-xs text-gray-400 mt-1">
                    Scheduled property viewing tours
                  </p>
                </div>
              </div>
            </div>

            {/* ======================================================
                DETAILED DOMAIN BREAKDOWNS
                ====================================================== */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

              {/* PROPERTIES BREAKDOWN */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-emerald-400" />
                    <h3 className="text-base font-bold text-white">
                      Properties Breakdown
                    </h3>
                  </div>
                  <span className="text-xs font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-800 px-2 py-0.5 rounded-full">
                    {stats.properties?.total ?? 0} Total
                  </span>
                </div>

                <div className="space-y-3">
                  {/* Pending Approval Highlight */}
                  <div className="flex items-center justify-between p-3 rounded-xl bg-amber-950/40 border border-amber-800/80">
                    <div className="flex items-center gap-2.5">
                      <Clock className="w-4 h-4 text-amber-400" />
                      <span className="text-xs font-semibold text-amber-300">
                        Pending Moderation
                      </span>
                    </div>
                    <span className="text-sm font-extrabold text-amber-400">
                      {stats.properties?.pending ?? 0}
                    </span>
                  </div>

                  {/* Approved */}
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/70 border border-slate-800">
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span className="text-xs text-gray-300">Approved & Active</span>
                    </div>
                    <span className="text-sm font-bold text-white">
                      {stats.properties?.approved ?? 0}
                    </span>
                  </div>

                  {/* Rejected */}
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/70 border border-slate-800">
                    <div className="flex items-center gap-2.5">
                      <XCircle className="w-4 h-4 text-rose-400" />
                      <span className="text-xs text-gray-300">Rejected Listings</span>
                    </div>
                    <span className="text-sm font-bold text-white">
                      {stats.properties?.rejected ?? 0}
                    </span>
                  </div>

                  {/* Sold */}
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/70 border border-slate-800">
                    <div className="flex items-center gap-2.5">
                      <Tag className="w-4 h-4 text-indigo-400" />
                      <span className="text-xs text-gray-300">Sold Properties</span>
                    </div>
                    <span className="text-sm font-bold text-white">
                      {stats.properties?.sold ?? 0}
                    </span>
                  </div>

                  {/* Rented */}
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/70 border border-slate-800">
                    <div className="flex items-center gap-2.5">
                      <Key className="w-4 h-4 text-purple-400" />
                      <span className="text-xs text-gray-300">Rented Properties</span>
                    </div>
                    <span className="text-sm font-bold text-white">
                      {stats.properties?.rented ?? 0}
                    </span>
                  </div>
                </div>

                <div className="pt-2">
                  <Link
                    to="/admin/properties"
                    className="flex items-center justify-center gap-1.5 w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-gray-200 rounded-xl text-xs font-semibold transition border border-slate-700"
                  >
                    <span>Manage All Properties</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* INQUIRIES BREAKDOWN */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-cyan-400" />
                    <h3 className="text-base font-bold text-white">
                      Inquiries Breakdown
                    </h3>
                  </div>
                  <span className="text-xs font-mono text-cyan-400 bg-cyan-950/60 border border-cyan-800 px-2 py-0.5 rounded-full">
                    {stats.inquiries?.total ?? 0} Total
                  </span>
                </div>

                <div className="space-y-3">
                  {/* Pending Inquiries */}
                  <div className="flex items-center justify-between p-3 rounded-xl bg-amber-950/40 border border-amber-800/80">
                    <div className="flex items-center gap-2.5">
                      <Clock className="w-4 h-4 text-amber-400" />
                      <span className="text-xs font-semibold text-amber-300">
                        Pending Owner Response
                      </span>
                    </div>
                    <span className="text-sm font-extrabold text-amber-400">
                      {stats.inquiries?.pending ?? 0}
                    </span>
                  </div>

                  {/* Responded */}
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/70 border border-slate-800">
                    <div className="flex items-center gap-2.5">
                      <CheckCheck className="w-4 h-4 text-emerald-400" />
                      <span className="text-xs text-gray-300">Responded Inquiries</span>
                    </div>
                    <span className="text-sm font-bold text-white">
                      {stats.inquiries?.responded ?? 0}
                    </span>
                  </div>

                  {/* Closed */}
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/70 border border-slate-800">
                    <div className="flex items-center gap-2.5">
                      <XCircle className="w-4 h-4 text-gray-400" />
                      <span className="text-xs text-gray-300">Closed Inquiries</span>
                    </div>
                    <span className="text-sm font-bold text-white">
                      {stats.inquiries?.closed ?? 0}
                    </span>
                  </div>
                </div>

                <div className="pt-2">
                  <Link
                    to="/admin/inquiries"
                    className="flex items-center justify-center gap-1.5 w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-gray-200 rounded-xl text-xs font-semibold transition border border-slate-700"
                  >
                    <span>Manage All Inquiries</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* APPOINTMENTS BREAKDOWN */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <CalendarClock className="w-5 h-5 text-amber-400" />
                    <h3 className="text-base font-bold text-white">
                      Appointments Breakdown
                    </h3>
                  </div>
                  <span className="text-xs font-mono text-amber-400 bg-amber-950/60 border border-amber-800 px-2 py-0.5 rounded-full">
                    {stats.appointments?.total ?? 0} Total
                  </span>
                </div>

                <div className="space-y-3">
                  {/* Pending Confirmation */}
                  <div className="flex items-center justify-between p-3 rounded-xl bg-amber-950/40 border border-amber-800/80">
                    <div className="flex items-center gap-2.5">
                      <Clock className="w-4 h-4 text-amber-400" />
                      <span className="text-xs font-semibold text-amber-300">
                        Pending Confirmation
                      </span>
                    </div>
                    <span className="text-sm font-extrabold text-amber-400">
                      {stats.appointments?.pending ?? 0}
                    </span>
                  </div>

                  {/* Confirmed */}
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/70 border border-slate-800">
                    <div className="flex items-center gap-2.5">
                      <CalendarCheck className="w-4 h-4 text-emerald-400" />
                      <span className="text-xs text-gray-300">Confirmed Tours</span>
                    </div>
                    <span className="text-sm font-bold text-white">
                      {stats.appointments?.confirmed ?? 0}
                    </span>
                  </div>

                  {/* Completed */}
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/70 border border-slate-800">
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-purple-400" />
                      <span className="text-xs text-gray-300">Completed Tours</span>
                    </div>
                    <span className="text-sm font-bold text-white">
                      {stats.appointments?.completed ?? 0}
                    </span>
                  </div>

                  {/* Cancelled */}
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/70 border border-slate-800">
                    <div className="flex items-center gap-2.5">
                      <CalendarX className="w-4 h-4 text-rose-400" />
                      <span className="text-xs text-gray-300">Cancelled Tours</span>
                    </div>
                    <span className="text-sm font-bold text-white">
                      {stats.appointments?.cancelled ?? 0}
                    </span>
                  </div>
                </div>

                <div className="pt-2">
                  <Link
                    to="/admin/appointments"
                    className="flex items-center justify-center gap-1.5 w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-gray-200 rounded-xl text-xs font-semibold transition border border-slate-700"
                  >
                    <span>Manage All Appointments</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

            </div>

            {/* ======================================================
                QUICK ACTIONS SECTION
                ====================================================== */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
              <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Shield className="w-5 h-5 text-purple-400" />
                    <span>Administrative Quick Actions</span>
                  </h3>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Navigate to dedicated management modules and platform operations.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {/* 1. Manage Users */}
                <Link
                  to="/admin/users"
                  className="bg-slate-950/80 hover:bg-slate-950 border border-slate-800 hover:border-blue-500/50 rounded-xl p-4 transition flex flex-col justify-between group cursor-pointer"
                >
                  <div className="space-y-2">
                    <div className="w-10 h-10 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 group-hover:scale-105 transition">
                      <Users className="w-5 h-5" />
                    </div>
                    <h4 className="text-sm font-bold text-white group-hover:text-blue-400 transition">
                      Manage Users
                    </h4>
                    <p className="text-[11px] text-gray-400 leading-relaxed">
                      Review registered buyers, renters, and owners.
                    </p>
                  </div>
                  <div className="pt-3 text-[11px] font-semibold text-blue-400 flex items-center gap-1">
                    <span>View Users</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition" />
                  </div>
                </Link>

                {/* 2. Manage Properties */}
                <Link
                  to="/admin/properties"
                  className="bg-slate-950/80 hover:bg-slate-950 border border-slate-800 hover:border-emerald-500/50 rounded-xl p-4 transition flex flex-col justify-between group cursor-pointer"
                >
                  <div className="space-y-2">
                    <div className="w-10 h-10 rounded-lg bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 group-hover:scale-105 transition">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <h4 className="text-sm font-bold text-white group-hover:text-emerald-400 transition">
                      Manage Properties
                    </h4>
                    <p className="text-[11px] text-gray-400 leading-relaxed">
                      Review, approve, or reject owner submissions.
                    </p>
                  </div>
                  <div className="pt-3 text-[11px] font-semibold text-emerald-400 flex items-center gap-1">
                    <span>Moderate Listings</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition" />
                  </div>
                </Link>

                {/* 3. Manage Inquiries */}
                <Link
                  to="/admin/inquiries"
                  className="bg-slate-950/80 hover:bg-slate-950 border border-slate-800 hover:border-cyan-500/50 rounded-xl p-4 transition flex flex-col justify-between group cursor-pointer"
                >
                  <div className="space-y-2">
                    <div className="w-10 h-10 rounded-lg bg-cyan-600/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400 group-hover:scale-105 transition">
                      <MessageSquare className="w-5 h-5" />
                    </div>
                    <h4 className="text-sm font-bold text-white group-hover:text-cyan-400 transition">
                      Manage Inquiries
                    </h4>
                    <p className="text-[11px] text-gray-400 leading-relaxed">
                      Track inquiries across all listings and users.
                    </p>
                  </div>
                  <div className="pt-3 text-[11px] font-semibold text-cyan-400 flex items-center gap-1">
                    <span>View Inquiries</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition" />
                  </div>
                </Link>

                {/* 4. Manage Appointments */}
                <Link
                  to="/admin/appointments"
                  className="bg-slate-950/80 hover:bg-slate-950 border border-slate-800 hover:border-amber-500/50 rounded-xl p-4 transition flex flex-col justify-between group cursor-pointer"
                >
                  <div className="space-y-2">
                    <div className="w-10 h-10 rounded-lg bg-amber-600/20 border border-amber-500/30 flex items-center justify-center text-amber-400 group-hover:scale-105 transition">
                      <CalendarClock className="w-5 h-5" />
                    </div>
                    <h4 className="text-sm font-bold text-white group-hover:text-amber-400 transition">
                      Manage Appointments
                    </h4>
                    <p className="text-[11px] text-gray-400 leading-relaxed">
                      Oversee property walkthrough schedules and tours.
                    </p>
                  </div>
                  <div className="pt-3 text-[11px] font-semibold text-amber-400 flex items-center gap-1">
                    <span>View Tours</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition" />
                  </div>
                </Link>

                {/* 5. Analytics */}
                <Link
                  to="/admin/analytics"
                  className="bg-slate-950/80 hover:bg-slate-950 border border-slate-800 hover:border-purple-500/50 rounded-xl p-4 transition flex flex-col justify-between group cursor-pointer"
                >
                  <div className="space-y-2">
                    <div className="w-10 h-10 rounded-lg bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400 group-hover:scale-105 transition">
                      <BarChart3 className="w-5 h-5" />
                    </div>
                    <h4 className="text-sm font-bold text-white group-hover:text-purple-400 transition">
                      Platform Analytics
                    </h4>
                    <p className="text-[11px] text-gray-400 leading-relaxed">
                      Deep analytics on property views and trends.
                    </p>
                  </div>
                  <div className="pt-3 text-[11px] font-semibold text-purple-400 flex items-center gap-1">
                    <span>View Analytics</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition" />
                  </div>
                </Link>
              </div>
            </div>
          </>
        ) : null}

      </div>
    </div>
  );
};

export default AdminDashboard;
