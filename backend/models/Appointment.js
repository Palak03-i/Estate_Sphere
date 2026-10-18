import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema(
  {
    property_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      required: true,
    },

    requester_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    owner_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    appointment_date: {
      type: Date,
      required: [true, 'Appointment date is required'],
    },

    appointment_time: {
      type: String,
      required: [true, 'Appointment time is required'],
      trim: true,
    },

    purpose: {
      type: String,
      trim: true,
      default: '',
    },

    status: {
      type: String,
      enum: [
        'pending',
        'confirmed',
        'cancelled',
        'completed',
      ],
      default: 'pending',
    },

    cancellation_reason: {
      type: String,
      trim: true,
      default: '',
    },

    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model('Appointment', appointmentSchema);