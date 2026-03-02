import mongoose, { Schema, Document, Types } from 'mongoose';

export interface SubscriptionDoc extends Document {
  athleteId: Types.ObjectId;
  type: 'monthly' | 'session_based';
  status: 'active' | 'expired' | 'cancelled';
  startDate?: Date;
  endDate?: Date;
  totalSessions?: number;
  remainingSessions?: number;
  assignedBy: Types.ObjectId;
}

const subscriptionSchema = new Schema<SubscriptionDoc>(
  {
    athleteId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['monthly', 'session_based'], required: true },
    status: { type: String, enum: ['active', 'expired', 'cancelled'], default: 'active' },
    startDate: { type: Date },
    endDate: { type: Date },
    totalSessions: { type: Number },
    remainingSessions: { type: Number },
    assignedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

subscriptionSchema.index({ athleteId: 1, status: 1 });

export const Subscription = mongoose.model<SubscriptionDoc>('Subscription', subscriptionSchema);
