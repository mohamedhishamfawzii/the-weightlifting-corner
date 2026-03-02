import mongoose, { Schema, Document, Types } from 'mongoose';

export interface AttendanceDoc extends Document {
  athleteId: Types.ObjectId;
  sessionId: Types.ObjectId;
  subscriptionId: Types.ObjectId;
  checkedInAt: Date;
  checkedInBy: Types.ObjectId;
}

const attendanceSchema = new Schema<AttendanceDoc>(
  {
    athleteId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    sessionId: { type: Schema.Types.ObjectId, ref: 'GymSession', required: true },
    subscriptionId: { type: Schema.Types.ObjectId, ref: 'Subscription', required: true },
    checkedInAt: { type: Date, default: Date.now },
    checkedInBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

attendanceSchema.index({ athleteId: 1, sessionId: 1 }, { unique: true });

export const Attendance = mongoose.model<AttendanceDoc>('Attendance', attendanceSchema);
