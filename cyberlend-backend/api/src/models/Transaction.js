import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema(
  {
    loan: { type: mongoose.Schema.Types.ObjectId, ref: 'Loan', required: true },
    type: { type: String, enum: ['interest', 'principal', 'mixed'], required: true },
    amount: { type: Number, required: true },
    paidAt: { type: Date, default: Date.now },
    note: String,
  },
  { timestamps: true }
);

export default mongoose.model('Transaction', transactionSchema);
