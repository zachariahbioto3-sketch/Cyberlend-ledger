import Loan from '../models/Loan.js';
import Transaction from '../models/Transaction.js';

export async function createLoan(req, res, next) {
  try {
    const loan = await Loan.create(req.body);
    res.status(201).json(loan);
  } catch (err) {
    next(err);
  }
}

export async function getLoans(req, res, next) {
  try {
    const loans = await Loan.find().populate('client').sort({ createdAt: -1 });
    res.json(loans);
  } catch (err) {
    next(err);
  }
}

export async function getLoanById(req, res, next) {
  try {
    const loan = await Loan.findById(req.params.id).populate('client');
    if (!loan) return res.status(404).json({ error: 'Loan not found' });

    const transactions = await Transaction.find({ loan: loan._id }).sort({ paidAt: -1 });
    res.json({ loan, transactions });
  } catch (err) {
    next(err);
  }
}

export async function updateLoan(req, res, next) {
  try {
    const loan = await Loan.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!loan) return res.status(404).json({ error: 'Loan not found' });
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
    res.status(201).json({ loan, transaction });
  } catch (err) {
    next(err);
  }
}

export async function deleteTransaction(req, res, next) {
  try {
    const transaction = await Transaction.findOneAndDelete({
      _id: req.params.txId,
      loan: req.params.id,
    });
    if (!transaction) return res.status(404).json({ error: 'Transaction not found' });
    res.json({ message: 'Transaction deleted' });
  } catch (err) {
    next(err);
  }
}

export async function deleteLoan(req, res, next) {
  try {
    const loan = await Loan.findByIdAndDelete(req.params.id);
    if (!loan) return res.status(404).json({ error: 'Loan not found' });
    await Transaction.deleteMany({ loan: loan._id });
    res.json({ message: 'Loan and its transactions deleted' });
  } catch (err) {
    next(err);
  }
}