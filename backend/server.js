import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import authRoutes from './routes/auth.js';
import ticketRoutes from './routes/tickets.js';
import userRoutes from './routes/users.js';
import commentRoutes from './routes/comments.js';
import { initDatabase } from './config/initDatabase.js';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/users', userRoutes);
app.use('/api/comments', commentRoutes);

app.get('/api/test', (req, res) => {
  res.json({ message: 'Backend is working!' });
});

const PORT = process.env.PORT || 5000;

initDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Test API: http://localhost:${PORT}/api/test`);
      console.log(`PostgreSQL database: ${process.env.DB_NAME || 'ticketing_system'}`);
    });
  })
  .catch(err => {
    console.error('Database initialization error:', err);
    process.exit(1);
  });
