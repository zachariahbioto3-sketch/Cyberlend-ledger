import express from 'express';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import {
  submitApplication,
  listApplications,
  approveApplication,
  rejectApplication,
} from '../controllers/staffController.js';

const router = express.Router();

router.post('/apply', submitApplication);

router.use(requireAuth, requireAdmin);
router.get('/applications', listApplications);
router.post('/applications/:id/approve', approveApplication);
router.post('/applications/:id/reject', rejectApplication);

export default router;