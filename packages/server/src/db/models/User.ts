import mongoose, { Schema, Document } from 'mongoose';

export interface UserDoc extends Document {
  phone: string;
  password: string;
  name: string;
  gender: 'male' | 'female';
  role: 'athlete' | 'admin';
  isActive: boolean;
}

const userSchema = new Schema<UserDoc>(
  {
    phone: { type: String, required: true, unique: true, trim: true },
    password: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    gender: { type: String, enum: ['male', 'female'], required: true },
    role: { type: String, enum: ['athlete', 'admin'], default: 'athlete' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const User = mongoose.model<UserDoc>('User', userSchema);
