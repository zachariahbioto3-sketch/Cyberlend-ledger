import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import {
  createLoan,
  getLoans,
  getLoanById,
  updateLoan,
  recordPayment,
  deleteTransaction,
  deleteLoan,
} from '../controllers/loanController.js';

const router = express.Router();
router.use(requireAuth);

router.post('/', createLoan);
router.get('/', getLoans);
router.get('/:id', getLoanById);
router.put('/:id', updateLoan);
router.post('/:id/payments', recordPayment);
router.delete('/:id/transactions/:txId', deleteTransaction);
router.delete('/:id', deleteLoan);

export default router;