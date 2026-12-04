import { mockAuthService } from './mock/mockAuthService';
import { mockCustomerService } from './mock/mockCustomerService';
import { mockFishService } from './mock/mockFishService';
import { mockInventoryService } from './mock/mockInventoryService';
import { mockOrderService } from './mock/mockOrderService';
import { mockCartService } from './mock/mockCartService';
import { mockBreedingBatchService } from './mock/mockBreedingBatchService';
import { HttpBreedingBatchService } from './http/httpBreedingBatchService';
import { HttpFishService } from './http/httpFishService';
import { HttpInventoryService } from './http/httpInventoryService';
import { httpCustomerAuthService } from './http/httpCustomerAuthService';
import { httpCustomerService } from './http/httpCustomerService';
import { httpOrderService } from './http/httpOrderService';
import { httpTeamService } from './http/httpTeamService';
import { apiConfig } from './apiConfig';

// Select one service implementation set for the whole application.
export const authService = apiConfig.isMockMode ? mockAuthService : httpCustomerAuthService;
export const fishService = apiConfig.isMockMode ? mockFishService : new HttpFishService();
export const inventoryService = apiConfig.isMockMode ? mockInventoryService : new HttpInventoryService();
export const orderService = apiConfig.isMockMode ? mockOrderService : httpOrderService;
export const customerService = apiConfig.isMockMode ? mockCustomerService : httpCustomerService;
export const cartService = mockCartService;
export const breedingBatchService = apiConfig.isMockMode
  ? mockBreedingBatchService
  : new HttpBreedingBatchService();
export const teamService = httpTeamService;

export * from './storage';
export * from './apiConfig';
export { httpCustomerAuthService, httpCustomerService, httpOrderService };
