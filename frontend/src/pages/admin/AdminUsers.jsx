import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Search,
  Filter,
  Shield,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Phone,
  Mail,
  Calendar,
  Trash2,
  Eye,
  X,
  RefreshCw,
  Loader2,
  AlertTriangle,
  ArrowUpDown,
  RotateCcw,
  BadgeCheck,
  Building2,
  ShoppingBag,
  Home as HomeIcon,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getAdminUsers, deleteAdminUser } from '../../api/services';

const ROLE_CONFIG = {
  Admin: {
    bg: 'bg-purple-950/80',
    border: 'border-purple-800',
    text: 'text-purple-400',
    icon: ShieldCheck,
  },
  Owner: {
    bg: 'bg-emerald-950/80',
    border: 'border-emerald-800',
    text: 'text-emerald-400',
    icon: Building2,
  },
  Buyer: {
    bg: 'bg-blue-950/80',
    border: 'border-blue-800',
    text: 'text-blue-400',
    icon: ShoppingBag,
  },
  Renter: {
    bg: 'bg-cyan-950/80',
    border: 'border-cyan-800',
    text: 'text-cyan-400',
    icon: HomeIcon,
  },
};

const AdminUsers = () => {
  const { user: currentAdmin } = useAuth();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [verificationFilter, setVerificationFilter] = useState('all');

  // Modals state
  const [selectedUser, setSelectedUser] = useState(null);
  const [deletingUser, setDeletingUser] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  // Fetch all users
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await getAdminUsers();
      setUsers(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      if (err.response?.status === 403) {
        setError('Access denied: You do not have permission to access user records.');
      } else if (err.response?.status === 401) {
        setError('Your session has expired. Please log in again.');
      } else {
        setError(
          err.response?.data?.message ||
            'Failed to fetch user directory. Please check your network connection.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  // User counts computed from loaded list
  const userCounts = useMemo(() => {
    return {
      total: users.length,
      admins: users.filter((u) => u.role === 'Admin').length,
      owners: users.filter((u) => u.role === 'Owner').length,
      buyers: users.filter((u) => u.role === 'Buyer').length,
      renters: users.filter((u) => u.role === 'Renter').length,
      verified: users.filter((u) => u.is_verified).length,
    };
  }, [users]);

  // Frontend filter logic
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      // Role filter
      if (roleFilter !== 'all' && u.role !== roleFilter) {
        return false;
      }

      // Verification filter
      if (verificationFilter === 'verified' && !u.is_verified) {
        return false;
      }
      if (verificationFilter === 'unverified' && u.is_verified) {
        return false;
      }

      // Search term
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const nameMatch = u.name?.toLowerCase().includes(query);
        const emailMatch = u.email?.toLowerCase().includes(query);
        const phoneMatch = u.phone?.toLowerCase().includes(query);
        return nameMatch || emailMatch || phoneMatch;
      }

      return true;
    });
  }, [users, roleFilter, verificationFilter, searchTerm]);

  // Reset filters
  const handleResetFilters = () => {
    setSearchTerm('');
    setRoleFilter('all');
    setVerificationFilter('all');
  };

  // Confirm delete user
  const handleDeleteUser = async () => {
    if (!deletingUser) return;

    // Safety guard: Never delete current admin
    if (deletingUser._id === currentAdmin?._id) {
      setDeleteError('You cannot delete your own active administrator account.');
      return;
    }

    try {
      setIsDeleting(true);
      setDeleteError('');
      await deleteAdminUser(deletingUser._id);

      // Remove from state immediately
      setUsers((prev) => prev.filter((u) => u._id !== deletingUser._id));
      setFeedback(`User "${deletingUser.name}" was successfully deleted.`);
      setTimeout(() => setFeedback(''), 4000);
      setDeletingUser(null);
    } catch (err) {
      setDeleteError(
        err.response?.data?.message || 'Failed to delete user. Please try again.'
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-950 px-4 py-8 sm:px-6 lg:px-8 text-gray-100">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* ======================================================
            HEADER & REFRESH
            ====================================================== */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-950/60 border border-blue-800/80 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <Users className="w-3.5 h-3.5" />
              <span>User Operations</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight flex items-center gap-3">
              <span>User Management</span>
              <span className="text-xs bg-slate-900 border border-slate-800 text-gray-300 font-bold px-3 py-1 rounded-full">
                {users.length} Registered
              </span>
            </h1>
            <p className="mt-1 text-sm text-gray-400">
              Audit registered accounts, verify platform credentials, and manage system users.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={fetchUsers}
              disabled={loading}
              className="inline-flex items-center gap-2 py-2.5 px-4 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-gray-300 hover:text-white rounded-xl text-xs font-semibold transition cursor-pointer disabled:opacity-50"
              title="Refresh directory"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh Users</span>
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
              className="text-emerald-400 hover:text-white"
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
              onClick={fetchUsers}
              className="px-3 py-1 bg-rose-900/60 hover:bg-rose-800 rounded-lg text-xs font-semibold text-rose-200 transition cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* ======================================================
            ROLE SUMMARY CARDS
            ====================================================== */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {/* Total */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-md flex items-center justify-between">
            <div>
              <span className="text-[11px] uppercase font-bold text-gray-400 tracking-wider">
                Total Users
              </span>
              <div className="text-2xl font-extrabold text-white mt-0.5">
                {userCounts.total}
              </div>
            </div>
            <div className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-gray-300">
              <Users className="w-4 h-4" />
            </div>
          </div>

          {/* Admins */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-md flex items-center justify-between">
            <div>
              <span className="text-[11px] uppercase font-bold text-purple-400 tracking-wider">
                Admins
              </span>
              <div className="text-2xl font-extrabold text-purple-400 mt-0.5">
                {userCounts.admins}
              </div>
            </div>
            <div className="w-9 h-9 rounded-xl bg-purple-950/60 border border-purple-800 flex items-center justify-center text-purple-400">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>

          {/* Owners */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-md flex items-center justify-between">
            <div>
              <span className="text-[11px] uppercase font-bold text-emerald-400 tracking-wider">
                Owners
              </span>
              <div className="text-2xl font-extrabold text-emerald-400 mt-0.5">
                {userCounts.owners}
              </div>
            </div>
            <div className="w-9 h-9 rounded-xl bg-emerald-950/60 border border-emerald-800 flex items-center justify-center text-emerald-400">
              <Building2 className="w-4 h-4" />
            </div>
          </div>

          {/* Buyers */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-md flex items-center justify-between">
            <div>
              <span className="text-[11px] uppercase font-bold text-blue-400 tracking-wider">
                Buyers
              </span>
              <div className="text-2xl font-extrabold text-blue-400 mt-0.5">
                {userCounts.buyers}
              </div>
            </div>
            <div className="w-9 h-9 rounded-xl bg-blue-950/60 border border-blue-800 flex items-center justify-center text-blue-400">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>

          {/* Renters */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-md flex items-center justify-between col-span-2 sm:col-span-1">
            <div>
              <span className="text-[11px] uppercase font-bold text-cyan-400 tracking-wider">
                Renters
              </span>
              <div className="text-2xl font-extrabold text-cyan-400 mt-0.5">
                {userCounts.renters}
              </div>
            </div>
            <div className="w-9 h-9 rounded-xl bg-cyan-950/60 border border-cyan-800 flex items-center justify-center text-cyan-400">
              <HomeIcon className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* ======================================================
            CONTROLS: SEARCH & FILTERS
            ====================================================== */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-md space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            {/* Search Input */}
            <div className="md:col-span-6 relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                placeholder="Search by name, email, or phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-10 pr-9 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-blue-500 transition"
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

            {/* Role Filter */}
            <div className="md:col-span-3">
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3 text-white text-sm focus:outline-none focus:border-blue-500 transition cursor-pointer"
              >
                <option value="all">All Roles</option>
                <option value="Admin">Admin</option>
                <option value="Owner">Owner</option>
                <option value="Buyer">Buyer</option>
                <option value="Renter">Renter</option>
              </select>
            </div>

            {/* Verification Filter */}
            <div className="md:col-span-3">
              <select
                value={verificationFilter}
                onChange={(e) => setVerificationFilter(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3 text-white text-sm focus:outline-none focus:border-blue-500 transition cursor-pointer"
              >
                <option value="all">All Verification Statuses</option>
                <option value="verified">Verified Only</option>
                <option value="unverified">Unverified Only</option>
              </select>
            </div>
          </div>

          {/* Active Filter Indicators & Reset */}
          {(searchTerm || roleFilter !== 'all' || verificationFilter !== 'all') && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/60 text-xs text-gray-400">
              <div className="flex items-center gap-2">
                <span>Filtering:</span>
                {searchTerm && (
                  <span className="px-2 py-0.5 rounded-md bg-slate-800 text-gray-200">
                    "{searchTerm}"
                  </span>
                )}
                {roleFilter !== 'all' && (
                  <span className="px-2 py-0.5 rounded-md bg-slate-800 text-gray-200">
                    Role: {roleFilter}
                  </span>
                )}
                {verificationFilter !== 'all' && (
                  <span className="px-2 py-0.5 rounded-md bg-slate-800 text-gray-200">
                    Status: {verificationFilter}
                  </span>
                )}
                <span className="text-gray-500">
                  ({filteredUsers.length} of {users.length} match)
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
            USERS DIRECTORY TABLE
            ====================================================== */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 bg-slate-900 border border-slate-800 rounded-2xl">
            <Loader2 className="w-10 h-10 text-blue-500 animate-spin mb-4" />
            <p className="text-gray-400 text-sm">Loading user directory records...</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-16 text-center shadow-xl">
            <Users className="w-14 h-14 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">
              {users.length === 0
                ? 'No users found.'
                : 'No matching users found.'}
            </h3>
            <p className="text-sm text-gray-400 max-w-md mx-auto mb-6">
              {users.length === 0
                ? 'No users are currently registered in the system.'
                : 'No user accounts match the criteria specified in your search filters.'}
            </p>
            {users.length > 0 && (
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
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm text-gray-300">
                <thead className="bg-slate-950/80 text-[11px] uppercase tracking-wider text-gray-400 border-b border-slate-800 font-semibold">
                  <tr>
                    <th scope="col" className="px-5 py-4">User</th>
                    <th scope="col" className="px-5 py-4">Role</th>
                    <th scope="col" className="px-5 py-4">Contact</th>
                    <th scope="col" className="px-5 py-4">Verification</th>
                    <th scope="col" className="px-5 py-4">Joined Date</th>
                    <th scope="col" className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {filteredUsers.map((userItem) => {
                    const roleStyle =
                      ROLE_CONFIG[userItem.role] || ROLE_CONFIG.Buyer;
                    const RoleIcon = roleStyle.icon;
                    const isSelf = userItem._id === currentAdmin?._id;

                    return (
                      <tr
                        key={userItem._id}
                        className="hover:bg-slate-800/40 transition duration-150"
                      >
                        {/* User Identity Column */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                              {userItem.name
                                ? userItem.name.charAt(0).toUpperCase()
                                : 'U'}
                            </div>
                            <div className="min-w-0">
                              <div className="font-semibold text-white truncate flex items-center gap-2">
                                <span>{userItem.name}</span>
                                {isSelf && (
                                  <span className="text-[10px] bg-purple-950 text-purple-300 border border-purple-800 px-1.5 py-0.2 rounded">
                                    You
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-gray-400 truncate">
                                {userItem.email}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Role Column */}
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider border ${roleStyle.bg} ${roleStyle.border} ${roleStyle.text}`}
                          >
                            <RoleIcon className="w-3 h-3" />
                            <span>{userItem.role}</span>
                          </span>
                        </td>

                        {/* Contact Column */}
                        <td className="px-5 py-4 text-xs text-gray-300">
                          {userItem.phone ? (
                            <span className="flex items-center gap-1 font-mono">
                              <Phone className="w-3.5 h-3.5 text-gray-500" />
                              <span>{userItem.phone}</span>
                            </span>
                          ) : (
                            <span className="text-gray-500 italic">
                              No phone
                            </span>
                          )}
                        </td>

                        {/* Verification Column */}
                        <td className="px-5 py-4">
                          {userItem.is_verified ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 bg-emerald-950/60 border border-emerald-800/80 px-2 py-0.5 rounded-full">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Verified</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-400 bg-amber-950/60 border border-amber-800/80 px-2 py-0.5 rounded-full">
                              <AlertCircle className="w-3 h-3" />
                              <span>Not Verified</span>
                            </span>
                          )}
                        </td>

                        {/* Joined Date */}
                        <td className="px-5 py-4 text-xs text-gray-400 whitespace-nowrap">
                          {formatDate(userItem.createdAt)}
                        </td>

                        {/* Action Buttons */}
                        <td className="px-5 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {/* Inspect Details */}
                            <button
                              type="button"
                              onClick={() => setSelectedUser(userItem)}
                              className="p-1.5 bg-slate-800 hover:bg-slate-700 text-gray-300 hover:text-white rounded-lg transition cursor-pointer"
                              title="Inspect user details"
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            {/* Delete User */}
                            <button
                              type="button"
                              disabled={isSelf}
                              onClick={() => {
                                setDeletingUser(userItem);
                                setDeleteError('');
                              }}
                              className={`p-1.5 rounded-lg transition ${
                                isSelf
                                  ? 'text-gray-600 cursor-not-allowed'
                                  : 'text-gray-400 hover:text-rose-400 hover:bg-rose-950/40 cursor-pointer'
                              }`}
                              title={
                                isSelf
                                  ? 'Cannot delete your own active administrator account'
                                  : 'Delete user account'
                              }
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards View (< md) */}
            <div className="md:hidden divide-y divide-slate-800/80">
              {filteredUsers.map((userItem) => {
                const roleStyle =
                  ROLE_CONFIG[userItem.role] || ROLE_CONFIG.Buyer;
                const RoleIcon = roleStyle.icon;
                const isSelf = userItem._id === currentAdmin?._id;

                return (
                  <div key={userItem._id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                          {userItem.name ? userItem.name.charAt(0).toUpperCase() : 'U'}
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-white truncate flex items-center gap-1.5">
                            <span className="truncate">{userItem.name}</span>
                            {isSelf && (
                              <span className="text-[10px] bg-purple-950 text-purple-300 border border-purple-800 px-1.5 py-0.2 rounded flex-shrink-0">
                                You
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-gray-400 truncate">
                            {userItem.email}
                          </div>
                        </div>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border flex-shrink-0 ${roleStyle.bg} ${roleStyle.border} ${roleStyle.text}`}
                      >
                        <RoleIcon className="w-3 h-3" />
                        <span>{userItem.role}</span>
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80">
                      <div>
                        <span className="text-[10px] uppercase text-gray-500 block">Phone</span>
                        <span className="text-gray-300 font-mono text-[11px] truncate block">
                          {userItem.phone || 'Not provided'}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase text-gray-500 block">Status</span>
                        {userItem.is_verified ? (
                          <span className="text-emerald-400 font-semibold text-[11px] flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Verified
                          </span>
                        ) : (
                          <span className="text-amber-400 font-semibold text-[11px] flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" /> Unverified
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] text-gray-500 font-mono">
                        Joined {formatDate(userItem.createdAt)}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedUser(userItem)}
                          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-gray-200 text-xs font-semibold rounded-lg border border-slate-700 transition cursor-pointer flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5 text-blue-400" />
                          <span>Details</span>
                        </button>
                        <button
                          type="button"
                          disabled={isSelf}
                          onClick={() => {
                            setDeletingUser(userItem);
                            setDeleteError('');
                          }}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition flex items-center gap-1 ${
                            isSelf
                              ? 'border-slate-800 text-gray-600 cursor-not-allowed'
                              : 'bg-rose-950/40 border-rose-800/60 text-rose-300 hover:bg-rose-900/60 cursor-pointer'
                          }`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Table Footer Count */}
            <div className="p-4 bg-slate-950/60 border-t border-slate-800 text-xs text-gray-400 flex flex-wrap items-center justify-between gap-2">
              <span>
                Showing <strong className="text-white">{filteredUsers.length}</strong> of{' '}
                <strong className="text-white">{users.length}</strong> users
              </span>
              <span>Sorted by latest registration</span>
            </div>
          </div>
        )}

        {/* ======================================================
            USER DETAILS INSPECTION MODAL
            ====================================================== */}
        {selectedUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in">
            <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-5">
              <div className="flex items-start justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white text-lg font-bold">
                    {selectedUser.name
                      ? selectedUser.name.charAt(0).toUpperCase()
                      : 'U'}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">
                      {selectedUser.name}
                    </h3>
                    <p className="text-xs text-gray-400">
                      User Account Record
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedUser(null)}
                  className="p-1 text-gray-400 hover:text-white rounded-lg hover:bg-slate-800 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Information Grid */}
              <div className="space-y-3 text-xs">
                <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 flex justify-between items-center">
                  <span className="text-gray-400">User ID:</span>
                  <span className="font-mono text-gray-300 select-all">
                    {selectedUser._id}
                  </span>
                </div>

                <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 flex justify-between items-center">
                  <span className="text-gray-400 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-gray-500" />
                    Email:
                  </span>
                  <span className="font-semibold text-white">
                    {selectedUser.email}
                  </span>
                </div>

                <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 flex justify-between items-center">
                  <span className="text-gray-400 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-gray-500" />
                    Phone:
                  </span>
                  <span className="text-white font-medium">
                    {selectedUser.phone || 'Not provided'}
                  </span>
                </div>

                <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 flex justify-between items-center">
                  <span className="text-gray-400">Assigned Role:</span>
                  <span className="font-bold text-white uppercase">
                    {selectedUser.role}
                  </span>
                </div>

                <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 flex justify-between items-center">
                  <span className="text-gray-400">Email Verification:</span>
                  {selectedUser.is_verified ? (
                    <span className="text-emerald-400 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Verified
                    </span>
                  ) : (
                    <span className="text-amber-400 font-semibold flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      Not Verified
                    </span>
                  )}
                </div>

                <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 flex justify-between items-center">
                  <span className="text-gray-400 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-gray-500" />
                    Registration Date:
                  </span>
                  <span className="text-gray-300">
                    {formatDate(selectedUser.createdAt)}
                  </span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedUser(null)}
                  className="w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold transition cursor-pointer"
                >
                  Close Inspection
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================
            DELETE USER CONFIRMATION MODAL
            ====================================================== */}
        {deletingUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in">
            <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4">
              <div className="flex items-center gap-3 text-rose-400 border-b border-slate-800 pb-3">
                <div className="w-10 h-10 rounded-xl bg-rose-950/70 border border-rose-800 flex items-center justify-center flex-shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    Confirm User Deletion
                  </h3>
                  <p className="text-xs text-gray-400">
                    This account will be permanently deleted from the database
                  </p>
                </div>
              </div>

              {deleteError && (
                <div className="flex items-center gap-2 p-3 bg-rose-950/50 border border-rose-800 text-rose-400 rounded-xl text-xs">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{deleteError}</span>
                </div>
              )}

              <p className="text-xs text-gray-300 leading-relaxed">
                Are you sure you want to permanently delete the account for{' '}
                <strong className="text-white">"{deletingUser.name}"</strong> (
                {deletingUser.email})? This action cannot be reversed.
              </p>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => setDeletingUser(null)}
                  className="py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-gray-300 rounded-xl text-xs font-semibold transition cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={handleDeleteUser}
                  className="py-2.5 px-5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-semibold transition flex items-center gap-1.5 disabled:opacity-50 cursor-pointer shadow-lg shadow-rose-900/30"
                >
                  {isDeleting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Deleting Account...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete User Account</span>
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

export default AdminUsers;
