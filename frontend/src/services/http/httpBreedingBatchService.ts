import type { BreedingBatch } from '@/domain/fish/batch';
import type { CreateBreedingBatchParams, IBreedingBatchService } from '../contracts/breedingBatchService';
import { apiClient } from './apiClient';

export class HttpBreedingBatchService implements IBreedingBatchService {
  public async getBatches(): Promise<BreedingBatch[]> {
    const response = await apiClient.get<BreedingBatch[]>('/admin/breeding-batches');
    return response.data;
  }

  public async createBatch(batch: CreateBreedingBatchParams): Promise<BreedingBatch> {
    const response = await apiClient.post<BreedingBatch>('/admin/breeding-batches', batch);
    return response.data;
  }

  public async updateBatch(id: string, batch: BreedingBatch): Promise<BreedingBatch> {
    const response = await apiClient.patch<BreedingBatch>(
      `/admin/breeding-batches/${encodeURIComponent(id)}`,
      batch
    );
    return response.data;
  }

  public async deleteBatch(id: string): Promise<void> {
    await apiClient.delete(`/admin/breeding-batches/${encodeURIComponent(id)}`);
  }
}
