import express from 'express';

import {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
} from '../controllers/wishlistController.js';

import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Get logged-in user's wishlist
router.get('/', protect, getWishlist);

// Add property to wishlist
router.post('/:propertyId', protect, addToWishlist);

// Remove property from wishlist
router.delete('/:propertyId', protect, removeFromWishlist);

export default router;