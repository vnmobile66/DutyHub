import mongoose, { Schema } from 'mongoose';

export type DutyStatus = 'EMPTY' | 'SHORTAGE' | 'ENOUGH' | 'EXCESS';
export interface DutyScheduleDocument extends mongoose.Document {
  dutyDate: string;
  requiredCount: number;
  personnelIds: mongoose.Types.ObjectId[];
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const schema = new Schema<DutyScheduleDocument>({
  dutyDate: { type: String, required: true },
  requiredCount: { type: Number, required: true, min: 0, max: 10000 },
  personnelIds: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  deletedAt: { type: Date, default: null }
}, { timestamps: true, versionKey: false });
schema.index({ dutyDate: 1 }, { unique: true, partialFilterExpression: { deletedAt: null } });
export const DutySchedule = mongoose.model<DutyScheduleDocument>('DutySchedule', schema);

export function getDutyStatus(requiredCount: number, actualCount: number): DutyStatus {
  if (requiredCount === 0 || actualCount === requiredCount) return 'ENOUGH';
  if (actualCount === 0) return 'EMPTY';
  if (actualCount < requiredCount) return 'SHORTAGE';
  return 'EXCESS';
}
