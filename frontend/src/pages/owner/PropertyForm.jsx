import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  MapPin,
  IndianRupee,
  BedDouble,
  Home as HomeIcon,
  Maximize2,
  Upload,
  X,
  Plus,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sparkles,
  Image as ImageIcon,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  createProperty,
  getPropertyById,
  updateProperty,
} from '../../api/services';

const PROPERTY_TYPES = [
  'Residential',
  'Commercial',
  'Land',
  'Apartment',
  'Other',
];

const BHK_TYPES = ['1BHK', '2BHK', '3BHK', '4BHK', '5BHK+'];

const FURNISHED_STATUSES = ['Furnished', 'Semi-Furnished', 'Unfurnished'];

const POPULAR_AMENITIES = [
  'Parking',
  '24/7 Security',
  'Power Backup',
  'Lift / Elevator',
  'Swimming Pool',
  'Gym',
  'Clubhouse',
  'Garden',
  'Water Supply',
  'CCTV Surveillance',
  'Balcony',
  'Gas Pipeline',
];

const PropertyForm = ({ mode = 'create' }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'Apartment',
    bhk_type: '2BHK',
    furnished_status: 'Unfurnished',
    price: '',
    address: '',
    city: '',
    area_sqft: '',
  });

  const [amenities, setAmenities] = useState([]);
  const [customAmenity, setCustomAmenity] = useState('');
  const [imageFiles, setImageFiles] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);

  const [loading, setLoading] = useState(mode === 'edit');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // If in Edit mode, fetch the existing property details
  useEffect(() => {
    if (mode === 'edit' && id) {
      const fetchProperty = async () => {
        try {
          setLoading(true);
          setError('');
          const res = await getPropertyById(id);
          const prop = res.data;

          // Verify ownership
          const propOwnerId = prop.owner_id?._id || prop.owner_id;
          if (propOwnerId !== user?._id && user?.role !== 'Admin') {
            setError('You are not authorized to edit this property listing.');
            return;
          }

          setFormData({
            title: prop.title || '',
            description: prop.description || '',
            type: prop.type || 'Apartment',
            bhk_type: prop.bhk_type || '2BHK',
            furnished_status: prop.furnished_status || 'Unfurnished',
            price: prop.price?.toString() || '',
            address: prop.address || '',
            city: prop.city || '',
            area_sqft: prop.area_sqft?.toString() || '',
          });

          setAmenities(Array.isArray(prop.amenities) ? prop.amenities : []);
          setExistingImages(prop.image_urls || []);
        } catch (err) {
          setError(
            err.response?.data?.message || 'Failed to load property details.'
          );
        } finally {
          setLoading(false);
        }
      };

      fetchProperty();
    }
  }, [mode, id, user]);

  // Clean up object URLs on unmount
  useEffect(() => {
    return () => {
      previewUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [previewUrls]);

  // Handle standard input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Toggle amenity selection
  const toggleAmenity = (amenityName) => {
    if (amenities.includes(amenityName)) {
      setAmenities(amenities.filter((a) => a !== amenityName));
    } else {
      setAmenities([...amenities, amenityName]);
    }
  };

  // Add custom amenity
  const handleAddCustomAmenity = (e) => {
    e.preventDefault();
    const trimmed = customAmenity.trim();
    if (trimmed && !amenities.includes(trimmed)) {
      setAmenities([...amenities, trimmed]);
      setCustomAmenity('');
    }
  };

  // Handle image files selection
  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    const totalAllowed = 5 - (mode === 'edit' ? existingImages.length : 0);
    const availableSlots = totalAllowed - imageFiles.length;

    if (availableSlots <= 0) {
      setError(`Maximum limit of 5 images reached.`);
      return;
    }

    const selectedFiles = files.slice(0, availableSlots);
    const newFiles = [...imageFiles, ...selectedFiles];
    setImageFiles(newFiles);

    // Create previews
    const newPreviews = selectedFiles.map((f) => URL.createObjectURL(f));
    setPreviewUrls((prev) => [...prev, ...newPreviews]);
  };

  // Remove a newly added image file
  const removeImageFile = (index) => {
    URL.revokeObjectURL(previewUrls[index]);
    setImageFiles(imageFiles.filter((_, i) => i !== index));
    setPreviewUrls(previewUrls.filter((_, i) => i !== index));
  };

  // Submit property (Multipart Form Data)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validations
    if (!formData.title.trim()) {
      setError('Please provide a property title.');
      return;
    }
    if (!formData.description.trim()) {
      setError('Please provide a property description.');
      return;
    }
    if (!formData.price || Number(formData.price) <= 0) {
      setError('Please enter a valid property price.');
      return;
    }
    if (!formData.city.trim() || !formData.address.trim()) {
      setError('City and address are required.');
      return;
    }

    if (mode === 'create' && imageFiles.length === 0) {
      setError('Please upload at least 1 image for your property listing.');
      return;
    }

    try {
      setSubmitting(true);

      const data = new FormData();
      data.append('title', formData.title.trim());
      data.append('description', formData.description.trim());
      data.append('type', formData.type);
      if (formData.bhk_type) data.append('bhk_type', formData.bhk_type);
      data.append('furnished_status', formData.furnished_status);
      data.append('price', Number(formData.price));
      data.append('address', formData.address.trim());
      data.append('city', formData.city.trim());
      if (formData.area_sqft) {
        data.append('area_sqft', Number(formData.area_sqft));
      }

      // Backend expects amenities as JSON or array
      data.append('amenities', JSON.stringify(amenities));

      // Append image files to 'images' array field expected by backend multer
      imageFiles.forEach((file) => {
        data.append('images', file);
      });

      if (mode === 'create') {
        await createProperty(data);
      } else {
        await updateProperty(id, data);
      }

      setSuccess(true);
      setTimeout(() => {
        navigate('/owner/properties');
      }, 1500);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to submit property listing. Please verify your information.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-slate-950 flex flex-col items-center justify-center px-4">
        <Loader2 className="w-10 h-10 text-emerald-500 animate-spin mb-4" />
        <p className="text-gray-400 text-sm">Loading property information...</p>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-950 px-4 py-8 sm:px-6 lg:px-8 text-gray-100">
      <div className="max-w-4xl mx-auto space-y-6">

        {/* ======================================================
            HEADER & BACK BUTTON
            ====================================================== */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <Link
            to="/owner/properties"
            className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to My Properties</span>
          </Link>

          <span className="text-xs bg-slate-900 border border-slate-800 px-3 py-1 rounded-full text-emerald-400 font-semibold">
            {mode === 'create' ? 'New Listing' : 'Edit Listing'}
          </span>
        </div>

        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            {mode === 'create'
              ? 'List a New Property'
              : `Edit "${formData.title || 'Property'}"`}
          </h1>
          <p className="text-sm text-gray-400">
            {mode === 'create'
              ? 'Provide comprehensive property details and photos. New listings are submitted for admin approval.'
              : 'Update your listing details. Note that changing price notifies interested wishlist buyers automatically.'}
          </p>
        </div>

        {/* SUCCESS NOTIFICATION */}
        {success && (
          <div className="flex items-center gap-3 p-4 bg-emerald-950/60 border border-emerald-800 text-emerald-300 rounded-xl text-sm animate-in fade-in">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
            <span>
              {mode === 'create'
                ? 'Property created successfully! Redirecting to your inventory...'
                : 'Property updated successfully! Redirecting...'}
            </span>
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
            PROPERTY FORM
            ====================================================== */}
        <form
          onSubmit={handleSubmit}
          className="space-y-8 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl"
        >
          {/* SECTION 1: BASIC INFORMATION */}
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-2">
              <Building2 className="w-5 h-5 text-blue-400" />
              <span>General Information</span>
            </h2>

            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Property Title <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                name="title"
                required
                placeholder="e.g. Luxurious 3BHK Apartment with Sea View"
                value={formData.title}
                onChange={handleChange}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-4 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 text-sm"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Description <span className="text-rose-400">*</span>
              </label>
              <textarea
                name="description"
                required
                rows={4}
                placeholder="Describe your property, highlighting key amenities, connectivity, ventilation, and neighbourhood benefits..."
                value={formData.description}
                onChange={handleChange}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-4 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 text-sm"
              />
            </div>

            {/* Type, BHK, Furnished Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Type */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Property Type <span className="text-rose-400">*</span>
                </label>
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3 text-white focus:outline-none focus:border-blue-500 text-sm"
                >
                  {PROPERTY_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              {/* BHK */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  BHK Configuration
                </label>
                <select
                  name="bhk_type"
                  value={formData.bhk_type}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3 text-white focus:outline-none focus:border-blue-500 text-sm"
                >
                  {BHK_TYPES.map((bhk) => (
                    <option key={bhk} value={bhk}>
                      {bhk}
                    </option>
                  ))}
                </select>
              </div>

              {/* Furnished */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Furnishing Status
                </label>
                <select
                  name="furnished_status"
                  value={formData.furnished_status}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3 text-white focus:outline-none focus:border-blue-500 text-sm"
                >
                  {FURNISHED_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* SECTION 2: PRICING & LOCATION */}
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-2">
              <IndianRupee className="w-5 h-5 text-emerald-400" />
              <span>Pricing & Location</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Price */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Expected Price (₹) <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <IndianRupee className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input
                    type="number"
                    name="price"
                    required
                    min="1"
                    placeholder="e.g. 7500000"
                    value={formData.price}
                    onChange={handleChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 text-sm"
                  />
                </div>
              </div>

              {/* Area Sqft */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Carpet / Super Area (Sq.Ft)
                </label>
                <div className="relative">
                  <Maximize2 className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input
                    type="number"
                    name="area_sqft"
                    min="1"
                    placeholder="e.g. 1250"
                    value={formData.area_sqft}
                    onChange={handleChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* City */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  City <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input
                    type="text"
                    name="city"
                    required
                    placeholder="e.g. Mumbai, Pune, Bangalore"
                    value={formData.city}
                    onChange={handleChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 text-sm"
                  />
                </div>
              </div>

              {/* Full Address */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Full Address <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  name="address"
                  required
                  placeholder="e.g. Flat 402, Sunset Heights, Bandra West"
                  value={formData.address}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-4 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 text-sm"
                />
              </div>
            </div>
          </div>

          {/* SECTION 3: AMENITIES */}
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-2">
              <Sparkles className="w-5 h-5 text-indigo-400" />
              <span>Amenities & Highlights</span>
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
              {POPULAR_AMENITIES.map((amenity) => {
                const selected = amenities.includes(amenity);
                return (
                  <button
                    key={amenity}
                    type="button"
                    onClick={() => toggleAmenity(amenity)}
                    className={`py-2 px-3 rounded-xl border text-xs font-medium text-left transition flex items-center justify-between cursor-pointer ${
                      selected
                        ? 'bg-blue-600/20 border-blue-500 text-blue-300 font-semibold'
                        : 'bg-slate-950 border-slate-800 text-gray-400 hover:border-slate-700'
                    }`}
                  >
                    <span>{amenity}</span>
                    {selected && <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" />}
                  </button>
                );
              })}
            </div>

            {/* Custom Amenity Adder */}
            <div className="flex items-center gap-2 pt-2">
              <input
                type="text"
                placeholder="Add custom amenity (e.g. EV Charger, Solar Panel)..."
                value={customAmenity}
                onChange={(e) => setCustomAmenity(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustomAmenity(e);
                  }
                }}
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
              />
              <button
                type="button"
                onClick={handleAddCustomAmenity}
                className="py-2 px-4 bg-slate-800 hover:bg-slate-700 text-gray-200 rounded-xl text-xs font-medium transition cursor-pointer"
              >
                Add
              </button>
            </div>
          </div>

          {/* SECTION 4: PROPERTY PHOTOS (Cloudinary Upload) */}
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-2">
              <ImageIcon className="w-5 h-5 text-purple-400" />
              <span>Property Photos (Max 5)</span>
            </h2>

            {/* Existing images (in Edit mode) */}
            {existingImages.length > 0 && (
              <div>
                <span className="text-xs text-gray-400 block mb-2">
                  Existing Photos:
                </span>
                <div className="flex flex-wrap gap-3">
                  {existingImages.map((url, idx) => (
                    <div
                      key={idx}
                      className="relative w-24 h-24 rounded-xl overflow-hidden border border-slate-800"
                    >
                      <img
                        src={url}
                        alt={`Existing ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* New Previews */}
            {previewUrls.length > 0 && (
              <div>
                <span className="text-xs text-gray-400 block mb-2">
                  New Photos to Upload:
                </span>
                <div className="flex flex-wrap gap-3">
                  {previewUrls.map((url, idx) => (
                    <div
                      key={idx}
                      className="relative w-24 h-24 rounded-xl overflow-hidden border border-blue-500/50"
                    >
                      <img
                        src={url}
                        alt={`New preview ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removeImageFile(idx)}
                        className="absolute top-1 right-1 p-1 rounded-full bg-slate-950/80 text-rose-400 hover:text-white"
                        title="Remove photo"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Upload Area */}
            {imageFiles.length + existingImages.length < 5 && (
              <label className="border-2 border-dashed border-slate-800 hover:border-slate-700 rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition bg-slate-950/50">
                <Upload className="w-8 h-8 text-blue-400 mb-2" />
                <span className="text-sm font-semibold text-white">
                  Click to select photo files
                </span>
                <span className="text-xs text-gray-500 mt-1">
                  Supported formats: JPG, PNG, WEBP (Up to 5 images total)
                </span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {/* SUBMIT BUTTON */}
          <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
            <Link
              to="/owner/properties"
              className="py-3 px-5 bg-slate-800 hover:bg-slate-700 text-gray-300 rounded-xl text-sm font-medium transition"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={submitting}
              className="py-3 px-8 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl text-sm transition flex items-center gap-2 disabled:opacity-50 cursor-pointer shadow-lg shadow-emerald-900/30"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Uploading & Saving...</span>
                </>
              ) : (
                <span>
                  {mode === 'create'
                    ? 'Publish Property Listing'
                    : 'Update Property Listing'}
                </span>
              )}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};

export default PropertyForm;
