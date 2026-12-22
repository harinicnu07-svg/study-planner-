const User = require('../models/User');
const generateToken = require('../utils/generateToken');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * @route   POST /api/auth/register
 * @access  Public
 */
async function registerUser(req, res, next) {
  try {
    const rawName = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const confirmPassword = req.body?.confirmPassword;

    const fieldErrors = {};

    if (!rawName) {
      fieldErrors.name = 'Full name is required.';
    } else if (rawName.length < 2) {
      fieldErrors.name = 'Name must be at least 2 characters long.';
    } else if (rawName.length > 100) {
      fieldErrors.name = 'Name cannot exceed 100 characters.';
    }

    if (!rawEmail) {
      fieldErrors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(rawEmail)) {
      fieldErrors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      fieldErrors.password = 'Password is required.';
    } else if (password.length < 6) {
      fieldErrors.password = 'Password must be at least 6 characters long.';
    }

    if (confirmPassword !== undefined && confirmPassword !== password) {
      fieldErrors.confirmPassword = 'Passwords do not match.';
    }

    if (Object.keys(fieldErrors).length > 0) {
      return res.status(400).json({
        message: Object.values(fieldErrors)[0],
        errors: fieldErrors,
      });
    }

    const existingUser = await User.findOne({ email: rawEmail }).select('_id');
    if (existingUser) {
      return res.status(409).json({
        message: 'An account with this email address already exists.',
        errors: { email: 'This email address is already registered.' },
      });
    }

    const user = await User.create({
      name: rawName,
      email: rawEmail,
      password,
    });

    const token = generateToken(user._id);

    return res.status(201).json({
      message: 'Account created successfully.',
      token,
      user: user.toSafeObject(),
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * @route   POST /api/auth/login
 * @access  Public
 */
async function loginUser(req, res, next) {
  try {
    const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!rawEmail || !password) {
      return res.status(400).json({
        message: 'Email address and password are required.',
      });
    }

    if (!EMAIL_REGEX.test(rawEmail)) {
      return res.status(400).json({
        message: 'Please enter a valid email address.',
      });
    }

    const user = await User.findOne({ email: rawEmail }).select('+password');
    if (!user) {
      return res.status(401).json({
        message: 'Invalid email address or password.',
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        message: 'Invalid email address or password.',
      });
    }

    const token = generateToken(user._id);

    return res.status(200).json({
      message: 'Login successful.',
      token,
      user: user.toSafeObject(),
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * @route   GET /api/auth/me
 * @access  Private
 */
async function getCurrentUser(req, res) {
  return res.status(200).json({
    user: req.user.toSafeObject(),
  });
}

module.exports = {
  registerUser,
  loginUser,
  getCurrentUser,
};
