import express from 'express';
import { authenticate, authorize } from '../middlewares/auth.js';
import AuditLog from '../models/AuditLog.js';

const router = express.Router();

// GET /api/audit-logs - Admin only
router.get('/', authenticate, authorize('admin'), async (req, res) => {
  try {
    const logs = await AuditLog.find().populate('user', 'username email role').sort({ createdAt: -1 }).limit(100);
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch audit logs' });
  }
});

export default router;
