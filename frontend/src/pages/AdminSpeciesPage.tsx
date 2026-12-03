import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowRight, Fish, Plus, Save } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { FishCategory, Species } from '@/domain/fish/species';
import type { BreedingBatch } from '@/domain/fish/batch';
import { breedingBatchService, fishService } from '@/services';
import { getServiceErrorMessage } from '@/services/http/errorMessage';
import { apiConfig } from '@/services/apiConfig';

const categories: FishCategory[] = ['Cichlid', 'Livebearer', 'Catfish', 'Arowana'];
const careLevels: NonNullable<Species['careLevel']>[] = ['Easy', 'Moderate', 'Advanced'];
const batchStatuses: BreedingBatch['status'][] = ['Egg', 'Fry', 'Juvenile', 'Graded'];

const fieldValue = (form: HTMLFormElement, name: string) =>
  String(new FormData(form).get(name) ?? '').trim();

export const AdminSpeciesPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [successMessage, setSuccessMessage] = useState('');
  const speciesQuery = useQuery({
    queryKey: ['admin', 'species'],
    queryFn: () => fishService.getAllSpecies(),
  });
  const batchesQuery = useQuery({
    queryKey: ['admin', 'breeding-batches'],
    queryFn: () => breedingBatchService.getBatches(),
  });

  const createSpecies = useMutation({
    mutationFn: async (form: HTMLFormElement) => {
      const name = fieldValue(form, 'name');
      const id = name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const scientificName = fieldValue(form, 'scientificName');
      const description = fieldValue(form, 'description');
      const imageUrl = fieldValue(form, 'imageUrl');
      if (!name || !id || !scientificName || !description || !imageUrl) {
        throw new Error('Enter a valid common name, scientific name, description, and image URL.');
      }
      const species: Species = {
        id,
        name,
        scientificName,
        category: fieldValue(form, 'category') as FishCategory,
        tempRangeCelsius: fieldValue(form, 'tempRangeCelsius') || undefined,
        phRange: fieldValue(form, 'phRange') || undefined,
        careLevel: (fieldValue(form, 'careLevel') || undefined) as Species['careLevel'],
      };
      return fishService.createSpecies(species, {
        id,
        speciesId: id,
        description,
        imageUrl,
        priceLabel: fieldValue(form, 'priceLabel') || 'Price shared on enquiry',
        featured: new FormData(form).get('featured') === 'on',
      });
    },
    onSuccess: async (_created, form) => {
      form.reset();
      setSuccessMessage('Species and catalog listing saved.');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['admin', 'species'] }),
        queryClient.invalidateQueries({ queryKey: ['catalog'] }),
      ]);
    },
  });

  const createBatch = useMutation({
    mutationFn: async (form: HTMLFormElement) => {
      const fryCount = Number(fieldValue(form, 'fryCount'));
      const speciesId = fieldValue(form, 'speciesId');
      const tankId = fieldValue(form, 'tankId');
      const startDate = fieldValue(form, 'startDate');
      if (!speciesId || !tankId || !startDate) {
        throw new Error('Select a species and enter a tank ID and start date.');
      }
      if (!Number.isInteger(fryCount) || fryCount < 0) {
        throw new Error('Fry count must be a whole number of zero or more.');
      }

      return breedingBatchService.createBatch({
        speciesId,
        tankId,
        startDate,
        fryCount,
        status: fieldValue(form, 'status') as BreedingBatch['status'],
        notes: fieldValue(form, 'notes') || undefined,
      });
    },
    onSuccess: async (_created, form) => {
      form.reset();
      setSuccessMessage('Breeding batch saved.');
      await queryClient.invalidateQueries({ queryKey: ['admin', 'breeding-batches'] });
    },
  });

  const isLoading = speciesQuery.isLoading || batchesQuery.isLoading;
  const loadError = speciesQuery.error || batchesQuery.error;

  return (
    <div className="management-page">
      <div className="management-page-title">
        <div>
          <span className="eyebrow">FARM RECORDS</span>
          <h1>Species & breeding</h1>
          <p>Maintain the species catalog and record breeding batches with their tank assignments.</p>
        </div>
        <span className="demo-pill"><Fish size={14} />{apiConfig.isMockMode ? 'BROWSER-SAVED' : 'SERVER-SAVED'}</span>
      </div>

      {loadError && <p className="admin-notice error" role="alert">{getServiceErrorMessage(loadError)}</p>}
      {successMessage && <p className="admin-notice success" role="status"><Save size={16} />{successMessage}</p>}

      <div className="admin-entry-grid">
        <section className="management-panel admin-entry-panel">
          <div className="management-panel-heading">
            <div><Plus size={18} /><b>Add a species</b></div>
          </div>
          <form
            className="admin-form"
            onChange={() => {
              setSuccessMessage('');
              createSpecies.reset();
            }}
            onSubmit={(event) => {
              event.preventDefault();
              createSpecies.mutate(event.currentTarget);
            }}
          >
            <div className="admin-form-grid">
              <label className="admin-field">Common name<input name="name" required maxLength={80} placeholder="e.g. Pearl Gourami" /></label>
              <label className="admin-field">Scientific name<input name="scientificName" required maxLength={120} placeholder="e.g. Trichopodus leerii" /></label>
              <label className="admin-field">Category<select name="category" required defaultValue=""><option value="" disabled>Select a category</option>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
              <label className="admin-field">Care level<select name="careLevel" defaultValue=""><option value="">Not specified</option>{careLevels.map((level) => <option key={level}>{level}</option>)}</select></label>
              <label className="admin-field">Temperature range<input name="tempRangeCelsius" maxLength={40} placeholder="e.g. 24°C - 28°C" /></label>
              <label className="admin-field">pH range<input name="phRange" maxLength={40} placeholder="e.g. 6.0 - 7.5" /></label>
              <label className="admin-field admin-field-wide">Catalog description<textarea name="description" required maxLength={600} rows={3} placeholder="Describe this species for customers" /></label>
              <label className="admin-field admin-field-wide">Image URL<input name="imageUrl" type="url" required placeholder="https://example.com/fish.jpg" /></label>
              <label className="admin-field admin-field-wide">Price label<input name="priceLabel" maxLength={80} placeholder="Price shared on enquiry" /></label>
              <label className="admin-checkbox admin-field-wide"><input name="featured" type="checkbox" /> Feature this species in the catalog</label>
            </div>
            {createSpecies.error && <p className="admin-form-error" role="alert">{getServiceErrorMessage(createSpecies.error)}</p>}
            <button className="admin-submit" type="submit" disabled={createSpecies.isPending}>
              <Plus size={16} />{createSpecies.isPending ? 'Saving species…' : 'Save species'}
            </button>
          </form>
        </section>

        <section className="management-panel admin-entry-panel">
          <div className="management-panel-heading">
            <div><Plus size={18} /><b>Record a breeding batch</b></div>
          </div>
          <form
            className="admin-form"
            onChange={() => {
              setSuccessMessage('');
              createBatch.reset();
            }}
            onSubmit={(event) => {
              event.preventDefault();
              createBatch.mutate(event.currentTarget);
            }}
          >
            <div className="admin-form-grid">
              <label className="admin-field admin-field-wide">Species
                <select name="speciesId" required defaultValue="" disabled={isLoading || !speciesQuery.data?.length}>
                  <option value="" disabled>{speciesQuery.data?.length ? 'Select a species' : 'Add a species first'}</option>
                  {speciesQuery.data?.map((species) => <option key={species.id} value={species.id}>{species.name}</option>)}
                </select>
              </label>
              <label className="admin-field">Tank ID<input name="tankId" required maxLength={40} placeholder="e.g. T-07" /></label>
              <label className="admin-field">Start date<input name="startDate" type="date" required /></label>
              <label className="admin-field">Fry count<input name="fryCount" type="number" min="0" step="1" defaultValue="0" required /></label>
              <label className="admin-field">Stage<select name="status" required defaultValue="Egg">{batchStatuses.map((status) => <option key={status}>{status}</option>)}</select></label>
              <label className="admin-field admin-field-wide">Notes<textarea name="notes" maxLength={600} rows={3} placeholder="Optional batch observations" /></label>
            </div>
            {!speciesQuery.data?.length && !isLoading && !loadError && <p className="admin-help">Add a species above before recording a batch.</p>}
            {createBatch.error && <p className="admin-form-error" role="alert">{getServiceErrorMessage(createBatch.error)}</p>}
            <button className="admin-submit" type="submit" disabled={createBatch.isPending || isLoading || !speciesQuery.data?.length}>
              <Plus size={16} />{createBatch.isPending ? 'Saving batch…' : 'Save batch'}
            </button>
          </form>
        </section>
      </div>

      <section className="management-panel">
        <div className="management-panel-heading"><div><Fish size={18} /><b>Species catalog</b></div><Link to="/admin/inventory">Add stock <ArrowRight size={15} /></Link></div>
        {isLoading ? <p className="admin-table-message" role="status">Loading species and breeding records…</p> : loadError ? null : (
          <div className="management-table-wrap">
            <table className="management-table">
              <thead><tr><th>Species</th><th>Scientific name</th><th>Category</th><th>Care</th><th>Temperature</th><th>pH</th><th>Batches</th></tr></thead>
              <tbody>
                {speciesQuery.data?.map((species) => {
                  const batches = batchesQuery.data?.filter((batch) => batch.speciesId === species.id).length ?? 0;
                  return <tr key={species.id}><td>{species.name}</td><td>{species.scientificName}</td><td>{species.category}</td><td>{species.careLevel ?? '—'}</td><td>{species.tempRangeCelsius ?? '—'}</td><td>{species.phRange ?? '—'}</td><td>{batches}</td></tr>;
                })}
                {!speciesQuery.data?.length && <tr><td colSpan={7}>No species have been recorded.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="management-panel">
        <div className="management-panel-heading"><div><Fish size={18} /><b>Breeding batches</b></div><Link to="/admin/tanks">Tank overview <ArrowRight size={15} /></Link></div>
        {isLoading ? <p className="admin-table-message" role="status">Loading breeding batches…</p> : loadError ? null : (
          <div className="management-table-wrap">
            <table className="management-table">
              <thead><tr><th>Batch</th><th>Species</th><th>Tank</th><th>Start date</th><th>Fry</th><th>Stage</th><th>Notes</th></tr></thead>
              <tbody>
                {batchesQuery.data?.map((batch) => <tr key={batch.id}><td className="table-code">{batch.id}</td><td>{speciesQuery.data?.find((species) => species.id === batch.speciesId)?.name ?? batch.speciesId}</td><td>{batch.tankId}</td><td>{batch.startDate}</td><td>{batch.fryCount}</td><td>{batch.status}</td><td>{batch.notes || '—'}</td></tr>)}
                {!batchesQuery.data?.length && <tr><td colSpan={7}>No breeding batches have been recorded.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
