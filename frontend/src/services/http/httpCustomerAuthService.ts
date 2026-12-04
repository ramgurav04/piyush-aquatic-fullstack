import { isAxiosError } from 'axios';
import type { CustomerRegistration, User } from '@/domain/users/user';
import type { IAuthService, LoginCredentials } from '../contracts/authService';
import { apiClient } from './apiClient';

interface CustomerAccountResponse {
  id: string;
  email: string;
  name: string;
  phone: string;
  accountType: 'INDIVIDUAL' | 'BUSINESS';
  businessName?: string | null;
  businessDetails?: string | null;
}

const toUser = (account: CustomerAccountResponse): User => ({
  id: account.id,
  name: account.name,
  email: account.email,
  role: 'CUSTOMER',
  phone: account.phone,
  accountType: account.accountType,
  businessName: account.businessName ?? undefined,
  businessDetails: account.businessDetails ?? undefined,
});

export class HttpCustomerAuthService implements IAuthService {
  public getCurrentUser(): User | null {
    return null;
  }

  public async getSessionUser(): Promise<User | null> {
    try {
      const response = await apiClient.get<CustomerAccountResponse>('/customer-auth/me');
      return toUser(response.data);
    } catch (error) {
      if (isAxiosError(error) && [401, 403].includes(error.response?.status ?? 0)) return null;
      throw error;
    }
  }

  public async login({ email, password }: LoginCredentials): Promise<User> {
    const response = await apiClient.post<CustomerAccountResponse>('/customer-auth/login', {
      email,
      password,
    });
    return toUser(response.data);
  }

  public async signup(data: CustomerRegistration): Promise<User> {
    const response = await apiClient.post<CustomerAccountResponse>('/customer-auth/signup', data);
    return toUser(response.data);
  }

  public async logout(): Promise<void> {
    await apiClient.post('/customer-auth/logout');
  }

  public async updateProfile(updates: Partial<User>): Promise<User> {
    const response = await apiClient.put<CustomerAccountResponse>('/customer-auth/profile', {
      name: updates.name,
      phone: updates.phone,
      businessName: updates.businessName,
      businessDetails: updates.businessDetails,
    });
    return toUser(response.data);
  }
}

export const httpCustomerAuthService = new HttpCustomerAuthService();
