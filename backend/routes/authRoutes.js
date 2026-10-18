import express from 'express';

import {
  registerUser,
  loginUser,
  verifyEmail,
  getUserProfile,
  updateUserProfile,
  deleteUser,
  forgotPassword,
  resetPassword,
} from '../controllers/authController.js';

import {
  protect,
  authorize,
} from '../middleware/authMiddleware.js';

const router = express.Router();

// ============================================================
// Public Authentication Routes
// ============================================================

// Register
router.post(
  '/register',
  registerUser
);

// Login
router.post(
  '/login',
  loginUser
);

// Verify Email
router.get(
  '/verify-email/:verificationToken',
  verifyEmail
);

// Forgot Password
router.post(
  '/forgot-password',
  forgotPassword
);

// Reset Password
router.put(
  '/reset-password/:resetToken',
  resetPassword
);

// ============================================================
// Protected User Profile Routes
// ============================================================

// Get logged-in user's profile
router.get(
  '/profile',
  protect,
  getUserProfile
);

// Update logged-in user's profile
router.put(
  '/profile',
  protect,
  updateUserProfile
);

// ============================================================
// Admin Route
// ============================================================

// Delete User
router.delete(
  '/:id',
  protect,
  authorize('Admin'),
  deleteUser
);

export default router;