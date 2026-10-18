import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  MessageSquare,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  XCircle,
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
  MessageCircle,
  ArrowRight,
  ShieldCheck,
  Send,
  Building2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getAdminInquiries } from '../../api/services';

const STATUS_BADGES = {
  pending: {
    bg: 'bg-amber-950/80',
    border: 'border-amber-800',
    text: 'text-amber-400',
    label: 'Pending',
    icon: Clock,
  },
  responded: {
    bg: 'bg-emerald-950/80',
    border: 'border-emerald-800',
    text: 'text-emerald-400',
    label: 'Responded',
    icon: CheckCircle2,
  },
  closed: {
    bg: 'bg-slate-900',
    border: 'border-slate-800',
    text: 'text-gray-400',
    label: 'Closed',
    icon: XCircle,
  },
};

const AdminInquiries = () => {
  const { user } = useAuth();

  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters state
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [propertyFilter, setPropertyFilter] = useState('all');

  // Details modal state
  const [selectedInquiry, setSelectedInquiry] = useState(null);

  // Fetch all inquiries
  const fetchInquiries = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await getAdminInquiries();
      setInquiries(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      if (err.response?.status === 403) {
        setError('Access denied: You do not have permission to view inquiry management.');
      } else if (err.response?.status === 401) {
        setError('Your session has expired. Please sign in again as Administrator.');
      } else {
        setError(
          err.response?.data?.message ||
            'Failed to load platform inquiries. Please check your network connection.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInquiries();
  }, []);

  // Summary counts
  const summaryCounts = useMemo(() => {
    return {
      total: inquiries.length,
      pending: inquiries.filter((i) => i.status === 'pending').length,
      responded: inquiries.filter((i) => i.status === 'responded').length,
      closed: inquiries.filter((i) => i.status === 'closed').length,
    };
  }, [inquiries]);

  // Extract unique properties for the property filter
  const uniqueProperties = useMemo(() => {
    const map = new Map();
    inquiries.forEach((item) => {
      if (item.property_id && typeof item.property_id === 'object') {
        const id = item.property_id._id;
        if (!map.has(id)) {
          map.set(id, item.property_id.title || 'Untitled Property');
        }
      }
    });
    return Array.from(map.entries()).map(([id, title]) => ({ id, title }));
  }, [inquiries]);

  // Filter inquiries
  const filteredInquiries = useMemo(() => {
    return inquiries.filter((item) => {
      // Status filter
      if (statusFilter !== 'all' && item.status !== statusFilter) {
        return false;
      }

      // Property filter
      if (propertyFilter !== 'all') {
        const propId = item.property_id?._id || item.property_id;
        if (propId !== propertyFilter) return false;
      }

      // Search query (Property Title, Buyer Name/Email, Owner Name/Email, Message)
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const propTitle = item.property_id?.title?.toLowerCase() || '';
        const buyerName = item.buyer_id?.name?.toLowerCase() || '';
        const buyerEmail = item.buyer_id?.email?.toLowerCase() || '';
        const ownerName = item.owner_id?.name?.toLowerCase() || '';
        const ownerEmail = item.owner_id?.email?.toLowerCase() || '';
        const message = item.message?.toLowerCase() || '';
        const response = item.response?.toLowerCase() || '';

        return (
          propTitle.includes(query) ||
          buyerName.includes(query) ||
          buyerEmail.includes(query) ||
          ownerName.includes(query) ||
          ownerEmail.includes(query) ||
          message.includes(query) ||
          response.includes(query)
        );
      }

      return true;
    });
  }, [inquiries, statusFilter, propertyFilter, searchTerm]);

  // Reset filters
  const handleResetFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setPropertyFilter('all');
  };

  // Format date & time
  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-950 px-4 py-8 sm:px-6 lg:px-8 text-gray-100">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* ======================================================
            HEADER & REFRESH
            ====================================================== */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/60 border border-cyan-800/80 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Customer Communications</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight flex items-center gap-3">
              <span>Inquiry Management</span>
              {summaryCounts.pending > 0 && (
                <span className="text-xs bg-amber-950 border border-amber-800 text-amber-300 font-bold px-3 py-1 rounded-full">
                  {summaryCounts.pending} Awaiting Owner Response
                </span>
              )}
            </h1>
            <p className="mt-1 text-sm text-gray-400">
              Audit messages between prospective buyers/renters and property owners across all listings.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={fetchInquiries}
              disabled={loading}
              className="inline-flex items-center gap-2 py-2.5 px-4 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-gray-300 hover:text-white rounded-xl text-xs font-semibold transition cursor-pointer disabled:opacity-50"
              title="Refresh inquiries"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh Inquiries</span>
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
              onClick={fetchInquiries}
              className="px-3 py-1 bg-rose-900/60 hover:bg-rose-800 rounded-lg text-xs font-semibold text-rose-200 transition cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* ======================================================
            STATUS SUMMARY COUNTER CARDS
            ====================================================== */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {/* Total */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-md flex items-center justify-between">
            <div>
              <span className="text-xs uppercase font-bold text-gray-400 tracking-wider">
                Total Inquiries
              </span>
              <div className="text-3xl font-extrabold text-white mt-1">
                {summaryCounts.total}
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-gray-300">
              <MessageSquare className="w-5 h-5" />
            </div>
          </div>

          {/* Pending */}
          <div
            onClick={() => setStatusFilter('pending')}
            className={`rounded-2xl p-5 shadow-md flex items-center justify-between cursor-pointer transition border ${
              statusFilter === 'pending'
                ? 'bg-amber-950 border-amber-600 ring-2 ring-amber-500/30'
                : 'bg-slate-900/90 border-slate-800 hover:border-amber-700'
            }`}
          >
            <div>
              <span className="text-xs uppercase font-bold text-amber-400 tracking-wider">
                Pending Response
              </span>
              <div className="text-3xl font-extrabold text-amber-400 mt-1">
                {summaryCounts.pending}
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-950/60 border border-amber-800 flex items-center justify-center text-amber-400">
              <Clock className="w-5 h-5" />
            </div>
          </div>

          {/* Responded */}
          <div
            onClick={() => setStatusFilter('responded')}
            className={`rounded-2xl p-5 shadow-md flex items-center justify-between cursor-pointer transition border ${
              statusFilter === 'responded'
                ? 'bg-emerald-950 border-emerald-600 ring-2 ring-emerald-500/30'
                : 'bg-slate-900/90 border-slate-800 hover:border-emerald-700'
            }`}
          >
            <div>
              <span className="text-xs uppercase font-bold text-emerald-400 tracking-wider">
                Responded
              </span>
              <div className="text-3xl font-extrabold text-emerald-400 mt-1">
                {summaryCounts.responded}
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-950/60 border border-emerald-800 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>

          {/* Closed */}
          <div
            onClick={() => setStatusFilter('closed')}
            className={`rounded-2xl p-5 shadow-md flex items-center justify-between cursor-pointer transition border ${
              statusFilter === 'closed'
                ? 'bg-slate-800 border-slate-600 ring-2 ring-slate-500/30'
                : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
            }`}
          >
            <div>
              <span className="text-xs uppercase font-bold text-gray-400 tracking-wider">
                Closed
              </span>
              <div className="text-3xl font-extrabold text-gray-300 mt-1">
                {summaryCounts.closed}
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center text-gray-400">
              <XCircle className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* ======================================================
            CONTROLS: SEARCH & FILTERS BAR
            ====================================================== */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-md space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            {/* Search Input */}
            <div className="md:col-span-6 relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                placeholder="Search by property, participant name/email, or message text..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-10 pr-9 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-cyan-500 transition"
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
            <div className="md:col-span-3">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3 text-white text-sm focus:outline-none focus:border-cyan-500 transition cursor-pointer"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending Response</option>
                <option value="responded">Responded</option>
                <option value="closed">Closed</option>
              </select>
            </div>

            {/* Property Filter */}
            <div className="md:col-span-3">
              <select
                value={propertyFilter}
                onChange={(e) => setPropertyFilter(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3 text-white text-sm focus:outline-none focus:border-cyan-500 transition cursor-pointer"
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

          {/* Active Filter Indicators */}
          {(searchTerm || statusFilter !== 'all' || propertyFilter !== 'all') && (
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
                {propertyFilter !== 'all' && (
                  <span className="px-2 py-0.5 rounded-md bg-slate-800 text-gray-200">
                    Property filtered
                  </span>
                )}
                <span className="text-gray-500">
                  ({filteredInquiries.length} of {inquiries.length} match)
                </span>
              </div>

              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1 text-cyan-400 hover:text-cyan-300 font-medium cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Filters</span>
              </button>
            </div>
          )}
        </div>

        {/* ======================================================
            INQUIRIES DATA TABLE
            ====================================================== */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 bg-slate-900 border border-slate-800 rounded-2xl">
            <Loader2 className="w-10 h-10 text-cyan-500 animate-spin mb-4" />
            <p className="text-gray-400 text-sm">Loading inquiry communications...</p>
          </div>
        ) : filteredInquiries.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-16 text-center shadow-xl">
            <MessageSquare className="w-14 h-14 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">
              {inquiries.length === 0
                ? 'No inquiries found.'
                : 'No matching inquiries found.'}
            </h3>
            <p className="text-sm text-gray-400 max-w-md mx-auto mb-6">
              {inquiries.length === 0
                ? 'No customer inquiries have been submitted yet.'
                : 'No inquiry records match the selected status, property, or search query.'}
            </p>
            {inquiries.length > 0 && (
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
                    <th scope="col" className="px-5 py-4">Requester</th>
                    <th scope="col" className="px-5 py-4">Owner</th>
                    <th scope="col" className="px-5 py-4">Inquiry Message</th>
                    <th scope="col" className="px-5 py-4">Status</th>
                    <th scope="col" className="px-5 py-4">Date</th>
                    <th scope="col" className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {filteredInquiries.map((inquiry) => {
                    const statusConfig =
                      STATUS_BADGES[inquiry.status] || STATUS_BADGES.pending;
                    const StatusIcon = statusConfig.icon;
                    const property = inquiry.property_id;
                    const buyer = inquiry.buyer_id;
                    const owner = inquiry.owner_id;

                    return (
                      <tr
                        key={inquiry._id}
                        className="hover:bg-slate-800/40 transition duration-150"
                      >
                        {/* Property */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-slate-950 overflow-hidden flex-shrink-0 border border-slate-800">
                              {property?.image_urls && property.image_urls.length > 0 ? (
                                <img
                                  src={property.image_urls[0]}
                                  alt={property.title || 'Property'}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-600">
                                  <HomeIcon className="w-4 h-4" />
                                </div>
                              )}
                            </div>
                            <div className="min-w-0 max-w-[180px]">
                              {property ? (
                                <Link
                                  to={`/properties/${property._id}`}
                                  className="font-semibold text-white hover:text-cyan-400 transition truncate block"
                                  title={property.title}
                                >
                                  {property.title}
                                </Link>
                              ) : (
                                <span className="text-gray-500 italic">Property unavailable</span>
                              )}
                              <div className="text-xs text-gray-400">
                                {property?.city || 'Location N/A'}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Requester (Buyer/Renter) */}
                        <td className="px-5 py-4">
                          <div className="space-y-0.5">
                            <div className="font-semibold text-white flex items-center gap-1.5">
                              <User className="w-3.5 h-3.5 text-blue-400" />
                              <span>{buyer?.name || 'User'}</span>
                            </div>
                            <div className="text-xs text-gray-400 truncate max-w-[150px]">
                              {buyer?.email || 'N/A'}
                            </div>
                            {buyer?.role && (
                              <span className="text-[10px] bg-slate-800 text-gray-300 px-1.5 py-0.2 rounded inline-block">
                                {buyer.role}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Owner */}
                        <td className="px-5 py-4">
                          <div className="space-y-0.5">
                            <div className="font-semibold text-white flex items-center gap-1.5">
                              <Building2 className="w-3.5 h-3.5 text-emerald-400" />
                              <span>{owner?.name || 'Owner'}</span>
                            </div>
                            <div className="text-xs text-gray-400 truncate max-w-[150px]">
                              {owner?.email || 'N/A'}
                            </div>
                          </div>
                        </td>

                        {/* Message Preview */}
                        <td className="px-5 py-4 max-w-xs">
                          <div className="space-y-1">
                            <p className="text-xs text-gray-200 line-clamp-2">
                              {inquiry.message}
                            </p>
                            {inquiry.response ? (
                              <div className="text-[11px] text-emerald-400 flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3 flex-shrink-0" />
                                <span className="truncate">Response recorded</span>
                              </div>
                            ) : (
                              <div className="text-[11px] text-amber-500/80 flex items-center gap-1">
                                <Clock className="w-3 h-3 flex-shrink-0" />
                                <span>No response yet</span>
                              </div>
                            )}
                          </div>
                        </td>

                        {/* Status */}
                        <td className="px-5 py-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider border ${statusConfig.bg} ${statusConfig.border} ${statusConfig.text}`}
                          >
                            <StatusIcon className="w-3 h-3" />
                            <span>{statusConfig.label}</span>
                          </span>
                        </td>

                        {/* Date */}
                        <td className="px-5 py-4 text-xs text-gray-400 whitespace-nowrap">
                          {formatDateTime(inquiry.createdAt)}
                        </td>

                        {/* Action: View Details */}
                        <td className="px-5 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedInquiry(inquiry)}
                            className="inline-flex items-center gap-1.5 py-1.5 px-3 bg-slate-800 hover:bg-slate-700 text-gray-200 rounded-xl text-xs font-semibold transition border border-slate-700 cursor-pointer"
                            title="Inspect conversation details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Details</span>
                          </button>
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
                Displaying <strong className="text-white">{filteredInquiries.length}</strong> of{' '}
                <strong className="text-white">{inquiries.length}</strong> total inquiries
              </span>
              <span className="text-gray-500">Read-only monitoring view</span>
            </div>
          </div>
        )}

        {/* ======================================================
            INQUIRY DETAILS INSPECTION MODAL
            ====================================================== */}
        {selectedInquiry && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in">
            <div className="max-w-2xl w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
              {/* Modal Header */}
              <div className="flex items-start justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-cyan-950 border border-cyan-800 flex items-center justify-center text-cyan-400">
                    <MessageSquare className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">
                      Inquiry Details
                    </h3>
                    <p className="text-xs text-gray-400">
                      ID: <span className="font-mono">{selectedInquiry._id}</span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedInquiry(null)}
                  className="p-1 text-gray-400 hover:text-white rounded-lg hover:bg-slate-800 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Property Card Pill */}
              {selectedInquiry.property_id && (
                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-slate-900 overflow-hidden flex-shrink-0 border border-slate-800">
                      {selectedInquiry.property_id.image_urls &&
                      selectedInquiry.property_id.image_urls.length > 0 ? (
                        <img
                          src={selectedInquiry.property_id.image_urls[0]}
                          alt={selectedInquiry.property_id.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-600">
                          <HomeIcon className="w-5 h-5" />
                        </div>
                      )}
                    </div>
                    <div>
                      <div className="font-bold text-white text-sm">
                        {selectedInquiry.property_id.title}
                      </div>
                      <div className="text-xs text-gray-400 flex items-center gap-2">
                        <span>{selectedInquiry.property_id.city}</span>
                        {selectedInquiry.property_id.price && (
                          <span className="text-emerald-400 font-semibold">
                            • ₹{Number(selectedInquiry.property_id.price).toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <Link
                    to={`/properties/${selectedInquiry.property_id._id}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 text-xs font-semibold py-1.5 px-3 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 border border-blue-500/30 rounded-xl transition"
                  >
                    <span>View Property Page</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}

              {/* Participants Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {/* Requester Info */}
                <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3.5 space-y-2">
                  <div className="font-bold text-blue-400 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5" />
                    <span>Inquiring User ({selectedInquiry.buyer_id?.role || 'Buyer'})</span>
                  </div>
                  <div className="space-y-1 text-gray-300">
                    <div className="font-semibold text-white">
                      {selectedInquiry.buyer_id?.name || 'User'}
                    </div>
                    <div className="flex items-center gap-1.5 text-gray-400">
                      <Mail className="w-3 h-3 text-gray-500" />
                      <span>{selectedInquiry.buyer_id?.email || 'N/A'}</span>
                    </div>
                    {selectedInquiry.buyer_id?.phone && (
                      <div className="flex items-center gap-1.5 text-gray-400">
                        <Phone className="w-3 h-3 text-gray-500" />
                        <span>{selectedInquiry.buyer_id.phone}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Owner Info */}
                <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3.5 space-y-2">
                  <div className="font-bold text-emerald-400 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5" />
                    <span>Property Owner</span>
                  </div>
                  <div className="space-y-1 text-gray-300">
                    <div className="font-semibold text-white">
                      {selectedInquiry.owner_id?.name || 'Owner'}
                    </div>
                    <div className="flex items-center gap-1.5 text-gray-400">
                      <Mail className="w-3 h-3 text-gray-500" />
                      <span>{selectedInquiry.owner_id?.email || 'N/A'}</span>
                    </div>
                    {selectedInquiry.owner_id?.phone && (
                      <div className="flex items-center gap-1.5 text-gray-400">
                        <Phone className="w-3 h-3 text-gray-500" />
                        <span>{selectedInquiry.owner_id.phone}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Message Thread Section */}
              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                  Conversation Thread
                </h4>

                {/* Inquiry Question */}
                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-blue-400 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5" />
                      <span>{selectedInquiry.buyer_id?.name || 'Requester'}</span>
                    </span>
                    <span className="text-gray-500 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      <span>{formatDateTime(selectedInquiry.createdAt)}</span>
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-gray-200 leading-relaxed whitespace-pre-wrap">
                    {selectedInquiry.message}
                  </p>
                </div>

                {/* Owner Reply */}
                {selectedInquiry.response ? (
                  <div className="bg-emerald-950/30 border border-emerald-800/60 rounded-2xl p-4 space-y-2 ml-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-emerald-400 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{selectedInquiry.owner_id?.name || 'Owner'} Response</span>
                      </span>
                      <span className="text-emerald-500/70 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>{formatDateTime(selectedInquiry.updatedAt)}</span>
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-emerald-100 leading-relaxed whitespace-pre-wrap">
                      {selectedInquiry.response}
                    </p>
                  </div>
                ) : (
                  <div className="p-4 bg-amber-950/30 border border-amber-800/60 rounded-2xl text-xs text-amber-300 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-amber-400 flex-shrink-0" />
                    <span>The owner has not responded to this inquiry yet.</span>
                  </div>
                )}
              </div>

              {/* Status and Timestamps Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800 text-xs text-gray-400">
                <div className="flex items-center gap-2">
                  <span>Current Status:</span>
                  <span
                    className={`font-bold uppercase tracking-wider text-[10px] px-2 py-0.5 rounded-full border ${
                      STATUS_BADGES[selectedInquiry.status]?.bg
                    } ${STATUS_BADGES[selectedInquiry.status]?.border} ${
                      STATUS_BADGES[selectedInquiry.status]?.text
                    }`}
                  >
                    {selectedInquiry.status}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedInquiry(null)}
                  className="py-2 px-4 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold transition cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default AdminInquiries;
