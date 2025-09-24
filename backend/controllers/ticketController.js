import Ticket from '../models/Ticket.js';

export const createTicket = async (req, res) => {
  try {
    const { title, description, priority } = req.body;
    const ticket = await Ticket.create({
      title,
      description,
      priority: priority || 'medium',
      user: req.user._id,
      assignHistory: [],
      comments: []
    });
    res.status(201).json(ticket);
  } catch (err) {
    res.status(400).json({ message: 'Failed to create ticket', error: err.message });
  }
};

export const getTickets = async (req, res) => {
  try {
    const filter = {};
    if (req.user.role !== 'admin') {
      filter.user = req.user._id;
    }
    // Filtering by status
    if (req.query.status) {
      filter.status = req.query.status;
    }
    // Search by title/description
    let searchRegex = null;
    if (req.query.search) {
      searchRegex = new RegExp(req.query.search, 'i');
    }
    let query = Ticket.find(filter);
    if (searchRegex) {
      query = query.find({ $or: [
        { title: searchRegex },
        { description: searchRegex }
      ] });
    }
    // Sorting
    let sort = { createdAt: -1 };
    if (req.query.sort === 'priority') {
      // Custom sort: critical > high > medium > low
      sort = { priority: 1, createdAt: -1 };
    } else if (req.query.sort === 'date_asc') {
      sort = { createdAt: 1 };
    }
    const tickets = await query.populate('user', 'username').sort(sort);
    res.json(tickets);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch tickets' });
  }
};

export const getTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id).populate('user', 'username');
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }
    if (req.user.role !== 'admin' && !ticket.user.equals(req.user._id)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    res.json(ticket);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch ticket' });
  }
};


export const updateTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }
    const { title, description, status, priority, assignedTo, comment } = req.body;
    const isOwner = ticket.user.equals(req.user._id);
    const isAdmin = req.user.role === 'admin';
    const isModerator = req.user.role === 'moderator';

    // Comments: anyone with access can add
    if (comment && typeof comment === 'string' && comment.trim()) {
      ticket.comments.push({ user: req.user._id, text: comment, at: new Date() });
    }

    // RBAC: Only admin can assign/close, moderator can update but not close, user can only update own ticket (not status/assign)
    if (isAdmin) {
      if (title) {
        ticket.title = title;
      }
      if (description) {
        ticket.description = description;
      }
      if (status) {
        ticket.status = status;
      }
      if (priority) {
        ticket.priority = priority;
      }
      if (assignedTo && assignedTo !== String(ticket.assignedTo)) {
        ticket.assignHistory.push({ from: ticket.assignedTo, to: assignedTo, at: new Date() });
        ticket.assignedTo = assignedTo;
      }
    } else if (isModerator) {
      if (!isOwner) {
        return res.status(403).json({ message: 'Forbidden' });
      }
      if (title) {
        ticket.title = title;
      }
      if (description) {
        ticket.description = description;
      }
      if (priority) {
        ticket.priority = priority;
      }
      // Moderator cannot close (set resolved)
      if (status && status !== 'resolved') {
        ticket.status = status;
      }
    } else if (isOwner) {
      if (title) {
        ticket.title = title;
      }
      if (description) {
        ticket.description = description;
      }
      if (priority) {
        ticket.priority = priority;
      }
      // User cannot change status or assign
    } else {
      return res.status(403).json({ message: 'Forbidden' });
    }
    ticket.updatedAt = new Date();
    await ticket.save();
    res.json(ticket);
  } catch (err) {
    res.status(400).json({ message: 'Failed to update ticket', error: err.message });
  }
};

export const deleteTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }
    if (req.user.role !== 'admin' && !ticket.user.equals(req.user._id)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    await ticket.deleteOne();
    res.json({ message: 'Ticket deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete ticket' });
  }
};
