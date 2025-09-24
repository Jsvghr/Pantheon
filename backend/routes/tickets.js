import express from 'express';
import { authenticate } from '../middlewares/auth.js';
import {
  createTicket,
  getTickets,
  getTicket,
  updateTicket,
  deleteTicket
} from '../controllers/ticketController.js';

// Add comment endpoint (reuse updateTicket for comment logic)
// POST /api/tickets/:id/comments { comment: string }
router.post('/:id/comments', authenticate, updateTicket);

const router = express.Router();

router.get('/', authenticate, getTickets);
router.post('/', authenticate, createTicket);
router.get('/:id', authenticate, getTicket);
router.put('/:id', authenticate, updateTicket);
router.delete('/:id', authenticate, deleteTicket);

export default router;
