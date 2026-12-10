import type { BreedingBatch } from '@/domain/fish/batch';

export type CreateBreedingBatchParams = Omit<BreedingBatch, 'id'>;

export interface IBreedingBatchService {
  getBatches(): Promise<BreedingBatch[]>;
  createBatch(batch: CreateBreedingBatchParams): Promise<BreedingBatch>;
  updateBatch(id: string, batch: BreedingBatch): Promise<BreedingBatch>;
  deleteBatch(id: string): Promise<void>;
}
