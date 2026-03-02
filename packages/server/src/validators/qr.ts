import { z } from 'zod';

export const generateQrSchema = z.object({
  sessionId: z.string().min(1, 'Session ID is required'),
});

export const validateQrSchema = z.object({
  token: z.string().min(1, 'Token is required'),
});
