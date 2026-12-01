import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.js';
import { ApiError } from './http.js';
import { User, type UserDocument, type UserRole } from '../modules/users/user.model.js';

export interface AuthenticatedRequest extends Request { user?: UserDocument; }
export function signAccessToken(user: UserDocument) { return jwt.sign({ sub: user.id, role: user.role }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] }); }
export async function hashPassword(password: string) { return bcrypt.hash(password, 12); }
export async function comparePassword(password: string, hash: string) { return bcrypt.compare(password, hash); }

export async function authenticate(req: AuthenticatedRequest, _res: Response, next: NextFunction) {
  try {
    const header = req.header('authorization');
    if (!header?.startsWith('Bearer ')) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication required');
    const payload = jwt.verify(header.slice(7), env.JWT_SECRET) as jwt.JwtPayload;
    const user = await User.findById(payload.sub).select('+passwordHash');
    if (!user) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication required');
    if (user.status === 'LOCKED') throw new ApiError(403, 'USER_LOCKED', 'User account is locked');
    if (user.status === 'INACTIVE') throw new ApiError(403, 'USER_INACTIVE', 'User account is inactive');
    req.user = user;
    next();
  } catch (error) {
    if (error instanceof ApiError) return next(error);
    return next(new ApiError(401, 'TOKEN_INVALID', 'Invalid or expired token'));
  }
}

export function authorizeRoles(...roles: UserRole[]) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction) => req.user && roles.includes(req.user.role) ? next() : next(new ApiError(403, 'FORBIDDEN', 'Insufficient permissions'));
}
