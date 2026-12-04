import type { User } from '@/domain/users/user';
import type { ICustomerService } from '../contracts/customerService';
import { apiClient } from './apiClient';

interface CustomerAccountResponse {
  id: string;
  email: string;
  name: string;
  phone: string;
  accountType: 'INDIVIDUAL' | 'BUSINESS';
  businessName?: string | null;
  businessDetails?: string | null;
  active: boolean;
}

export class HttpCustomerService implements ICustomerService {
  public async getCustomers(): Promise<User[]> {
    const response = await apiClient.get<CustomerAccountResponse[]>('/admin/customers');
    return response.data.map((customer) => ({
      id: customer.id,
      email: customer.email,
      name: customer.name,
      phone: customer.phone,
      role: 'CUSTOMER',
      accountType: customer.accountType,
      businessName: customer.businessName ?? undefined,
      businessDetails: customer.businessDetails ?? undefined,
      active: customer.active,
    }));
  }
}

export const httpCustomerService = new HttpCustomerService();
