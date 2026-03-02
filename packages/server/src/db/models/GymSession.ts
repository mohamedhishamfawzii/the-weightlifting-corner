import mongoose, { Schema, Document, Types } from 'mongoose';

export interface GymSessionDoc extends Document {
  title: string;
  date: Date;
  startTime: string;
  endTime: string;
  capacity: number;
  currentCount: number;
  createdBy: Types.ObjectId;
  notes?: string;
  isActive: boolean;
}

const gymSessionSchema = new Schema<GymSessionDoc>(
  {
    title: { type: String, required: true, trim: true },
    date: { type: Date, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    capacity: { type: Number, required: true, min: 1 },
    currentCount: { type: Number, default: 0 },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    notes: { type: String },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

gymSessionSchema.index({ date: 1, isActive: 1 });

export const GymSession = mongoose.model<GymSessionDoc>('GymSession', gymSessionSchema);
