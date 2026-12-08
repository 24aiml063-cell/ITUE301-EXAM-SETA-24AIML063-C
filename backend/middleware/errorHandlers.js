// 404 handler — placed after the routers.
export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    error: { code: 404, message: `Route ${req.method} ${req.originalUrl} not found` },
  });
}

// Global error handler — must be registered LAST.
// Maps Mongoose errors to meaningful JSON responses:
//   ValidationError -> 400, duplicate key (11000) -> 409, CastError -> 400.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  let status = err.status || 500;
  let message = err.message || 'Internal server error';
  let details;

  if (err.name === 'ValidationError' && err.errors) {
    status = 400;
    message = 'Validation failed';
    details = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
  } else if (err.code === 11000 || err.codeName === 'DuplicateKey') {
    status = 409;
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    message = `Duplicate value for ${field}: '${err.keyValue?.[field]}' already exists`;
  } else if (err.name === 'CastError') {
    status = 400;
    message = `Invalid value for ${err.path}: '${err.value}'`;
  }

  if (status === 500) {
    console.error('[error]', err);
    message = 'Internal server error';
  }

  const body = { success: false, error: { code: status, message } };
  if (details) body.error.details = details;

  res.status(status).json(body);
}
