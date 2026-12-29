import express from 'express';

const app = express();
app.use(express.json({ limit: '10mb' }));

app.get('/health', (req, res) => res.json({ status: 'kyc-worker ok' }));

// placeholder — real face-match logic goes here later
app.post('/verify', (req, res) => {
  res.json({ verified: false, message: 'Face-match not implemented yet' });
});

const PORT = process.env.PORT || 6000;
app.listen(PORT, () => console.log(`KYC worker running on port ${PORT}`));
