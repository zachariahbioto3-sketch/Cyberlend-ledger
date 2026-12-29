export function errorHandler(err, req, res, next) {
  if (err.name === 'CastError') {
    return res.status(400).json({
      error: `Invalid ${err.path} format`,
    });
  }

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      error: 'Invalid JSON request body',
    });
  }

  const status = err.status || 500;
  if (status >= 500) console.error(err.stack);

  res.status(status).json({
    error: status < 500 ? err.message : 'Internal server error',
  });
}
