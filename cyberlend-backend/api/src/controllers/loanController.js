import Loan from '../models/Loan.js';
import Transaction from '../models/Transaction.js';
import { logActivity } from '../utils/activityLog.js';

export async function createLoan(req, res, next) {
  try {
    const data = { ...req.body, registeredBy: req.user.id };
    const loan = await Loan.create(data);
    await logActivity(req, 'create', 'Loan', loan._id, { loanNumber: loan.loanNumber });
    res.status(201).json(loan);
  } catch (err) {
    next(err);
  }
}

export async function getLoans(req, res, next) {
  try {
    const filter = req.user.role === 'staff' ? { registeredBy: req.user.id } : {};
    const loans = await Loan.find(filter).populate('client').sort({ createdAt: -1 });
    res.json(loans);
  } catch (err) {
    next(err);
  }
}

export async function getLoanById(req, res, next) {
  try {
    const loan = await Loan.findById(req.params.id).populate('client');
    if (!loan) return res.status(404).json({ error: 'Loan not found' });
    if (req.user.role === 'staff' && String(loan.registeredBy) !== req.user.id) {
      return res.status(403).json({ error: 'Not your loan' });
    }

    const transactions = await Transaction.find({ loan: loan._id }).sort({ paidAt: -1 });
    res.json({ loan, transactions });
  } catch (err) {
    next(err);
  }
}

export async function updateLoan(req, res, next) {
  try {
    const existing = await Loan.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Loan not found' });
    if (req.user.role === 'staff' && String(existing.registeredBy) !== req.user.id) {
      return res.status(403).json({ error: 'Not your loan' });
    }

    const updates = { ...req.body };
    delete updates.registeredBy; // never reassignable via this endpoint

    const loan = await Loan.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    await logActivity(req, 'update', 'Loan', loan._id, { loanNumber: loan.loanNumber });
    res.json(loan);
  } catch (err) {
    next(err);
  }
}

export async function recordPayment(req, res, next) {
  try {
    const { amount, type, note } = req.body;
    const loan = await Loan.findById(req.params.id);
    if (!loan) return res.status(404).json({ error: 'Loan not found' });
    if (req.user.role === 'staff' && String(loan.registeredBy) !== req.user.id) {
      return res.status(403).json({ error: 'Not your loan' });
    }

    const transaction = await Transaction.create({
      loan: loan._id,
      amount,
      type,
      note,
    });

    if (type === 'principal' || type === 'mixed') {
      loan.carryForward = Math.max(0, loan.carryForward - amount);
      if (loan.carryForward === 0) {
        loan.status = 'Completed';
        loan.completedAt = new Date();
      }
    }

    // roll the due date forward one month if the loan is still active
    if (loan.status === 'Active') {
      const next = new Date(loan.nextDueDate);
      next.setMonth(next.getMonth() + 1);
      loan.nextDueDate = next;
    }

    await loan.save();
    await logActivity(req, 'payment', 'Loan', loan._id, { amount, type });
    res.status(201).json({ loan, transaction });
  } catch (err) {
    next(err);
  }
}

export async function deleteTransaction(req, res, next) {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only an admin can delete a transaction' });
    }
    const transaction = await Transaction.findOneAndDelete({
      _id: req.params.txId,
      loan: req.params.id,
    });
    if (!transaction) return res.status(404).json({ error: 'Transaction not found' });
    await logActivity(req, 'delete', 'Transaction', transaction._id, { loan: req.params.id });
    res.json({ message: 'Transaction deleted' });
  } catch (err) {
    next(err);
  }
}

export async function deleteLoan(req, res, next) {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only an admin can delete a loan' });
    }
    const loan = await Loan.findByIdAndDelete(req.params.id);
    if (!loan) return res.status(404).json({ error: 'Loan not found' });
    await Transaction.deleteMany({ loan: loan._id });
    await logActivity(req, 'delete', 'Loan', loan._id, { loanNumber: loan.loanNumber });
    res.json({ message: 'Loan and its transactions deleted' });
  } catch (err) {
    next(err);
  }
}