import express from 'express';
import { matchFaces } from './faceMatch.js';

const app = express();
app.use(express.json({ limit: '10mb' }));

app.get('/health', (req, res) => res.json({ status: 'kyc-worker ok' }));

app.post('/verify', async (req, res) => {
  try {
    const { livenessFrames, idImage } = req.body;
    if (!idImage || !Array.isArray(livenessFrames) || livenessFrames.length === 0) {
      return res.status(400).json({ verified: false, message: 'idImage and livenessFrames are required' });
    }
    const result = await matchFaces({ idImageB64: idImage, livenessFramesB64: livenessFrames }, './models');
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ verified: false, message: 'Face-match error' });
  }
});

const PORT = process.env.PORT || 6000;
app.listen(PORT, () => console.log(`KYC worker running on port ${PORT}`));
