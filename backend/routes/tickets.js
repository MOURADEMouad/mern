import express from 'express';
import { body, validationResult } from 'express-validator';
import { authenticate, authorize } from '../middleware/auth.js';
import Ticket from '../models/Ticket.js';

const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    let tickets;
    const userRole = req.user.role?.trim() || req.user.role;
    if (userRole === 'user') {
      tickets = await Ticket.findByUserId(req.user.id);
    } else {
      tickets = await Ticket.findAll();
    }
    res.json(tickets);
  } catch (error) {
    console.error('Get tickets error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.get('/:id', authenticate, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    const userRole = req.user.role?.trim() || req.user.role;
    const ticketUserId = ticket.userId?.id || ticket.userId?._id;
    if (userRole === 'user' && ticketUserId !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(ticket);
  } catch (error) {
    console.error('Get ticket error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.post('/', [
  authenticate,
  body('title').notEmpty().withMessage('Title is required'),
  body('description').notEmpty().withMessage('Description is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, description } = req.body;
    const ticket = await Ticket.create({
      title,
      description,
      userId: req.user.id,
      status: 'open'
    });
    
    res.status(201).json(ticket);
  } catch (error) {
    console.error('Create ticket error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.put('/:id', authenticate, async (req, res) => {
  try {
    let ticket = await Ticket.findById(req.params.id);
    
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    const userRole = req.user.role?.trim() || req.user.role;

    if (userRole === 'user') {
      const ticketUserId = ticket.userId?.id || ticket.userId?._id;
      if (ticketUserId !== req.user.id) {
        return res.status(403).json({ message: 'Access denied - you can only edit your own tickets' });
      }
      ticket = await Ticket.update(req.params.id, req.body);
    } else if (userRole === 'support') {
      if (req.body.status) {
        ticket = await Ticket.update(req.params.id, { status: req.body.status });
      }
      const restrictedFields = Object.keys(req.body).filter(field => field !== 'status');
      if (restrictedFields.length > 0) {
        return res.status(403).json({ 
          message: `Support staff cannot update: ${restrictedFields.join(', ')}. You can only update ticket status.` 
        });
      }
    } else if (userRole === 'admin') {
      if (req.body.status) {
        ticket = await Ticket.update(req.params.id, { status: req.body.status });
      }
      const restrictedFields = Object.keys(req.body).filter(field => field !== 'status');
      if (restrictedFields.length > 0) {
        return res.status(403).json({ 
          message: `Admins cannot update ticket content. You can only update ticket status and manage users.` 
        });
      }
    } else {
      ticket = await Ticket.update(req.params.id, req.body);
    }

    res.json(ticket);
    
  } catch (error) {
    console.error('Update ticket error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.delete('/:id', authenticate, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    const userRole = req.user.role?.trim() || req.user.role;
    const ticketUserId = ticket.userId?.id || ticket.userId?._id;
    
    if (userRole === 'user') {
      if (ticketUserId !== req.user.id) {
        return res.status(403).json({ message: 'Access denied - you can only delete your own tickets' });
      }
    } else if (userRole === 'support') {
      return res.status(403).json({ message: 'Access denied - support staff cannot delete tickets' });
    } else if (userRole === 'admin') {
      return res.status(403).json({ message: 'Access denied - admins cannot delete tickets. Use user management for account issues.' });
    }

    await Ticket.delete(req.params.id);
    res.json({ message: 'Ticket deleted successfully' });
    
  } catch (error) {
    console.error('Delete ticket error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

export default router;
