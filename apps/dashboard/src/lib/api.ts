const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

function token() {
  return typeof window !== 'undefined' ? localStorage.getItem('token') : null;
}

export async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(API + path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token() ? { Authorization: `Bearer ${token()}` } : {}),
      ...(options?.headers ?? {}),
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message ?? `Request failed: ${res.status}`);
  }

  return res.json();
}

export const login  = (email: string, password: string) =>
  apiFetch<{ access_token: string }>('/auth/login', {
    method: 'POST', body: JSON.stringify({ email, password }),
  });

export const getAds = () => apiFetch<Ad[]>('/ads');

export const createAd = (data: Partial<Ad>) =>
  apiFetch<Ad>('/ads', { method: 'POST', body: JSON.stringify(data) });

export const updateAd = (id: string, data: Partial<Ad>) =>
  apiFetch<Ad>(`/ads/${id}`, { method: 'PATCH', body: JSON.stringify(data) });

export const getMe = () =>
  apiFetch<{ id: string; email: string; role: string; business_id: string | null }>('/auth/me');

export const getBusinesses = () => apiFetch<Business[]>('/businesses');

export const createBusiness = (data: { name: string; plan?: string }) =>
  apiFetch<Business>('/businesses', { method: 'POST', body: JSON.stringify(data) });

export const createBusinessUser = (businessId: string, data: { email: string; password: string; role?: string }) =>
  apiFetch(`/businesses/${businessId}/users`, { method: 'POST', body: JSON.stringify(data) });

export interface Business {
  id: string;
  name: string;
  plan: 'starter' | 'business' | 'enterprise';
  created_at: string;
  _count: { users: number; locations: number; ads: number };
}

export const getStats = () =>
  apiFetch<Stats>('/stats');

export interface Ad {
  id: string;
  title: string;
  media_url: string;
  type: 'image' | 'video';
  duration_seconds: number;
  skip_allowed: boolean;
  is_active: boolean;
  business_id: string;
  created_at: string;
}

export interface Stats {
  total_sessions: number;
  active_ads: number;
  per_location: { location_id: string; location_name: string; sessions: number }[];
}
