import type { IInventoryService } from '../contracts/inventoryService';
import type { StockRecord } from '@/domain/inventory/stock-record';
import { apiClient } from './apiClient';

export class HttpInventoryService implements IInventoryService {
  public async getStockRecords(): Promise<StockRecord[]> {
    const response = await apiClient.get<StockRecord[]>('/admin/stock-records');
    return response.data;
  }

  public async getStockForSpecies(speciesId: string): Promise<StockRecord[]> {
    const records = await this.getStockRecords();
    return records.filter((record) => record.speciesId === speciesId);
  }

  public async createStockRecord(record: Omit<StockRecord, 'id' | 'lastUpdated'>): Promise<StockRecord> {
    const response = await apiClient.post<StockRecord>('/admin/stock-records', record);
    return response.data;
  }

  public async updateStock(id: string, updates: Partial<StockRecord>): Promise<StockRecord> {
    const response = await apiClient.patch<StockRecord>(
      `/admin/stock-records/${encodeURIComponent(id)}`,
      updates
    );
    return response.data;
  }

  public async deleteStockRecord(id: string): Promise<void> {
    await apiClient.delete(`/admin/stock-records/${encodeURIComponent(id)}`);
  }

  public async reserveStock(speciesId: string, quantity: number): Promise<boolean> {
    const response = await apiClient.post<boolean>('/admin/stock-records/reservations', {
      speciesId,
      quantity,
    });
    return response.data;
  }
}
