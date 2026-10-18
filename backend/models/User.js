import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

const userSchema = new mongoose.Schema(
  {
    // ============================================================
    // USER BASIC INFORMATION
    // ============================================================

    name: {
      type: String,
      required: [true, 'Please provide a name'],
      trim: true,
    },

    email: {
      type: String,
      required: [true, 'Please provide an email'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email address',
      ],
    },

    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: 6,
      select: false,
    },

    // ============================================================
    // USER ROLE
    // ============================================================

    role: {
      type: String,
      enum: ['Buyer', 'Renter', 'Owner', 'Admin'],
      default: 'Buyer',
    },

    phone: {
      type: String,
      default: '',
    },

    // ============================================================
    // EMAIL VERIFICATION
    // ============================================================

    is_verified: {
      type: Boolean,
      default: false,
    },

    emailVerificationToken: String,

    emailVerificationExpire: Date,

    // ============================================================
    // PASSWORD RESET
    // ============================================================

    resetPasswordToken: String,

    resetPasswordExpire: Date,
  },

  // Automatically adds createdAt and updatedAt
  {
    timestamps: true,
  }
);

// ============================================================
// HASH PASSWORD BEFORE SAVING
// ============================================================

userSchema.pre('save', async function () {
  // Only hash password if password was changed
  if (!this.isModified('password')) {
    return;
  }

  const salt = await bcrypt.genSalt(10);

  this.password = await bcrypt.hash(this.password, salt);
});

// ============================================================
// COMPARE PASSWORD
// ============================================================

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// ============================================================
// GENERATE PASSWORD RESET TOKEN
// ============================================================

userSchema.methods.getResetPasswordToken = function () {
  // Generate random reset token
  const resetToken = crypto.randomBytes(20).toString('hex');

  // Hash reset token before storing in database
  this.resetPasswordToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');

  // Token expires after 15 minutes
  this.resetPasswordExpire = Date.now() + 15 * 60 * 1000;

  // Return original token
  // This token will be sent in the email
  return resetToken;
};

// ============================================================
// EXPORT USER MODEL
// ============================================================

export default mongoose.model('User', userSchema);