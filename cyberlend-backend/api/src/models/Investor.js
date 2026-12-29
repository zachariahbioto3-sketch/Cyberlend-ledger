import mongoose from 'mongoose';

const investorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    phone: String,
    email: String,
    profitSharePercent: { type: Number, required: true }, // e.g. 30 = 30% of net profit
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
  },
  { timestamps: true }
);

export default mongoose.model('Investor', investorSchema);
