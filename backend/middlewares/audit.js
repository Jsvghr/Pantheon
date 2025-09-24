import AuditLog from '../models/AuditLog.js';

export const audit = (action) => async (req, res, next) => {
  const userId = req.user?._id;
  const ip = req.ip || req.headers['x-forwarded-for'] || req.connection.remoteAddress;
  const details = req.body || {};
  try {
    await AuditLog.create({
      user: userId,
      action,
      details,
      ip
    });
  } catch (err) {
    // Optionally log error
  }
  next();
};
