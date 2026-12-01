import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler, ApiError, sendSuccess } from '../../common/http.js';
import { authorizeRoles, authenticate } from '../../common/auth.js';
import { hashPassword } from '../../common/auth.js';
import { User, toUserResponse } from './user.model.js';
import { optionalEmailSchema, optionalPhoneSchema, optionalTextSchema } from '../../common/validation.js';

const router = Router();
const userInput = z.object({ employeeCode: z.string().trim().min(1), fullName: z.string().trim().min(1), email: optionalEmailSchema, phone: optionalPhoneSchema, address: optionalTextSchema, department: optionalTextSchema, role: z.enum(['HR', 'USER']).default('USER'), password: z.string().min(12) });
const profileInput = z.object({ fullName: z.string().trim().min(1).optional(), email: optionalEmailSchema, phone: optionalPhoneSchema, address: optionalTextSchema, department: optionalTextSchema });
router.use(authenticate);
router.get('/profile/me', asyncHandler(async (req: any, res) => sendSuccess(res, toUserResponse(req.user), 'Profile loaded')));
router.patch('/profile/me', asyncHandler(async (req: any, res) => { const input = profileInput.parse(req.body); const user = await User.findByIdAndUpdate(req.user.id, { $set: input }, { new: true, runValidators: true }).select('+passwordHash'); if (!user) throw new ApiError(404, 'NOT_FOUND', 'User not found'); return sendSuccess(res, toUserResponse(user), 'Profile updated'); }));
router.get('/', authorizeRoles('HR'), asyncHandler(async (req, res) => { const page = Math.max(Number(req.query.page) || 1, 1); const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 100); const filter: Record<string, unknown> = {}; if (req.query.search) filter.$or = [{ fullName: new RegExp(String(req.query.search), 'i') }, { employeeCode: new RegExp(String(req.query.search), 'i') }]; if (req.query.role) filter.role = req.query.role; if (req.query.status) filter.status = req.query.status; const [users, total] = await Promise.all([User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit), User.countDocuments(filter)]); return sendSuccess(res, users.map(toUserResponse), 'Users loaded', { page, limit, total, totalPages: Math.ceil(total / limit) }); }));
router.post('/', authorizeRoles('HR'), asyncHandler(async (req, res) => { const input = userInput.parse(req.body); const { password, ...profile } = input; const user = await User.create({ ...profile, passwordHash: await hashPassword(password) }); return sendSuccess(res, toUserResponse(user), 'User created', null, 201); }));
router.get('/:id', authorizeRoles('HR'), asyncHandler(async (req, res) => { const user = await User.findById(req.params.id); if (!user) throw new ApiError(404, 'NOT_FOUND', 'User not found'); return sendSuccess(res, toUserResponse(user), 'User loaded'); }));
router.patch('/:id/status', authorizeRoles('HR'), asyncHandler(async (req: any, res) => { const input = z.object({ status: z.enum(['ACTIVE', 'LOCKED', 'INACTIVE']) }).parse(req.body); const user = await User.findByIdAndUpdate(req.params.id, { status: input.status }, { new: true }); if (!user) throw new ApiError(404, 'NOT_FOUND', 'User not found'); return sendSuccess(res, toUserResponse(user), 'User status updated'); }));
export default router;
