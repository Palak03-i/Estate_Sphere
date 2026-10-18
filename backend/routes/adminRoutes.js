import express from 'express';

import {
  getAdminStats,
  getAllUsers,
  getAllProperties,
  getAllInquiries,
  getAllAppointments,
  updatePropertyApproval,
} from '../controllers/adminController.js';

import {
  protect,
  authorizeRoles,
} from '../middleware/authMiddleware.js';

const router = express.Router();

// All admin routes are protected
router.use(
  protect,
  authorizeRoles('Admin')
);

// Admin Dashboard Statistics
router.get(
  '/stats',
  getAdminStats
);

// User Management
router.get(
  '/users',
  getAllUsers
);

// Property Management
router.get(
  '/properties',
  getAllProperties
);

// Property Approval / Status Management
router.put(
  '/properties/:id/status',
  updatePropertyApproval
);

// Inquiry Management
router.get(
  '/inquiries',
  getAllInquiries
);

// Appointment Management
router.get(
  '/appointments',
  getAllAppointments
);

export default router;