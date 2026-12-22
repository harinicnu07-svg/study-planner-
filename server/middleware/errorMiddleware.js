function notFound(req, res, _next) {
  res.status(404).json({
    message: `API endpoint not found: ${req.method} ${req.originalUrl}`,
  });
}

function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || (res.statusCode >= 400 ? res.statusCode : 500);
  let message = err.message || 'An unexpected server error occurred.';
  let errors;

  if (err.name === 'SyntaxError' && err.status === 400 && 'body' in err) {
    statusCode = 400;
    message = 'Invalid JSON request body.';
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    errors = {};
    for (const [field, detail] of Object.entries(err.errors)) {
      errors[field] = detail.message;
    }
    const firstMsg = Object.values(errors)[0];
    message = firstMsg || 'Validation failed.';
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid identifier format for field "${err.path}".`;
  } else if (err.code === 11000) {
    statusCode = 409;
    const dupField = Object.keys(err.keyPattern || {})[0] || 'field';
    message =
      dupField === 'email'
        ? 'An account with this email address already exists.'
        : `Duplicate value for ${dupField}.`;
  }

  const payload = { message };
  if (errors) {
    payload.errors = errors;
  }
  if (process.env.NODE_ENV !== 'production' && statusCode === 500) {
    payload.stack = err.stack;
  }

  res.status(statusCode).json(payload);
}

module.exports = { notFound, errorHandler };
