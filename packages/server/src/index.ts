import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import mongoose from 'mongoose';
import cron from 'node-cron';
import { config } from './config.js';
import { errorHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/auth.js';
import sessionRoutes from './routes/sessions.js';
import subscriptionRoutes from './routes/subscriptions.js';
import qrRoutes from './routes/qr.js';
import athleteRoutes from './routes/athletes.js';
import attendanceRoutes from './routes/attendance.js';
import { Subscription } from './db/models/Subscription.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(cors());
app.use(express.json());

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/qr', qrRoutes);
app.use('/api/athletes', athleteRoutes);
app.use('/api/attendance', attendanceRoutes);

// Serve athlete SPA
const athleteDist = path.resolve(__dirname, '../../athlete-app/dist');
app.use('/athlete', express.static(athleteDist));
app.get('/athlete/*', (_req, res) => {
  res.sendFile(path.join(athleteDist, 'index.html'));
});

// Serve admin SPA
const adminDist = path.resolve(__dirname, '../../admin-app/dist');
app.use('/admin', express.static(adminDist));
app.get('/admin/*', (_req, res) => {
  res.sendFile(path.join(adminDist, 'index.html'));
});

// Redirect root to athlete app
app.get('/', (_req, res) => {
  res.redirect('/athlete/');
});

app.use(errorHandler);

// Cron: expire monthly subscriptions past end date (runs every hour)
cron.schedule('0 * * * *', async () => {
  try {
    const result = await Subscription.updateMany(
      { type: 'monthly', status: 'active', endDate: { $lt: new Date() } },
      { status: 'expired' }
    );
    if (result.modifiedCount > 0) {
      console.log(`Expired ${result.modifiedCount} monthly subscription(s)`);
    }
  } catch (err) {
    console.error('Subscription expiration cron error:', err);
  }
});

async function start() {
  try {
    await mongoose.connect(config.mongoUri);
    console.log('Connected to MongoDB');
    app.listen(config.port, () => {
      console.log(`Server running on port ${config.port}`);
      console.log(`Athlete app: http://localhost:${config.port}/athlete/`);
      console.log(`Admin app:   http://localhost:${config.port}/admin/`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();

export default app;
