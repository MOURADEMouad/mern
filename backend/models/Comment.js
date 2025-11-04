import pool from '../config/database.js';

class Comment {
  static async create(commentData) {
    const { ticketId, userId, comment } = commentData;
    
    const result = await pool.query(
      `INSERT INTO comments (ticket_id, user_id, comment) 
       VALUES ($1, $2, $3) 
       RETURNING *`,
      [ticketId, userId, comment]
    );
    
    const row = result.rows[0];
    const userResult = await pool.query(
      'SELECT id, username, email FROM users WHERE id = $1',
      [userId]
    );
    
    return {
      _id: row.id,
      id: row.id,
      ticketId: row.ticket_id,
      userId: {
        _id: userResult.rows[0]?.id,
        id: userResult.rows[0]?.id,
        username: userResult.rows[0]?.username,
        email: userResult.rows[0]?.email
      },
      comment: row.comment,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  static async findById(id) {
    const result = await pool.query(
      `SELECT c.*, u.id as user_id, u.username, u.email 
       FROM comments c 
       JOIN users u ON c.user_id = u.id 
       WHERE c.id = $1`,
      [id]
    );
    
    if (result.rows.length === 0) return null;
    
    const row = result.rows[0];
    return {
      _id: row.id,
      id: row.id,
      ticketId: row.ticket_id,
      userId: {
        _id: row.user_id,
        id: row.user_id,
        username: row.username,
        email: row.email
      },
      comment: row.comment,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  static async findByTicketId(ticketId) {
    const result = await pool.query(
      `SELECT c.*, u.id as user_id, u.username, u.email 
       FROM comments c 
       JOIN users u ON c.user_id = u.id 
       WHERE c.ticket_id = $1 
       ORDER BY c.created_at DESC`,
      [ticketId]
    );
    
    return this.formatComments(result.rows);
  }

  static async find(query) {
    if (query.ticketId) {
      return await this.findByTicketId(query.ticketId);
    }
    return [];
  }

  static async update(id, updateData) {
    const result = await pool.query(
      `UPDATE comments 
       SET comment = $1, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $2 
       RETURNING *`,
      [updateData.comment, id]
    );

    if (result.rows.length === 0) return null;

    const row = result.rows[0];
    const userResult = await pool.query(
      'SELECT id, username, email FROM users WHERE id = $1',
      [row.user_id]
    );

    return {
      _id: row.id,
      id: row.id,
      ticketId: row.ticket_id,
      userId: {
        _id: userResult.rows[0].id,
        id: userResult.rows[0].id,
        username: userResult.rows[0].username,
        email: userResult.rows[0].email
      },
      comment: row.comment,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  static async delete(id) {
    const result = await pool.query(
      'DELETE FROM comments WHERE id = $1 RETURNING id',
      [id]
    );
    return result.rows[0] || null;
  }

  static formatComments(rows) {
    return rows.map(row => ({
      _id: row.id,
      id: row.id,
      ticketId: row.ticket_id,
      userId: {
        _id: row.user_id,
        id: row.user_id,
        username: row.username,
        email: row.email
      },
      comment: row.comment,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    }));
  }
}

export default Comment;
