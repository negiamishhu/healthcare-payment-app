import mongoose, { Schema, models, model, Types } from 'mongoose';

const VisitDetailSchema = new Schema({
  patientName: { type: String, required: true },
  visitDate: { type: Date, required: true },
  task: { type: String, required: true },
  amount: { type: Number, required: true },
}, { _id: false });

const PaymentSummarySchema = new Schema({
  providerId: { type: Types.ObjectId, ref: 'Provider', required: true },
  providerEmail: { type: String, required: true },
  periodStart: { type: Date, required: true },
  periodEnd: { type: Date, required: true },
  totalVisits: { type: Number, required: true },
  totalAmount: { type: Number, required: true },
  visitDetails: { type: [VisitDetailSchema], required: true },
  emailSent: { type: Boolean, default: false },
  emailSentAt: { type: Date },
  createdAt: { type: Date, default: Date.now }
});

export default models.PaymentSummary || model('PaymentSummary', PaymentSummarySchema);

