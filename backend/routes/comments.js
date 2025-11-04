import express from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import Comment from '../models/Comment.js';
import Ticket from '../models/Ticket.js';
import { body, validationResult } from 'express-validator';

const router = express.Router();

// Get all comments for a ticket
router.get('/:ticketId', authenticate, async (req, res) => {
  try {
    const { ticketId } = req.params;
    
    // Validate ticketId is a number
    const ticketIdNum = parseInt(ticketId);
    if (isNaN(ticketIdNum)) {
      return res.status(400).json({ message: 'Invalid ticket ID format' });
    }

    const comments = await Comment.find({ ticketId: ticketIdNum });
    
    res.json(comments);
  } catch (error) {
    console.error('Get comments error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create a new comment
router.post('/', [
  authenticate,
  body('ticketId').notEmpty().withMessage('Ticket ID is required'),
  body('comment').trim().notEmpty().withMessage('Comment is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { ticketId, comment } = req.body;
    const ticketIdNum = parseInt(ticketId);

    // Check if ticket exists
    const ticket = await Ticket.findById(ticketIdNum);
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    // Check permissions: User can only comment on their own tickets or if they're support/admin
    const ticketUserId = typeof ticket.userId === 'object' ? ticket.userId.id : ticket.userId;
    const reqUserId = typeof req.user._id === 'object' ? req.user._id.id : req.user._id;
    
    if (req.user.role === 'user' && ticketUserId.toString() !== reqUserId.toString()) {
      return res.status(403).json({ message: 'Access denied: You can only comment on your own tickets' });
    }

    const userId = typeof req.user._id === 'object' ? req.user._id.id : req.user._id;
    const newComment = await Comment.create({
      ticketId: ticketIdNum,
      userId: userId,
      comment
    });

    res.status(201).json(newComment);
  } catch (error) {
    console.error('Create comment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update a comment (only the author can update)
router.put('/:id', [
  authenticate,
  body('comment').trim().notEmpty().withMessage('Comment is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const commentId = parseInt(req.params.id);
    if (isNaN(commentId)) {
      return res.status(400).json({ message: 'Invalid comment ID format' });
    }

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    // Check if user is the author or admin
    const commentUserId = typeof comment.userId === 'object' ? comment.userId.id : comment.userId;
    const reqUserId = typeof req.user._id === 'object' ? req.user._id.id : req.user._id;
    
    if (commentUserId.toString() !== reqUserId.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied: You can only update your own comments' });
    }

    const updatedComment = await Comment.update(commentId, {
      comment: req.body.comment
    });

    res.json(updatedComment);
  } catch (error) {
    console.error('Update comment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete a comment (only the author or admin can delete)
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const commentId = parseInt(req.params.id);
    if (isNaN(commentId)) {
      return res.status(400).json({ message: 'Invalid comment ID format' });
    }

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    // Check if user is the author or admin
    const commentUserId = typeof comment.userId === 'object' ? comment.userId.id : comment.userId;
    const reqUserId = typeof req.user._id === 'object' ? req.user._id.id : req.user._id;
    
    if (commentUserId.toString() !== reqUserId.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied: You can only delete your own comments' });
    }

    await Comment.delete(commentId);
    res.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    console.error('Delete comment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;

