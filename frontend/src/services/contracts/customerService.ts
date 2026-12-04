import type { User } from '@/domain/users/user';

export interface ICustomerService {
  getCustomers(): Promise<User[]>;
}
