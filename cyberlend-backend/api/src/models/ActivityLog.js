import ActivityLog from '../models/ActivityLog.js';

export async function logActivity(req, action, entityType, entityId, details = {}) {
  try {
    await ActivityLog.create({
      user: req.user.id,
      username: req.user.username,
      action,
      entityType,
      entityId,
      details,
    });
  } catch (err) {
    // Never let logging failures break the actual request
    console.error('Failed to write activity log:', err.message);
  }
}