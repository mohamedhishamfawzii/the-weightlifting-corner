export type Role = 'athlete' | 'admin';
export type Gender = 'male' | 'female';
export type SubscriptionType = 'monthly' | 'session_based';
export type SubscriptionStatus = 'active' | 'expired' | 'cancelled';

export interface IUser {
  _id: string;
  phone: string;
  name: string;
  gender: Gender;
  role: Role;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface IGymSession {
  _id: string;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  capacity: number;
  currentCount: number;
  createdBy: string;
  notes?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ISubscription {
  _id: string;
  athleteId: string | IUser;
  type: SubscriptionType;
  status: SubscriptionStatus;
  startDate?: string;
  endDate?: string;
  totalSessions?: number;
  remainingSessions?: number;
  assignedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface IAttendance {
  _id: string;
  athleteId: string | IUser;
  sessionId: string | IGymSession;
  subscriptionId: string | ISubscription;
  checkedInAt: string;
  checkedInBy: string;
}

export interface IQrToken {
  _id: string;
  athleteId: string;
  sessionId: string;
  token: string;
  expiresAt: string;
  used: boolean;
  usedAt?: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface LoginResponse {
  token: string;
  user: IUser;
}

export const SUBSCRIPTION_TYPES: SubscriptionType[] = ['monthly', 'session_based'];
export const SUBSCRIPTION_STATUSES: SubscriptionStatus[] = ['active', 'expired', 'cancelled'];
export const ROLES: Role[] = ['athlete', 'admin'];
export const GENDERS: Gender[] = ['male', 'female'];
export const QR_TOKEN_TTL_MINUTES = 5;
