import express from 'express';

import {
  createProperty,
  getProperties,
  getPropertyById,
  updateProperty,
  deleteProperty,
} from '../controllers/propertyController.js';

import {
  protect,
  authorize,
} from '../middleware/authMiddleware.js';

import { upload } from '../config/cloudinary.js';

const router = express.Router();

// ============================================================
// PUBLIC ROUTES
// ============================================================

// Get all approved properties
// Supports search and filters:
// city
// type
// bhk_type
// furnished_status
// minPrice
// maxPrice

router
  .route('/')
  .get(getProperties);


// ============================================================
// OWNER / ADMIN ROUTES
// ============================================================

// Create new property
// Upload up to 5 images to Cloudinary

router
  .route('/')
  .post(
    protect,
    authorize('Owner', 'Admin'),
    upload.array('images', 5),
    createProperty
  );


// ============================================================
// PROPERTY DETAILS
// ============================================================

// Anyone can view a property
router
  .route('/:id')
  .get(getPropertyById)

  // Owner/Admin can update property
  .put(
    protect,
    authorize('Owner', 'Admin'),
    upload.array('images', 5),
    updateProperty
  )

  // Owner/Admin can delete property
  .delete(
    protect,
    authorize('Owner', 'Admin'),
    deleteProperty
  );

export default router;