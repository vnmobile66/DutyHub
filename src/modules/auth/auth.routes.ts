import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler, ApiError, sendSuccess } from '../../common/http.js';
import { authenticate, comparePassword, signAccessToken, type AuthenticatedRequest } from '../../common/auth.js';
import { User, toUserResponse } from '../users/user.model.js';

const router = Router();
const loginSchema = z.object({ email: z.string().email(), password: z.string().min(1) });
router.post('/login', asyncHandler(async (req, res) => {
  const input = loginSchema.parse(req.body);
  const user = await User.findOne({ email: input.email.toLowerCase() }).select('+passwordHash');
  if (!user || !(await comparePassword(input.password, user.passwordHash))) throw new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid credentials');
  if (user.status === 'LOCKED') throw new ApiError(403, 'USER_LOCKED', 'User account is locked');
  if (user.status === 'INACTIVE') throw new ApiError(403, 'USER_INACTIVE', 'User account is inactive');
  return sendSuccess(res, { user: toUserResponse(user), accessToken: signAccessToken(user) }, 'Login successful');
}));
router.get('/me', authenticate, asyncHandler(async (req: AuthenticatedRequest, res) => sendSuccess(res, toUserResponse(req.user!), 'User loaded')));
router.post('/logout', authenticate, asyncHandler(async (_req, res) => sendSuccess(res, null, 'Logout successful')));
router.post('/refresh-token', asyncHandler(async (_req, _res) => { throw new ApiError(501, 'NOT_IMPLEMENTED', 'Refresh token rotation is not enabled yet'); }));
export default router;
