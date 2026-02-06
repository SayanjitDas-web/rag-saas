const API_BASE = import.meta.env.VITE_API_URL || '';

type RequestConfig = RequestInit & {
  token?: string | null;
};

export async function apiFetch<T>(
  path: string,
  config: RequestConfig = {}
): Promise<T> {
  const { token, ...init } = config;
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(init.headers as Record<string, string>),
  };
  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    credentials: 'include',
    headers,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || data.error?.message || 'Request failed');
  }
  return data as T;
}

export async function apiFetchFormData<T>(
  path: string,
  formData: FormData,
  token: string | null
): Promise<T> {
  const headers: HeadersInit = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    credentials: 'include',
    headers,
    body: formData,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || data.error || 'Upload failed');
  }
  return data as T;
}
