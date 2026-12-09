import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Pencil, Save, Trash2 } from 'lucide-react';
import type { BreedingBatch } from '@/domain/fish/batch';
import type { Species } from '@/domain/fish/species';
import { breedingBatchService } from '@/services';
import { getServiceErrorMessage } from '@/services/http/errorMessage';

const stages: BreedingBatch['status'][] = ['Egg', 'Fry', 'Juvenile', 'Graded'];

const formValue = (form: HTMLFormElement, name: string) =>
  String(new FormData(form).get(name) ?? '').trim();

interface BreedingBatchesTableProps {
  batches: BreedingBatch[];
  species: Species[];
  headerAction?: React.ReactNode;
}

export const BreedingBatchesTable: React.FC<BreedingBatchesTableProps> = ({ batches, species, headerAction }) => {
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState('');
  const refreshBatches = () => Promise.all([
    queryClient.invalidateQueries({ queryKey: ['admin', 'breeding-batches'] }),
    queryClient.invalidateQueries({ queryKey: ['admin', 'stock-records'] }),
  ]);
  const updateBatch = useMutation({
    mutationFn: ({ id, form }: { id: string; form: HTMLFormElement }) => {
      const speciesId = formValue(form, 'speciesId');
      const tankId = formValue(form, 'tankId');
      const startDate = formValue(form, 'startDate');
      const fryCount = Number(formValue(form, 'fryCount'));
      if (!speciesId || !tankId || !startDate) throw new Error('Select a species and enter a tank ID and start date.');
      if (!Number.isInteger(fryCount) || fryCount < 0) throw new Error('Fry count must be a whole number of zero or more.');
      return breedingBatchService.updateBatch(id, {
        id,
        speciesId,
        tankId,
        startDate,
        fryCount,
        status: formValue(form, 'status') as BreedingBatch['status'],
        notes: formValue(form, 'notes') || undefined,
      });
    },
    onSuccess: async () => {
      setEditingId(null);
      setConfirmDeleteId(null);
      setSuccessMessage('Breeding batch updated.');
      await refreshBatches();
    },
  });
  const deleteBatch = useMutation({
    mutationFn: (id: string) => breedingBatchService.deleteBatch(id),
    onSuccess: async () => {
      setEditingId(null);
      setConfirmDeleteId(null);
      setSuccessMessage('Breeding batch deleted.');
      await refreshBatches();
    },
  });

  const edit = (id: string) => {
    setSuccessMessage('');
    setConfirmDeleteId(null);
    updateBatch.reset();
    deleteBatch.reset();
    setEditingId(id);
  };
  const confirmDelete = (id: string) => {
    setSuccessMessage('');
    setEditingId(null);
    updateBatch.reset();
    deleteBatch.reset();
    setConfirmDeleteId(id);
  };

  return (
    <section className="management-panel">
      <div className="management-panel-heading"><div><b>Breeding batches</b></div>{headerAction ?? <span className="admin-record-count">{batches.length} records</span>}</div>
      {successMessage && <p className="admin-notice success" role="status"><Save size={16} />{successMessage}</p>}
      {updateBatch.error && <p className="admin-notice error" role="alert">{getServiceErrorMessage(updateBatch.error)}</p>}
      {deleteBatch.error && <p className="admin-notice error" role="alert">{getServiceErrorMessage(deleteBatch.error)}</p>}
      <div className="management-table-wrap">
        <table className="management-table">
          <thead><tr><th>Batch</th><th>Species</th><th>Tank</th><th>Start date</th><th>Fry</th><th>Stage</th><th>Notes</th><th>Actions</th></tr></thead>
          <tbody>
            {batches.map((record) => (
              <React.Fragment key={record.id}>
                <tr>
                  <td className="table-code">{record.id}</td><td>{species.find((item) => item.id === record.speciesId)?.name ?? record.speciesId}</td>
                  <td>{record.tankId}</td><td>{record.startDate}</td><td>{record.fryCount}</td><td>{record.status}</td><td>{record.notes || '—'}</td>
                  <td>
                    {confirmDeleteId === record.id ? (
                      <div className="stock-record-actions" role="group" aria-label={`Confirm deletion of batch ${record.id}`}>
                        <span>Delete this batch?</span>
                        <button type="button" className="button button-outline small-button admin-delete-button" disabled={deleteBatch.isPending} onClick={() => deleteBatch.mutate(record.id)}>
                          {deleteBatch.isPending ? 'Deleting…' : 'Confirm delete'}
                        </button>
                        <button type="button" className="button button-outline small-button" onClick={() => setConfirmDeleteId(null)}>Cancel</button>
                      </div>
                    ) : (
                      <div className="stock-record-actions">
                        <button type="button" className="button button-outline small-button" aria-label={`Edit breeding batch ${record.id}`} disabled={deleteBatch.isPending || updateBatch.isPending} onClick={() => edit(record.id)}><Pencil size={13} /> Edit</button>
                        <button type="button" className="button button-outline small-button admin-delete-button" aria-label={`Delete breeding batch ${record.id}`} disabled={deleteBatch.isPending || updateBatch.isPending} onClick={() => confirmDelete(record.id)}><Trash2 size={13} /> Delete</button>
                      </div>
                    )}
                  </td>
                </tr>
                {editingId === record.id && (
                  <tr className="stock-record-edit-row">
                    <td colSpan={8}>
                      <form
                        className="admin-form stock-record-edit-form"
                        aria-label={`Edit breeding batch ${record.id}`}
                        onChange={() => {
                          setSuccessMessage('');
                          updateBatch.reset();
                        }}
                        onSubmit={(event) => {
                          event.preventDefault();
                          updateBatch.mutate({ id: record.id, form: event.currentTarget });
                        }}
                      >
                        <div className="admin-form-grid admin-stock-form-grid">
                          <label className="admin-field">Species
                            <select name="speciesId" defaultValue={record.speciesId} required>{species.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
                          </label>
                          <label className="admin-field">Tank ID<input name="tankId" defaultValue={record.tankId} maxLength={60} required /></label>
                          <label className="admin-field">Start date<input name="startDate" type="date" defaultValue={record.startDate} required /></label>
                          <label className="admin-field">Fry count<input name="fryCount" type="number" min="0" max="1000000" step="1" defaultValue={record.fryCount} required /></label>
                          <label className="admin-field">Stage<select name="status" defaultValue={record.status} required>{stages.map((stage) => <option key={stage}>{stage}</option>)}</select></label>
                          <label className="admin-field">Notes<input name="notes" defaultValue={record.notes ?? ''} maxLength={1200} /></label>
                        </div>
                        <div className="stock-record-actions">
                          <button className="admin-submit" type="submit" disabled={updateBatch.isPending || deleteBatch.isPending}><Save size={15} />{updateBatch.isPending ? 'Saving…' : 'Save changes'}</button>
                          <button className="button button-outline small-button" type="button" disabled={updateBatch.isPending} onClick={() => setEditingId(null)}>Cancel</button>
                        </div>
                      </form>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
            {!batches.length && <tr><td colSpan={8}>No breeding batches have been recorded.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
};
