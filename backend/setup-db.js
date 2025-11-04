import pool from './config/database.js';
import { initDatabase } from './config/initDatabase.js';
import dotenv from 'dotenv';

dotenv.config();

async function setup() {
  try {
    console.log('🔌 Connecting to PostgreSQL...');
    console.log(`Host: ${process.env.DB_HOST || 'localhost'}`);
    console.log(`Database: ${process.env.DB_NAME || 'ticketing_system'}`);
    console.log(`User: ${process.env.DB_USER || 'postgres'}`);
    
    // Test connection
    const testResult = await pool.query('SELECT NOW()');
    console.log('✅ PostgreSQL connection successful!');
    console.log(`Server time: ${testResult.rows[0].now}`);
    
    // Initialize database tables
    console.log('\n📊 Initializing database tables...');
    await initDatabase();
    
    console.log('\n✨ Database setup complete!');
    console.log('\nYou can now start your server with: npm start');
    
    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Database setup failed!');
    console.error('\nError details:');
    console.error(error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.error('\n💡 Troubleshooting:');
      console.error('1. Make sure PostgreSQL is installed and running');
      console.error('2. Check if the PostgreSQL service is started');
      console.error('3. Verify DB_HOST and DB_PORT in your .env file');
    } else if (error.code === '28P01') {
      console.error('\n💡 Troubleshooting:');
      console.error('1. Check your DB_USER and DB_PASSWORD in .env');
      console.error('2. Make sure the password matches your PostgreSQL installation');
    } else if (error.code === '3D000') {
      console.error('\n💡 Troubleshooting:');
      console.error('1. Database does not exist. Please create it first:');
      console.error('   - Using pgAdmin: Right-click Databases → Create → Database');
      console.error('   - Using psql: CREATE DATABASE ticketing_system;');
    }
    
    await pool.end();
    process.exit(1);
  }
}

setup();

