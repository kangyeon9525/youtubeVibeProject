// 2026-04-06 Created - Express app separated for Vercel serverless
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import 'dotenv/config';

import authRoutes from './routes/auth.js';
import videoRoutes from './routes/videos.js';
import subscriptionRoutes from './routes/subscriptions.js';
import likeRoutes from './routes/likes.js';
import commentRoutes from './routes/comments.js';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// MongoDB connection caching for serverless
let isConnected = false;

export const connectDB = async () => {
  if (isConnected) return;

  if (mongoose.connection.readyState === 1) {
    isConnected = true;
    return;
  }

  await mongoose.connect(process.env.MONGODB_URI);
  isConnected = true;
  console.log('MongoDB 연결 성공');
};

// Connect to DB on every request (cached)
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error('MongoDB 연결 실패:', err.message);
    res.status(500).json({ message: '데이터베이스 연결에 실패했습니다.' });
  }
});

// Routes (after DB connection middleware)
app.use('/api/auth', authRoutes);
app.use('/api/videos', videoRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/likes', likeRoutes);
app.use('/api', commentRoutes);

export default app;
