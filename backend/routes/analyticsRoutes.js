import express from 'express';

import {
  generateMonthlyAnalytics,
  getMonthlyAnalytics,
  getAllAnalytics,
} from '../controllers/analyticsController.js';

import {
  protect,
  authorizeRoles,
} from '../middleware/authMiddleware.js';

const router = express.Router();

// All analytics routes require Admin authentication
router.use(
  protect,
  authorizeRoles('Admin')
);

// Generate or update monthly analytics report
router.post(
  '/generate',
  generateMonthlyAnalytics
);

// Get analytics report for a specific month
router.get(
  '/:month/:year',
  getMonthlyAnalytics
);

// Get all monthly analytics reports
router.get(
  '/',
  getAllAnalytics
);

export default router;