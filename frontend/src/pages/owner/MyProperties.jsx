import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  PlusCircle,
  Search,
  Filter,
  Eye,
  Edit,
  Trash2,
  MapPin,
  IndianRupee,
  BedDouble,
  Home as HomeIcon,
  Calendar,
  Loader2,
  AlertCircle,
  CheckCircle2,
  X,
  AlertTriangle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getProperties, deleteProperty } from '../../api/services';

const ALL_STATUSES = ['pending', 'approved', 'rejected', 'sold', 'rented'];

const MyProperties = () => {
  const { user } = useAuth();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');

  // Deletion modal state
  const [propertyToDelete, setPropertyToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // Fetch all properties belonging to this owner
  const fetchOwnerProperties = async () => {
    try {
      setLoading(true);
      setError('');

      const responses = await Promise.all(
        ALL_STATUSES.map((status) =>
          getProperties({ status }).catch(() => ({ data: [] }))
        )
      );

      const allProps = [];
      const seenIds = new Set();

      responses.forEach((res) => {
        const list = Array.isArray(res.data)
          ? res.data
          : res.data?.properties || [];

        list.forEach((prop) => {
          if (prop && !seenIds.has(prop._id)) {
            const propOwnerId = prop.owner_id?._id || prop.owner_id;
            if (propOwnerId === user?._id) {
              seenIds.add(prop._id);
              allProps.push(prop);
            }
          }
        });
      });

      allProps.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setProperties(allProps);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to load your property listings.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?._id) {
      fetchOwnerProperties();
    }
  }, [user]);

  // Handle Delete Confirmation
  const handleDelete = async () => {
    if (!propertyToDelete) return;

    try {
      setDeleting(true);
      await deleteProperty(propertyToDelete._id);

      // Remove from local state without reloading
      setProperties((prev) =>
        prev.filter((p) => p._id !== propertyToDelete._id)
      );

      setSuccessMessage(
        `Property "${propertyToDelete.title}" was successfully deleted.`
      );
      setPropertyToDelete(null);

      setTimeout(() => setSuccessMessage(''), 4500);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to delete property listing.'
      );
      setPropertyToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  // Filter properties by status tab and search keyword
  const filteredProperties = properties.filter((p) => {
    const matchesStatus =
      selectedStatus === 'all' ? true : p.status === selectedStatus;
    const matchesSearch =
      p.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.address?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const formatPrice = (price) => {
    if (price === undefined || price === null) return 'N/A';
    return `₹${Number(price).toLocaleString('en-IN')}`;
  };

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
            HEADER & ACTIONS
            ====================================================== */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-800/80 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <Building2 className="w-3.5 h-3.5" />
              <span>Listing Inventory</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              My Properties
            </h1>
            <p className="mt-1 text-sm text-gray-400">
              Manage your real estate listings, update pricing, and monitor status changes.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/owner/properties/new"
              className="inline-flex items-center gap-2 py-3 px-5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl text-sm transition shadow-lg shadow-emerald-900/30 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add Property</span>
            </Link>
          </div>
        </div>

        {/* SUCCESS NOTIFICATION */}
        {successMessage && (
          <div className="flex items-center justify-between p-4 bg-emerald-950/40 border border-emerald-800/60 text-emerald-300 rounded-xl text-sm animate-in fade-in">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
              <span>{successMessage}</span>
            </div>
            <button
              onClick={() => setSuccessMessage('')}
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
              placeholder="Search by title, city or address..."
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
          <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {['all', 'approved', 'pending', 'rejected', 'sold', 'rented'].map(
              (status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setSelectedStatus(status)}
                  className={`text-xs px-3 py-2 rounded-xl font-medium capitalize transition cursor-pointer ${
                    selectedStatus === status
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
            PROPERTIES LIST / TABLE
            ====================================================== */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-10 h-10 text-emerald-500 animate-spin mb-4" />
            <p className="text-gray-400 text-sm">Loading your properties...</p>
          </div>
        ) : filteredProperties.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-16 text-center shadow-xl">
            <HomeIcon className="w-14 h-14 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">
              {searchTerm || selectedStatus !== 'all'
                ? 'No properties match your filters'
                : 'You have not added any properties yet'}
            </h3>
            <p className="text-sm text-gray-400 max-w-md mx-auto mb-6">
              {searchTerm || selectedStatus !== 'all'
                ? 'Try adjusting your search query or switching to a different status tab.'
                : 'Click the button below to publish your first property listing on EstateSphere.'}
            </p>
            {searchTerm || selectedStatus !== 'all' ? (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  setSelectedStatus('all');
                }}
                className="py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold"
              >
                Clear Filters
              </button>
            ) : (
              <Link
                to="/owner/properties/new"
                className="inline-flex items-center gap-2 py-3 px-6 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl text-sm transition shadow-lg shadow-emerald-900/30"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Create New Property</span>
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProperties.map((property) => (
              <div
                key={property._id}
                className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-lg flex flex-col justify-between hover:border-slate-700 transition"
              >
                {/* Image and Badges */}
                <div className="relative h-48 bg-slate-950">
                  {property.image_urls && property.image_urls.length > 0 ? (
                    <img
                      src={property.image_urls[0]}
                      alt={property.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-600">
                      <HomeIcon className="w-12 h-12" />
                    </div>
                  )}

                  {/* Status Badge */}
                  <span
                    className={`absolute top-3 left-3 text-xs font-bold px-2.5 py-1 rounded-md backdrop-blur-md border uppercase tracking-wider ${
                      property.status === 'approved'
                        ? 'bg-emerald-950/80 text-emerald-400 border-emerald-800'
                        : property.status === 'pending'
                        ? 'bg-amber-950/80 text-amber-400 border-amber-800'
                        : property.status === 'rejected'
                        ? 'bg-rose-950/80 text-rose-400 border-rose-800'
                        : property.status === 'sold'
                        ? 'bg-blue-950/80 text-blue-400 border-blue-800'
                        : 'bg-purple-950/80 text-purple-400 border-purple-800'
                    }`}
                  >
                    {property.status}
                  </span>

                  {/* Type Badge */}
                  {property.type && (
                    <span className="absolute top-3 right-3 bg-slate-950/80 border border-slate-700 text-gray-200 text-xs px-2 py-0.5 rounded">
                      {property.type}
                    </span>
                  )}

                  {/* Views counter */}
                  <span className="absolute bottom-3 right-3 bg-slate-950/80 backdrop-blur-md border border-slate-800 text-gray-300 text-xs px-2.5 py-1 rounded-full flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5 text-blue-400" />
                    <span>{property.views || 0}</span>
                  </span>
                </div>

                {/* Content */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center gap-1 text-2xl font-extrabold text-blue-400 mb-1">
                      <IndianRupee className="w-5 h-5" />
                      <span>{formatPrice(property.price).replace('₹', '')}</span>
                    </div>

                    <h3 className="text-lg font-bold text-white line-clamp-1">
                      {property.title}
                    </h3>

                    <div className="flex items-center gap-1.5 text-xs text-gray-400 mt-1">
                      <MapPin className="w-3.5 h-3.5 text-gray-500 flex-shrink-0" />
                      <span className="truncate">
                        {property.city}
                        {property.address ? `, ${property.address}` : ''}
                      </span>
                    </div>

                    {/* Specs Pills */}
                    <div className="flex flex-wrap gap-2 mt-3 text-xs text-gray-300">
                      {property.bhk_type && (
                        <span className="bg-slate-950 border border-slate-800 px-2.5 py-1 rounded-lg">
                          {property.bhk_type}
                        </span>
                      )}
                      {property.furnished_status && (
                        <span className="bg-slate-950 border border-slate-800 px-2.5 py-1 rounded-lg">
                          {property.furnished_status}
                        </span>
                      )}
                      {property.area_sqft > 0 && (
                        <span className="bg-slate-950 border border-slate-800 px-2.5 py-1 rounded-lg">
                          {property.area_sqft.toLocaleString('en-IN')} sq.ft
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Listed Date & Action Buttons */}
                  <div className="pt-4 border-t border-slate-800 space-y-3">
                    <div className="flex items-center justify-between text-xs text-gray-400">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>Listed: {formatDate(property.createdAt)}</span>
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <Link
                        to={`/properties/${property._id}`}
                        className="py-2 px-2 bg-slate-800 hover:bg-slate-700 text-gray-200 hover:text-white rounded-xl text-xs font-semibold text-center transition flex items-center justify-center gap-1"
                        title="View Public Details"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View</span>
                      </Link>

                      <Link
                        to={`/owner/properties/${property._id}/edit`}
                        className="py-2 px-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold text-center transition flex items-center justify-center gap-1"
                        title="Edit Property"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </Link>

                      <button
                        type="button"
                        onClick={() => setPropertyToDelete(property)}
                        className="py-2 px-2 bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 border border-rose-800 rounded-xl text-xs font-semibold text-center transition flex items-center justify-center gap-1 cursor-pointer"
                        title="Delete Property"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ======================================================
            DELETE CONFIRMATION MODAL
            ====================================================== */}
        {propertyToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in">
            <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4">
              <div className="flex items-center gap-3 text-rose-400">
                <div className="w-12 h-12 rounded-full bg-rose-950/70 border border-rose-800 flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Delete Listing?</h3>
                  <p className="text-xs text-gray-400">This action cannot be undone.</p>
                </div>
              </div>

              <p className="text-sm text-gray-300">
                Are you sure you want to permanently delete{' '}
                <strong className="text-white">"{propertyToDelete.title}"</strong>? All associated images and data will be removed.
              </p>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => setPropertyToDelete(null)}
                  className="py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-gray-200 rounded-xl text-sm font-semibold transition"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleDelete}
                  className="py-2.5 px-5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-sm font-semibold transition flex items-center gap-2 disabled:opacity-50 cursor-pointer shadow-lg shadow-rose-900/40"
                >
                  {deleting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Deleting...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-4 h-4" />
                      <span>Confirm Delete</span>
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

export default MyProperties;
