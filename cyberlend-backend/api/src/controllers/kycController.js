import axios from 'axios';
import Client from '../models/Client.js';
import KycVerification from '../models/KycVerification.js';

export async function verifyClient(req, res, next) {
  try {
    const { clientId, livenessFrames, idImage } = req.body;

    const client = await Client.findById(clientId);
    if (!client) return res.status(404).json({ error: 'Client not found' });

    const { data: result } = await axios.post(`${process.env.KYC_WORKER_URL}/verify`, {
      livenessFrames,
      idImage,
    });

    const verification = await KycVerification.create({
      client: client._id,
      status: result.verified ? 'verified' : 'failed',
      verifiedAt: result.verified ? new Date() : undefined,
      note: result.message,
    });

    if (result.verified) {
      client.kycVerified = true;
      client.kycVerifiedAt = new Date();
      await client.save();
    }

    res.status(201).json(verification);
  } catch (err) {
    next(err);
  }
}

export async function getClientVerifications(req, res, next) {
  try {
    const verifications = await KycVerification.find({ client: req.params.clientId }).sort({
      createdAt: -1,
    });
    res.json(verifications);
  } catch (err) {
    next(err);
  }
}
