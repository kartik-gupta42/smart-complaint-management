export const notFound = (req, res) => res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
export const errorHandler = (err, req, res, next) => {
  const status = res.statusCode >= 400 ? res.statusCode : 500;
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid resource identifier.' });
  if (err.code === 11000) return res.status(409).json({ message: 'An account with that email already exists.' });
  res.status(status).json({ message: err.message || 'Something went wrong.' });
};
