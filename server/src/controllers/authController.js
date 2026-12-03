import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import { makeToken } from '../utils/token.js';

const payload = user => ({ token: makeToken(user._id), user: user.publicProfile() });
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) { res.status(400); throw new Error('Name, email and password are required.'); }
  if (password.length < 8) { res.status(400); throw new Error('Password must be at least 8 characters.'); }
  const user = await User.create({ name, email, password });
  res.status(201).json(payload(user));
});
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: String(email).toLowerCase() }).select('+password');
  if (!user || !await user.comparePassword(password || '')) { res.status(401); throw new Error('Invalid email or password.'); }
  res.json(payload(user));
});
export const me = asyncHandler(async (req, res) => res.json({ user: req.user.publicProfile() }));
