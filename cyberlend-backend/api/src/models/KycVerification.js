import mongoose from 'mongoose';

const kycVerificationSchema = new mongoose.Schema(
  {
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
    status: { type: String, enum: ['pending', 'verified', 'failed'], default: 'pending' },
    verifiedAt: Date,
    note: String,
  },
  { timestamps: true }
);

export default mongoose.model('KycVerification', kycVerificationSchema);
