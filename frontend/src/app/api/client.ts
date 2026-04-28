const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8090';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
    ...init,
  });

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }

  return (await response.json()) as T;
}

export interface HealthResponse {
  service: string;
  status: string;
  timestamp: string;
}

export const apiClient = {
  health: () => request<HealthResponse>('/api/v1/health'),
};
