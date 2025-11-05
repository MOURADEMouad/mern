import pool from '../config/database.js';
import dotenv from 'dotenv';

dotenv.config();

async function dropCommentsTable() {
  try {
    console.log('🗑️  Dropping comments table...\n');
    
    await pool.query('DROP TABLE IF EXISTS comments CASCADE');
    
    console.log('✅ Comments table dropped successfully!\n');
    
    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error dropping comments table:', error.message);
    await pool.end();
    process.exit(1);
  }
}

dropCommentsTable();

