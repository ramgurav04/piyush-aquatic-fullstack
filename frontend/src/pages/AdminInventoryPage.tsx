import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Boxes } from 'lucide-react';
import { fishService, inventoryService } from '@/services';
import { StockRecordEntryForm } from '@/components/admin/StockRecordEntryForm';
import { StockRecordsTable } from '@/components/admin/StockRecordsTable';
import { getServiceErrorMessage } from '@/services/http/errorMessage';
import { apiConfig } from '@/services/apiConfig';

export const AdminInventoryPage: React.FC = () => {
  const speciesQuery = useQuery({
    queryKey: ['admin', 'species'],
    queryFn: () => fishService.getAllSpecies(),
  });
  const stockQuery = useQuery({
    queryKey: ['admin', 'stock-records'],
    queryFn: () => inventoryService.getStockRecords(),
  });
  const isLoading = speciesQuery.isLoading || stockQuery.isLoading;
  const loadError = speciesQuery.error || stockQuery.error;

  return (
    <div className="management-page">
      <div className="management-page-title">
        <div><span className="eyebrow">FARM RECORDS</span><h1>Inventory & stock</h1><p>Assign a species to a tank and keep on-hand, reserved, and unsellable counts aligned.</p></div>
        <span className="demo-pill"><Boxes size={14} />{apiConfig.isMockMode ? 'BROWSER-SAVED' : 'SERVER-SAVED'}</span>
      </div>

      {loadError && <p className="admin-notice error" role="alert">{getServiceErrorMessage(loadError)}</p>}
      <StockRecordEntryForm species={speciesQuery.data ?? []} disabled={isLoading || Boolean(loadError)} />

      {isLoading
        ? <p className="admin-table-message" role="status">Loading stock records…</p>
        : !loadError && <StockRecordsTable records={stockQuery.data ?? []} species={speciesQuery.data ?? []} />}
    </div>
  );
};
