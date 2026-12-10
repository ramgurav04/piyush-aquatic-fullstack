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

  public async updateBatch(id: string, batch: BreedingBatch): Promise<BreedingBatch> {
    if (batch.id !== id) throw new Error('The breeding batch ID cannot be changed.');
    const batches = await this.getBatches();
    const index = batches.findIndex((item) => item.id === id);
    if (index === -1) throw new Error(`Breeding batch "${id}" was not found.`);
    batches[index] = batch;
    storage.setItem(BREEDING_BATCHES_STORAGE_KEY, batches);
    return batch;
  }

  public async deleteBatch(id: string): Promise<void> {
    const batches = await this.getBatches();
    const remaining = batches.filter((batch) => batch.id !== id);
    if (remaining.length === batches.length) throw new Error(`Breeding batch "${id}" was not found.`);
    storage.setItem(BREEDING_BATCHES_STORAGE_KEY, remaining);
  }
}

export const mockBreedingBatchService = new MockBreedingBatchService();
