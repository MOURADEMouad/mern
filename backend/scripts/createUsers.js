import pool from '../config/database.js';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

async function createUsers() {
  try {
    console.log('🔐 Creating users...\n');

    const users = [
      {
        username: 'admin',
        email: 'admin@example.com',
        password: 'admin123',
        role: 'admin'
      },
      {
        username: 'user',
        email: 'user@example.com',
        password: 'user123',
        role: 'user'
      },
      {
        username: 'support',
        email: 'support@example.com',
        password: 'support123',
        role: 'support'
      }
    ];

    for (const userData of users) {
      // Check if user already exists
      const existingUser = await pool.query(
        'SELECT id FROM users WHERE email = $1 OR username = $2',
        [userData.email.toLowerCase(), userData.username]
      );

      if (existingUser.rows.length > 0) {
        console.log(`⚠️  User "${userData.username}" already exists, skipping...`);
        continue;
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 12);

      // Insert user
      const result = await pool.query(
        `INSERT INTO users (username, email, password, role) 
         VALUES ($1, $2, $3, $4) 
         RETURNING id, username, email, role, created_at`,
        [userData.username, userData.email.toLowerCase(), hashedPassword, userData.role]
      );

      const user = result.rows[0];
      console.log(`✅ Created ${userData.role}:`);
      console.log(`   Username: ${user.username}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Password: ${userData.password}`);
      console.log(`   Role: ${user.role}`);
      console.log(`   ID: ${user.id}\n`);
    }

    console.log('✨ All users created successfully!\n');
    console.log('📋 Login Credentials:');
    console.log('==========================================');
    console.log('Admin:');
    console.log('  Email: admin@example.com');
    console.log('  Password: admin123');
    console.log('');
    console.log('User:');
    console.log('  Email: user@example.com');
    console.log('  Password: user123');
    console.log('');
    console.log('Support:');
    console.log('  Email: support@example.com');
    console.log('  Password: support123');
    console.log('==========================================\n');

    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating users:', error.message);
    await pool.end();
    process.exit(1);
  }
}

createUsers();
