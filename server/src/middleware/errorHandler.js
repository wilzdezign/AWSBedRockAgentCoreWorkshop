function errorHandler(err, req, res, next) {
  if (err.statusCode && err.code) {
    return res.status(err.statusCode).json({
      error: err.message,
      code: err.code,
    });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(422).json({
      error: 'Invalid JSON in request body',
      code: 'VALIDATION_ERROR',
    });
  }

  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal server error',
    code: 'INTERNAL_ERROR',
  });
}

module.exports = { errorHandler };
