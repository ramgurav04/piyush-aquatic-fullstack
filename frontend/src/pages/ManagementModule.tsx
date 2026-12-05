import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Activity, Check, ClipboardList, Plus, Save } from 'lucide-react';
import { useCommerce } from '../hooks/useCommerce';
import { customerService } from '../services';
import { getServiceErrorMessage } from '../services/http/errorMessage';
import type { OrderStatus } from '@/domain/orders/order';

type ModuleId = 'species' | 'tanks' | 'inventory' | 'customers' | 'orders' | 'staff' | 'reports' | 'tasks' | 'water' | 'feeding' | 'mortality';

interface ModuleConfig {
  title: string;
  description: string;
  columns: string[];
  rows: string[][];
  action?: string;
}

const modules: Record<ModuleId, ModuleConfig> = {
  species: { title: 'Species & breeding', description: 'Demo species register and breeding batch overview.', columns: ['Species', 'Category', 'Breeding batch', 'Status'], rows: [['Discus', 'Cichlid', 'Demo batch D-04', 'Monitoring'], ['Angelfish', 'Cichlid', 'Demo batch A-02', 'Active'], ['Guppy', 'Livebearer', 'Demo batch G-08', 'Active']], action: 'Add demo species' },
  tanks: { title: 'Tank management', description: 'Example tank assignments and water log status. No readings represent real farm conditions.', columns: ['Tank', 'Assignment', 'pH', 'Temperature', 'Status'], rows: [['T-012', 'Discus · demo batch', '6.8', '28°C', 'Demo record'], ['T-045', 'Ram Cichlid · demo pair', '7.0', '27°C', 'Check flagged'], ['T-081', 'Angelfish · demo batch', '6.9', '27°C', 'Demo record']], action: 'Add demo record' },
  inventory: { title: 'Inventory & stock movements', description: 'Illustrative supplies and movement log. Quantities are not live farm stock.', columns: ['Item', 'Type', 'Movement', 'Reference'], rows: [['Pellet feed · demo', 'Feed', 'Demo entry', 'MOV-001'], ['Water conditioner · demo', 'Treatment', 'Demo entry', 'MOV-002'], ['Filter sponge · demo', 'Equipment', 'Demo entry', 'MOV-003']], action: 'Record movement' },
  customers: {
    title: 'Customer management',
    description: 'Customer records from the demo account flow.',
    columns: ['Customer', 'Type', 'Contact', 'Phone', 'Account'],
    rows: [
      ['Aarav Patil', 'Individual', 'individual@piyushaquatic.com', '+91 98200 11223', 'Demo'],
      ['Mumbai Marine Aquatics', 'Business', 'business@piyushaquatic.com', '+91 98200 44556', 'Demo'],
    ],
  },
  orders: { title: 'Customer enquiries', description: 'Review customer enquiries and update their allowed statuses.', columns: ['Reference', 'Customer', 'Phone', 'Request', 'Status'], rows: [] },
  staff: { title: 'Staff management', description: 'Internal access is separate from public customer registration.', columns: ['Team member', 'Role', 'Access', 'Status'], rows: [['Farm Supervisor', 'STAFF', 'Farm tasks & records', 'Demo account'], ['Ram Prakash Gurav', 'ADMIN', 'All management modules', 'Demo account']] },
  reports: { title: 'Reports & analytics', description: 'Sample indicators only; no live sales, stock, breeding, or water records are connected.', columns: ['Report', 'Period', 'Indicator', 'Data source'], rows: [['Enquiry activity', 'Demo month', 'Illustrative', 'Browser mock data'], ['Water record trends', 'Demo week', 'Illustrative', 'Browser mock data'], ['Inventory movement', 'Demo month', 'Illustrative', 'Browser mock data']] },
  tasks: { title: 'Assigned tasks', description: 'Mark a task complete to demonstrate the staff workflow.', columns: ['Task', 'Area', 'Due', 'Status'], rows: [['Review demo tank T-012 log', 'Water quality', 'Today', 'Open'], ['Record demo feeding round', 'Feeding', 'Today', 'Open'], ['Check demo equipment log', 'Inventory', 'Tomorrow', 'Open']], action: 'Mark task complete' },
  water: { title: 'Water quality records', description: 'Sample readings are illustrative only and must not be used as real farm conditions.', columns: ['Tank', 'pH', 'Dissolved oxygen', 'Temperature', 'Ammonia'], rows: [['T-012 · demo', '6.8', '7.1 mg/L', '28°C', '0.02 mg/L'], ['T-045 · demo', '7.0', '6.8 mg/L', '27°C', '0.03 mg/L']], action: 'Add demo reading' },
  feeding: { title: 'Feeding records', description: 'Add a local demo record to illustrate the workflow.', columns: ['Tank / batch', 'Feed type', 'Recorded', 'Note'], rows: [['T-012 · demo', 'Pellet · demo', 'Today · demo', 'Routine sample'], ['T-045 · demo', 'Live feed · demo', 'Yesterday · demo', 'Illustrative only']], action: 'Record feeding' },
  mortality: { title: 'Fish mortality records', description: 'Use only actual verified farm observations in a production system.', columns: ['Tank / batch', 'Species', 'Count', 'Recorded'], rows: [['T-012 · demo', 'Discus', '0 · sample', 'Today · demo'], ['T-045 · demo', 'Ram Cichlid', '1 · sample', 'Yesterday · demo']], action: 'Record observation' },
};

const isOrderStatus = (value: string): value is OrderStatus =>
  value === 'PENDING' || value === 'CONFIRMED' || value === 'COMPLETED' || value === 'CANCELLED';

interface ManagementModuleProps {
  module: ModuleId;
}

export const ManagementModule: React.FC<ManagementModuleProps> = ({ module }) => {
  const config = modules[module];
  const { orders, updateOrderStatus, isLoadingOrders, ordersError } = useCommerce();
  const customerQuery = useQuery({
    queryKey: ['admin-customers'],
    queryFn: () => customerService.getCustomers(),
    enabled: module === 'customers' || module === 'orders',
  });
  const [rows, setRows] = useState(config.rows);
  const [completed, setCompleted] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const [requestError, setRequestError] = useState('');
  const customerRows = (customerQuery.data ?? []).map((customer) => [
    customer.name,
    customer.accountType === 'BUSINESS' ? 'Business' : 'Individual',
    customer.email,
    customer.phone ?? '—',
    customer.active === false ? 'Inactive' : 'Active',
  ]);
  const customersById = new Map((customerQuery.data ?? []).map((customer) => [customer.id, customer]));
  const changeOrderStatus = async (orderId: string, status: OrderStatus) => {
    setRequestError('');
    setMessage('');
    try {
      await updateOrderStatus(orderId, status);
      setMessage(`Updated ${orderId} to ${status}.`);
    } catch (error) {
      setRequestError(getServiceErrorMessage(error));
    }
  };
  const addRecord = () => {
    if (module === 'tasks') {
      const current = rows.find((row) => row[3] === 'Open' && !completed.includes(row[0]));
      if (current) setCompleted((done) => [...done, current[0]]);
      setMessage(current ? `Completed: ${current[0]}` : 'All sample tasks are complete.');
      return;
    }
    const newRow = config.columns.map((_, index) => index === 0 ? `New ${module} demo entry` : 'Demo entry');
    setRows((current) => [...current, newRow]);
    setMessage('A local demo row was added. No data was sent to a server.');
  };
  const orderActions = (status: OrderStatus): OrderStatus[] => {
    if (status === 'PENDING') return ['CONFIRMED', 'CANCELLED'];
    if (status === 'CONFIRMED') return ['COMPLETED', 'CANCELLED'];
    return [];
  };
  const showLoading = module === 'orders'
    ? isLoadingOrders
    : module === 'customers' && customerQuery.isLoading;
  const loadError = module === 'orders'
    ? ordersError
    : module === 'customers' && customerQuery.error
      ? getServiceErrorMessage(customerQuery.error)
      : null;
  const displayedRows = module === 'customers' ? customerRows : rows;
  const isLiveModule = module === 'orders' || module === 'customers';

  return (
    <div className="management-page">
      <div className="management-page-title">
        <div>
          <span className="eyebrow">FARM MANAGEMENT</span>
          <h1>{config.title}</h1>
          <p>{config.description}</p>
        </div>
        <span className="demo-pill"><Activity size={14} />{isLiveModule ? 'CONNECTED' : 'DEMO MODULE'}</span>
      </div>
      <section className="management-panel">
        <div className="management-panel-heading">
          <div><ClipboardList size={19} /><b>{config.title} records</b></div>
          {config.action && <button className="button button-outline small-button" onClick={addRecord}><Plus size={15} />{config.action}</button>}
        </div>
        {showLoading ? (
          <p className="admin-table-message" role="status">Loading {module === 'orders' ? 'enquiries' : 'customers'}…</p>
        ) : loadError ? (
          <p className="form-error management-message" role="alert">{loadError} Reload the page to try again.</p>
        ) : (
          <div className="management-table-wrap">
            <table className="management-table">
              <thead><tr>{config.columns.map((column) => <th key={column}>{column}</th>)}</tr></thead>
              <tbody>
                {module === 'orders'
                  ? orders.map((order) => (
                    <tr key={order.id}>
                      <td className="table-code">{order.id}</td>
                      <td>{order.customerName ?? order.customerEmail ?? order.customerId}</td>
                      <td>{customersById.get(order.customerId)?.phone?.trim() || '—'}</td>
                      <td>{order.items.map((item) => `${item.fishName} × ${item.quantity}`).join(', ')}</td>
                      <td>
                        <div className="order-status-control">
                          <span className={`status-pill status-${order.status.toLowerCase()}`}>{order.status}</span>
                          {orderActions(order.status).length > 0 && (
                            <select
                              className="task-status-select"
                              aria-label={`Update ${order.id} status`}
                              value=""
                              onChange={(event) => {
                                if (isOrderStatus(event.target.value)) {
                                  void changeOrderStatus(order.id, event.target.value);
                                }
                              }}
                            >
                              <option value="" disabled>Update status</option>
                              {orderActions(order.status).map((status) => <option key={status} value={status}>{status}</option>)}
                            </select>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                  : displayedRows.map((row, rowIndex) => (
                    <tr key={`${row[0]}-${rowIndex}`}>
                      {row.map((cell, index) => (
                        <td key={`${cell}-${index}`}>
                          {module === 'tasks' && index === 3 && completed.includes(row[0])
                            ? <span className="status-pill status-completed"><Check size={13} /> COMPLETED</span>
                            : cell}
                        </td>
                      ))}
                    </tr>
                  ))}
              </tbody>
            </table>
            {module === 'orders' && !orders.length && <p className="admin-table-message">No customer enquiries have been submitted yet.</p>}
            {module === 'customers' && !customerRows.length && <p className="admin-table-message">No customer accounts have registered yet.</p>}
          </div>
        )}
        {requestError && <p className="form-error management-message" role="alert">{requestError}</p>}
        {message && <p className="inline-feedback" role="status"><Save size={15} />{message}</p>}
        {!isLiveModule && <p className="demo-note">All entries on this screen are mock data for frontend demonstration.</p>}
      </section>
    </div>
  );
};