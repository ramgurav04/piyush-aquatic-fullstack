import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Pencil, Save, Trash2 } from 'lucide-react';
import type { FishCategory, Species } from '@/domain/fish/species';
import { fishService } from '@/services';
import { getServiceErrorMessage } from '@/services/http/errorMessage';

const categories: FishCategory[] = ['Cichlid', 'Livebearer', 'Catfish', 'Arowana'];
const careLevels: NonNullable<Species['careLevel']>[] = ['Easy', 'Moderate', 'Advanced'];

const formValue = (form: HTMLFormElement, name: string) =>
  String(new FormData(form).get(name) ?? '').trim();

interface SpeciesTableProps {
  species: Species[];
  batchCounts: Map<string, number>;
  headerAction?: React.ReactNode;
}

export const SpeciesTable: React.FC<SpeciesTableProps> = ({ species, batchCounts, headerAction }) => {
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState('');
  const refreshSpecies = async () => Promise.all([
    queryClient.invalidateQueries({ queryKey: ['admin', 'species'] }),
    queryClient.invalidateQueries({ queryKey: ['catalog'] }),
  ]);
  const updateSpecies = useMutation({
    mutationFn: ({ id, form }: { id: string; form: HTMLFormElement }) => {
      const name = formValue(form, 'name');
      const scientificName = formValue(form, 'scientificName');
      if (!name || !scientificName) throw new Error('Enter both common and scientific names.');
      return fishService.updateSpecies(id, {
        id,
        name,
        scientificName,
        category: formValue(form, 'category') as FishCategory,
        tempRangeCelsius: formValue(form, 'tempRangeCelsius') || undefined,
        phRange: formValue(form, 'phRange') || undefined,
        careLevel: (formValue(form, 'careLevel') || undefined) as Species['careLevel'],
      });
    },
    onSuccess: async () => {
      setEditingId(null);
      setConfirmDeleteId(null);
      setSuccessMessage('Species updated.');
      await refreshSpecies();
    },
  });
  const deleteSpecies = useMutation({
    mutationFn: (id: string) => fishService.deleteSpecies(id),
    onSuccess: async () => {
      setEditingId(null);
      setConfirmDeleteId(null);
      setSuccessMessage('Species deleted.');
      await refreshSpecies();
    },
  });

  const edit = (id: string) => {
    setSuccessMessage('');
    setConfirmDeleteId(null);
    updateSpecies.reset();
    deleteSpecies.reset();
    setEditingId(id);
  };
  const confirmDelete = (id: string) => {
    setSuccessMessage('');
    setEditingId(null);
    updateSpecies.reset();
    deleteSpecies.reset();
    setConfirmDeleteId(id);
  };

  return (
    <section className="management-panel">
      <div className="management-panel-heading"><div><b>Species catalog</b></div>{headerAction ?? <span className="admin-record-count">{species.length} records</span>}</div>
      {successMessage && <p className="admin-notice success" role="status"><Save size={16} />{successMessage}</p>}
      {updateSpecies.error && <p className="admin-notice error" role="alert">{getServiceErrorMessage(updateSpecies.error)}</p>}
      {deleteSpecies.error && <p className="admin-notice error" role="alert">{getServiceErrorMessage(deleteSpecies.error)}</p>}
      <div className="management-table-wrap">
        <table className="management-table">
          <thead><tr><th>Species</th><th>Scientific name</th><th>Category</th><th>Care</th><th>Temperature</th><th>pH</th><th>Batches</th><th>Actions</th></tr></thead>
          <tbody>
            {species.map((record) => (
              <React.Fragment key={record.id}>
                <tr>
                  <td>{record.name}</td><td>{record.scientificName}</td><td>{record.category}</td><td>{record.careLevel ?? '—'}</td>
                  <td>{record.tempRangeCelsius ?? '—'}</td><td>{record.phRange ?? '—'}</td><td>{batchCounts.get(record.id) ?? 0}</td>
                  <td>
                    {confirmDeleteId === record.id ? (
                      <div className="stock-record-actions" role="group" aria-label={`Confirm deletion of species ${record.name}`}>
                        <span>Delete this species?</span>
                        <button type="button" className="button button-outline small-button admin-delete-button" disabled={deleteSpecies.isPending} onClick={() => deleteSpecies.mutate(record.id)}>
                          {deleteSpecies.isPending ? 'Deleting…' : 'Confirm delete'}
                        </button>
                        <button type="button" className="button button-outline small-button" onClick={() => setConfirmDeleteId(null)}>Cancel</button>
                      </div>
                    ) : (
                      <div className="stock-record-actions">
                        <button type="button" className="button button-outline small-button" aria-label={`Edit species ${record.name}`} disabled={deleteSpecies.isPending || updateSpecies.isPending} onClick={() => edit(record.id)}><Pencil size={13} /> Edit</button>
                        <button type="button" className="button button-outline small-button admin-delete-button" aria-label={`Delete species ${record.name}`} disabled={deleteSpecies.isPending || updateSpecies.isPending} onClick={() => confirmDelete(record.id)}><Trash2 size={13} /> Delete</button>
                      </div>
                    )}
                  </td>
                </tr>
                {editingId === record.id && (
                  <tr className="stock-record-edit-row">
                    <td colSpan={8}>
                      <form
                        className="admin-form stock-record-edit-form"
                        aria-label={`Edit species ${record.name}`}
                        onChange={() => {
                          setSuccessMessage('');
                          updateSpecies.reset();
                        }}
                        onSubmit={(event) => {
                          event.preventDefault();
                          updateSpecies.mutate({ id: record.id, form: event.currentTarget });
                        }}
                      >
                        <div className="admin-form-grid admin-stock-form-grid">
                          <label className="admin-field">Common name<input name="name" defaultValue={record.name} maxLength={120} required /></label>
                          <label className="admin-field">Scientific name<input name="scientificName" defaultValue={record.scientificName} maxLength={160} required /></label>
                          <label className="admin-field">Category<select name="category" defaultValue={record.category} required>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
                          <label className="admin-field">Care level<select name="careLevel" defaultValue={record.careLevel ?? ''}><option value="">Not specified</option>{careLevels.map((level) => <option key={level}>{level}</option>)}</select></label>
                          <label className="admin-field">Temperature range<input name="tempRangeCelsius" defaultValue={record.tempRangeCelsius ?? ''} maxLength={60} /></label>
                          <label className="admin-field">pH range<input name="phRange" defaultValue={record.phRange ?? ''} maxLength={60} /></label>
                        </div>
                        <div className="stock-record-actions">
                          <button className="admin-submit" type="submit" disabled={updateSpecies.isPending || deleteSpecies.isPending}><Save size={15} />{updateSpecies.isPending ? 'Saving…' : 'Save changes'}</button>
                          <button className="button button-outline small-button" type="button" disabled={updateSpecies.isPending} onClick={() => setEditingId(null)}>Cancel</button>
                        </div>
                      </form>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
            {!species.length && <tr><td colSpan={8}>No species have been recorded.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
};
