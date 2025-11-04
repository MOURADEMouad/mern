import pool from '../config/database.js';
import bcrypt from 'bcryptjs';

class User {
  static async create(userData) {
    const { username, email, password, role = 'user' } = userData;
    const hashedPassword = await bcrypt.hash(password, 12);
    
    const result = await pool.query(
      `INSERT INTO users (username, email, password, role) 
       VALUES ($1, $2, $3, $4) 
       RETURNING id, username, email, role, created_at, updated_at`,
      [username, email.toLowerCase(), hashedPassword, role]
    );
    
    const row = result.rows[0];
    return {
      _id: row.id,
      id: row.id,
      username: row.username,
      email: row.email,
      role: row.role?.trim() || row.role,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  static async findByEmail(email) {
    const result = await pool.query(
      'SELECT id, username, email, password, role, created_at, updated_at FROM users WHERE email = $1',
      [email.toLowerCase()]
    );
    return result.rows[0] || null;
  }

  static async findById(id) {
    const result = await pool.query(
      'SELECT id, username, email, role, created_at, updated_at FROM users WHERE id = $1',
      [id]
    );
    if (!result.rows[0]) return null;
    const row = result.rows[0];
    return {
      _id: row.id,
      id: row.id,
      username: row.username,
      email: row.email,
      role: row.role?.trim() || row.role,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  static async findOne(query) {
    if (query.$or) {
      const conditions = query.$or;
      const email = conditions.find(c => c.email)?.email;
      const username = conditions.find(c => c.username)?.username;
      
      if (email && username) {
        const result = await pool.query(
          'SELECT id, username, email, password, role, created_at, updated_at FROM users WHERE email = $1 OR username = $2',
          [email.toLowerCase(), username]
        );
        return result.rows[0] || null;
      } else if (email) {
        return await this.findByEmail(email);
      } else if (username) {
        const result = await pool.query(
          'SELECT id, username, email, password, role, created_at, updated_at FROM users WHERE username = $1',
          [username]
        );
        return result.rows[0] || null;
      }
    }
    
    if (query.email) {
      return await this.findByEmail(query.email);
    }
    
    return null;
  }

  static async findAll() {
    const result = await pool.query(
      'SELECT id, username, email, role, created_at, updated_at FROM users ORDER BY created_at DESC'
    );
    return result.rows.map(row => ({
      _id: row.id,
      id: row.id,
      username: row.username,
      email: row.email,
      role: row.role?.trim() || row.role,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    }));
  }

  static async updateRole(id, role) {
    const result = await pool.query(
      `UPDATE users SET role = $1, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $2 
       RETURNING id, username, email, role, created_at, updated_at`,
      [role.trim(), id]
    );
    if (!result.rows[0]) return null;
    const row = result.rows[0];
    return {
      _id: row.id,
      id: row.id,
      username: row.username,
      email: row.email,
      role: row.role?.trim() || row.role,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  static async delete(id) {
    const result = await pool.query(
      'DELETE FROM users WHERE id = $1 RETURNING id',
      [id]
    );
    return result.rows[0] || null;
  }

  static async comparePassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }
}

export default User;
