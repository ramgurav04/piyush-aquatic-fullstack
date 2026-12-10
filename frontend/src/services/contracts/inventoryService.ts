import type { StockRecord } from '@/domain/inventory/stock-record';

export interface IInventoryService {
  getStockRecords(): Promise<StockRecord[]>;
  getStockForSpecies(speciesId: string): Promise<StockRecord[]>;
  createStockRecord(record: Omit<StockRecord, 'id' | 'lastUpdated'>): Promise<StockRecord>;
  updateStock(id: string, updates: Partial<StockRecord>): Promise<StockRecord>;
  deleteStockRecord(id: string): Promise<void>;
  reserveStock(speciesId: string, quantity: number): Promise<boolean>;
}
