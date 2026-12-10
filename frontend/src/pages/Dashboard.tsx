import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Boxes, Fish, Layers, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { breedingBatchService, fishService, inventoryService, orderService } from '@/services';
import { getServiceErrorMessage } from '@/services/http/errorMessage';
import { apiConfig } from '@/services/apiConfig';

export const Dashboard: React.FC = () => {
  const speciesQuery = useQuery({ queryKey: ['admin', 'species'], queryFn: () => fishService.getAllSpecies() });
  const stockQuery = useQuery({ queryKey: ['admin', 'stock-records'], queryFn: () => inventoryService.getStockRecords() });
  const batchesQuery = useQuery({ queryKey: ['admin', 'breeding-batches'], queryFn: () => breedingBatchService.getBatches() });
  const ordersQuery = useQuery({ queryKey: ['admin', 'orders'], queryFn: () => orderService.getOrders() });
  const queries = [speciesQuery, stockQuery, batchesQuery, ordersQuery];
  const loading = queries.some((query) => query.isLoading);
  const error = queries.find((query) => query.error)?.error;
  const tankCount = new Set([
    ...(stockQuery.data ?? []).map((record) => record.tankId),
    ...(batchesQuery.data ?? []).map((batch) => batch.tankId),
  ]).size;
  const stats = [
    { label: 'Species', value: speciesQuery.data?.length, note: 'In the catalog', icon: Fish },
    { label: 'Tank assignments', value: tankCount, note: 'From stock and batch records', icon: Layers },
    { label: 'Stock records', value: stockQuery.data?.length, note: 'Across assigned tanks', icon: Boxes },
    { label: 'Customer enquiries', value: ordersQuery.data?.length, note: apiConfig.isMockMode ? 'Saved in this browser' : 'Saved by the farm API', icon: ShoppingBag },
  ];

  return (
    <div className="management-page">
      <div className="management-page-title">
        <div><span className="eyebrow">ADMIN OVERVIEW</span><h1>Farm operations</h1><p>Review saved records and jump straight into the most-used administration tasks.</p></div>
        <span className="demo-pill">{apiConfig.isMockMode ? 'LOCAL DEMO' : 'API MODE'}</span>
      </div>

      {error && <p className="admin-notice error" role="alert">{getServiceErrorMessage(error)}</p>}
      <div className="management-stat-grid">
        {stats.map(({ label, value, note, icon: Icon }) => (
          <article className="management-stat" key={label}>
            <span className="stat-icon cyan"><Icon /></span>
            <div><small>{label}</small><b>{loading ? '…' : error ? '—' : value ?? 0}</b><span>{note}</span></div>
          </article>
        ))}
      </div>

      <section className="management-panel admin-shortcuts">
        <div className="management-panel-heading"><div><Fish size={19} /><b>Administration shortcuts</b></div></div>
        <div className="admin-shortcut-grid">
          <Link to="/admin/species"><span className="stat-icon cyan"><Fish /></span><span><b>Species & breeding</b><small>Add catalog species and breeding batches</small></span><ArrowRight size={17} /></Link>
          <Link to="/admin/tanks"><span className="stat-icon purple"><Layers /></span><span><b>Tank assignments</b><small>Review assignments from farm records</small></span><ArrowRight size={17} /></Link>
          <Link to="/admin/inventory"><span className="stat-icon green"><Boxes /></span><span><b>Inventory & stock</b><small>Enter stock counts and condition</small></span><ArrowRight size={17} /></Link>
        </div>
      </section>

      <section className="management-panel">
        <div className="management-panel-heading"><div><Boxes size={19} /><b>Recent stock records</b></div><Link to="/admin/inventory">Manage inventory <ArrowRight size={15} /></Link></div>
        {loading ? <p className="admin-table-message" role="status">Loading farm records…</p> : error ? null : (
          <div className="management-table-wrap">
            <table className="management-table">
              <thead><tr><th>Reference</th><th>Species</th><th>Tank</th><th>On hand</th><th>Sellable</th><th>Condition</th></tr></thead>
              <tbody>
                {(stockQuery.data ?? []).slice(-5).reverse().map((record) => {
                  const speciesName = speciesQuery.data?.find((species) => species.id === record.speciesId)?.name ?? record.speciesId;
                  const sellable = Math.max(0, record.onHand - record.reserved - record.unsellable);
                  return <tr key={record.id}><td className="table-code">{record.id}</td><td>{speciesName}</td><td>{record.tankId}</td><td>{record.onHand}</td><td>{sellable}</td><td>{record.condition}</td></tr>;
                })}
                {!stockQuery.data?.length && <tr><td colSpan={6}>No stock entries yet. Add one from Inventory & stock.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
