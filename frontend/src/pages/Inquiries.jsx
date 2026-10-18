import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MessageSquare,
  Search,
  CheckCircle2,
  Clock,
  XCircle,
  Mail,
  Phone,
  User,
  MapPin,
  IndianRupee,
  Send,
  Loader2,
  AlertCircle,
  Home as HomeIcon,
  Reply,
  Check,
  X,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  getBuyerInquiries,
  getOwnerInquiries,
  respondToInquiry,
  closeInquiry,
} from '../api/services';

const Inquiries = () => {
  const { user } = useAuth();
  const isOwner = user?.role === 'Owner';

  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Response modal / inline state for Owners
  const [respondingTo, setRespondingTo] = useState(null);
  const [responseText, setResponseText] = useState('');
  const [submittingResponse, setSubmittingResponse] = useState(false);
  const [responseError, setResponseError] = useState('');

  // Closing inquiry state
  const [closingId, setClosingId] = useState(null);
  const [actionSuccess, setActionSuccess] = useState('');

  // Fetch inquiries based on user role
  const fetchInquiries = async () => {
    try {
      setLoading(true);
      setError('');
      const res = isOwner
        ? await getOwnerInquiries()
        : await getBuyerInquiries();

      setInquiries(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to load inquiries list.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchInquiries();
    }
  }, [user, isOwner]);

  // Handle owner response submission
  const handleSendResponse = async (e) => {
    e.preventDefault();
    if (!responseText.trim() || !respondingTo) return;

    try {
      setSubmittingResponse(true);
      setResponseError('');
      const res = await respondToInquiry(respondingTo._id, responseText.trim());

      // Update in state
      setInquiries((prev) =>
        prev.map((inq) =>
          inq._id === respondingTo._id
            ? { ...inq, status: 'responded', response: responseText.trim() }
            : inq
        )
      );

      setActionSuccess('Your response has been sent to the prospective buyer/renter.');
      setRespondingTo(null);
      setResponseText('');
      setTimeout(() => setActionSuccess(''), 4000);
    } catch (err) {
      setResponseError(
        err.response?.data?.message || 'Failed to submit response.'
      );
    } finally {
      setSubmittingResponse(false);
    }
  };

  // Handle close inquiry
  const handleCloseInquiry = async (inquiryId) => {
    try {
      setClosingId(inquiryId);
      await closeInquiry(inquiryId);

      setInquiries((prev) =>
        prev.map((inq) =>
          inq._id === inquiryId ? { ...inq, status: 'closed' } : inq
        )
      );

      setActionSuccess('Inquiry has been closed.');
      setTimeout(() => setActionSuccess(''), 3500);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to close inquiry.');
    } finally {
      setClosingId(null);
    }
  };

  // Filter inquiries by status and search
  const filteredInquiries = inquiries.filter((inq) => {
    const matchesStatus =
      statusFilter === 'all' ? true : inq.status === statusFilter;

    const propTitle = inq.property_id?.title || '';
    const otherPartyName = isOwner
      ? inq.buyer_id?.name || ''
      : inq.owner_id?.name || '';

    const matchesSearch =
      propTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      otherPartyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inq.message?.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesStatus && matchesSearch;
  });

  const formatDate = (dateString) => {
    if (!dateString) return 'Recently';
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
            HEADER
            ====================================================== */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-950/60 border border-blue-800/80 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>{isOwner ? 'Received Inquiries' : 'Sent Inquiries'}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              {isOwner ? 'Property Inquiries' : 'My Inquiries'}
            </h1>
            <p className="mt-1 text-sm text-gray-400">
              {isOwner
                ? 'Review messages from buyers and renters interested in your property listings.'
                : 'Track the status and replies to your inquiries with property owners.'}
            </p>
          </div>

          <div className="text-sm bg-slate-900 border border-slate-800 px-4 py-2 rounded-xl text-gray-300">
            <strong className="text-white">{inquiries.length}</strong>{' '}
            {inquiries.length === 1 ? 'total inquiry' : 'total inquiries'}
          </div>
        </div>

        {/* SUCCESS ALERT */}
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
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              type="text"
              placeholder="Search by property title, person, or message..."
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
            {['all', 'pending', 'responded', 'closed'].map((status) => (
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
            ))}
          </div>
        </div>

        {/* ======================================================
            INQUIRIES LIST
            ====================================================== */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-10 h-10 text-blue-500 animate-spin mb-4" />
            <p className="text-gray-400 text-sm">Loading inquiries...</p>
          </div>
        ) : filteredInquiries.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-16 text-center shadow-xl">
            <MessageSquare className="w-14 h-14 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">
              {searchTerm || statusFilter !== 'all'
                ? 'No inquiries match your filter criteria'
                : isOwner
                ? 'No inquiries received yet'
                : 'You have not submitted any inquiries yet'}
            </h3>
            <p className="text-sm text-gray-400 max-w-md mx-auto mb-6">
              {searchTerm || statusFilter !== 'all'
                ? 'Try adjusting your search keywords or switching to a different status tab.'
                : isOwner
                ? 'When prospective buyers or renters ask questions about your listings, their messages will appear here.'
                : 'Browse our property catalog and click "Send Inquiry" on any listing to directly message the owner.'}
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
            {filteredInquiries.map((inquiry) => {
              const property = inquiry.property_id;
              const otherParty = isOwner ? inquiry.buyer_id : inquiry.owner_id;

              return (
                <div
                  key={inquiry._id}
                  className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-6 shadow-lg transition space-y-5"
                >
                  {/* Top Bar: Property Snippet + Status Badge */}
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800/80 pb-4">
                    <div className="flex items-center gap-4">
                      {/* Property Thumbnail */}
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
                          <span className="text-gray-500">•</span>
                          <span>Sent: {formatDate(inquiry.createdAt)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Status Badge */}
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider border ${
                          inquiry.status === 'responded'
                            ? 'bg-emerald-950/80 text-emerald-400 border-emerald-800'
                            : inquiry.status === 'pending'
                            ? 'bg-amber-950/80 text-amber-400 border-amber-800'
                            : 'bg-slate-800 text-gray-400 border-slate-700'
                        }`}
                      >
                        {inquiry.status}
                      </span>
                    </div>
                  </div>

                  {/* Contact Info (Buyer info for Owner, Owner info for Buyer) */}
                  <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950/70 border border-slate-800/80 rounded-xl p-3 text-xs">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-blue-400 flex-shrink-0" />
                      <span className="text-gray-400">
                        {isOwner ? 'From Prospective Buyer / Renter:' : 'To Property Owner:'}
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

                  {/* Inquiry Message */}
                  <div className="space-y-1">
                    <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                      Inquiry Message:
                    </span>
                    <div className="p-4 bg-slate-950 rounded-xl text-sm text-gray-200 whitespace-pre-line break-words leading-relaxed border border-slate-800">
                      {inquiry.message}
                    </div>
                  </div>

                  {/* Owner Response Block (If responded) */}
                  {inquiry.response && (
                    <div className="space-y-1 pt-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Owner Response:</span>
                      </span>
                      <div className="p-4 bg-emerald-950/30 border border-emerald-800/60 rounded-xl text-sm text-emerald-200 whitespace-pre-line break-words leading-relaxed">
                        {inquiry.response}
                      </div>
                    </div>
                  )}

                  {/* Actions Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800">
                    <div className="text-xs text-gray-500 font-mono">
                      Inquiry ID: {inquiry._id}
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Owner Respond Button (if not already responded) */}
                      {isOwner && inquiry.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => {
                            setRespondingTo(inquiry);
                            setResponseText('');
                            setResponseError('');
                          }}
                          className="py-2 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-xl text-xs transition flex items-center gap-1.5 cursor-pointer shadow-md shadow-emerald-900/30"
                        >
                          <Reply className="w-3.5 h-3.5" />
                          <span>Reply to Inquiry</span>
                        </button>
                      )}

                      {/* Close Inquiry Button (if not already closed) */}
                      {inquiry.status !== 'closed' && (
                        <button
                          type="button"
                          disabled={closingId === inquiry._id}
                          onClick={() => handleCloseInquiry(inquiry._id)}
                          className="py-2 px-3 bg-slate-800 hover:bg-rose-950/40 text-gray-300 hover:text-rose-400 border border-slate-700 hover:border-rose-900 rounded-xl text-xs font-medium transition flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        >
                          {closingId === inquiry._id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <XCircle className="w-3.5 h-3.5" />
                          )}
                          <span>Close Inquiry</span>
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
            OWNER REPLY MODAL
            ====================================================== */}
        {respondingTo && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in">
            <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Reply className="w-5 h-5 text-emerald-400" />
                  <h3 className="text-base font-bold text-white">
                    Reply to {respondingTo.buyer_id?.name || 'Inquiry'}
                  </h3>
                </div>
                <button
                  onClick={() => setRespondingTo(null)}
                  className="text-gray-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {responseError && (
                <div className="flex items-center gap-2 p-3 bg-rose-950/50 border border-rose-800 text-rose-400 rounded-xl text-xs">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{responseError}</span>
                </div>
              )}

              <div className="p-3 bg-slate-950 rounded-xl text-xs text-gray-300">
                <span className="text-gray-500 block mb-1">Their message:</span>
                "{respondingTo.message}"
              </div>

              <form onSubmit={handleSendResponse} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
                    Your Response <span className="text-rose-400">*</span>
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={responseText}
                    onChange={(e) => setResponseText(e.target.value)}
                    placeholder="Hello! The property is available. You can visit this Saturday at 2 PM. Feel free to call me for directions..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    disabled={submittingResponse}
                    onClick={() => setRespondingTo(null)}
                    className="py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-gray-300 rounded-xl text-xs font-semibold transition"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={submittingResponse || !responseText.trim()}
                    className="py-2.5 px-5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold transition flex items-center gap-1.5 shadow-lg shadow-emerald-900/30 disabled:opacity-50 cursor-pointer"
                  >
                    {submittingResponse ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Sending Reply...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Send Response</span>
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

export default Inquiries;
