import mongoose from 'mongoose';

const clientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    phone: { type: String, required: true, unique: true },
    email: String,
    address: String,
    idCardImage: String,
    passportImage: String,
    reference: String,
    note: String,
    loanPurpose: String,
    kraPin: String,
    occupation: String,
    username: String,
    referralSource: String,
    flags: [String],
    kycVerified: { type: Boolean, default: false },
    kycVerifiedAt: Date,
    registeredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    location: {
      lat: Number,
      lng: Number,
    },
    locationLocked: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('Client', clientSchema);