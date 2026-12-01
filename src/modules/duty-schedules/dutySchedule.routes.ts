import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { authenticate, authorizeRoles } from '../../common/auth.js';
import { ApiError, asyncHandler, sendSuccess } from '../../common/http.js';
import { User } from '../users/user.model.js';
import { DutySchedule, getDutyStatus } from './dutySchedule.model.js';

const router = Router();
const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const scheduleInput = z.object({ dutyDate: dateSchema, requiredCount: z.number().int().min(0).max(10000) });
router.use(authenticate);
router.get('/', asyncHandler(async (req, res) => {
  const filter: Record<string, unknown> = { deletedAt: null };
  if (req.query.date) filter.dutyDate = req.query.date;
  if (req.query.from || req.query.to) filter.dutyDate = { ...(req.query.from ? { $gte: req.query.from } : {}), ...(req.query.to ? { $lte: req.query.to } : {}) };
  const schedules = await DutySchedule.find(filter).populate('personnelIds', 'employeeCode fullName role department').sort({ dutyDate: 1 });
  return sendSuccess(res, schedules.map((schedule) => ({ ...schedule.toObject(), actualCount: schedule.personnelIds.length, status: getDutyStatus(schedule.requiredCount, schedule.personnelIds.length) })), 'Duty schedules loaded');
}));
router.get('/:id', asyncHandler(async (req, res) => { const schedule = await DutySchedule.findOne({ _id: req.params.id, deletedAt: null }).populate('personnelIds', 'employeeCode fullName role department'); if (!schedule) throw new ApiError(404, 'NOT_FOUND', 'Duty schedule not found'); return sendSuccess(res, { ...schedule.toObject(), actualCount: schedule.personnelIds.length, status: getDutyStatus(schedule.requiredCount, schedule.personnelIds.length) }, 'Duty schedule loaded'); }));
router.post('/', authorizeRoles('HR'), asyncHandler(async (req, res) => { const input = scheduleInput.parse(req.body); const existing = await DutySchedule.findOne({ dutyDate: input.dutyDate, deletedAt: null }); if (existing) throw new ApiError(409, 'DUTY_SCHEDULE_CONFLICT', 'A schedule already exists for this date'); const schedule = await DutySchedule.create(input); return sendSuccess(res, { ...schedule.toObject(), actualCount: 0, status: getDutyStatus(input.requiredCount, 0) }, 'Duty schedule created', null, 201); }));
router.patch('/:id', authorizeRoles('HR'), asyncHandler(async (req, res) => { const input = z.object({ requiredCount: z.number().int().min(0).max(10000) }).parse(req.body); const schedule = await DutySchedule.findOneAndUpdate({ _id: req.params.id, deletedAt: null }, input, { new: true, runValidators: true }); if (!schedule) throw new ApiError(404, 'NOT_FOUND', 'Duty schedule not found'); return sendSuccess(res, { ...schedule.toObject(), actualCount: schedule.personnelIds.length, status: getDutyStatus(schedule.requiredCount, schedule.personnelIds.length) }, 'Duty schedule updated'); }));
router.delete('/:id', authorizeRoles('HR'), asyncHandler(async (req, res) => { const schedule = await DutySchedule.findOneAndUpdate({ _id: req.params.id, deletedAt: null }, { deletedAt: new Date() }, { new: true }); if (!schedule) throw new ApiError(404, 'NOT_FOUND', 'Duty schedule not found'); return sendSuccess(res, null, 'Duty schedule deleted'); }));
router.post('/:id/assign', authorizeRoles('HR'), asyncHandler(async (req, res) => { const input = z.object({ personnelId: z.string().refine(mongoose.isValidObjectId, 'Invalid personnelId') }).parse(req.body); const [schedule, user] = await Promise.all([DutySchedule.findOne({ _id: req.params.id, deletedAt: null }), User.findById(input.personnelId)]); if (!schedule) throw new ApiError(404, 'NOT_FOUND', 'Duty schedule not found'); if (!user) throw new ApiError(404, 'NOT_FOUND', 'Personnel not found'); if (user.status !== 'ACTIVE') throw new ApiError(409, 'PERSONNEL_NOT_ACTIVE', 'Personnel is not active'); if (schedule.personnelIds.some((id) => id.equals(user._id))) throw new ApiError(409, 'PERSONNEL_ALREADY_ASSIGNED', 'Personnel is already assigned'); const conflict = await DutySchedule.findOne({ _id: { $ne: schedule._id }, dutyDate: schedule.dutyDate, deletedAt: null, personnelIds: user._id }); if (conflict) throw new ApiError(409, 'PERSONNEL_ALREADY_ASSIGNED', 'Personnel is already assigned for this date'); schedule.personnelIds.push(user._id); await schedule.save(); return sendSuccess(res, { ...schedule.toObject(), actualCount: schedule.personnelIds.length, status: getDutyStatus(schedule.requiredCount, schedule.personnelIds.length) }, 'Personnel assigned'); }));
router.delete('/:id/assign/:personnelId', authorizeRoles('HR'), asyncHandler(async (req, res) => { const schedule = await DutySchedule.findOne({ _id: req.params.id, deletedAt: null }); if (!schedule) throw new ApiError(404, 'NOT_FOUND', 'Duty schedule not found'); schedule.personnelIds = schedule.personnelIds.filter((id) => id.toString() !== req.params.personnelId); await schedule.save(); return sendSuccess(res, { ...schedule.toObject(), actualCount: schedule.personnelIds.length, status: getDutyStatus(schedule.requiredCount, schedule.personnelIds.length) }, 'Assignment removed'); }));
export default router;
