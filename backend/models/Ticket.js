import pool from '../config/database.js';

class Ticket {
  static async create(ticketData) {
    const { title, description, userId, status = 'open' } = ticketData;
    
    const result = await pool.query(
      `INSERT INTO tickets (title, description, status, user_id) 
       VALUES ($1, $2, $3, $4) 
       RETURNING *`,
      [title, description, status, userId]
    );
    
    const ticket = result.rows[0];
    const userResult = await pool.query(
      'SELECT id, username, email FROM users WHERE id = $1',
      [userId]
    );
    
    return {
      _id: ticket.id,
      id: ticket.id,
      title: ticket.title,
      description: ticket.description,
      status: ticket.status,
      userId: {
        _id: userResult.rows[0]?.id,
        id: userResult.rows[0]?.id,
        username: userResult.rows[0]?.username,
        email: userResult.rows[0]?.email
      },
      createdAt: ticket.created_at,
      updatedAt: ticket.updated_at
    };
  }

  static async findById(id) {
    const result = await pool.query(
      `SELECT t.*, u.id as user_id, u.username, u.email 
       FROM tickets t 
       JOIN users u ON t.user_id = u.id 
       WHERE t.id = $1`,
      [id]
    );
    
    if (result.rows.length === 0) return null;
    
    const row = result.rows[0];
    return {
      _id: row.id,
      id: row.id,
      title: row.title,
      description: row.description,
      status: row.status,
      userId: {
        _id: row.user_id,
        id: row.user_id,
        username: row.username,
        email: row.email
      },
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  static async findByUserId(userId) {
    const result = await pool.query(
      `SELECT t.*, u.id as user_id, u.username, u.email 
       FROM tickets t 
       JOIN users u ON t.user_id = u.id 
       WHERE t.user_id = $1 
       ORDER BY t.created_at DESC`,
      [userId]
    );
    
    return this.formatTickets(result.rows);
  }

  static async findAll() {
    const result = await pool.query(
      `SELECT t.*, u.id as user_id, u.username, u.email 
       FROM tickets t 
       JOIN users u ON t.user_id = u.id 
       ORDER BY t.created_at DESC`
    );
    
    return this.formatTickets(result.rows);
  }

  static async find(query) {
    if (query.userId) {
      return await this.findByUserId(query.userId);
    }
    return await this.findAll();
  }

  static async update(id, updateData) {
    const fields = [];
    const values = [];
    let paramCount = 1;

    if (updateData.title !== undefined) {
      fields.push(`title = $${paramCount++}`);
      values.push(updateData.title);
    }
    if (updateData.description !== undefined) {
      fields.push(`description = $${paramCount++}`);
      values.push(updateData.description);
    }
    if (updateData.status !== undefined) {
      fields.push(`status = $${paramCount++}`);
      values.push(updateData.status);
    }

    if (fields.length === 0) {
      return await this.findById(id);
    }

    values.push(id);

    const result = await pool.query(
      `UPDATE tickets SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $${paramCount} 
       RETURNING *`,
      values
    );

    if (result.rows.length === 0) return null;

    const ticket = result.rows[0];
    const userResult = await pool.query(
      'SELECT id, username, email FROM users WHERE id = $1',
      [ticket.user_id]
    );

    return {
      _id: ticket.id,
      id: ticket.id,
      title: ticket.title,
      description: ticket.description,
      status: ticket.status,
      userId: {
        _id: userResult.rows[0].id,
        id: userResult.rows[0].id,
        username: userResult.rows[0].username,
        email: userResult.rows[0].email
      },
      createdAt: ticket.created_at,
      updatedAt: ticket.updated_at
    };
  }

  static async delete(id) {
    const result = await pool.query(
      'DELETE FROM tickets WHERE id = $1 RETURNING id',
      [id]
    );
    return result.rows[0] || null;
  }

  static formatTickets(rows) {
    return rows.map(row => ({
      _id: row.id,
      id: row.id,
      title: row.title,
      description: row.description,
      status: row.status,
      userId: {
        _id: row.user_id,
        id: row.user_id,
        username: row.username,
        email: row.email
      },
      createdAt: row.created_at,
      updatedAt: row.updated_at
    }));
  }
}

export default Ticket;
