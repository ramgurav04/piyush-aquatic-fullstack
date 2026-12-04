import type { User } from '@/domain/users/user';
import type { ICustomerService } from '../contracts/customerService';
import { customerDemoAccounts } from '@/data/seed/demoAccounts';

export class MockCustomerService implements ICustomerService {
  public async getCustomers(): Promise<User[]> {
    return customerDemoAccounts.map(({ user }) => user);
  }
}

export const mockCustomerService = new MockCustomerService();
