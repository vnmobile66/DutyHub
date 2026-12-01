import { z } from 'zod';

export const normalizeEmptyString = (value: unknown) => typeof value === 'string' && value.trim() === '' ? null : value;
export const optionalTextSchema = z.preprocess(normalizeEmptyString, z.string().trim().nullable().optional());
export const optionalEmailSchema = z.preprocess(normalizeEmptyString, z.string().email().nullable().optional());
export const optionalPhoneSchema = z.preprocess(normalizeEmptyString, z.string().regex(/^\+?[0-9 ()-]{7,20}$/).nullable().optional());
