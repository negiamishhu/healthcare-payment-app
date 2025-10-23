import mongoose, { Schema, models, model } from 'mongoose';

const ProviderSchema = new Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true },
  providerEmailId: { type: String, required: true, unique: true },
  createdAt: { type: Date, default: Date.now }
});

export default models.Provider || model('Provider', ProviderSchema);

