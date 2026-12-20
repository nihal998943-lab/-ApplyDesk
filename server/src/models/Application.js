import mongoose from 'mongoose';
import { STATUSES, MODES, isDate } from '../services/validation.js';

const dateValidator = { validator: isDate, message: 'Invalid calendar date.' };

const applicationSchema = new mongoose.Schema({
  company: { type: String, required: true, trim: true, maxlength: 80 },
  role: { type: String, required: true, trim: true, maxlength: 100 },
  location: { type: String, default: '', trim: true, maxlength: 100 },
  status: { type: String, enum: STATUSES, required: true },
  mode: { type: String, enum: MODES, required: true },
  appliedDate: { type: String, required: true, validate: dateValidator },
  followUpDate: { type: String, default: '', validate: v => v === '' || isDate(v) },
  notes: { type: String, default: '', maxlength: 1000 },
  url: { type: String, default: '', maxlength: 500 },
}, { timestamps: true, versionKey: false });

applicationSchema.index({ createdAt: -1 });

export default mongoose.model('Application', applicationSchema);
