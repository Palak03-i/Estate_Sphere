import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  Check,
  Trash2,
  CalendarClock,
  CalendarCheck,
  CalendarX,
  MessageSquare,
  MessageCircle,
  Home as HomeIcon,
  CheckCircle2,
  XCircle,
  Tag,
  Key,
  TrendingDown,
  Sparkles,
  ArrowUpRight,
  Loader2,
  AlertCircle,
  RefreshCw,
  Clock,
  Filter,
  X,
  AlertTriangle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
} from '../api/services';

const NOTIFICATION_ICONS = {
  property_approved: {
    icon: CheckCircle2,
    color: 'text-emerald-400 bg-emerald-950/60 border-emerald-800/80',
    label: 'Approved',
  },
  property_rejected: {
    icon: XCircle,
    color: 'text-rose-400 bg-rose-950/60 border-rose-800/80',
    label: 'Rejected',
  },
  property_status_changed: {
    icon: HomeIcon,
    color: 'text-blue-400 bg-blue-950/60 border-blue-800/80',
    label: 'Status Change',
  },
  new_inquiry: {
    icon: MessageSquare,
    color: 'text-cyan-400 bg-cyan-950/60 border-cyan-800/80',
    label: 'New Inquiry',
  },
  inquiry_response: {
    icon: MessageCircle,
    color: 'text-indigo-400 bg-indigo-950/60 border-indigo-800/80',
    label: 'Inquiry Reply',
  },
  appointment_request: {
    icon: CalendarClock,
    color: 'text-amber-400 bg-amber-950/60 border-amber-800/80',
    label: 'Visit Request',
  },
  appointment_confirmed: {
    icon: CalendarCheck,
    color: 'text-emerald-400 bg-emerald-950/60 border-emerald-800/80',
    label: 'Confirmed Tour',
  },
  appointment_cancelled: {
    icon: CalendarX,
    color: 'text-rose-400 bg-rose-950/60 border-rose-800/80',
    label: 'Tour Cancelled',
  },
  appointment_completed: {
    icon: CalendarCheck,
    color: 'text-purple-400 bg-purple-950/60 border-purple-800/80',
    label: 'Tour Finished',
  },
  property_sold: {
    icon: Tag,
    color: 'text-violet-400 bg-violet-950/60 border-violet-800/80',
    label: 'Sold',
  },
  property_rented: {
    icon: Key,
    color: 'text-amber-400 bg-amber-950/60 border-amber-800/80',
    label: 'Rented',
  },
  price_drop: {
    icon: TrendingDown,
    color: 'text-emerald-400 bg-emerald-950/60 border-emerald-800/80',
    label: 'Price Drop',
  },
  property_available: {
    icon: Sparkles,
    color: 'text-blue-400 bg-blue-950/60 border-blue-800/80',
    label: 'Available',
  },
};

const Notifications = () => {
  const { user } = useAuth();
  const { fetchUnreadCount } = useNotifications();

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [filter, setFilter] = useState('all'); // 'all', 'unread', 'read'

  // Processing states for buttons
  const [markingAll, setMarkingAll] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  // Deletion Confirmation modal state
  const [deletingNotification, setDeletingNotification] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Load all notifications
  const loadNotifications = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await getNotifications();
      const list = Array.isArray(res.data) ? res.data : [];
      setNotifications(list);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to load notifications. Please check your network and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadNotifications();
    }
  }, [user]);

  // Mark single notification as read
  const handleMarkAsRead = async (id) => {
    try {
      setActionLoadingId(id);
      await markNotificationAsRead(id);

      // Update state locally
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, is_read: true } : n))
      );

      // Update unread count badge in Navbar
      fetchUnreadCount();
    } catch (err) {
      setFeedback(
        err.response?.data?.message || 'Failed to mark notification as read.'
      );
      setTimeout(() => setFeedback(''), 4000);
    } finally {
      setActionLoadingId(null);
    }
  };

  // Mark all notifications as read
  const handleMarkAllAsRead = async () => {
    try {
      setMarkingAll(true);
      await markAllNotificationsAsRead();

      // Mark all locally
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, is_read: true }))
      );

      // Update unread count badge in Navbar
      fetchUnreadCount();
      setFeedback('All notifications marked as read.');
      setTimeout(() => setFeedback(''), 4000);
    } catch (err) {
      setFeedback(
        err.response?.data?.message ||
          'Failed to mark all notifications as read.'
      );
      setTimeout(() => setFeedback(''), 4000);
    } finally {
      setMarkingAll(false);
    }
  };

  // Confirm delete single notification
  const handleDeleteConfirm = async () => {
    if (!deletingNotification) return;

    try {
      setIsDeleting(true);
      await deleteNotification(deletingNotification._id);

      // Remove locally
      setNotifications((prev) =>
        prev.filter((n) => n._id !== deletingNotification._id)
      );

      // Update unread count badge in Navbar
      fetchUnreadCount();
      setFeedback('Notification deleted successfully.');
      setTimeout(() => setFeedback(''), 4000);
      setDeletingNotification(null);
    } catch (err) {
      setFeedback(
        err.response?.data?.message || 'Failed to delete notification.'
      );
      setTimeout(() => setFeedback(''), 4000);
    } finally {
      setIsDeleting(false);
    }
  };

  // Filtered notifications
  const filteredNotifications = useMemo(() => {
    if (filter === 'unread') {
      return notifications.filter((n) => !n.is_read);
    }
    if (filter === 'read') {
      return notifications.filter((n) => n.is_read);
    }
    return notifications;
  }, [notifications, filter]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.is_read).length,
    [notifications]
  );

  // Time formatter
  const formatTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHours = Math.floor(diffMin / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffSec < 60) return 'Just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  // Helper to determine destination for related entities
  const getRelatedLink = (notification) => {
    const isOwner = user?.role === 'Owner';

    // 1. Related property
    if (notification.related_property_id) {
      const propId =
        notification.related_property_id._id ||
        notification.related_property_id;
      return {
        label: 'View Property',
        to: `/properties/${propId}`,
      };
    }

    // 2. Related inquiry
    if (notification.related_inquiry_id) {
      return {
        label: 'View Inquiries',
        to: isOwner ? '/owner/inquiries' : '/inquiries',
      };
    }

    // 3. Related appointment
    if (notification.related_appointment_id) {
      return {
        label: 'View Appointments',
        to: isOwner ? '/owner/appointments' : '/appointments',
      };
    }

    return null;
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-950 px-4 py-8 sm:px-6 lg:px-8 text-gray-100">
      <div className="max-w-4xl mx-auto space-y-6">

        {/* ======================================================
            HEADER
            ====================================================== */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-950/60 border border-blue-800/80 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <Bell className="w-3.5 h-3.5" />
              <span>Activity & Alerts</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight flex items-center gap-3">
              <span>Notification Center</span>
              {unreadCount > 0 && (
                <span className="text-xs bg-blue-600 text-white font-bold px-2.5 py-1 rounded-full">
                  {unreadCount} new
                </span>
              )}
            </h1>
            <p className="mt-1 text-sm text-gray-400">
              Stay updated with property updates, inquiries, and scheduled tours.
            </p>
          </div>

          {/* Quick Actions Header */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadNotifications}
              disabled={loading}
              className="p-2.5 bg-slate-900 hover:bg-slate-800 text-gray-300 hover:text-white border border-slate-800 rounded-xl transition cursor-pointer"
              title="Refresh notifications"
            >
              <RefreshCw
                className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`}
              />
            </button>

            {unreadCount > 0 && (
              <button
                type="button"
                disabled={markingAll}
                onClick={handleMarkAllAsRead}
                className="inline-flex items-center gap-2 py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold transition border border-slate-700 cursor-pointer disabled:opacity-50"
              >
                {markingAll ? (
                  <Loader2 className="w-4 h-4 animate-spin text-blue-400" />
                ) : (
                  <CheckCheck className="w-4 h-4 text-blue-400" />
                )}
                <span>Mark All as Read</span>
              </button>
            )}
          </div>
        </div>

        {/* FEEDBACK TOAST / BANNER */}
        {feedback && (
          <div className="flex items-center justify-between p-4 bg-emerald-950/40 border border-emerald-800/60 text-emerald-300 rounded-xl text-sm animate-in fade-in">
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
          <div className="flex items-start justify-between p-4 bg-rose-950/40 border border-rose-800/60 text-rose-400 rounded-xl text-sm">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span>{error}</span>
            </div>
            <button
              onClick={loadNotifications}
              className="px-3 py-1 bg-rose-900/60 hover:bg-rose-800 rounded-lg text-xs font-semibold text-rose-200 transition"
            >
              Try Again
            </button>
          </div>
        )}

        {/* ======================================================
            CONTROLS: FILTER TABS
            ====================================================== */}
        <div className="flex items-center justify-between gap-4 bg-slate-900/80 border border-slate-800 rounded-2xl p-3 shadow-md">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-500 ml-2" />
            <span className="text-xs text-gray-400 font-semibold uppercase">
              Filter:
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setFilter('all')}
                className={`text-xs px-3 py-1.5 rounded-xl font-medium transition cursor-pointer ${
                  filter === 'all'
                    ? 'bg-blue-600 text-white font-semibold shadow-md'
                    : 'bg-slate-950 text-gray-400 hover:text-white border border-slate-800'
                }`}
              >
                All ({notifications.length})
              </button>

              <button
                type="button"
                onClick={() => setFilter('unread')}
                className={`text-xs px-3 py-1.5 rounded-xl font-medium transition cursor-pointer flex items-center gap-1.5 ${
                  filter === 'unread'
                    ? 'bg-blue-600 text-white font-semibold shadow-md'
                    : 'bg-slate-950 text-gray-400 hover:text-white border border-slate-800'
                }`}
              >
                <span>Unread</span>
                {unreadCount > 0 && (
                  <span className="text-[10px] bg-blue-500 text-white font-bold px-1.5 py-0.2 rounded-full">
                    {unreadCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setFilter('read')}
                className={`text-xs px-3 py-1.5 rounded-xl font-medium transition cursor-pointer ${
                  filter === 'read'
                    ? 'bg-blue-600 text-white font-semibold shadow-md'
                    : 'bg-slate-950 text-gray-400 hover:text-white border border-slate-800'
                }`}
              >
                Read ({notifications.length - unreadCount})
              </button>
            </div>
          </div>
        </div>

        {/* ======================================================
            NOTIFICATIONS LIST
            ====================================================== */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 bg-slate-900/40 border border-slate-800 rounded-2xl">
            <Loader2 className="w-10 h-10 text-blue-500 animate-spin mb-4" />
            <p className="text-gray-400 text-sm">Loading notifications...</p>
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-16 text-center shadow-xl">
            <Bell className="w-14 h-14 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">
              {filter === 'unread'
                ? 'No unread notifications'
                : 'No notifications yet.'}
            </h3>
            <p className="text-sm text-gray-400 max-w-md mx-auto mb-6">
              {filter === 'unread'
                ? 'You are all caught up! Switch to "All" to view previous alerts.'
                : 'When property statuses update, buyers make inquiries, or appointments are scheduled, your alerts will show up here.'}
            </p>
            {filter === 'unread' ? (
              <button
                type="button"
                onClick={() => setFilter('all')}
                className="py-2.5 px-5 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl text-xs transition"
              >
                View All Notifications
              </button>
            ) : (
              <Link
                to="/"
                className="inline-flex items-center gap-2 py-3 px-6 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl text-sm transition shadow-lg shadow-blue-900/30"
              >
                <span>Browse Properties</span>
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredNotifications.map((notification) => {
              const config =
                NOTIFICATION_ICONS[notification.type] || {
                  icon: Bell,
                  color: 'text-blue-400 bg-blue-950/60 border-blue-800/80',
                  label: 'Notification',
                };
              const IconComponent = config.icon;
              const relatedLink = getRelatedLink(notification);
              const isUnread = !notification.is_read;

              return (
                <div
                  key={notification._id}
                  className={`border rounded-2xl p-5 transition duration-200 flex flex-col sm:flex-row items-start justify-between gap-4 ${
                    isUnread
                      ? 'bg-slate-900 border-blue-500/40 shadow-lg shadow-blue-950/30 ring-1 ring-blue-500/20'
                      : 'bg-slate-900/60 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900'
                  }`}
                >
                  {/* Left: Icon & Notification Content */}
                  <div className="flex items-start gap-4 flex-1">
                    {/* Category Icon */}
                    <div
                      className={`w-11 h-11 rounded-2xl border flex items-center justify-center flex-shrink-0 ${config.color}`}
                    >
                      <IconComponent className="w-5 h-5" />
                    </div>

                    <div className="space-y-1.5 flex-1 min-w-0">
                      {/* Top row: Type label, Unread indicator, Timestamp */}
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-950 border border-slate-800 text-gray-300">
                          {config.label}
                        </span>

                        {isUnread && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-400 bg-blue-950/60 border border-blue-800/80 px-2 py-0.5 rounded-full">
                            <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse"></span>
                            New
                          </span>
                        )}

                        <span className="text-xs text-gray-500 flex items-center gap-1 ml-auto">
                          <Clock className="w-3 h-3" />
                          <span>{formatTime(notification.createdAt)}</span>
                        </span>
                      </div>

                      {/* Title */}
                      <h4
                        className={`text-sm sm:text-base leading-snug ${
                          isUnread
                            ? 'font-bold text-white'
                            : 'font-medium text-gray-200'
                        }`}
                      >
                        {notification.title}
                      </h4>

                      {/* Message Body */}
                      <p className="text-xs sm:text-sm text-gray-400 leading-relaxed break-words">
                        {notification.message}
                      </p>

                      {/* Related Entities Preview Pill */}
                      {notification.related_property_id &&
                        typeof notification.related_property_id === 'object' && (
                          <div className="pt-1">
                            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-950/70 border border-slate-800/80 rounded-xl text-xs text-gray-300">
                              <HomeIcon className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />
                              <span className="font-semibold text-white truncate max-w-xs">
                                {notification.related_property_id.title}
                              </span>
                              {notification.related_property_id.city && (
                                <span className="text-gray-500">
                                  • {notification.related_property_id.city}
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                    </div>
                  </div>

                  {/* Right / Bottom: Action Buttons */}
                  <div className="flex items-center gap-2 self-end sm:self-center flex-shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800/80 w-full sm:w-auto justify-end">
                    {/* Navigation Link to Related Item */}
                    {relatedLink && (
                      <Link
                        to={relatedLink.to}
                        className="inline-flex items-center gap-1 text-xs font-semibold py-2 px-3 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 border border-blue-500/30 rounded-xl transition"
                      >
                        <span>{relatedLink.label}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    )}

                    {/* Mark as Read Button */}
                    {isUnread && (
                      <button
                        type="button"
                        disabled={actionLoadingId === notification._id}
                        onClick={() => handleMarkAsRead(notification._id)}
                        className="inline-flex items-center gap-1 text-xs py-2 px-3 bg-slate-800 hover:bg-slate-700 text-gray-200 rounded-xl transition border border-slate-700 cursor-pointer disabled:opacity-50"
                        title="Mark as read"
                      >
                        {actionLoadingId === notification._id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-400" />
                        ) : (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        )}
                        <span className="hidden sm:inline">Mark Read</span>
                      </button>
                    )}

                    {/* Delete Button */}
                    <button
                      type="button"
                      onClick={() => setDeletingNotification(notification)}
                      className="p-2 text-gray-500 hover:text-rose-400 hover:bg-rose-950/30 rounded-xl transition cursor-pointer"
                      title="Delete notification"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ======================================================
            DELETE CONFIRMATION MODAL
            ====================================================== */}
        {deletingNotification && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in">
            <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4">
              <div className="flex items-center gap-3 text-rose-400 border-b border-slate-800 pb-3">
                <div className="w-10 h-10 rounded-xl bg-rose-950/70 border border-rose-800 flex items-center justify-center flex-shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    Delete Notification
                  </h3>
                  <p className="text-xs text-gray-400">
                    This notification will be permanently removed
                  </p>
                </div>
              </div>

              <p className="text-xs text-gray-300">
                Are you sure you want to delete this notification:{' '}
                <strong className="text-white">
                  "{deletingNotification.title}"
                </strong>
                ?
              </p>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => setDeletingNotification(null)}
                  className="py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-gray-300 rounded-xl text-xs font-semibold transition"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={handleDeleteConfirm}
                  className="py-2.5 px-5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-semibold transition flex items-center gap-1.5 disabled:opacity-50 cursor-pointer shadow-lg shadow-rose-900/30"
                >
                  {isDeleting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Deleting...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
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

export default Notifications;
