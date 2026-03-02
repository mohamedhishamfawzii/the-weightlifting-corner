import { z } from 'zod';

export const createSubscriptionSchema = z.object({
  athleteId: z.string().min(1, 'Athlete ID is required'),
  type: z.enum(['monthly', 'session_based']),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  totalSessions: z.number().int().min(1).optional(),
});

export const updateSubscriptionSchema = z.object({
  status: z.enum(['active', 'expired', 'cancelled']).optional(),
  endDate: z.string().optional(),
  remainingSessions: z.number().int().min(0).optional(),
});
