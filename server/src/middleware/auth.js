import jwt from 'jsonwebtoken';
import asyncHandler from 'express-async-handler';
import User from '../models/User.js';

export const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) { res.status(401); throw new Error('Authentication required.'); }
  const decoded = jwt.verify(header.slice(7), process.env.JWT_SECRET);
  req.user = await User.findById(decoded.id);
  if (!req.user) { res.status(401); throw new Error('Account no longer exists.'); }
  next();
});
export const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) { res.status(403); return next(new Error('You are not authorized for this action.')); }
  next();
};
