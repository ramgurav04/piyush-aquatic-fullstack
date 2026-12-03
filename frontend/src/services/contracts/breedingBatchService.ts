import type { BreedingBatch } from '@/domain/fish/batch';

export type CreateBreedingBatchParams = Omit<BreedingBatch, 'id'>;

export interface IBreedingBatchService {
  getBatches(): Promise<BreedingBatch[]>;
  createBatch(batch: CreateBreedingBatchParams): Promise<BreedingBatch>;
}
