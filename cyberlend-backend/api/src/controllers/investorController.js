import Investor from '../models/Investor.js';
import CapitalContribution from '../models/CapitalContribution.js';
import Loan from '../models/Loan.js';

export async function createInvestor(req, res, next) {
  try {
    const investor = await Investor.create(req.body);
    res.status(201).json(investor);
  } catch (err) {
    next(err);
  }
}

export async function getInvestors(req, res, next) {
  try {
    const investors = await Investor.find().sort({ createdAt: -1 });
    res.json(investors);
  } catch (err) {
    next(err);
  }
}

export async function getInvestorById(req, res, next) {
  try {
    const investor = await Investor.findById(req.params.id);
    if (!investor) return res.status(404).json({ error: 'Investor not found' });

    const contributions = await CapitalContribution.find({ investor: investor._id })
      .populate('allocatedLoans.loan')
      .sort({ createdAt: -1 });

    res.json({ investor, contributions });
  } catch (err) {
    next(err);
  }
}

// --- Capital contributions ---

export async function createContribution(req, res, next) {
  try {
    const { investorId, amount } = req.body;
    const investor = await Investor.findById(investorId);
    if (!investor) return res.status(404).json({ error: 'Investor not found' });

    const contribution = await CapitalContribution.create({
      investor: investorId,
      amount,
      status: 'Pending',
    });
    res.status(201).json(contribution);
  } catch (err) {
    next(err);
  }
}

export async function approveContribution(req, res, next) {
  try {
    const contribution = await CapitalContribution.findById(req.params.id);
    if (!contribution) return res.status(404).json({ error: 'Contribution not found' });
    if (contribution.status === 'Approved') {
      return res.status(400).json({ error: 'Already approved' });
    }

    contribution.status = 'Approved';
    contribution.approvedAt = new Date();
    await contribution.save();

    res.json(contribution);
  } catch (err) {
    next(err);
  }
}

// --- The core of the "no double-allocating the same shilling" rule ---

export async function allocateCapital(req, res, next) {
  try {
    const { loanId, amount } = req.body;
    const contribution = await CapitalContribution.findById(req.params.id);

    if (!contribution) return res.status(404).json({ error: 'Contribution not found' });
    if (contribution.status !== 'Approved') {
      return res.status(400).json({ error: 'Only approved contributions can be allocated' });
    }

    const loan = await Loan.findById(loanId);
    if (!loan) return res.status(404).json({ error: 'Loan not found' });

    // how much of this contribution is already allocated?
    const alreadyAllocated = contribution.allocatedLoans.reduce(
      (sum, a) => sum + a.amountAllocated,
      0
    );
    const available = contribution.amount - alreadyAllocated;

    if (amount > available) {
      return res.status(400).json({
        error: `Only ${available} available on this contribution, tried to allocate ${amount}`,
      });
    }

    contribution.allocatedLoans.push({ loan: loanId, amountAllocated: amount });
    await contribution.save();

    res.json(contribution);
  } catch (err) {
    next(err);
  }
}

export async function reclaimCapital(req, res, next) {
  try {
    const { amount, profit } = req.body;
    const contribution = await CapitalContribution.findById(req.params.id);
    if (!contribution) return res.status(404).json({ error: 'Contribution not found' });

    contribution.amountReclaimed += amount || 0;
    contribution.profitReclaimed += profit || 0;
    await contribution.save();

    res.json(contribution);
  } catch (err) {
    next(err);
  }
}
