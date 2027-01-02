import mongoose from 'mongoose';

const staffApplicationSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true },
    phone: { type: String, required: true },
    idNumber: String,
    address: String,
    desiredUsername: { type: String, required: true, unique: true },
    // Plaintext only until approval, when it is hashed into the real User
    // record and cleared from here. Only an authenticated admin can ever
    // read a pending application.
    desiredPassword: { type: String, required: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    reviewedAt: Date,
  },
  { timestamps: true }
);

export default mongoose.model('StaffApplication', staffApplicationSchema);