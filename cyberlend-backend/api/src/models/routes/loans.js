import express from 'express';
import {
  createLoan,
  getLoans,
  getLoanById,
  recordPayment,
  deleteLoan,
} from '../controllers/loanController.js';

const router = express.Router();

router.post('/', createLoan);
router.get('/', getLoans);
router.get('/:id', getLoanById);
router.post('/:id/payments', recordPayment);
router.delete('/:id', deleteLoan);

export default router;
