import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Boxes, Fish, Layers } from 'lucide-react';
import { Link } from 'react-router-dom';
import { breedingBatchService, fishService, inventoryService } from '@/services';
import { StockRecordEntryForm } from '@/components/admin/StockRecordEntryForm';
import { StockRecordsTable } from '@/components/admin/StockRecordsTable';
import { BreedingBatchesTable } from '@/components/admin/BreedingBatchesTable';
import { getServiceErrorMessage } from '@/services/http/errorMessage';

export const AdminTanksPage: React.FC = () => {
  const stockQuery = useQuery({
    queryKey: ['admin', 'stock-records'],
    queryFn: () => inventoryService.getStockRecords(),
  });
  const batchesQuery = useQuery({
    queryKey: ['admin', 'breeding-batches'],
    queryFn: () => breedingBatchService.getBatches(),
  });
  const speciesQuery = useQuery({
    queryKey: ['admin', 'species'],
    queryFn: () => fishService.getAllSpecies(),
  });
  const isLoading = stockQuery.isLoading || batchesQuery.isLoading || speciesQuery.isLoading;
  const error = stockQuery.error || batchesQuery.error || speciesQuery.error;
  const tanks = new Set([
    ...(stockQuery.data ?? []).map((record) => record.tankId),
    ...(batchesQuery.data ?? []).map((batch) => batch.tankId),
  ]);
  const getSpeciesName = (speciesId: string) =>
    speciesQuery.data?.find((species) => species.id === speciesId)?.name ?? speciesId;

  return (
    <div className="management-page">
      <div className="management-page-title">
        <div><span className="eyebrow">FARM RECORDS</span><h1>Tank assignments</h1><p>Tank overview is derived from existing stock and breeding-batch records; edit or remove those records below.</p></div>
        <span className="demo-pill"><Layers size={14} /> {tanks.size} TANKS</span>
      </div>

      {error && <p className="admin-notice error" role="alert">{getServiceErrorMessage(error)}</p>}
      <StockRecordEntryForm species={speciesQuery.data ?? []} disabled={isLoading || Boolean(error)} title="Add a tank stock assignment" />
      <section className="management-panel">
        <div className="management-panel-heading"><div><Layers size={18} /><b>Tank register</b></div><div className="admin-inline-actions"><Link to="/admin/inventory"><Boxes size={15} /> Assign stock</Link><Link to="/admin/species"><Fish size={15} /> Record breeding</Link></div></div>
        {isLoading ? <p className="admin-table-message" role="status">Loading tank assignments…</p> : error ? null : tanks.size === 0 ? (
          <div className="admin-empty-state"><Layers size={24} /><b>No tank assignments yet</b><p>Add a stock record or breeding batch to create the first assignment.</p></div>
        ) : (
          <div className="management-table-wrap">
            <table className="management-table">
              <thead><tr><th>Tank ID</th><th>Species</th><th>Stock records</th><th>Breeding batches</th><th>Stock condition</th></tr></thead>
              <tbody>
                {[...tanks].sort().map((tankId) => {
                  const records = stockQuery.data?.filter((record) => record.tankId === tankId) ?? [];
                  const batches = batchesQuery.data?.filter((batch) => batch.tankId === tankId) ?? [];
                  return <tr key={tankId}><td className="table-code">{tankId}</td><td>{[...new Set([...records.map((record) => record.speciesId), ...batches.map((batch) => batch.speciesId)])].map(getSpeciesName).join(', ') || '—'}</td><td>{records.length}</td><td>{batches.length}</td><td>{records.length ? [...new Set(records.map((record) => record.condition))].join(', ') : 'No stock record'}</td></tr>;
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
      {!isLoading && !error && <>
        <StockRecordsTable records={stockQuery.data ?? []} species={speciesQuery.data ?? []} title="Stock assignments" />
        <BreedingBatchesTable batches={batchesQuery.data ?? []} species={speciesQuery.data ?? []} />
      </>}
    </div>
  );
};
