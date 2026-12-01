import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import config from '../config/env.js';
import { isDBConnected } from '../config/db.js';
import User from '../models/User.js';

const EMAIL_REGEX = /^[\w.+-]+@[\w-]+\.[\w.-]+$/;

function signToken(user) {
  return jwt.sign(
    { user_id: String(user._id), email: user.email },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );
}

export async function register(req, res) {
  const { name = '', email = '', password = '', confirm_password = '' } = req.body || {};

  if (!name.trim() || name.trim().length < 2) {
    return res.status(400).json({ status: 'error', message: 'Full name must be at least 2 characters long.' });
  }
  if (!email.trim() || !EMAIL_REGEX.test(email.trim())) {
    return res.status(400).json({ status: 'error', message: 'Please enter a valid email address.' });
  }
  if (!password || password.length < 6) {
    return res.status(400).json({ status: 'error', message: 'Password must be at least 6 characters long.' });
  }
  if (password !== confirm_password) {
    return res.status(400).json({ status: 'error', message: 'Passwords do not match.' });
  }

  if (!isDBConnected()) {
    return res.status(503).json({
      status: 'error',
      message: 'Database connection unavailable. Please check MongoDB Atlas connection.',
    });
  }

  try {
    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ status: 'error', message: 'An account with this email already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password_hash: passwordHash,
    });

    const token = signToken(user);
    return res.status(201).json({
      status: 'success',
      message: 'User registered successfully.',
      data: {
        user: user.toSafeJSON(),
        token,
      },
    });
  } catch (err) {
    return res.status(500).json({ status: 'error', message: `Failed to register user: ${err.message}` });
  }
}

export async function login(req, res) {
  const { email = '', password = '' } = req.body || {};

  if (!email.trim() || !password) {
    return res.status(400).json({ status: 'error', message: 'Email and password are required.' });
  }

  if (!isDBConnected()) {
    return res.status(503).json({
      status: 'error',
      message: 'Database connection unavailable. Please check MongoDB Atlas connection.',
    });
  }

  try {
    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      return res.status(401).json({ status: 'error', message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ status: 'error', message: 'Invalid email or password.' });
    }

    const token = signToken(user);
    return res.status(200).json({
      status: 'success',
      message: 'Login successful.',
      data: {
        user: user.toSafeJSON(),
        token,
      },
    });
  } catch (err) {
    return res.status(500).json({ status: 'error', message: `Login failed: ${err.message}` });
  }
}

export async function logout(_req, res) {
  return res.status(200).json({
    status: 'success',
    message: 'Logged out successfully. Token discarded.',
  });
}

export async function getMe(req, res) {
  return res.status(200).json({
    status: 'success',
    data: { user: req.currentUser },
  });
}
