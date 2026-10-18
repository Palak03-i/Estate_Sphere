import mongoose from 'mongoose';

const analyticsSchema = new mongoose.Schema(
  {
    month: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
    },

    year: {
      type: Number,
      required: true,
    },

    properties: {
      total: {
        type: Number,
        default: 0,
      },

      new: {
        type: Number,
        default: 0,
      },

      approved: {
        type: Number,
        default: 0,
      },

      rejected: {
        type: Number,
        default: 0,
      },

      sold: {
        type: Number,
        default: 0,
      },

      rented: {
        type: Number,
        default: 0,
      },
    },

    inquiries: {
      total: {
        type: Number,
        default: 0,
      },

      pending: {
        type: Number,
        default: 0,
      },

      responded: {
        type: Number,
        default: 0,
      },

      closed: {
        type: Number,
        default: 0,
      },
    },

    appointments: {
      total: {
        type: Number,
        default: 0,
      },

      pending: {
        type: Number,
        default: 0,
      },

      confirmed: {
        type: Number,
        default: 0,
      },

      cancelled: {
        type: Number,
        default: 0,
      },

      completed: {
        type: Number,
        default: 0,
      },
    },
  },
  {
    timestamps: true,
  }
);

// One analytics report per month per year
analyticsSchema.index(
  { month: 1, year: 1 },
  { unique: true }
);

export default mongoose.model(
  'Analytics',
  analyticsSchema
);