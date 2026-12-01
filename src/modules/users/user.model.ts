import mongoose, { Schema } from 'mongoose';

export type UserRole = 'HR' | 'USER';
export type UserStatus = 'ACTIVE' | 'LOCKED' | 'INACTIVE';

export interface UserDocument extends mongoose.Document {
  employeeCode: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  department: string | null;
  role: UserRole;
  status: UserStatus;
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<UserDocument>({
  employeeCode: { type: String, required: true, unique: true, trim: true },
  fullName: { type: String, required: true, trim: true },
  email: { type: String, default: null, lowercase: true, trim: true },
  phone: { type: String, default: null, trim: true },
  address: { type: String, default: null, trim: true },
  department: { type: String, default: null, trim: true },
  role: { type: String, enum: ['HR', 'USER'], required: true, default: 'USER' },
  status: { type: String, enum: ['ACTIVE', 'LOCKED', 'INACTIVE'], required: true, default: 'ACTIVE' },
  passwordHash: { type: String, required: true, select: false }
}, { timestamps: true, versionKey: false });

userSchema.index({ email: 1 }, { unique: true, partialFilterExpression: { email: { $type: 'string' } } });
export const User = mongoose.model<UserDocument>('User', userSchema);

export function toUserResponse(user: UserDocument | Record<string, unknown>) {
  const value = 'toObject' in user && typeof user.toObject === 'function' ? user.toObject() : user;
  const { passwordHash: _passwordHash, ...safe } = value as Record<string, unknown>;
  return safe;
}
