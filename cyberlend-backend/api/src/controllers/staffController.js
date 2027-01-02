import StaffApplication from '../models/StaffApplication.js';
import User from '../models/User.js';
import { logActivity } from '../utils/activityLog.js';

export async function submitApplication(req, res, next) {
  try {
    const { fullName, phone, idNumber, address, desiredUsername, desiredPassword } = req.body;
    if (!fullName || !phone || !desiredUsername || !desiredPassword) {
      return res.status(400).json({ error: 'fullName, phone, desiredUsername and desiredPassword are required' });
    }
    const existingUser = await User.findOne({ username: desiredUsername });
    if (existingUser) return res.status(400).json({ error: 'That username is already taken' });
    const existingApp = await StaffApplication.findOne({ desiredUsername, status: 'pending' });
    if (existingApp) return res.status(400).json({ error: 'An application with that username is already pending' });
    const application = await StaffApplication.create({ fullName, phone, idNumber, address, desiredUsername, desiredPassword });
    res.status(201).json({ id: application._id, status: application.status });
  } catch (err) { next(err); }
}

export async function listApplications(req, res, next) {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};
    const applications = await StaffApplication.find(filter).select('-desiredPassword').sort({ createdAt: -1 });
    res.json(applications);
  } catch (err) { next(err); }
}

export async function approveApplication(req, res, next) {
  try {
    const application = await StaffApplication.findById(req.params.id);
    if (!application) return res.status(404).json({ error: 'Application not found' });
    if (application.status !== 'pending') return res.status(400).json({ error: `Application is already ${application.status}` });
    const existingUser = await User.findOne({ username: application.desiredUsername });
    if (existingUser) return res.status(400).json({ error: 'A user with this username already exists; reject this application instead' });
    const user = await User.create({
      username: application.desiredUsername, password: application.desiredPassword, role: 'staff',
      fullName: application.fullName, phone: application.phone, idNumber: application.idNumber, address: application.address,
    });
    await StaffApplication.updateOne({ _id: application._id }, { $set: { status: 'approved', reviewedAt: new Date() }, $unset: { desiredPassword: 1 } });
    await logActivity(req, 'approve', 'StaffApplication', application._id, { username: user.username });
    res.json({ message: 'Staff account created', user: { id: user._id, username: user.username } });
  } catch (err) { next(err); }
}

export async function rejectApplication(req, res, next) {
  try {
    const application = await StaffApplication.findById(req.params.id);
    if (!application) return res.status(404).json({ error: 'Application not found' });
    if (application.status !== 'pending') return res.status(400).json({ error: `Application is already ${application.status}` });
    await StaffApplication.updateOne({ _id: application._id }, { $set: { status: 'rejected', reviewedAt: new Date() }, $unset: { desiredPassword: 1 } });
    await logActivity(req, 'reject', 'StaffApplication', application._id, { username: application.desiredUsername });
    res.json({ message: 'Application rejected' });
  } catch (err) { next(err); }
}