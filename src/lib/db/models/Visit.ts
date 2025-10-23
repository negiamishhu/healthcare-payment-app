import mongoose, { Schema, models, model, Types } from 'mongoose';

const VisitSchema = new Schema({
  providerId: { type: Types.ObjectId, ref: 'Provider', required: true },
  patientName: { type: String, required: true },
  visitDate: { type: Date, required: true },
  task: { type: String, required: true },
  visitRate: { type: Number, required: true },
  surcharge: { type: Number, required: true },
  total: { type: Number, required: true },
  uploadDate: { type: Date, default: Date.now }
});

export default models.Visit || model('Visit', VisitSchema);

