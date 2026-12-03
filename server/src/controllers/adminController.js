import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
export const listUsers = asyncHandler(async (req, res) => {
  const search = req.query.search?.trim(); const filter = search ? { $or: [{ name: new RegExp(search, 'i') }, { email: new RegExp(search, 'i') }] } : {};
  const users = await User.find(filter).select('name email role createdAt').sort({ createdAt: -1 }).limit(100);
  res.json({ users });
});
