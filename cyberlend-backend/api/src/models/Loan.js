import mongoose from 'mongoose';

const loanSchema = new mongoose.Schema(
  {
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
    loanNumber: { type: String, required: true, unique: true },
    principal: { type: Number, required: true },
    interestRate: { type: Number, default: 0.20 },
    monthlyInterest: Number,
    monthlyPayment: Number,
    totalRepayable: Number,
    term: Number,
    category: {
      type: String,
      enum: ['Personal', 'Business', 'Emergency', 'Agriculture', 'Education', 'Medical', 'Other'],
      default: 'Other',
    },
    carryForward: { type: Number, default: 0 },
    interestCollected: { type: Number, default: 0 },
    amountPaid: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['Active', 'Overdue', 'Completed', 'Defaulted'],
      default: 'Active',
    },
    nextDueDate: { type: Date, required: true },
    maturityDate: Date,
    startDate: { type: Date, default: Date.now },
    completedAt: Date,
    registeredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export default mongoose.model('Loan', loanSchema);