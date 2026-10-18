import Property from '../models/Property.js';
import Wishlist from '../models/Wishlist.js';

import createNotification from '../utils/notificationService.js';

// ============================================================
// CREATE PROPERTY
// ============================================================

// @route   POST /api/properties
// @access  Private (Owner / Admin)

export const createProperty = async (req, res) => {
  try {
    const {
      title,
      description,
      type,
      bhk_type,
      furnished_status,
      price,
      address,
      city,
      area_sqft,
      amenities,
    } = req.body;

    // --------------------------------------------------------
    // Get uploaded image URLs from Cloudinary
    // --------------------------------------------------------

    const image_urls =
      req.files && req.files.length > 0
        ? req.files.map((file) => file.path)
        : [];

    // --------------------------------------------------------
    // Fallback: image URLs can also be sent directly
    // --------------------------------------------------------

    if (image_urls.length === 0 && req.body.image_urls) {
      if (Array.isArray(req.body.image_urls)) {
        image_urls.push(...req.body.image_urls);
      } else {
        image_urls.push(req.body.image_urls);
      }
    }

    // --------------------------------------------------------
    // Parse amenities
    // --------------------------------------------------------

    let parsedAmenities = amenities;

    if (typeof amenities === 'string') {
      try {
        parsedAmenities = JSON.parse(amenities);
      } catch {
        parsedAmenities = amenities
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean);
      }
    }

    // --------------------------------------------------------
    // Create property
    // --------------------------------------------------------

    const property = await Property.create({
      title,
      description,
      type,
      bhk_type,
      furnished_status,
      price: Number(price),
      address,
      city,
      area_sqft: area_sqft ? Number(area_sqft) : 0,
      amenities: parsedAmenities || [],
      image_urls,

      // Property belongs to logged-in user
      owner_id: req.user._id,

      // New properties require admin approval
      status: 'pending',
    });

    res.status(201).json({
      message: 'Property listing created successfully',
      property,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message || 'Failed to create property',
    });
  }
};

// ============================================================
// GET ALL PROPERTIES
// Search + Filter
// ============================================================

// @route   GET /api/properties
// @access  Public

export const getProperties = async (req, res) => {
  try {
    const {
      city,
      type,
      bhk_type,
      furnished_status,
      minPrice,
      maxPrice,
      status,
    } = req.query;

    let query = {};

    // --------------------------------------------------------
    // Public users should normally see approved properties
    // --------------------------------------------------------

    if (status) {
      query.status = status;
    } else {
      query.status = 'approved';
    }

    // --------------------------------------------------------
    // City search
    // --------------------------------------------------------

    if (city) {
      query.city = {
        $regex: city,
        $options: 'i',
      };
    }

    // --------------------------------------------------------
    // Property type filter
    // --------------------------------------------------------

    if (type) {
      query.type = type;
    }

    // --------------------------------------------------------
    // BHK filter
    // --------------------------------------------------------

    if (bhk_type) {
      query.bhk_type = bhk_type;
    }

    // --------------------------------------------------------
    // Furnished status filter
    // --------------------------------------------------------

    if (furnished_status) {
      query.furnished_status = furnished_status;
    }

    // --------------------------------------------------------
    // Price range filter
    // --------------------------------------------------------

    if (minPrice || maxPrice) {
      query.price = {};

      if (minPrice) {
        query.price.$gte = Number(minPrice);
      }

      if (maxPrice) {
        query.price.$lte = Number(maxPrice);
      }
    }

    // --------------------------------------------------------
    // Get properties
    // --------------------------------------------------------

    const properties = await Property.find(query)
      .populate('owner_id', 'name email phone')
      .sort({ createdAt: -1 });

    res.status(200).json(properties);
  } catch (error) {
    res.status(500).json({
      message: error.message || 'Server error',
    });
  }
};

// ============================================================
// GET SINGLE PROPERTY
// ============================================================

// @route   GET /api/properties/:id
// @access  Public

export const getPropertyById = async (req, res) => {
  try {
    const property = await Property.findByIdAndUpdate(
      req.params.id,
      {
        $inc: {
          views: 1,
        },
      },
      {
        new: true,
      }
    ).populate('owner_id', 'name email phone');

    if (!property) {
      return res.status(404).json({
        message: 'Property not found',
      });
    }

    res.status(200).json(property);
  } catch (error) {
    res.status(400).json({
      message: 'Invalid property ID',
    });
  }
};

// ============================================================
// UPDATE PROPERTY
// ============================================================

// @route   PUT /api/properties/:id
// @access  Private (Owner / Admin)

export const updateProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({
        message: 'Property not found',
      });
    }

    // --------------------------------------------------------
    // Check ownership
    // --------------------------------------------------------

    const isOwner =
      property.owner_id.toString() === req.user._id.toString();

    const isAdmin = req.user.role === 'Admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        message: 'Not authorized to update this listing',
      });
    }

    // --------------------------------------------------------
    // Store old price before updating
    // --------------------------------------------------------

    const oldPrice = property.price;

    // --------------------------------------------------------
    // Update allowed property fields only
    // --------------------------------------------------------

    const allowedFields = [
      'title',
      'description',
      'type',
      'bhk_type',
      'furnished_status',
      'price',
      'address',
      'city',
      'area_sqft',
      'amenities',
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        property[field] = req.body[field];
      }
    });

    // --------------------------------------------------------
    // Parse amenities if required
    // --------------------------------------------------------

    if (typeof property.amenities === 'string') {
      try {
        property.amenities = JSON.parse(property.amenities);
      } catch {
        property.amenities = property.amenities
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean);
      }
    }

    // --------------------------------------------------------
    // Convert numeric values
    // --------------------------------------------------------

    if (req.body.price !== undefined) {
      property.price = Number(req.body.price);
    }

    if (req.body.area_sqft !== undefined) {
      property.area_sqft = Number(req.body.area_sqft);
    }

    // --------------------------------------------------------
    // Add newly uploaded images
    // --------------------------------------------------------

    if (req.files && req.files.length > 0) {
      const newUrls = req.files.map((file) => file.path);

      property.image_urls.push(...newUrls);
    }

    // --------------------------------------------------------
    // Check whether price was reduced
    // --------------------------------------------------------

    const isPriceDropped =
      req.body.price !== undefined &&
      Number(req.body.price) < oldPrice;

    // --------------------------------------------------------
    // Save updated property
    // --------------------------------------------------------

    const updatedProperty = await property.save();

    // ========================================================
    // PRICE DROP NOTIFICATION
    // ========================================================

    if (isPriceDropped) {
      // Find users who have this property in their wishlist
      const wishlists = await Wishlist.find({
        properties: property._id,
      }).populate('user_id', 'name email');

      const newPrice = property.price;

      // Send notification to every wishlist user
      for (const wishlist of wishlists) {
        if (!wishlist.user_id) {
          continue;
        }

        await createNotification({
          userId: wishlist.user_id._id,
          email: wishlist.user_id.email,
          type: 'price_drop',
          title: 'Property Price Dropped',
          message: `Good news! The price of "${property.title}" has dropped from ₹${oldPrice.toLocaleString('en-IN')} to ₹${newPrice.toLocaleString('en-IN')}.`,
          relatedPropertyId: property._id,
        });
      }
    }

    res.status(200).json({
      message: 'Property updated successfully',
      property: updatedProperty,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message || 'Update failed',
    });
  }
};

// ============================================================
// DELETE PROPERTY
// ============================================================

// @route   DELETE /api/properties/:id
// @access  Private (Owner / Admin)

export const deleteProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({
        message: 'Property not found',
      });
    }

    // --------------------------------------------------------
    // Check ownership
    // --------------------------------------------------------

    const isOwner =
      property.owner_id.toString() === req.user._id.toString();

    const isAdmin = req.user.role === 'Admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        message: 'Not authorized to delete this listing',
      });
    }

    // --------------------------------------------------------
    // Delete property
    // --------------------------------------------------------

    await Property.findByIdAndDelete(req.params.id);

    res.status(200).json({
      message: 'Property deleted successfully',
    });
  } catch (error) {
    res.status(400).json({
      message: error.message || 'Deletion failed',
    });
  }
};