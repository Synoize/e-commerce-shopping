import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { parseExpiresIn } from '../utils/jwtHelpers.js';

export const protect = async (req, res, next) => {
  let accessToken = req.cookies.accessToken;
  let refreshToken = req.cookies.refreshToken;

  if (!accessToken && !refreshToken) {
    return res.status(401).json({ message: 'Not authorized, login required' });
  }

  // 1. Try to verify the access token
  if (accessToken) {
    try {
      const decoded = jwt.verify(accessToken, process.env.JWT_ACCESS_SECRET || 'SHF438ksjaHKKJHK8748jsdfk');
      req.user = await User.findById(decoded.id).select('-password');
      if (req.user) {
        return next();
      }
    } catch (error) {
      console.log('Access token expired/invalid, trying refresh token...');
    }
  }

  // 2. Access token failed, verify Refresh Token
  if (refreshToken) {
    try {
      const decodedRefresh = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || 'SKJDHKAkjshkdfj989328SADJHAKwqwqw');
      const user = await User.findById(decodedRefresh.id).select('-password');
      if (!user) {
        return res.status(401).json({ message: 'User not found' });
      }

      // Refresh token is valid! Generate a new access token
      const accessExpires = process.env.JWT_ACCESS_EXPIRES_IN || '1d';
      const newAccessToken = jwt.sign(
        { id: user._id },
        process.env.JWT_ACCESS_SECRET || 'SHF438ksjaHKKJHK8748jsdfk',
        { expiresIn: accessExpires }
      );

      // Set new access token cookie
      res.cookie('accessToken', newAccessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: parseExpiresIn(accessExpires, 24 * 60 * 60 * 1000)
      });

      req.user = user;
      return next();
    } catch (error) {
      console.error('Refresh Token Verification Error:', error.message);
      return res.status(401).json({ message: 'Not authorized, refresh token invalid' });
    }
  }

  return res.status(401).json({ message: 'Not authorized, token validation failed' });
};

export const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Access denied, administrator role required' });
  }
};
