import axios from 'axios';
import { createMockAdapter, isDemoMode } from './mockBackend';
import type {
  AdminUser,
  AuthUser,
  CreateQuotePayload,
  CreateShipmentPayload,
  CreateTrackingPayload,
  Quote,
  Role,
  ShipmentRequestDetails,
  ShipmentRequestSummary,
  TrackingEvent,
  UserStatus,
} from '../types';

export const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/+$/, '');

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  ...(isDemoMode ? { adapter: createMockAdapter() } : {}),
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      localStorage.removeItem('token');
    }
    return Promise.reject(error);
  },
);

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string | string[] } | undefined;
    const message = data?.message;
    if (Array.isArray(message) && message.length > 0) {
      return message.join(', ');
    }
    if (typeof message === 'string' && message.length > 0) {
      return message;
    }
  }
  return fallback;
}

export const shipmentService = {
  create: (data: CreateShipmentPayload) => api.post<ShipmentRequestSummary>('/shipments/requests', data),
  getAll: () => api.get<ShipmentRequestSummary[]>('/shipments/requests'),
  getById: (id: string) => api.get<ShipmentRequestDetails>(`/shipments/requests/${encodeURIComponent(id)}`),
  cancel: (id: string) => api.patch<ShipmentRequestSummary>(`/shipments/requests/${encodeURIComponent(id)}/cancel`),
};

export const quoteService = {
  create: (requestId: string, data: CreateQuotePayload) =>
    api.post<Quote>('/quotes', { ...data, requestId }),
  getByRequest: (requestId: string) =>
    api.get<Quote[]>(`/quotes/request/${encodeURIComponent(requestId)}`),
  accept: (quoteId: string) =>
    api.patch<Quote>(`/quotes/${encodeURIComponent(quoteId)}/status`, { status: 'ACCEPTED' }),
  decline: (quoteId: string) =>
    api.patch<Quote>(`/quotes/${encodeURIComponent(quoteId)}/status`, { status: 'DECLINED' }),
};

export const trackingService = {
  getHistory: (shipmentId: string) =>
    api.get<TrackingEvent[]>(`/shipments/${encodeURIComponent(shipmentId)}/tracking`),
  addUpdate: (shipmentId: string, data: CreateTrackingPayload) =>
    api.post<TrackingEvent>(`/shipments/${encodeURIComponent(shipmentId)}/tracking`, data),
};

export const userService = {
  me: () => api.get<AuthUser>('/users/me'),
  updateProfile: (data: { name?: string; companyName?: string }) =>
    api.patch<AuthUser>('/users/me', data),
  list: (filters?: { role?: Role; status?: UserStatus }) =>
    api.get<AdminUser[]>('/users/admin', { params: filters }),
  setStatus: (id: string, status: UserStatus) =>
    api.patch<AdminUser>(`/users/admin/${encodeURIComponent(id)}/status`, { status }),
};

export default api;
