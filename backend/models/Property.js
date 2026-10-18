import mongoose from 'mongoose';

const propertySchema = new mongoose.Schema(
  {
    // ============================================================
    // PROPERTY BASIC INFORMATION
    // ============================================================

    title: {
      type: String,
      required: [true, 'Property title is required'],
      trim: true,
    },

    description: {
      type: String,
      required: [true, 'Property description is required'],
      trim: true,
    },

    type: {
      type: String,
      enum: ['Residential', 'Commercial', 'Land', 'Apartment', 'Other'],
      required: [true, 'Property type is required'],
    },

    // ============================================================
    // BHK INFORMATION
    // ============================================================

    bhk_type: {
      type: String,
      enum: ['1BHK', '2BHK', '3BHK', '4BHK', '5BHK+'],
    },

    // ============================================================
    // FURNISHED STATUS
    // ============================================================

    furnished_status: {
      type: String,
      enum: ['Furnished', 'Semi-Furnished', 'Unfurnished'],
      default: 'Unfurnished',
    },

    // ============================================================
    // PRICE
    // ============================================================

    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: 0,
    },

    // ============================================================
    // LOCATION
    // ============================================================

    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true,
    },

    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },

    // ============================================================
    // PROPERTY AREA
    // ============================================================

    area_sqft: {
      type: Number,
      default: 0,
      min: 0,
    },

    // ============================================================
    // AMENITIES
    // ============================================================

    amenities: [
      {
        type: String,
        trim: true,
      },
    ],

    // ============================================================
    // PROPERTY IMAGES
    // ============================================================

    image_urls: [
      {
        type: String,
        required: true,
      },
    ],

    // ============================================================
    // PROPERTY OWNER
    // ============================================================

    owner_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // ============================================================
    // PROPERTY STATUS
    // ============================================================

    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'sold', 'rented'],
      default: 'pending',
    },

    // ============================================================
    // PROPERTY VIEWS
    // ============================================================

    views: {
      type: Number,
      default: 0,
      min: 0,
    },
  },

  // Automatically adds:
  // createdAt
  // updatedAt
  {
    timestamps: true,
  }
);

export default mongoose.model('Property', propertySchema);