import { mockAuthService } from './mock/mockAuthService';
import { mockFishService } from './mock/mockFishService';
import { mockInventoryService } from './mock/mockInventoryService';
import { mockOrderService } from './mock/mockOrderService';
import { mockCartService } from './mock/mockCartService';
import { mockBreedingBatchService } from './mock/mockBreedingBatchService';
import { HttpBreedingBatchService } from './http/httpBreedingBatchService';
import { HttpFishService } from './http/httpFishService';
import { HttpInventoryService } from './http/httpInventoryService';
import { httpTeamService } from './http/httpTeamService';
import { apiConfig } from './apiConfig';

// Select one service implementation set for the whole application.
export const authService = mockAuthService;
export const fishService = apiConfig.isMockMode ? mockFishService : new HttpFishService();
export const inventoryService = apiConfig.isMockMode ? mockInventoryService : new HttpInventoryService();
export const orderService = mockOrderService;
export const cartService = mockCartService;
export const breedingBatchService = apiConfig.isMockMode
  ? mockBreedingBatchService
  : new HttpBreedingBatchService();
export const teamService = httpTeamService;

export * from './storage';
export * from './apiConfig';
