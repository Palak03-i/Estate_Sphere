import Wishlist from '../models/Wishlist.js';
import Property from '../models/Property.js';

// ============================================================
// GET USER WISHLIST
// ============================================================

export const getWishlist = async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({
      user_id: req.user._id,
    }).populate({
      path: 'properties',
      populate: {
        path: 'owner_id',
        select: 'name email phone',
      },
    });

    if (!wishlist) {
      return res.status(200).json({
        user_id: req.user._id,
        properties: [],
      });
    }

    res.status(200).json(wishlist);
  } catch (error) {
    res.status(500).json({
      message: error.message || 'Failed to get wishlist',
    });
  }
};

// ============================================================
// ADD PROPERTY TO WISHLIST
// ============================================================

export const addToWishlist = async (req, res) => {
  try {
    const { propertyId } = req.params;

    // Check whether property exists
    const property = await Property.findById(propertyId);

    if (!property) {
      return res.status(404).json({
        message: 'Property not found',
      });
    }

    // Find user's wishlist
    let wishlist = await Wishlist.findOne({
      user_id: req.user._id,
    });

    // Create wishlist if it doesn't exist
    if (!wishlist) {
      wishlist = await Wishlist.create({
        user_id: req.user._id,
        properties: [propertyId],
      });

      return res.status(201).json({
        message: 'Property added to wishlist',
        wishlist,
      });
    }

    // Check if property already exists
    const alreadyAdded = wishlist.properties.some(
      (id) => id.toString() === propertyId
    );

    if (alreadyAdded) {
      return res.status(400).json({
        message: 'Property is already in your wishlist',
      });
    }

    // Add property
    wishlist.properties.push(propertyId);

    await wishlist.save();

    res.status(200).json({
      message: 'Property added to wishlist',
      wishlist,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message || 'Failed to add property to wishlist',
    });
  }
};

// ============================================================
// REMOVE PROPERTY FROM WISHLIST
// ============================================================

export const removeFromWishlist = async (req, res) => {
  try {
    const { propertyId } = req.params;

    const wishlist = await Wishlist.findOne({
      user_id: req.user._id,
    });

    if (!wishlist) {
      return res.status(404).json({
        message: 'Wishlist not found',
      });
    }

    const propertyExists = wishlist.properties.some(
      (id) => id.toString() === propertyId
    );

    if (!propertyExists) {
      return res.status(404).json({
        message: 'Property is not in your wishlist',
      });
    }

    wishlist.properties = wishlist.properties.filter(
      (id) => id.toString() !== propertyId
    );

    await wishlist.save();

    res.status(200).json({
      message: 'Property removed from wishlist',
      wishlist,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message || 'Failed to remove property from wishlist',
    });
  }
};