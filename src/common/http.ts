import type { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';

export class ApiError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(statusCode: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export function sendSuccess<T>(res: Response, data: T, message: string, meta: unknown = null, status = 200) {
  return res.status(status).json({ success: true, message, data, meta });
}

export function asyncHandler(handler: (req: Request, res: Response, next: NextFunction) => Promise<unknown>) {
  return (req: Request, res: Response, next: NextFunction) => Promise.resolve(handler(req, res, next)).catch(next);
}

export function errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  let apiError: ApiError;
  if (error instanceof ApiError) {
    apiError = error;
  } else if (error instanceof z.ZodError) {
    apiError = new ApiError(422, 'VALIDATION_ERROR', 'Request validation failed', error.flatten());
  } else if (error instanceof mongoose.Error.CastError) {
    apiError = new ApiError(400, 'INVALID_ID', 'Invalid resource identifier');
  } else if (error instanceof mongoose.Error.ValidationError) {
    apiError = new ApiError(422, 'VALIDATION_ERROR', 'Request validation failed', error.errors);
  } else if (typeof error === 'object' && error !== null && 'code' in error && error.code === 11000) {
    apiError = new ApiError(409, 'DUPLICATE_RESOURCE', 'A record with the same unique value already exists');
  } else {
    console.error(error);
    apiError = new ApiError(500, 'INTERNAL_SERVER_ERROR', 'Internal server error');
  }
  return res.status(apiError.statusCode).json({ success: false, message: apiError.message, error: { code: apiError.code, ...(apiError.details ? { details: apiError.details } : {}) } });
}

export function notFoundHandler(_req: Request, res: Response) {
  return res.status(404).json({ success: false, message: 'Resource not found', error: { code: 'NOT_FOUND' } });
}
