// 404 handler — placed after the routers.
export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    error: { code: 404, message: `Route ${req.method} ${req.originalUrl} not found` },
  });
}

// Global error handler — must be registered LAST.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  const body = {
    success: false,
    error: {
      code: status,
      message: status === 500 ? 'Internal server error' : err.message,
    },
  };
  if (err.details) body.error.details = err.details;

  if (status === 500) {
    console.error('[error]', err);
  }

  res.status(status).json(body);
}
