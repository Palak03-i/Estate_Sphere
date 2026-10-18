import express from 'express';

import {
  createInquiry,
  getBuyerInquiries,
  getOwnerInquiries,
  getInquiryById,
  respondToInquiry,
  closeInquiry,
} from '../controllers/inquiryController.js';

import {
  protect,
  authorize,
} from '../middleware/authMiddleware.js';

const router = express.Router();

// ============================================================
// BUYER + RENTER
// ============================================================

// Create inquiry
// Buyer and Renter can send inquiries
router.post(
  '/',
  protect,
  authorize('Buyer', 'Renter'),
  createInquiry
);

// Get logged-in Buyer's / Renter's inquiries
router.get(
  '/buyer',
  protect,
  authorize('Buyer', 'Renter'),
  getBuyerInquiries
);

// ============================================================
// OWNER
// ============================================================

// Get inquiries received by owner
router.get(
  '/owner',
  protect,
  authorize('Owner'),
  getOwnerInquiries
);

// Respond to inquiry
router.put(
  '/:id/respond',
  protect,
  authorize('Owner'),
  respondToInquiry
);

// ============================================================
// BUYER + RENTER + OWNER
// ============================================================

// Get single inquiry
router.get(
  '/:id',
  protect,
  authorize('Buyer', 'Renter', 'Owner'),
  getInquiryById
);

// Close inquiry
// Buyer, Renter, or Owner can close the inquiry
router.put(
  '/:id/close',
  protect,
  authorize('Buyer', 'Renter', 'Owner'),
  closeInquiry
);

export default router;