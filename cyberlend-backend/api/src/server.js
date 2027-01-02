import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import { errorHandler } from './middleware/errorHandler.js';

import loanRoutes from './routes/loans.js';
import clientRoutes from './routes/clients.js';
import investorRoutes from './routes/investors.js';
import authRoutes from './routes/auth.js';
import kycRoutes from './routes/kyc.js';
import staffRoutes from './routes/staff.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' })); // raised limit for base64 KYC frames

connectDB();

app.use('/api/auth', authRoutes);
app.use('/api/loans', loanRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/investors', investorRoutes);
app.use('/api/kyc', kycRoutes);
app.use('/api/staff', staffRoutes);

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Cyberlend API running on port ${PORT}`));
