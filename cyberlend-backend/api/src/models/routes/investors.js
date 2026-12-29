import express from 'express';
import {
  createInvestor,
  getInvestors,
  getInvestorById,
  createContribution,
  approveContribution,
  allocateCapital,
  reclaimCapital,
} from '../controllers/investorController.js';

const router = express.Router();

router.post('/', createInvestor);
router.get('/', getInvestors);
router.get('/:id', getInvestorById);

router.post('/contributions', createContribution);
router.post('/contributions/:id/approve', approveContribution);
router.post('/contributions/:id/allocate', allocateCapital);
router.post('/contributions/:id/reclaim', reclaimCapital);

export default router;
