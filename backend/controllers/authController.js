import crypto from 'crypto';

import jwt from 'jsonwebtoken';

import User from '../models/User.js';

import sendEmail from '../utils/sendEmail.js';

// ============================================================
// Helper function to generate JWT
// ============================================================
const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '30d',
    }
  );
};

// ============================================================
// REGISTER USER
// POST /api/users/register
// Public
// ============================================================
export const registerUser = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role,
      phone,
    } = req.body;

    // Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({
        message:
          'Please provide name, email and password',
      });
    }

    // Check whether user already exists
    const userExists = await User.findOne({
      email,
    });

    if (userExists) {
      return res.status(400).json({
        message:
          'User already exists with this email',
      });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      role: role || 'Buyer',
      phone: phone || '',
      is_verified: false,
    });

    // ========================================================
    // Generate email verification token
    // ========================================================

    const verificationToken =
      crypto.randomBytes(32).toString('hex');

    // Hash token before storing it in database
    user.emailVerificationToken = crypto
      .createHash('sha256')
      .update(verificationToken)
      .digest('hex');

    // Token expires after 24 hours
    user.emailVerificationExpire =
      Date.now() + 24 * 60 * 60 * 1000;

    await user.save({
      validateBeforeSave: false,
    });

    // ========================================================
    // Create verification URL
    // ========================================================

    const verificationUrl = `${
      process.env.FRONTEND_URL ||
      'http://localhost:5173'
    }/verify-email/${verificationToken}`;

    // ========================================================
    // Email content
    // ========================================================

    const message = `
Welcome to EstateSphere!

Thank you for creating an account.

Please verify your email address by clicking the link below:

${verificationUrl}

This verification link will expire in 24 hours.

If you did not create this account, please ignore this email.
`;

    const html = `
      <div style="
        font-family: Arial, sans-serif;
        max-width: 600px;
        margin: auto;
        padding: 25px;
        border: 1px solid #e2e8f0;
        border-radius: 8px;
      ">

        <h2 style="color: #1e293b;">
          Welcome to EstateSphere
        </h2>

        <p>
          Thank you for creating an account with EstateSphere.
        </p>

        <p>
          Please verify your email address by clicking the button below.
        </p>

        <div style="text-align: center; margin: 30px 0;">

          <a
            href="${verificationUrl}"
            style="
              background-color: #2563eb;
              color: #ffffff;
              padding: 12px 24px;
              text-decoration: none;
              border-radius: 6px;
              font-weight: bold;
              display: inline-block;
            "
          >
            Verify Email
          </a>

        </div>

        <p style="
          color: #64748b;
          font-size: 14px;
        ">
          This verification link will expire in 24 hours.
        </p>

        <p style="
          color: #64748b;
          font-size: 14px;
        ">
          If you did not create this account, please ignore this email.
        </p>

      </div>
    `;

    // ========================================================
    // Send verification email
    // ========================================================

    try {
      await sendEmail({
        email: user.email,
        subject:
          'EstateSphere - Verify Your Email',
        message,
        html,
      });

      return res.status(201).json({
        message:
          'Registration successful. Please check your email to verify your account.',
      });
    } catch (emailError) {
      console.log('--- DEV EMAIL PREVIEW ---');
      console.log(
        `Verification Token: ${verificationToken}`
      );
      console.log(
        `Verification URL: ${verificationUrl}`
      );
      console.log('-------------------------');

      // Development response
      return res.status(201).json({
        message:
          'Registration successful. Email service is not configured. Verification link is available in the server console.',
        verificationToken,
      });
    }
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        'Server error during registration',
    });
  }
};

// ============================================================
// VERIFY EMAIL
// GET /api/users/verify-email/:verificationToken
// Public
// ============================================================
export const verifyEmail = async (req, res) => {
  try {
    // Hash token received from URL
    const emailVerificationToken = crypto
      .createHash('sha256')
      .update(req.params.verificationToken)
      .digest('hex');

    // Find user with valid token
    const user = await User.findOne({
      emailVerificationToken,
      emailVerificationExpire: {
        $gt: Date.now(),
      },
    });

    // Token invalid or expired
    if (!user) {
      return res.status(400).json({
        message:
          'Invalid or expired email verification link',
      });
    }

    // Verify user
    user.is_verified = true;

    // Remove verification token
    user.emailVerificationToken = undefined;
    user.emailVerificationExpire = undefined;

    await user.save({
      validateBeforeSave: false,
    });

    res.status(200).json({
      message:
        'Email verified successfully. You can now log in.',
    });
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        'Server error during email verification',
    });
  }
};

// ============================================================
// LOGIN USER
// POST /api/users/login
// Public
// ============================================================
export const loginUser = async (req, res) => {
  try {
    const {
      email,
      password,
    } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message:
          'Please provide email and password',
      });
    }

    // Get password because select:false is used in User model
    const user = await User.findOne({
      email,
    }).select('+password');

    if (!user) {
      return res.status(401).json({
        message:
          'Invalid email or password',
      });
    }

    // Check password
    const passwordMatch =
      await user.matchPassword(password);

    if (!passwordMatch) {
      return res.status(401).json({
        message:
          'Invalid email or password',
      });
    }

    // ========================================================
    // Check email verification
    // ========================================================

    if (!user.is_verified) {
      return res.status(403).json({
        message:
          'Please verify your email address before logging in.',
      });
    }

    // Login successful
    res.status(200).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      is_verified: user.is_verified,
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        'Server error during login',
    });
  }
};

// ============================================================
// GET USER PROFILE
// GET /api/users/profile
// Private
// ============================================================
export const getUserProfile = async (req, res) => {
  try {
    // Get the currently logged-in user
    const user = await User.findById(
      req.user._id
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        message: 'User not found',
      });
    }

    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        'Server error fetching profile',
    });
  }
};

// ============================================================
// UPDATE USER PROFILE
// PUT /api/users/profile
// Private
// ============================================================
export const updateUserProfile = async (req, res) => {
  try {
    // Get the currently logged-in user
    const user = await User.findById(
      req.user._id
    );

    if (!user) {
      return res.status(404).json({
        message: 'User not found',
      });
    }

    // Update allowed profile fields only
    if (req.body.name !== undefined) {
      user.name = req.body.name;
    }

    if (req.body.phone !== undefined) {
      user.phone = req.body.phone;
    }

    // Update password if provided
    if (req.body.password) {
      user.password = req.body.password;
    }

    // Email and role are intentionally not updated here
    const updatedUser = await user.save();

    res.status(200).json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      phone: updatedUser.phone,
      is_verified: updatedUser.is_verified,
    });
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        'Server error updating profile',
    });
  }
};

// ============================================================
// DELETE USER
// DELETE /api/users/:id
// Private / Admin
// ============================================================
export const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(
      req.params.id
    );

    if (!user) {
      return res.status(404).json({
        message: 'User not found',
      });
    }

    await User.findByIdAndDelete(
      req.params.id
    );

    res.status(200).json({
      message:
        'User deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        'Server error deleting user',
    });
  }
};

// ============================================================
// FORGOT PASSWORD
// POST /api/users/forgot-password
// Public
// ============================================================
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message:
          'Please provide an email address',
      });
    }

    const user = await User.findOne({
      email,
    });

    if (!user) {
      return res.status(404).json({
        message:
          'There is no user registered with that email',
      });
    }

    // Generate reset token
    const resetToken =
      user.getResetPasswordToken();

    await user.save({
      validateBeforeSave: false,
    });

    // Reset URL
    const resetUrl = `${
      process.env.FRONTEND_URL ||
      'http://localhost:5173'
    }/reset-password/${resetToken}`;

    const message = `
You are receiving this email because you requested a password reset for your EstateSphere account.

Please reset your password using the link below:

${resetUrl}

This link will expire in 15 minutes.

If you did not make this request, you can safely ignore this email.
`;

    const html = `
      <div style="
        font-family: Arial, sans-serif;
        max-width: 600px;
        margin: auto;
        padding: 20px;
        border: 1px solid #e2e8f0;
        border-radius: 8px;
      ">

        <h2 style="color: #1e293b;">
          EstateSphere Password Reset
        </h2>

        <p>
          You requested to reset your password.
        </p>

        <p>
          Click the button below to choose a new password:
        </p>

        <div style="
          text-align: center;
          margin: 30px 0;
        ">

          <a
            href="${resetUrl}"
            style="
              background-color: #2563eb;
              color: #ffffff;
              padding: 12px 24px;
              text-decoration: none;
              border-radius: 6px;
              font-weight: bold;
              display: inline-block;
            "
          >
            Reset Password
          </a>

        </div>

        <p style="
          color: #64748b;
          font-size: 14px;
        ">
          This link will expire in 15 minutes.
        </p>

        <p style="
          color: #64748b;
          font-size: 14px;
        ">
          If you did not make this request, you can safely ignore this email.
        </p>

      </div>
    `;

    try {
      await sendEmail({
        email: user.email,
        subject:
          'EstateSphere - Password Reset Request',
        message,
        html,
      });

      res.status(200).json({
        message:
          'Password reset link sent to your email',
      });
    } catch (err) {
      console.log('--- DEV EMAIL PREVIEW ---');
      console.log(
        `Reset Token: ${resetToken}`
      );
      console.log(
        `Reset URL: ${resetUrl}`
      );
      console.log('-------------------------');

      res.status(200).json({
        message:
          'Email service unconfigured, reset link generated in server console (Dev Mode)',
        resetToken,
      });
    }
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        'Server error',
    });
  }
};

// ============================================================
// RESET PASSWORD
// PUT /api/users/reset-password/:resetToken
// Public
// ============================================================
export const resetPassword = async (req, res) => {
  try {
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({
        message:
          'Please provide a new password',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message:
          'Password must be at least 6 characters long',
      });
    }

    // Hash reset token
    const resetPasswordToken = crypto
      .createHash('sha256')
      .update(req.params.resetToken)
      .digest('hex');

    // Find user with valid reset token
    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: {
        $gt: Date.now(),
      },
    });

    if (!user) {
      return res.status(400).json({
        message:
          'Invalid or expired reset token',
      });
    }

    // Update password
    user.password = password;

    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save();

    res.status(200).json({
      message:
        'Password reset successfully. You can now log in with your new password.',
    });
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        'Server error',
    });
  }
};