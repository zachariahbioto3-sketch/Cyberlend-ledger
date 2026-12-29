import mongoose from 'mongoose';

const loanSchema = new mongoose.Schema(
  {
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
    principal: { type: Number, required: true },
    interestRate: { type: Number, default: 0.20 }, // flat 20% monthly
    carryForward: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['Active', 'Completed', 'Defaulted'],
      default: 'Active',
    },
    nextDueDate: { type: Date, required: true },
    startDate: { type: Date, default: Date.now },
    completedAt: Date,
  },
  { timestamps: true }
);

export default mongoose.model('Loan', loanSchema);
