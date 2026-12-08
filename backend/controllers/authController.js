import jwt from 'jsonwebtoken';
import { JWT_SECRET, JWT_EXPIRES_IN } from '../config/env.js';
import Customer from '../models/Customer.js';

// POST /api/v1/auth/register — always assigns the customer role.
export async function register(req, res, next) {
  try {
    // Reject any attempt to self-assign a privileged role.
    const { name, email, password, phone } = req.body || {};

    const user = await Customer.create({ name, email, password, phone, role: 'customer' });

    res.status(201).json({ success: true, data: user.toSafeJSON() });
  } catch (err) {
    next(err); // ValidationError 400 / duplicate key 11000 409 handled globally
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

    const user = await Customer.findOne({ email: String(email).toLowerCase() }).select('+password');
    if (!user || !(await user.comparePassword(String(password)))) {
      return res.status(401).json({
        success: false,
        error: { code: 401, message: 'Invalid email or password' },
      });
    }

    const token = jwt.sign(
      { id: String(user._id), role: user.role },  // JWT contains id and role
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }               // 1 hour
    );

    res.status(200).json({
      success: true,
      data: {
        token,
        customer: user.toSafeJSON(),
      },
    });
  } catch (err) {
    next(err);
  }
}
