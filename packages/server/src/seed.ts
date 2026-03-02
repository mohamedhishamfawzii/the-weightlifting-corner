import mongoose from 'mongoose';
import { config } from './config.js';
import { User } from './db/models/User.js';
import { hashPassword } from './utils/password.js';

async function seed() {
  await mongoose.connect(config.mongoUri);
  console.log('Connected to MongoDB');

  const existing = await User.findOne({ phone: 'admin' });
  if (existing) {
    console.log('Admin user already exists');
  } else {
    const password = await hashPassword('admin123');
    await User.create({
      phone: 'admin',
      password,
      name: 'Admin',
      gender: 'male',
      role: 'admin',
      isActive: true,
    });
    console.log('Admin user created (phone: admin, password: admin123)');
  }

  await mongoose.disconnect();
  console.log('Done');
}

seed().catch(console.error);
