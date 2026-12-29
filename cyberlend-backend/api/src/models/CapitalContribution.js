import mongoose from 'mongoose';

const capitalContributionSchema = new mongoose.Schema(
  {
    investor: { type: mongoose.Schema.Types.ObjectId, ref: 'Investor', required: true },
    amount: { type: Number, required: true },
    status: { type: String, enum: ['Pending', 'Approved'], default: 'Pending' },
    approvedAt: Date,
    allocatedLoans: [
      {
        loan: { type: mongoose.Schema.Types.ObjectId, ref: 'Loan' },
        amountAllocated: Number, // prevents double-allocating the same shilling
      },
    ],
    amountReclaimed: { type: Number, default: 0 },
    profitReclaimed: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('CapitalContribution', capitalContributionSchema);
