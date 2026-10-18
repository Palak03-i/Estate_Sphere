import mongoose from 'mongoose';

const inquirySchema = new mongoose.Schema(
  {
    property_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      required: true,
    },

    buyer_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    owner_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    message: {
      type: String,
      required: [true, 'Inquiry message is required'],
      trim: true,
    },

    status: {
      type: String,
      enum: ['pending', 'responded', 'closed'],
      default: 'pending',
    },

    response: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model('Inquiry', inquirySchema);