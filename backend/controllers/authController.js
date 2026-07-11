import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { registerSchema, loginSchema, addressSchema } from '../utils/zodSchemas.js';
import { parseExpiresIn } from '../utils/jwtHelpers.js';

// Helper to generate JWT token and set in cookie
const generateToken = (res, userId) => {
  const accessExpires = process.env.JWT_ACCESS_EXPIRES_IN || '1d';
  const refreshExpires = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

  const accessToken = jwt.sign(
    { id: userId }, 
    process.env.JWT_ACCESS_SECRET || 'SHF438ksjaHKKJHK8748jsdfk', 
    { expiresIn: accessExpires }
  );

  const refreshToken = jwt.sign(
    { id: userId },
    process.env.JWT_REFRESH_SECRET || 'SKJDHKAkjshkdfj989328SADJHAKwqwqw',
    { expiresIn: refreshExpires }
  );

  res.cookie('accessToken', accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production', // true in prod
    sameSite: 'strict',
    maxAge: parseExpiresIn(accessExpires, 24 * 60 * 60 * 1000)
  });

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: parseExpiresIn(refreshExpires, 7 * 24 * 60 * 60 * 1000)
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res, next) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: parsed.error.flatten().fieldErrors 
      });
    }

    const { name, email, password, phone } = parsed.data;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Determine role (first user can be admin, or check if email matches admin pattern, or default to user)
    // For ease of testing, if the database is empty, the first user is an admin.
    const isFirstUser = (await User.countDocuments({})) === 0;
    const role = isFirstUser ? 'admin' : 'user';

    const user = await User.create({
      name,
      email,
      password,
      phone,
      role
    });

    if (user) {
      generateToken(res, user._id);
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: parsed.error.flatten().fieldErrors 
      });
    }

    const { email, password } = parsed.data;

    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      generateToken(res, user._id);
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Logout user / clear cookie
// @route   POST /api/auth/logout
// @access  Public
export const logoutUser = async (req, res) => {
  res.cookie('accessToken', '', {
    httpOnly: true,
    expires: new Date(0)
  });
  res.cookie('refreshToken', '', {
    httpOnly: true,
    expires: new Date(0)
  });
  res.status(200).json({ message: 'Logged out successfully' });
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
export const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
export const updateUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.name = req.body.name || user.name;
      user.email = req.body.email || user.email;
      user.phone = req.body.phone !== undefined ? req.body.phone : user.phone;

      if (req.body.password) {
        user.password = req.body.password;
      }

      const updatedUser = await user.save();
      generateToken(res, updatedUser._id);
      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
        role: updatedUser.role
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Add address to user profile
// @route   POST /api/auth/addresses
// @access  Private
export const addUserAddress = async (req, res, next) => {
  try {
    const parsed = addressSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ 
        message: 'Invalid address data', 
        errors: parsed.error.flatten().fieldErrors 
      });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // If marked as default, set others to false
    if (parsed.data.isDefault) {
      user.addresses.forEach(addr => {
        addr.isDefault = false;
      });
    }

    // If first address, make it default automatically
    if (user.addresses.length === 0) {
      parsed.data.isDefault = true;
    }

    user.addresses.push(parsed.data);
    await user.save();
    res.status(201).json(user.addresses);
  } catch (error) {
    next(error);
  }
};

// @desc    Remove address from user profile
// @route   DELETE /api/auth/addresses/:id
// @access  Private
export const removeUserAddress = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.addresses = user.addresses.filter(
      addr => addr._id.toString() !== req.params.id
    );

    // If we have addresses left and none is default, make the first one default
    if (user.addresses.length > 0 && !user.addresses.some(a => a.isDefault)) {
      user.addresses[0].isDefault = true;
    }

    await user.save();
    res.json(user.addresses);
  } catch (error) {
    next(error);
  }
};

// @desc    Update address in user profile
// @route   PUT /api/auth/addresses/:id
// @access  Private
export const updateUserAddress = async (req, res, next) => {
  try {
    const parsed = addressSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ 
        message: 'Invalid address data', 
        errors: parsed.error.flatten().fieldErrors 
      });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const address = user.addresses.id(req.params.id);
    if (!address) {
      return res.status(404).json({ message: 'Address not found' });
    }

    // If marked as default, set others to false
    if (parsed.data.isDefault) {
      user.addresses.forEach(addr => {
        addr.isDefault = false;
      });
    }

    // Update fields
    address.street = parsed.data.street;
    address.landmark = parsed.data.landmark || '';
    address.city = parsed.data.city;
    address.state = parsed.data.state;
    address.postalCode = parsed.data.postalCode;
    address.country = parsed.data.country || 'India';
    address.isDefault = parsed.data.isDefault ?? address.isDefault;

    // If we have addresses left and none is default, make the first one default
    if (user.addresses.length > 0 && !user.addresses.some(a => a.isDefault)) {
      user.addresses[0].isDefault = true;
    }

    await user.save();
    res.json(user.addresses);
  } catch (error) {
    next(error);
  }
};

// @desc    Request forgot password link / token
// @route   POST /api/auth/forgot-password
// @access  Public
export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Please provide email' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'No user with this email address' });
    }

    // Generate reset token (random hex string)
    const resetToken = jwt.sign(
      { id: user._id },
      process.env.JWT_ACCESS_SECRET || 'SHF438ksjaHKKJHK8748jsdfk',
      { expiresIn: '1h' }
    );

    user.resetPasswordToken = resetToken;
    user.resetPasswordExpire = Date.now() + 3600000; // 1 hour
    await user.save();

    // In a production app, we would send an email with the link.
    // For this e-commerce app, we will print it to console and return the token in the API response
    // so the frontend can immediately complete the flow without requiring a mail server.
    const resetUrl = `${req.protocol}://${req.get('host')}/reset-password/${resetToken}`;
    console.log(`Password reset link: ${resetUrl}`);

    res.json({ 
      message: 'Password reset link generated. Check console logs or use the token directly.', 
      resetToken // Return token directly to facilitate testing password resets
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reset password
// @route   POST /api/auth/reset-password/:token
// @access  Public
export const resetPassword = async (req, res, next) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!password || password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpire: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired reset token' });
    }

    // Update password
    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    res.json({ message: 'Password reset successful' });
  } catch (error) {
    next(error);
  }
};
