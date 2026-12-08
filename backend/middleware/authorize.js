// authorize('agent'), authorize('agent', 'admin') ... -> 403 when the
// authenticated role is not in the list. Must run after authGuard.
export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: { code: 401, message: 'Authentication required' },
      });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: {
          code: 403,
          message: `Role '${req.user.role}' is not allowed to access this resource`,
        },
      });
    }
    next();
  };
}
