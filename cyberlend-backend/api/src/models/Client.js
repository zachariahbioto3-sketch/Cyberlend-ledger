import mongoose from 'mongoose';

const clientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    phone: { type: String, required: true, unique: true },
    email: String,
    address: String,
    idCardImage: String,      // path or URL to stored ID card scan
    passportImage: String,    // path or URL to stored selfie/DP
    reference: String,
    note: String,
    loanPurpose: String,      // feeds credit scoring
    kraPin: String,
    flags: [String],          // e.g. "Risk", custom tags
    kycVerified: { type: Boolean, default: false },
    kycVerifiedAt: Date,
  },
  { timestamps: true }
);

export default mongoose.model('Client', clientSchema);
