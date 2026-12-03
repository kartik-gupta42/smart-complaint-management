import mongoose from 'mongoose';

const complaintSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 5, maxlength: 120 },
  description: { type: String, required: true, trim: true, minlength: 15, maxlength: 2000 },
  category: { type: String, required: true, enum: ['Roads', 'Sanitation', 'Water', 'Electricity', 'Public Safety', 'Other'] },
  imageUrl: { type: String, default: null },
  status: { type: String, enum: ['Pending', 'In Progress', 'Resolved', 'Rejected'], default: 'Pending' },
  submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  statusHistory: [{ status: { type: String, required: true }, note: { type: String, trim: true, maxlength: 500 }, changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, changedAt: { type: Date, default: Date.now } }]
}, { timestamps: true });
complaintSchema.index({ title: 'text', description: 'text', category: 'text' });
export default mongoose.model('Complaint', complaintSchema);
