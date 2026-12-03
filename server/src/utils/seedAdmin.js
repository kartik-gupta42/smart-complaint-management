import User from '../models/User.js';
export const ensureAdmin = async () => {
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) return;
  const email = process.env.ADMIN_EMAIL.toLowerCase();
  const existing = await User.findOne({ email });
  if (!existing) { await User.create({ name: process.env.ADMIN_NAME || 'Administrator', email, password: process.env.ADMIN_PASSWORD, role: 'admin' }); console.log(`Admin created: ${email}`); }
};
