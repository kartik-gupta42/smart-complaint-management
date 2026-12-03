import asyncHandler from 'express-async-handler';
import Complaint from '../models/Complaint.js';
import User from '../models/User.js';

const statuses = ['Pending', 'In Progress', 'Resolved', 'Rejected'];
const categories = ['Roads', 'Sanitation', 'Water', 'Electricity', 'Public Safety', 'Other'];
const queryFor = (req, all) => {
  const q = all ? {} : { submittedBy: req.user._id };
  if (req.query.status && statuses.includes(req.query.status)) q.status = req.query.status;
  if (req.query.category && categories.includes(req.query.category)) q.category = req.query.category;
  if (req.query.search) q.$text = { $search: req.query.search.trim() };
  return q;
};
export const createComplaint = asyncHandler(async (req, res) => {
  const { title, description, category } = req.body;
  if (!title || !description || !category) { res.status(400); throw new Error('Title, description and category are required.'); }
  if (!categories.includes(category)) { res.status(400); throw new Error('Choose a valid category.'); }
  const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;
  const complaint = await Complaint.create({ title, description, category, imageUrl, submittedBy: req.user._id, statusHistory: [{ status: 'Pending', note: 'Complaint submitted', changedBy: req.user._id }] });
  res.status(201).json({ complaint });
});
export const listComplaints = asyncHandler(async (req, res) => {
  const all = req.user.role === 'admin' && req.query.scope === 'all';
  const page = Math.max(Number(req.query.page) || 1, 1); const limit = Math.min(Math.max(Number(req.query.limit) || 12, 1), 50);
  const filter = queryFor(req, all); const [complaints, total] = await Promise.all([
    Complaint.find(filter).populate('submittedBy', 'name email').populate('assignedTo', 'name email').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit), Complaint.countDocuments(filter)
  ]);
  res.json({ complaints, page, pages: Math.ceil(total / limit), total });
});
export const getComplaint = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id).populate('submittedBy', 'name email createdAt').populate('assignedTo', 'name email').populate('statusHistory.changedBy', 'name');
  if (!complaint) { res.status(404); throw new Error('Complaint not found.'); }
  if (req.user.role !== 'admin' && String(complaint.submittedBy._id) !== String(req.user._id)) { res.status(403); throw new Error('Not authorized to view this complaint.'); }
  res.json({ complaint });
});
export const updateComplaint = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) { res.status(404); throw new Error('Complaint not found.'); }
  const { status, assignedTo, note } = req.body;
  if (status && !statuses.includes(status)) { res.status(400); throw new Error('Invalid status.'); }
  if (assignedTo !== undefined) { if (assignedTo && !await User.exists({ _id: assignedTo })) { res.status(400); throw new Error('Assigned user not found.'); } complaint.assignedTo = assignedTo || null; }
  if (status && status !== complaint.status) { complaint.status = status; complaint.statusHistory.push({ status, note: note || '', changedBy: req.user._id }); }
  await complaint.save();
  await complaint.populate('submittedBy', 'name email'); await complaint.populate('assignedTo', 'name email');
  res.json({ complaint });
});
export const dashboardStats = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { submittedBy: req.user._id };
  const result = await Complaint.aggregate([{ $match: filter }, { $group: { _id: '$status', count: { $sum: 1 } } }]);
  const stats = Object.fromEntries(statuses.map(s => [s, result.find(x => x._id === s)?.count || 0]));
  const recent = await Complaint.find(filter).populate('submittedBy', 'name').sort({ createdAt: -1 }).limit(5);
  res.json({ stats, total: Object.values(stats).reduce((a, b) => a + b, 0), recent });
});
