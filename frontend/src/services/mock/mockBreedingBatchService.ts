import type { BreedingBatch } from '@/domain/fish/batch';
import type { CreateBreedingBatchParams, IBreedingBatchService } from '../contracts/breedingBatchService';
import { storage } from '../storage';

const BREEDING_BATCHES_STORAGE_KEY = 'breeding_batches';

export class MockBreedingBatchService implements IBreedingBatchService {
  public async getBatches(): Promise<BreedingBatch[]> {
    return storage.getItem<BreedingBatch[]>(BREEDING_BATCHES_STORAGE_KEY, []);
  }

  public async createBatch(batch: CreateBreedingBatchParams): Promise<BreedingBatch> {
    const batches = await this.getBatches();
    const idPrefix = `BATCH-${Date.now().toString(36).toUpperCase()}`;
    let id = idPrefix;
    let suffix = 1;
    while (batches.some((item) => item.id === id)) id = `${idPrefix}-${suffix++}`;
    const newBatch: BreedingBatch = {
      ...batch,
      id,
    };
    storage.setItem(BREEDING_BATCHES_STORAGE_KEY, [...batches, newBatch]);
    return newBatch;
  }
}

export const mockBreedingBatchService = new MockBreedingBatchService();
