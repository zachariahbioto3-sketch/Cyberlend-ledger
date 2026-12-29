
import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { verifyClient, getClientVerifications } from '../controllers/kycController.js';

const router = express.Router();
router.use(requireAuth);

router.post('/verify', verifyClient);
router.get('/:clientId', getClientVerifications);

export default router;
