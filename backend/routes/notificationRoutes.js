import express from 'express';

import {
  getNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
} from '../controllers/notificationController.js';

import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// GET ALL NOTIFICATIONS
router.get(
  '/',
  protect,
  getNotifications
);

// GET UNREAD NOTIFICATION COUNT
router.get(
  '/unread-count',
  protect,
  getUnreadNotificationCount
);

// MARK ALL AS READ
router.put(
  '/read-all',
  protect,
  markAllNotificationsAsRead
);

// MARK ONE AS READ
router.put(
  '/:id/read',
  protect,
  markNotificationAsRead
);

// DELETE ONE
router.delete(
  '/:id',
  protect,
  deleteNotification
);

export default router;