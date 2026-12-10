import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Pencil, Save, Trash2 } from 'lucide-react';
import type { Species } from '@/domain/fish/species';
import type { StockRecord } from '@/domain/inventory/stock-record';
import { inventoryService } from '@/services';
import { getServiceErrorMessage } from '@/services/http/errorMessage';

const conditions: StockRecord['condition'][] = ['Excellent', 'Good', 'Quarantine', 'Observation'];

const formValue = (form: HTMLFormElement, name: string) =>
  String(new FormData(form).get(name) ?? '').trim();

interface StockRecordsTableProps {
  records: StockRecord[];
  species: Species[];
  title?: string;
}

export const StockRecordsTable: React.FC<StockRecordsTableProps> = ({
  records,
  species,
  title = 'Stock records',
}) => {
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState('');
  const refreshRecords = async () => Promise.all([
    queryClient.invalidateQueries({ queryKey: ['admin', 'stock-records'] }),
    queryClient.invalidateQueries({ queryKey: ['catalog'] }),
  ]);
  const updateRecord = useMutation({
    mutationFn: async ({ id, form }: { id: string; form: HTMLFormElement }) => {
      const onHand = Number(formValue(form, 'onHand'));
      const reserved = Number(formValue(form, 'reserved'));
      const unsellable = Number(formValue(form, 'unsellable'));
      const speciesId = formValue(form, 'speciesId');
      const tankId = formValue(form, 'tankId');
      if (!speciesId || !tankId) throw new Error('Select a species and enter a tank ID.');
      if (![onHand, reserved, unsellable].every(Number.isInteger) || onHand < 0 || reserved < 0 || unsellable < 0) {
        throw new Error('Stock quantities must be whole numbers of zero or more.');
      }
      if (reserved + unsellable > onHand) {
        throw new Error('Reserved and unsellable quantities cannot exceed the on-hand quantity.');
      }
      return inventoryService.updateStock(id, {
        speciesId,
        tankId,
        onHand,
        reserved,
        unsellable,
        condition: formValue(form, 'condition') as StockRecord['condition'],
      });
    },
    onSuccess: async () => {
      setEditingId(null);
      setConfirmDeleteId(null);
      setSuccessMessage('Stock record updated.');
      await refreshRecords();
    },
  });
  const deleteRecord = useMutation({
    mutationFn: (id: string) => inventoryService.deleteStockRecord(id),
    onSuccess: async () => {
      setEditingId(null);
      setConfirmDeleteId(null);
      setSuccessMessage('Stock record deleted.');
      await refreshRecords();
    },
  });

  const startEditing = (recordId: string) => {
    setSuccessMessage('');
    setConfirmDeleteId(null);
    updateRecord.reset();
    deleteRecord.reset();
    setEditingId(recordId);
  };

  const startDeleteConfirmation = (recordId: string) => {
    setSuccessMessage('');
    setEditingId(null);
    updateRecord.reset();
    deleteRecord.reset();
    setConfirmDeleteId(recordId);
  };

  return (
    <section className="management-panel">
      <div className="management-panel-heading">
        <div><b>{title}</b></div>
        <span className="admin-record-count">{records.length} records</span>
      </div>
      {successMessage && <p className="admin-notice success" role="status"><Save size={16} />{successMessage}</p>}
      {updateRecord.error && <p className="admin-notice error" role="alert">{getServiceErrorMessage(updateRecord.error)}</p>}
      {deleteRecord.error && <p className="admin-notice error" role="alert">{getServiceErrorMessage(deleteRecord.error)}</p>}
      <div className="management-table-wrap">
        <table className="management-table">
          <thead>
            <tr><th>Reference</th><th>Species</th><th>Tank</th><th>On hand</th><th>Reserved</th><th>Unsellable</th><th>Sellable</th><th>Condition</th><th>Updated</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {records.map((record) => {
              const sellable = Math.max(0, record.onHand - record.reserved - record.unsellable);
              const isEditing = editingId === record.id;
              const isConfirmingDelete = confirmDeleteId === record.id;
              return (
                <React.Fragment key={record.id}>
                  <tr>
                    <td className="table-code">{record.id}</td>
                    <td>{species.find((item) => item.id === record.speciesId)?.name ?? record.speciesId}</td>
                    <td>{record.tankId}</td>
                    <td>{record.onHand}</td>
                    <td>{record.reserved}</td>
                    <td>{record.unsellable}</td>
                    <td>{sellable}</td>
                    <td>{record.condition}</td>
                    <td>{new Date(record.lastUpdated).toLocaleDateString()}</td>
                    <td>
                      {isConfirmingDelete ? (
                        <div className="stock-record-actions" role="group" aria-label={`Confirm deletion of ${record.id}`}>
                          <span>Delete this record?</span>
                          <button
                            type="button"
                            className="button button-outline small-button admin-delete-button"
                            disabled={deleteRecord.isPending}
                            onClick={() => deleteRecord.mutate(record.id)}
                          >
                            {deleteRecord.isPending ? 'Deleting…' : 'Confirm delete'}
                          </button>
                          <button type="button" className="button button-outline small-button" onClick={() => setConfirmDeleteId(null)}>Cancel</button>
                        </div>
                      ) : (
                        <div className="stock-record-actions">
                          <button type="button" className="button button-outline small-button" aria-label={`Edit stock record ${record.id}`} disabled={deleteRecord.isPending || updateRecord.isPending} onClick={() => startEditing(record.id)}>
                            <Pencil size={13} /> Edit
                          </button>
                          <button type="button" className="button button-outline small-button admin-delete-button" aria-label={`Delete stock record ${record.id}`} disabled={deleteRecord.isPending || updateRecord.isPending} onClick={() => startDeleteConfirmation(record.id)}>
                            <Trash2 size={13} /> Delete
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                  {isEditing && (
                    <tr className="stock-record-edit-row">
                      <td colSpan={10}>
                        <form
                          className="admin-form stock-record-edit-form"
                          aria-label={`Edit stock record ${record.id}`}
                          onChange={() => {
                            setSuccessMessage('');
                            updateRecord.reset();
                          }}
                          onSubmit={(event) => {
                            event.preventDefault();
                            updateRecord.mutate({ id: record.id, form: event.currentTarget });
                          }}
                        >
                          <div className="admin-form-grid admin-stock-form-grid">
                            <label className="admin-field">Species
                              <select name="speciesId" defaultValue={record.speciesId} required>
                                {species.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                              </select>
                            </label>
                            <label className="admin-field">Tank ID<input name="tankId" defaultValue={record.tankId} maxLength={60} required /></label>
                            <label className="admin-field">On hand<input name="onHand" type="number" min="0" max="10000000" step="1" defaultValue={record.onHand} required /></label>
                            <label className="admin-field">Reserved<input name="reserved" type="number" min="0" max="10000000" step="1" defaultValue={record.reserved} required /></label>
                            <label className="admin-field">Unsellable<input name="unsellable" type="number" min="0" max="10000000" step="1" defaultValue={record.unsellable} required /></label>
                            <label className="admin-field">Condition<select name="condition" defaultValue={record.condition} required>{conditions.map((condition) => <option key={condition}>{condition}</option>)}</select></label>
                          </div>
                          <div className="stock-record-actions">
                            <button className="admin-submit" type="submit" disabled={updateRecord.isPending || deleteRecord.isPending}>
                              <Save size={15} />{updateRecord.isPending ? 'Saving…' : 'Save changes'}
                            </button>
                            <button className="button button-outline small-button" type="button" disabled={updateRecord.isPending} onClick={() => setEditingId(null)}>Cancel</button>
                          </div>
                        </form>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
            {!records.length && <tr><td colSpan={10}>No stock records have been recorded.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
};
