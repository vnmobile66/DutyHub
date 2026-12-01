import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { env } from '../config/env.js';

async function main() {
  if (!env.INITIAL_HR_EMAIL || !env.INITIAL_HR_PASSWORD) throw new Error('INITIAL_HR_EMAIL and INITIAL_HR_PASSWORD are required');
  await mongoose.connect(env.MONGODB_URI);
  const users = mongoose.connection.collection('users');
  await users.updateOne({ employeeCode: env.INITIAL_HR_EMPLOYEE_CODE }, { $set: { employeeCode: env.INITIAL_HR_EMPLOYEE_CODE, email: env.INITIAL_HR_EMAIL, passwordHash: await bcrypt.hash(env.INITIAL_HR_PASSWORD, 12), role: 'HR', status: 'ACTIVE', updatedAt: new Date() }, $setOnInsert: { createdAt: new Date() } }, { upsert: true });
  await mongoose.disconnect();
}
main().catch(async (error) => { console.error(error); await mongoose.disconnect(); process.exitCode = 1; });
