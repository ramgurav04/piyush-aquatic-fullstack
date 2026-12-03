import { isAxiosError } from 'axios';
import { apiClient } from './apiClient';
import type { User } from '@/domain/users/user';

interface AuthenticatedUserResponse {
  id: string;
  username: string;
  name: string;
  role: 'ADMIN' | 'STAFF';
}

const toUser = (account: AuthenticatedUserResponse): User => ({
  id: account.id,
  username: account.username,
  name: account.name,
  email: account.username,
  role: account.role,
});

export class HttpManagementAuthService {
  public async getCurrentUser(): Promise<User | null> {
    try {
      const response = await apiClient.get<AuthenticatedUserResponse>('/auth/me');
      return toUser(response.data);
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 401) return null;
      throw error;
    }
  }

  public async login(username: string, password: string): Promise<User> {
    const response = await apiClient.post<AuthenticatedUserResponse>('/auth/login', {
      username,
      password,
    });
    return toUser(response.data);
  }

  public async logout(): Promise<void> {
    await apiClient.post('/auth/logout');
  }
}

export const httpManagementAuthService = new HttpManagementAuthService();
