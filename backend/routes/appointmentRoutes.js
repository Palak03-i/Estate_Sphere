import express from 'express';

import {
  createAppointment,
  getRequesterAppointments,
  getOwnerAppointments,
  getAppointmentById,
  confirmAppointment,
  cancelAppointment,
  completeAppointment,
} from '../controllers/appointmentController.js';

import {
  protect,
  authorize,
} from '../middleware/authMiddleware.js';

const router = express.Router();

// ============================================================
// BUYER + RENTER
// ============================================================

// Create appointment request
router.post(
  '/',
  protect,
  authorize('Buyer', 'Renter'),
  createAppointment
);

// Get logged-in Buyer's / Renter's appointments
router.get(
  '/requester',
  protect,
  authorize('Buyer', 'Renter'),
  getRequesterAppointments
);

// ============================================================
// OWNER
// ============================================================

// Get appointment requests received by owner
router.get(
  '/owner',
  protect,
  authorize('Owner'),
  getOwnerAppointments
);

// Confirm appointment
router.put(
  '/:id/confirm',
  protect,
  authorize('Owner'),
  confirmAppointment
);

// Complete appointment
router.put(
  '/:id/complete',
  protect,
  authorize('Owner'),
  completeAppointment
);

// ============================================================
// BUYER + RENTER + OWNER
// ============================================================

// Get single appointment
router.get(
  '/:id',
  protect,
  authorize('Buyer', 'Renter', 'Owner'),
  getAppointmentById
);

// Cancel appointment
router.put(
  '/:id/cancel',
  protect,
  authorize('Buyer', 'Renter', 'Owner'),
  cancelAppointment
);

export default router;