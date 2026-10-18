import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  IndianRupee,
  BedDouble,
  Maximize2,
  Home as HomeIcon,
  Eye,
  Calendar,
  Building2,
  Sparkles,
  Heart,
  Mail,
  Phone,
  ShieldCheck,
  CheckCircle2,
  User,
  Edit,
  AlertCircle,
  Loader2,
  Share2,
  Check,
  MessageSquare,
  CalendarClock,
} from 'lucide-react';

import { getPropertyById } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import InquiryModal from '../components/InquiryModal';
import AppointmentModal from '../components/AppointmentModal';

const PropertyDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);
  const [actionNotice, setActionNotice] = useState('');
  const [isInquiryModalOpen, setIsInquiryModalOpen] = useState(false);
  const [isAppointmentModalOpen, setIsAppointmentModalOpen] = useState(false);

  // ============================================================
  // FETCH PROPERTY DETAILS
  // ============================================================
  useEffect(() => {
    const fetchProperty = async () => {
      try {
        setLoading(true);
        setError('');
        const response = await getPropertyById(id);
        setProperty(response.data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            'Property listing could not be found or has been removed.'
        );
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchProperty();
    }
  }, [id]);

  // ============================================================
  // FORMATTING HELPERS
  // ============================================================
  const formatPrice = (price) => {
    if (price === undefined || price === null) return 'Price on request';
    return `₹${Number(price).toLocaleString('en-IN')}`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Recently';
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const showPlaceholderNotice = (actionName) => {
    setActionNotice(
      `${actionName} will be fully available in the upcoming feature update.`
    );
    setTimeout(() => setActionNotice(''), 4000);
  };

  // Ownership & Role checks
  const isOwner =
    user &&
    property &&
    property.owner_id &&
    (property.owner_id._id === user._id || property.owner_id === user._id);

  const isAdmin = user && user.role === 'Admin';
  const isBuyerOrRenter =
    user && (user.role === 'Buyer' || user.role === 'Renter');

  // ============================================================
  // LOADING STATE
  // ============================================================
  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-slate-950 flex flex-col items-center justify-center px-4">
        <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
        <h2 className="text-xl font-semibold text-white">Loading Property Details</h2>
        <p className="text-gray-400 text-sm mt-1">
          Fetching property specifications and owner details...
        </p>
      </div>
    );
  }

  // ============================================================
  // ERROR STATE
  // ============================================================
  if (error || !property) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-slate-950 flex flex-col items-center justify-center px-4">
        <div className="max-w-md w-full text-center bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-xl">
          <AlertCircle className="w-16 h-16 text-rose-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Property Not Found</h2>
          <p className="text-gray-400 text-sm mb-6">
            {error || 'The property you are looking for does not exist or may have been deleted.'}
          </p>
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 w-full py-3 px-4 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-xl text-sm transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Property Listings</span>
          </Link>
        </div>
      </div>
    );
  }

  const images = property.image_urls && property.image_urls.length > 0
    ? property.image_urls
    : [];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-950 px-4 py-8 sm:px-6 lg:px-8 text-gray-100">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* ======================================================
            NAVIGATION & TOP BAR
            ====================================================== */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white transition py-1.5 px-3 rounded-lg hover:bg-slate-900 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Properties</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 text-xs font-medium bg-slate-900 hover:bg-slate-800 border border-slate-800 text-gray-300 px-3 py-2 rounded-xl transition cursor-pointer"
              title="Share listing"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Link Copied!</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Temporary Notice for Connected Feature Placeholders */}
        {actionNotice && (
          <div className="flex items-center gap-2 p-3 text-sm text-blue-300 bg-blue-950/60 border border-blue-800/80 rounded-xl animate-in fade-in">
            <Sparkles className="w-4 h-4 flex-shrink-0" />
            <span>{actionNotice}</span>
          </div>
        )}

        {/* ======================================================
            MAIN GRID (IMAGE GALLERY + DETAILS + SIDEBAR)
            ====================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* LEFT COLUMN: Gallery, Specs, Description, Amenities (8 cols) */}
          <div className="lg:col-span-8 space-y-6">

            {/* IMAGE GALLERY */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
              {/* Main Featured Image */}
              <div className="relative h-72 sm:h-96 md:h-[460px] bg-slate-950 flex items-center justify-center overflow-hidden">
                {images.length > 0 ? (
                  <img
                    src={images[selectedImageIndex] || images[0]}
                    alt={`${property.title} view ${selectedImageIndex + 1}`}
                    className="w-full h-full object-cover transition duration-300"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-gray-600">
                    <HomeIcon className="w-20 h-20 mb-2" />
                    <span className="text-sm">No photos uploaded for this property</span>
                  </div>
                )}

                {/* Status Badges Overlay */}
                <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                  <span className="bg-slate-950/80 backdrop-blur-md border border-slate-700 text-white text-xs font-semibold px-3 py-1 rounded-md">
                    {property.type}
                  </span>
                  {property.status && (
                    <span
                      className={`text-xs font-semibold px-3 py-1 rounded-md backdrop-blur-md border uppercase tracking-wider ${
                        property.status === 'approved'
                          ? 'bg-emerald-950/80 text-emerald-400 border-emerald-800'
                          : property.status === 'pending'
                          ? 'bg-amber-950/80 text-amber-400 border-amber-800'
                          : property.status === 'sold'
                          ? 'bg-rose-950/80 text-rose-400 border-rose-800'
                          : property.status === 'rented'
                          ? 'bg-purple-950/80 text-purple-400 border-purple-800'
                          : 'bg-gray-800 text-gray-300 border-gray-700'
                      }`}
                    >
                      {property.status}
                    </span>
                  )}
                </div>

                {/* Image Counter */}
                {images.length > 1 && (
                  <div className="absolute bottom-4 right-4 bg-slate-950/80 backdrop-blur-md border border-slate-800 text-gray-200 text-xs px-3 py-1 rounded-full font-medium">
                    {selectedImageIndex + 1} / {images.length}
                  </div>
                )}
              </div>

              {/* Thumbnails Strip */}
              {images.length > 1 && (
                <div className="p-3 bg-slate-900 border-t border-slate-800 flex items-center gap-2 overflow-x-auto">
                  {images.map((imgUrl, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImageIndex(idx)}
                      className={`relative flex-shrink-0 w-20 h-16 rounded-xl overflow-hidden border-2 transition cursor-pointer ${
                        selectedImageIndex === idx
                          ? 'border-blue-500 ring-2 ring-blue-500/30'
                          : 'border-slate-800 opacity-60 hover:opacity-100 hover:border-slate-600'
                      }`}
                    >
                      <img
                        src={imgUrl}
                        alt={`Thumbnail ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* TITLE & BASIC INFO CARD */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-6 mb-6">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                    {property.title}
                  </h1>
                  <div className="flex items-center gap-1.5 text-gray-400 text-sm mt-2">
                    <MapPin className="w-4 h-4 text-blue-400 flex-shrink-0" />
                    <span>
                      {property.address ? `${property.address}, ` : ''}
                      <strong className="text-gray-200">{property.city}</strong>
                    </span>
                  </div>
                </div>

                <div className="text-left sm:text-right">
                  <span className="text-xs text-gray-400 uppercase font-semibold tracking-wider block">
                    Listing Price
                  </span>
                  <div className="flex items-center gap-1 text-2xl sm:text-3xl font-extrabold text-blue-400 mt-1">
                    <IndianRupee className="w-6 h-6" />
                    <span>{formatPrice(property.price).replace('₹', '')}</span>
                  </div>
                </div>
              </div>

              {/* KEY SPECIFICATIONS GRID */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {/* BHK */}
                <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3.5">
                  <div className="flex items-center gap-2 text-blue-400 text-xs font-semibold uppercase mb-1">
                    <BedDouble className="w-4 h-4" />
                    <span>Configuration</span>
                  </div>
                  <span className="text-white font-bold text-sm sm:text-base">
                    {property.bhk_type || 'N/A'}
                  </span>
                </div>

                {/* Area */}
                <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3.5">
                  <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold uppercase mb-1">
                    <Maximize2 className="w-4 h-4" />
                    <span>Total Area</span>
                  </div>
                  <span className="text-white font-bold text-sm sm:text-base">
                    {property.area_sqft
                      ? `${property.area_sqft.toLocaleString('en-IN')} sq.ft`
                      : 'Not specified'}
                  </span>
                </div>

                {/* Furnished Status */}
                <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3.5">
                  <div className="flex items-center gap-2 text-indigo-400 text-xs font-semibold uppercase mb-1">
                    <HomeIcon className="w-4 h-4" />
                    <span>Furnishing</span>
                  </div>
                  <span className="text-white font-bold text-sm sm:text-base">
                    {property.furnished_status || 'Unfurnished'}
                  </span>
                </div>

                {/* Views & Listed Date */}
                <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3.5">
                  <div className="flex items-center gap-2 text-purple-400 text-xs font-semibold uppercase mb-1">
                    <Eye className="w-4 h-4" />
                    <span>Popularity</span>
                  </div>
                  <span className="text-white font-bold text-sm sm:text-base">
                    {property.views || 0} views
                  </span>
                </div>
              </div>
            </div>

            {/* DESCRIPTION */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl space-y-4">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <span>About this Property</span>
              </h2>
              <div className="text-gray-300 text-sm sm:text-base leading-relaxed whitespace-pre-line">
                {property.description || 'No detailed description provided by the property owner.'}
              </div>
            </div>

            {/* AMENITIES */}
            {property.amenities && property.amenities.length > 0 && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl space-y-4">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-blue-400" />
                  <span>Amenities & Features</span>
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                  {property.amenities.map((amenity, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2.5 bg-slate-950 border border-slate-800/80 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm text-gray-200"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                      <span className="truncate">{amenity}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* METADATA SUMMARY */}
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-4 text-xs text-gray-400 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                <span>Listed on: {formatDate(property.createdAt)}</span>
              </div>
              <div>
                <span>Property ID: <code className="text-gray-300 font-mono">{property._id}</code></span>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Owner Information & Action Panel (4 cols) */}
          <div className="lg:col-span-4 space-y-6">

            {/* ROLE-BASED ACTIONS CARD */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl sticky top-20 space-y-6">

              {/* OWNER ACTION: If current logged-in user is the owner */}
              {isOwner && (
                <div className="p-4 bg-emerald-950/40 border border-emerald-800/60 rounded-xl space-y-3">
                  <div className="flex items-center gap-2 text-emerald-300 font-semibold text-sm">
                    <ShieldCheck className="w-4 h-4" />
                    <span>You own this listing</span>
                  </div>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    As the owner, you can manage or edit details of this property.
                  </p>
                  <Link
                    to={`/owner/edit-property/${property._id}`}
                    className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-xl text-sm transition"
                  >
                    <Edit className="w-4 h-4" />
                    <span>Edit Property Listing</span>
                  </Link>
                </div>
              )}

              {/* ADMIN ACTION: If logged in as Admin */}
              {isAdmin && !isOwner && (
                <div className="p-4 bg-purple-950/40 border border-purple-800/60 rounded-xl space-y-3">
                  <div className="flex items-center gap-2 text-purple-300 font-semibold text-sm">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Administrator Controls</span>
                  </div>
                  <p className="text-xs text-gray-400">
                    Manage approval status and view platform data for this property.
                  </p>
                  <Link
                    to="/admin/properties"
                    className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-purple-600 hover:bg-purple-500 text-white font-medium rounded-xl text-sm transition"
                  >
                    <span>Manage in Admin Panel</span>
                  </Link>
                </div>
              )}

              {/* BUYER / RENTER ACTIONS (Wishlist, Inquiry, Appointment) */}
              {isBuyerOrRenter && (
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-400">
                    Interested in this property?
                  </h3>

                  {/* Add to Wishlist Button */}
                  <button
                    type="button"
                    onClick={() => toggleWishlist(property)}
                    className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold transition cursor-pointer shadow-sm border ${
                      isInWishlist(property._id)
                        ? 'bg-rose-950/60 border-rose-700 text-rose-300 hover:bg-rose-900/60'
                        : 'bg-slate-950 hover:bg-rose-950/30 text-rose-300 border-slate-800 hover:border-rose-900'
                    }`}
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        isInWishlist(property._id)
                          ? 'text-rose-500 fill-rose-500'
                          : 'text-rose-400'
                      }`}
                    />
                    <span>
                      {isInWishlist(property._id)
                        ? 'Saved in Wishlist'
                        : 'Add to Wishlist'}
                    </span>
                  </button>

                  {/* Send Inquiry Button */}
                  <button
                    type="button"
                    onClick={() => setIsInquiryModalOpen(true)}
                    className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-semibold transition cursor-pointer shadow-lg shadow-blue-900/20"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Send Inquiry</span>
                  </button>

                  {/* Request Appointment Button */}
                  <button
                    type="button"
                    onClick={() => setIsAppointmentModalOpen(true)}
                    className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-slate-800 hover:bg-slate-700 text-gray-100 rounded-xl text-sm font-semibold transition cursor-pointer border border-slate-700"
                  >
                    <CalendarClock className="w-4 h-4 text-blue-400" />
                    <span>Schedule Appointment</span>
                  </button>
                </div>
              )}

              {/* UNAUTHENTICATED GUEST USER ACTIONS */}
              {!user && (
                <div className="p-4 bg-blue-950/30 border border-blue-800/50 rounded-xl space-y-3 text-center">
                  <p className="text-xs text-blue-300 leading-relaxed">
                    Sign in to contact the property owner, save this listing to your wishlist, or schedule a tour.
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      to="/login"
                      className="py-2 px-3 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold text-center transition"
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/register"
                      className="py-2 px-3 bg-slate-800 hover:bg-slate-700 text-gray-200 rounded-lg text-xs font-semibold text-center transition border border-slate-700"
                    >
                      Sign Up
                    </Link>
                  </div>
                </div>
              )}

              {/* OWNER CONTACT CARD */}
              <div className="pt-6 border-t border-slate-800 space-y-4">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                  <User className="w-4 h-4 text-blue-400" />
                  <span>Property Owner</span>
                </h3>

                {property.owner_id ? (
                  <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-4 space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold text-base">
                        {property.owner_id.name
                          ? property.owner_id.name.charAt(0).toUpperCase()
                          : 'O'}
                      </div>
                      <div>
                        <div className="font-semibold text-white text-sm">
                          {property.owner_id.name || 'Owner'}
                        </div>
                        <div className="text-xs text-gray-400">
                          Verified Owner
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-900 space-y-2 text-xs">
                      {property.owner_id.email && (
                        <a
                          href={`mailto:${property.owner_id.email}`}
                          className="flex items-center gap-2 text-gray-300 hover:text-blue-400 transition"
                        >
                          <Mail className="w-3.5 h-3.5 text-gray-500" />
                          <span className="truncate">{property.owner_id.email}</span>
                        </a>
                      )}

                      {property.owner_id.phone && (
                        <a
                          href={`tel:${property.owner_id.phone}`}
                          className="flex items-center gap-2 text-gray-300 hover:text-blue-400 transition"
                        >
                          <Phone className="w-3.5 h-3.5 text-gray-500" />
                          <span>{property.owner_id.phone}</span>
                        </a>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-gray-500">
                    Owner contact details are not available.
                  </p>
                )}

                {/* Safety Guarantee / Badge */}
                <div className="flex items-start gap-2 p-3 bg-slate-950/60 border border-slate-800/60 rounded-xl text-xs text-gray-400">
                  <ShieldCheck className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
                  <span>
                    Verified listing on EstateSphere. Direct owner connection without hidden commissions.
                  </span>
                </div>
              </div>

            </div>

          </div>

        </div>

        {/* INQUIRY MODAL */}
        <InquiryModal
          isOpen={isInquiryModalOpen}
          onClose={() => setIsInquiryModalOpen(false)}
          property={property}
        />

        {/* APPOINTMENT MODAL */}
        <AppointmentModal
          isOpen={isAppointmentModalOpen}
          onClose={() => setIsAppointmentModalOpen(false)}
          property={property}
        />

      </div>
    </div>
  );
};

export default PropertyDetails;
