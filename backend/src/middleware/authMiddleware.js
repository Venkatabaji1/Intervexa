import jwt from 'jsonwebtoken';
import config from '../config/env.js';
import { isDBConnected } from '../config/db.js';
import User from '../models/User.js';

export async function tokenRequired(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      status: 'error',
      message: 'Authentication token is missing. Please log in.',
    });
  }

  const token = authHeader.slice(7).trim();
  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    if (!isDBConnected()) {
      return res.status(503).json({
        status: 'error',
        message: 'Database connection unavailable. Please check MongoDB Atlas connection.',
      });
    }

    const user = await User.findById(decoded.user_id).lean();
    if (!user) {
      return res.status(401).json({
        status: 'error',
        message: 'User account not found.',
      });
    }

    req.currentUser = {
      ...user,
      id: String(user._id),
      _id: String(user._id),
    };
    delete req.currentUser.password_hash;
    return next();
  } catch (err) {
    const msg =
      err.name === 'TokenExpiredError'
        ? 'Your session has expired. Please log in again.'
        : 'Invalid authentication token.';
    return res.status(401).json({ status: 'error', message: msg });
  }
}

export async function optionalToken(req, _res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ') || !isDBConnected()) {
    return next();
  }

  try {
    const token = authHeader.slice(7).trim();
    const decoded = jwt.verify(token, config.jwtSecret);
    const user = await User.findById(decoded.user_id).lean();
    if (user) {
      req.currentUser = {
        ...user,
        id: String(user._id),
        _id: String(user._id),
      };
      delete req.currentUser.password_hash;
    }
  } catch {
    // Ignore invalid optional token
  }
  return next();
}
