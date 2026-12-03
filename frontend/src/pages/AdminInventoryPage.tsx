import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Boxes } from 'lucide-react';
import { fishService, inventoryService } from '@/services';
import { StockRecordEntryForm } from '@/components/admin/StockRecordEntryForm';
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

      <section className="management-panel">
        <div className="management-panel-heading"><div><Boxes size={18} /><b>Stock records</b></div><span className="admin-record-count">{stockQuery.data?.length ?? 0} records</span></div>
        {isLoading ? <p className="admin-table-message" role="status">Loading stock records…</p> : loadError ? null : (
          <div className="management-table-wrap">
            <table className="management-table">
              <thead><tr><th>Reference</th><th>Species</th><th>Tank</th><th>On hand</th><th>Reserved</th><th>Unsellable</th><th>Sellable</th><th>Condition</th><th>Updated</th></tr></thead>
              <tbody>
                {stockQuery.data?.map((record) => {
                  const sellable = Math.max(0, record.onHand - record.reserved - record.unsellable);
                  return <tr key={record.id}><td className="table-code">{record.id}</td><td>{speciesQuery.data?.find((species) => species.id === record.speciesId)?.name ?? record.speciesId}</td><td>{record.tankId}</td><td>{record.onHand}</td><td>{record.reserved}</td><td>{record.unsellable}</td><td>{sellable}</td><td>{record.condition}</td><td>{new Date(record.lastUpdated).toLocaleDateString()}</td></tr>;
                })}
                {!stockQuery.data?.length && <tr><td colSpan={9}>No stock records have been recorded.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
