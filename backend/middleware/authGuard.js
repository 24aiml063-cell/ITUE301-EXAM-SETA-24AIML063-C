import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config/env.js';

// Verifies the "Authorization: Bearer <token>" header and attaches
// req.user = { id, role } on success. 401 otherwise.
export function authGuard(req, res, next) {
  const header = req.headers.authorization || '';

  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      error: { code: 401, message: 'Missing or malformed Authorization header' },
    });
  }

  const token = header.slice('Bearer '.length).trim();

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = { id: payload.id, role: payload.role };
    return next();
  } catch (err) {
    const reason = err.name === 'TokenExpiredError' ? 'Token expired' : 'Invalid token';
    return res.status(401).json({
      success: false,
      error: { code: 401, message: reason },
    });
  }
}
