import Analytics from '../models/Analytics.js';
import Property from '../models/Property.js';
import Inquiry from '../models/Inquiry.js';
import Appointment from '../models/Appointment.js';

// ============================================================
// GENERATE MONTHLY ANALYTICS REPORT
// ============================================================
export const generateMonthlyAnalytics = async (req, res) => {
  try {
    const currentDate = new Date();

    const month = Number(req.body.month) || currentDate.getMonth() + 1;
    const year = Number(req.body.year) || currentDate.getFullYear();

    if (month < 1 || month > 12) {
      return res.status(400).json({
        message: 'Month must be between 1 and 12',
      });
    }

    if (year < 2000) {
      return res.status(400).json({
        message: 'Invalid year',
      });
    }

    // Start of selected month
    const startDate = new Date(
      year,
      month - 1,
      1,
      0,
      0,
      0,
      0
    );

    // Start of next month
    const endDate = new Date(
      year,
      month,
      1,
      0,
      0,
      0,
      0
    );

    // --------------------------------------------------------
    // PROPERTY ANALYTICS
    // --------------------------------------------------------

    const totalProperties = await Property.countDocuments();

    const newProperties = await Property.countDocuments({
      createdAt: {
        $gte: startDate,
        $lt: endDate,
      },
    });

    const approvedProperties = await Property.countDocuments({
      status: 'approved',
      updatedAt: {
        $gte: startDate,
        $lt: endDate,
      },
    });

    const rejectedProperties = await Property.countDocuments({
      status: 'rejected',
      updatedAt: {
        $gte: startDate,
        $lt: endDate,
      },
    });

    const soldProperties = await Property.countDocuments({
      status: 'sold',
      updatedAt: {
        $gte: startDate,
        $lt: endDate,
      },
    });

    const rentedProperties = await Property.countDocuments({
      status: 'rented',
      updatedAt: {
        $gte: startDate,
        $lt: endDate,
      },
    });

    // --------------------------------------------------------
    // INQUIRY ANALYTICS
    // --------------------------------------------------------

    const totalInquiries = await Inquiry.countDocuments({
      createdAt: {
        $gte: startDate,
        $lt: endDate,
      },
    });

    const pendingInquiries = await Inquiry.countDocuments({
      status: 'pending',
      createdAt: {
        $gte: startDate,
        $lt: endDate,
      },
    });

    const respondedInquiries = await Inquiry.countDocuments({
      status: 'responded',
      createdAt: {
        $gte: startDate,
        $lt: endDate,
      },
    });

    const closedInquiries = await Inquiry.countDocuments({
      status: 'closed',
      createdAt: {
        $gte: startDate,
        $lt: endDate,
      },
    });

    // --------------------------------------------------------
    // APPOINTMENT ANALYTICS
    // --------------------------------------------------------

    const totalAppointments = await Appointment.countDocuments({
      createdAt: {
        $gte: startDate,
        $lt: endDate,
      },
    });

    const pendingAppointments = await Appointment.countDocuments({
      status: 'pending',
      createdAt: {
        $gte: startDate,
        $lt: endDate,
      },
    });

    const confirmedAppointments = await Appointment.countDocuments({
      status: 'confirmed',
      createdAt: {
        $gte: startDate,
        $lt: endDate,
      },
    });

    const cancelledAppointments = await Appointment.countDocuments({
      status: 'cancelled',
      createdAt: {
        $gte: startDate,
        $lt: endDate,
      },
    });

    const completedAppointments = await Appointment.countDocuments({
      status: 'completed',
      createdAt: {
        $gte: startDate,
        $lt: endDate,
      },
    });

    // --------------------------------------------------------
    // CREATE OR UPDATE ANALYTICS REPORT
    // --------------------------------------------------------

    const analytics = await Analytics.findOneAndUpdate(
      {
        month,
        year,
      },
      {
        month,
        year,

        properties: {
          total: totalProperties,
          new: newProperties,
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
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    );

    res.status(200).json({
      message: 'Monthly analytics report generated successfully',
      analytics,
    });
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        'Failed to generate monthly analytics report',
    });
  }
};

// ============================================================
// GET MONTHLY ANALYTICS REPORT
// ============================================================
export const getMonthlyAnalytics = async (req, res) => {
  try {
    const month = Number(req.params.month);
    const year = Number(req.params.year);

    if (month < 1 || month > 12) {
      return res.status(400).json({
        message: 'Month must be between 1 and 12',
      });
    }

    if (year < 2000) {
      return res.status(400).json({
        message: 'Invalid year',
      });
    }

    const analytics = await Analytics.findOne({
      month,
      year,
    });

    if (!analytics) {
      return res.status(404).json({
        message:
          'Analytics report not found for the selected month',
      });
    }

    res.status(200).json(analytics);
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        'Failed to fetch monthly analytics report',
    });
  }
};

// ============================================================
// GET ALL ANALYTICS REPORTS
// ============================================================
export const getAllAnalytics = async (req, res) => {
  try {
    const analytics = await Analytics.find()
      .sort({
        year: -1,
        month: -1,
      });

    res.status(200).json(analytics);
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        'Failed to fetch analytics reports',
    });
  }
};