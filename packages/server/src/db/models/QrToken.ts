import mongoose, { Schema, Document, Types } from 'mongoose';

export interface QrTokenDoc extends Document {
  athleteId: Types.ObjectId;
  sessionId: Types.ObjectId;
  token: string;
  expiresAt: Date;
  used: boolean;
  usedAt?: Date;
}

const qrTokenSchema = new Schema<QrTokenDoc>(
  {
    athleteId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    sessionId: { type: Schema.Types.ObjectId, ref: 'GymSession', required: true },
    token: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
    used: { type: Boolean, default: false },
    usedAt: { type: Date },
  },
  { timestamps: true }
);

qrTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
qrTokenSchema.index({ token: 1 });

export const QrToken = mongoose.model<QrTokenDoc>('QrToken', qrTokenSchema);
