import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Student from '../models/Student.js';
import Organiser from '../models/Organiser.js';
import { sendEmail } from '../utils/email.js';

// Helper to generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'supersecret_campus_events_jwt_key_12345', {
    expiresIn: '30d'
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res, next) => {
  const { email, password, role } = req.body;

  try {
    if (!email || !password || !role) {
      res.status(400);
      throw new Error('Please enter all fields');
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      res.status(400);
      throw new Error('User already exists');
    }

    // Generate Verification Token
    const verificationToken = crypto.randomBytes(32).toString('hex');

    const user = await User.create({
      email,
      password,
      role,
      verificationToken
    });

    if (user) {
      // Send verification email (mocked or SMTP)
      const verifyUrl = `http://localhost:5173/verify-email?token=${verificationToken}`;
      await sendEmail({
        to: user.email,
        subject: 'Verify your Campus Event Account',
        html: `
          <h1>Verify Your Account</h1>
          <p>Thank you for registering. Please click the link below to verify your email address:</p>
          <a href="${verifyUrl}" style="background-color: #2563EB; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">Verify Email</a>
          <p>Or paste this link into your browser: <br/> ${verifyUrl}</p>
        `
      });

      res.status(201).json({
        _id: user._id,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        profileCompleted: user.profileCompleted,
        token: generateToken(user._id)
      });
    } else {
      res.status(400);
      throw new Error('Invalid user data');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Verify Email
// @route   GET /api/auth/verify-email/:token
// @access  Public
export const verifyEmail = async (req, res, next) => {
  try {
    const user = await User.findOne({ verificationToken: req.params.token });

    if (!user) {
      res.status(400);
      throw new Error('Invalid or expired verification token');
    }

    user.isVerified = true;
    user.verificationToken = undefined;
    await user.save();

    res.json({ message: 'Email verified successfully!' });
  } catch (error) {
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res, next) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      res.status(400);
      throw new Error('Please enter all fields');
    }

    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      // Fetch details based on role to verify complete state
      let profile = null;
      if (user.profileCompleted) {
        if (user.role === 'student') {
          profile = await Student.findOne({ user: user._id });
        } else {
          profile = await Organiser.findOne({ user: user._id });
        }
      }

      res.json({
        _id: user._id,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        profileCompleted: user.profileCompleted,
        profile,
        token: generateToken(user._id)
      });
    } else {
      res.status(401);
      throw new Error('Invalid email or password');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get user profile details
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    let profile = null;
    if (user.role === 'student') {
      profile = await Student.findOne({ user: user._id });
    } else if (user.role === 'organiser') {
      profile = await Organiser.findOne({ user: user._id });
    }

    res.json({
      _id: user._id,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
      profileCompleted: user.profileCompleted,
      profile
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Complete User Profile details after registration
// @route   POST /api/auth/complete-profile
// @access  Private
export const completeProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    let profile = null;

    if (user.role === 'student') {
      const { firstName, lastName, department, rollNumber, phone, interests } = req.body;
      
      // Check roll number uniqueness
      const rollExists = await Student.findOne({ rollNumber });
      if (rollExists) {
        res.status(400);
        throw new Error('Roll number is already registered by another student');
      }

      profile = await Student.create({
        user: user._id,
        firstName,
        lastName,
        department,
        rollNumber,
        phone,
        interests: interests || [],
        avatar: req.file ? `/uploads/${req.file.filename}` : ''
      });
    } else if (user.role === 'organiser') {
      const { organisationName, contactPerson, contactPhone, contactEmail, designation } = req.body;

      profile = await Organiser.create({
        user: user._id,
        organisationName,
        contactPerson,
        contactPhone,
        contactEmail,
        designation,
        logo: req.file ? `/uploads/${req.file.filename}` : ''
      });
    }

    user.profileCompleted = true;
    await user.save();

    res.status(200).json({
      message: 'Profile completed successfully!',
      user: {
        _id: user._id,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        profileCompleted: user.profileCompleted,
        profile
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Forgot Password
// @route   POST /api/auth/forgot-password
// @access  Public
export const forgotPassword = async (req, res, next) => {
  const { email } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user) {
      res.status(404);
      throw new Error('User with this email does not exist');
    }

    // Generate and hash password token
    const resetToken = crypto.randomBytes(20).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.resetPasswordExpires = Date.now() + 10 * 60 * 1000; // 10 minutes

    await user.save();

    const resetUrl = `http://localhost:5173/reset-password?token=${resetToken}`;
    await sendEmail({
      to: user.email,
      subject: 'Password Reset Request',
      html: `
        <h1>Password Reset Request</h1>
        <p>We received a request to reset your password. Please click the button below to continue:</p>
        <a href="${resetUrl}" style="background-color: #7C3AED; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">Reset Password</a>
        <p>This link will expire in 10 minutes. If you did not make this request, you can ignore this email.</p>
      `
    });

    res.json({ message: 'Reset password link sent to email!' });
  } catch (error) {
    next(error);
  }
};

// @desc    Reset Password
// @route   POST /api/auth/reset-password/:token
// @access  Public
export const resetPassword = async (req, res, next) => {
  const { password } = req.body;

  try {
    const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
      res.status(400);
      throw new Error('Invalid or expired reset token');
    }

    // Set new password (which gets hashed automatically in pre-save)
    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({ message: 'Password reset successfully!' });
  } catch (error) {
    next(error);
  }
};
