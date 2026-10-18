import React, { useState } from 'react';
import {
  X,
  MessageSquare,
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Building,
  User,
} from 'lucide-react';
import { createInquiry } from '../api/services';

const TEMPLATES = [
  'Hi, is this property still available?',
  'I am interested in this listing. Can we schedule a visit?',
  'What are the maintenance charges and security deposit requirements?',
];

const InquiryModal = ({ isOpen, onClose, property, onSuccess }) => {
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  if (!isOpen || !property) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) {
      setError('Please write an inquiry message before sending.');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      await createInquiry({
        property_id: property._id,
        message: message.trim(),
      });

      setSuccess(true);
      setMessage('');
      if (onSuccess) onSuccess();

      setTimeout(() => {
        setSuccess(false);
        onClose();
      }, 1800);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to send your inquiry. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleApplyTemplate = (tpl) => {
    setMessage((prev) => (prev ? `${prev}\n${tpl}` : tpl));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in">
      <div className="max-w-lg w-full max-h-[90vh] overflow-y-auto bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-5 text-gray-100 relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
          <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Send Property Inquiry</h3>
            <p className="text-xs text-gray-400">
              Direct message to property owner
            </p>
          </div>
        </div>

        {/* Property Summary Pill */}
        <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-3.5 flex items-center justify-between text-xs">
          <div className="truncate mr-2">
            <div className="text-gray-400">Listing:</div>
            <div className="font-semibold text-white truncate">
              {property.title}
            </div>
          </div>
          <div className="text-right flex-shrink-0">
            <div className="text-gray-400">City:</div>
            <div className="font-semibold text-blue-400">{property.city}</div>
          </div>
        </div>

        {/* Success Alert */}
        {success && (
          <div className="flex items-center gap-2 p-3 bg-emerald-950/60 border border-emerald-800 text-emerald-300 rounded-xl text-xs animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>Inquiry submitted! The property owner has been notified.</span>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="flex items-center gap-2 p-3 bg-rose-950/50 border border-rose-800 text-rose-400 rounded-xl text-xs">
            <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Inquiry Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
              Your Message <span className="text-rose-400">*</span>
            </label>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Hi, I am interested in this property. Is it available for immediate possession? Can we arrange a call or viewing?"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Quick Questions Suggestions */}
          <div>
            <span className="text-xs text-gray-500 block mb-1.5">
              Suggested questions:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {TEMPLATES.map((tpl, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleApplyTemplate(tpl)}
                  className="text-[11px] bg-slate-950 hover:bg-slate-800 border border-slate-800 text-gray-400 hover:text-gray-200 px-2.5 py-1 rounded-lg transition text-left cursor-pointer"
                >
                  + {tpl}
                </button>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-gray-300 rounded-xl text-xs font-semibold transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || success}
              className="py-2.5 px-5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold transition flex items-center gap-1.5 shadow-lg shadow-blue-900/30 disabled:opacity-50 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Sending...</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Inquiry</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default InquiryModal;
