import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { JWT_SECRET, JWT_EXPIRES_IN } from '../config/env.js';
import * as User from '../models/userModel.js';
import { HttpError } from '../config/httpError.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/v1/auth/register  — always assigns the customer role.
export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body || {};

    const errors = [];
    if (!name || String(name).trim().length < 2) errors.push('name is required (min 2 characters)');
    if (!email || !EMAIL_RE.test(String(email))) errors.push('a valid email is required');
    if (!password || String(password).length < 6) errors.push('password must be at least 6 characters');
    if (errors.length) {
      return res.status(400).json({
        success: false,
        error: { code: 400, message: 'Registration validation failed', details: errors },
      });
    }

    const normalizedEmail = String(email).toLowerCase();
    const existing = await User.findByEmail(normalizedEmail);
    if (existing) {
      return res.status(409).json({
        success: false,
        error: { code: 409, message: 'An account with this email already exists' },
      });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      passwordHash,
      role: 'customer', // register endpoint must always assign customer role
    });

    return res.status(201).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
}

// POST /api/v1/auth/login — verifies password, returns a 1-hour JWT.
export async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: { code: 400, message: 'email and password are required' },
      });
    }

    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(401).json({
        success: false,
        error: { code: 401, message: 'Invalid email or password' },
      });
    }

    const match = await bcrypt.compare(String(password), user.passwordHash);
    if (!match) {
      return res.status(401).json({
        success: false,
        error: { code: 401, message: 'Invalid email or password' },
      });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },  // JWT contains id and role
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }      // 1 hour
    );

    return res.status(200).json({
      success: true,
      data: {
        token,
        customer: { id: user.id, name: user.name, email: user.email, role: user.role },
      },
    });
  } catch (err) {
    next(err);
  }
}
