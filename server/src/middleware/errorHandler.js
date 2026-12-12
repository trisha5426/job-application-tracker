/**
 * Central error handler. Every failure leaves the API as JSON, never as an HTML
 * stack trace, and the process keeps running.
 */
export function errorHandler(err, _req, res, _next) {
  // Mongoose could not cast a string into an ObjectId -> the id was malformed.
  if (err.name === 'CastError') {
    return res.status(400).json({ error: `Invalid ${err.path}: ${err.value}` });
  }

  // Mongoose schema validation (required, enum, maxlength, custom validators).
  if (err.name === 'ValidationError') {
    const errors = {};
    for (const [field, detail] of Object.entries(err.errors)) {
      errors[field] = detail.message;
    }
    return res.status(400).json({ error: 'Validation failed', errors });
  }

  // Duplicate key (no unique fields today, kept for future ones).
  if (err.code === 11000) {
    return res.status(409).json({ error: 'That record already exists', keys: err.keyValue });
  }

  const status = err.status || 500;
  if (status >= 500) console.error(err);
  return res.status(status).json({ error: err.message || 'Something went wrong on the server' });
}

export function notFound(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}
