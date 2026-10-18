import User from '../models/User.js';
import Property from '../models/Property.js';
import Inquiry from '../models/Inquiry.js';
import Appointment from '../models/Appointment.js';

import createNotification from '../utils/notificationService.js';

// ============================================================
// GET ADMIN STATS
// ============================================================
export const getAdminStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();

    const totalProperties = await Property.countDocuments();

    const pendingProperties = await Property.countDocuments({
      status: 'pending',
    });

    const approvedProperties = await Property.countDocuments({
      status: 'approved',
    });

    const rejectedProperties = await Property.countDocuments({
      status: 'rejected',
    });

    const soldProperties = await Property.countDocuments({
      status: 'sold',
    });

    const rentedProperties = await Property.countDocuments({
      status: 'rented',
    });

    const totalInquiries = await Inquiry.countDocuments();

    const pendingInquiries = await Inquiry.countDocuments({
      status: 'pending',
    });

    const respondedInquiries = await Inquiry.countDocuments({
      status: 'responded',
    });

    const closedInquiries = await Inquiry.countDocuments({
      status: 'closed',
    });

    const totalAppointments = await Appointment.countDocuments();

    const pendingAppointments = await Appointment.countDocuments({
      status: 'pending',
    });

    const confirmedAppointments = await Appointment.countDocuments({
      status: 'confirmed',
    });

    const cancelledAppointments = await Appointment.countDocuments({
      status: 'cancelled',
    });

    const completedAppointments = await Appointment.countDocuments({
      status: 'completed',
    });

    res.status(200).json({
      users: {
        total: totalUsers,
      },

      properties: {
        total: totalProperties,
        pending: pendingProperties,
        approved: approvedProperties,
        rejected: rejectedProperties,
        sold: soldProperties,
        rented: rentedProperties,
      },

      inquiries: {
        total: totalInquiries,
        pending: pendingInquiries,
        responded: respondedInquiries,
        closed: closedInquiries,
      },

      appointments: {
        total: totalAppointments,
        pending: pendingAppointments,
        confirmed: confirmedAppointments,
        cancelled: cancelledAppointments,
        completed: completedAppointments,
      },
    });
  } catch (error) {
    res.status(500).json({
      message:
        error.message || 'Failed to fetch admin stats',
    });
  }
};

// ============================================================
// GET ALL USERS
// ============================================================
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 });

    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({
      message:
        error.message || 'Failed to fetch users',
    });
  }
};

// ============================================================
// GET ALL PROPERTIES
// ============================================================
export const getAllProperties = async (req, res) => {
  try {
    const properties = await Property.find()
      .populate(
        'owner_id',
        'name email phone'
      )
      .sort({ createdAt: -1 });

    res.status(200).json(properties);
  } catch (error) {
    res.status(500).json({
      message:
        error.message || 'Failed to fetch properties',
    });
  }
};

// ============================================================
// UPDATE PROPERTY STATUS
// ============================================================
export const updatePropertyApproval = async (req, res) => {
  try {
    const { status } = req.body;

    if (
      ![
        'approved',
        'rejected',
        'pending',
        'sold',
        'rented',
      ].includes(status)
    ) {
      return res.status(400).json({
        message:
          "Invalid status. Allowed values: 'approved', 'rejected', 'pending', 'sold', 'rented'",
      });
    }

    const existingProperty = await Property.findById(
      req.params.id
    );

    if (!existingProperty) {
      return res.status(404).json({
        message: 'Property not found',
      });
    }

    const oldStatus = existingProperty.status;

    const property = await Property.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate(
      'owner_id',
      'name email phone'
    );

    if (!property) {
      return res.status(404).json({
        message: 'Property not found',
      });
    }

    // --------------------------------------------------------
    // PROPERTY APPROVED
    // --------------------------------------------------------
    if (
      status === 'approved' &&
      oldStatus !== 'approved'
    ) {
      await createNotification({
        userId: property.owner_id._id,
        email: property.owner_id.email,
        type: 'property_approved',
        title: 'Property Approved',
        message:
          `Congratulations! Your property "${property.title}" has been approved and is now visible to buyers and renters on EstateSphere.`,
        relatedPropertyId: property._id,
      });
    }

    // --------------------------------------------------------
    // PROPERTY REJECTED
    // --------------------------------------------------------
    if (
      status === 'rejected' &&
      oldStatus !== 'rejected'
    ) {
      await createNotification({
        userId: property.owner_id._id,
        email: property.owner_id.email,
        type: 'property_rejected',
        title: 'Property Rejected',
        message:
          `Your property "${property.title}" has been rejected by the administrator. Please review the property details and make the necessary changes.`,
        relatedPropertyId: property._id,
      });
    }

    // --------------------------------------------------------
    // PROPERTY SOLD
    // --------------------------------------------------------
    if (
      status === 'sold' &&
      oldStatus !== 'sold'
    ) {
      await createNotification({
        userId: property.owner_id._id,
        email: property.owner_id.email,
        type: 'property_sold',
        title: 'Property Sold',
        message:
          `Your property "${property.title}" has been marked as sold.`,
        relatedPropertyId: property._id,
      });
    }

    // --------------------------------------------------------
    // PROPERTY RENTED
    // --------------------------------------------------------
    if (
      status === 'rented' &&
      oldStatus !== 'rented'
    ) {
      await createNotification({
        userId: property.owner_id._id,
        email: property.owner_id.email,
        type: 'property_rented',
        title: 'Property Rented',
        message:
          `Your property "${property.title}" has been marked as rented.`,
        relatedPropertyId: property._id,
      });
    }

    // --------------------------------------------------------
    // PROPERTY AVAILABLE AGAIN
    // --------------------------------------------------------
    if (
      status === 'approved' &&
      (
        oldStatus === 'sold' ||
        oldStatus === 'rented'
      )
    ) {
      await createNotification({
        userId: property.owner_id._id,
        email: property.owner_id.email,
        type: 'property_available',
        title: 'Property Available',
        message:
          `Your property "${property.title}" is now available again on EstateSphere.`,
        relatedPropertyId: property._id,
      });
    }

    res.status(200).json({
      message:
        `Property listing status updated to ${status}`,
      property,
    });
  } catch (error) {
    res.status(400).json({
      message:
        error.message ||
        'Failed to update property status',
    });
  }
};

// ============================================================
// GET ALL INQUIRIES
// ============================================================
export const getAllInquiries = async (req, res) => {
  try {
    const inquiries = await Inquiry.find()
      .populate(
        'property_id',
        'title city price image_urls status'
      )
      .populate(
        'buyer_id',
        'name email phone role'
      )
      .populate(
        'owner_id',
        'name email phone role'
      )
      .sort({ createdAt: -1 });

    res.status(200).json(inquiries);
  } catch (error) {
    res.status(500).json({
      message:
        error.message || 'Failed to fetch inquiries',
    });
  }
};

// ============================================================
// GET ALL APPOINTMENTS
// ============================================================
export const getAllAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate(
        'property_id',
        'title city price image_urls status'
      )
      .populate(
        'requester_id',
        'name email phone role'
      )
      .populate(
        'owner_id',
        'name email phone role'
      )
      .sort({
        appointment_date: 1,
        appointment_time: 1,
      });

    res.status(200).json(appointments);
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        'Failed to fetch appointments',
    });
  }
};