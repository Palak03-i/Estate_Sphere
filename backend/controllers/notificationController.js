import Notification from '../models/Notification.js';

// GET USER NOTIFICATIONS
export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      user_id: req.user._id,
    })
      .populate('related_property_id', 'title city price')
      .populate('related_inquiry_id', 'message status')
      .populate(
        'related_appointment_id',
        'appointment_date appointment_time status'
      )
      .sort({ createdAt: -1 });

    res.status(200).json(notifications);
  } catch (error) {
    res.status(500).json({
      message:
        error.message || 'Failed to get notifications',
    });
  }
};

// GET UNREAD NOTIFICATION COUNT
export const getUnreadNotificationCount = async (req, res) => {
  try {
    const count = await Notification.countDocuments({
      user_id: req.user._id,
      is_read: false,
    });

    res.status(200).json({
      unreadCount: count,
    });
  } catch (error) {
    res.status(500).json({
      message:
        error.message || 'Failed to get unread notification count',
    });
  }
};

// MARK ONE NOTIFICATION AS READ
export const markNotificationAsRead = async (req, res) => {
  try {
    const notification = await Notification.findById(
      req.params.id
    );

    if (!notification) {
      return res.status(404).json({
        message: 'Notification not found',
      });
    }

    if (
      notification.user_id.toString() !==
      req.user._id.toString()
    ) {
      return res.status(403).json({
        message:
          'Not authorized to update this notification',
      });
    }

    notification.is_read = true;

    await notification.save();

    res.status(200).json({
      message: 'Notification marked as read',
      notification,
    });
  } catch (error) {
    res.status(400).json({
      message:
        error.message || 'Failed to mark notification as read',
    });
  }
};

// MARK ALL NOTIFICATIONS AS READ
export const markAllNotificationsAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      {
        user_id: req.user._id,
        is_read: false,
      },
      {
        $set: {
          is_read: true,
        },
      }
    );

    res.status(200).json({
      message: 'All notifications marked as read',
    });
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        'Failed to mark all notifications as read',
    });
  }
};

// DELETE ONE NOTIFICATION
export const deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findById(
      req.params.id
    );

    if (!notification) {
      return res.status(404).json({
        message: 'Notification not found',
      });
    }

    if (
      notification.user_id.toString() !==
      req.user._id.toString()
    ) {
      return res.status(403).json({
        message:
          'Not authorized to delete this notification',
      });
    }

    await Notification.findByIdAndDelete(req.params.id);

    res.status(200).json({
      message: 'Notification deleted successfully',
    });
  } catch (error) {
    res.status(400).json({
      message:
        error.message || 'Failed to delete notification',
    });
  }
};