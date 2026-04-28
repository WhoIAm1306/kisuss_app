import { Role, type User } from '../data/mockData';
import { apiClient } from './client';

interface LoginResponse {
  user: User;
}

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8090';

export const sessionApi = {
  health: apiClient.health,
  mockLogin: async (role: Role): Promise<User> => {
    const response = await fetch(
      `${API_BASE}/api/v1/dev/login`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ role }),
      },
    );

    if (!response.ok) {
      throw new Error(`Login failed: ${response.status}`);
    }

    const data = (await response.json()) as LoginResponse;
    return data.user;
  },
};
