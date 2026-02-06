import { apiFetch } from './fetch';

export interface User {
  _id: string;
  username: string;
  email: string;
  uploadCredit: number;
  apikey: string;
}

export interface AuthResponse {
  success: boolean;
  accessToken?: string;
  message?: string;
}

export interface MeResponse {
  success: boolean;
  user: User;
}

export function register(username: string, email: string, password: string) {
  return apiFetch<AuthResponse>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ username, email, password }),
  });
}

export function login(email: string, password: string) {
  return apiFetch<AuthResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function refresh() {
  return apiFetch<AuthResponse>('/api/auth/refresh', {
    method: 'POST',
  });
}

export function logout(token: string | null) {
  return apiFetch<AuthResponse>('/api/auth/logout', {
    method: 'POST',
    token,
  });
}

export function getMe(token: string | null) {
  return apiFetch<MeResponse>('/api/auth/me', {
    method: 'GET',
    token,
  });
}
