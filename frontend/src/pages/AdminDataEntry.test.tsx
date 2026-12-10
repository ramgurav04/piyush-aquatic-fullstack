import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { AdminInventoryPage } from './AdminInventoryPage';
import { AdminSpeciesPage } from './AdminSpeciesPage';
import { AdminTanksPage } from './AdminTanksPage';
import { breedingBatchService, fishService, inventoryService } from '@/services';
import { storage } from '@/services/storage';

vi.mock('@/services/apiConfig', () => ({
  apiConfig: { baseUrl: '/api/v1', timeoutMs: 15000, isMockMode: true },
}));

afterEach(() => {
  cleanup();
  storage.clearAllAppStorage();
});

const renderAdminPage = (page: React.ReactNode) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>{page}</MemoryRouter>
    </QueryClientProvider>
  );
};

describe('admin data-entry forms', () => {
  it('saves species and its catalog listing using the existing domain fields', async () => {
    renderAdminPage(<AdminSpeciesPage />);

    fireEvent.change(screen.getByLabelText('Common name'), { target: { value: 'Pearl Gourami' } });
    fireEvent.change(screen.getByLabelText('Scientific name'), { target: { value: 'Trichopodus leerii' } });
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'Livebearer' } });
    fireEvent.change(screen.getByLabelText('Catalog description'), { target: { value: 'A peaceful aquarium fish.' } });
    fireEvent.change(screen.getByLabelText('Image URL'), { target: { value: 'https://example.com/pearl-gourami.jpg' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save species' }));

    expect(await screen.findByText('Species and catalog listing saved.')).toBeTruthy();
    await waitFor(async () => {
      expect((await fishService.getAllSpecies()).some((species) => species.id === 'pearl-gourami')).toBe(true);
    }, { timeout: 5000 });
    expect((await fishService.getCatalog()).some((product) => product.speciesId === 'pearl-gourami')).toBe(true);
  }, 15000);

  it('saves breeding batches and inventory records, rejecting inconsistent quantities', async () => {
    renderAdminPage(<AdminSpeciesPage />);

    await screen.findByRole('option', { name: 'Discus' });
    await waitFor(() => expect(screen.getByLabelText('Species').hasAttribute('disabled')).toBe(false));
    fireEvent.change(screen.getByLabelText('Species'), { target: { value: 'discus' } });
    fireEvent.change(screen.getByLabelText('Tank ID'), { target: { value: 'T-10' } });
    fireEvent.change(screen.getByLabelText('Start date'), { target: { value: '2026-11-30' } });
    fireEvent.change(screen.getByLabelText('Fry count'), { target: { value: '14' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save batch' }));
    await waitFor(async () => {
      expect((await breedingBatchService.getBatches()).some((batch) => batch.tankId === 'T-10' && batch.fryCount === 14)).toBe(true);
    });

    cleanup();
    renderAdminPage(<AdminInventoryPage />);
    await screen.findByRole('option', { name: 'Discus' });
    await waitFor(() => expect(screen.getByLabelText('Species').hasAttribute('disabled')).toBe(false));
    fireEvent.change(screen.getByLabelText('Species'), { target: { value: 'discus' } });
    fireEvent.change(screen.getByLabelText('Tank ID'), { target: { value: 'T-11' } });
    fireEvent.change(screen.getByLabelText('On hand'), { target: { value: '5' } });
    fireEvent.change(screen.getByLabelText('Reserved'), { target: { value: '4' } });
    fireEvent.change(screen.getByLabelText('Unsellable'), { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save stock record' }));
    expect((await screen.findByRole('alert')).textContent).toContain('Reserved and unsellable quantities cannot exceed the on-hand quantity.');
    expect((await inventoryService.getStockRecords()).some((record) => record.tankId === 'T-11')).toBe(false);

    fireEvent.change(screen.getByLabelText('Unsellable'), { target: { value: '1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save stock record' }));
    await waitFor(async () => {
      expect((await inventoryService.getStockRecords()).some((record) => record.tankId === 'T-11' && record.onHand === 5)).toBe(true);
    });
    expect((await screen.findByRole('status')).textContent).toContain('Stock record saved.');
  }, 15000);

  it('edits stock records and requires a separate confirmation before deleting', async () => {
    renderAdminPage(<AdminInventoryPage />);
    fireEvent.click(await screen.findByRole('button', { name: 'Edit stock record STK-DSC-01' }));
    const form = screen.getByRole('form', { name: 'Edit stock record STK-DSC-01' });
    fireEvent.change(within(form).getByLabelText('Tank ID'), { target: { value: 'T-EDIT' } });
    fireEvent.change(within(form).getByLabelText('On hand'), { target: { value: '5' } });
    fireEvent.submit(form);
    expect((await screen.findByRole('alert')).textContent).toContain(
      'Reserved and unsellable quantities cannot exceed the on-hand quantity.'
    );

    fireEvent.change(within(form).getByLabelText('On hand'), { target: { value: '25' } });
    fireEvent.click(within(form).getByRole('button', { name: 'Save changes' }));
    expect((await screen.findByRole('status')).textContent).toContain('Stock record updated.');
    expect((await inventoryService.getStockRecords()).find((record) => record.id === 'STK-DSC-01')?.tankId).toBe('T-EDIT');

    fireEvent.click(await screen.findByRole('button', { name: 'Delete stock record STK-DSC-01' }));
    expect((await inventoryService.getStockRecords()).some((record) => record.id === 'STK-DSC-01')).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect((await inventoryService.getStockRecords()).some((record) => record.id === 'STK-DSC-01')).toBe(true);

    fireEvent.click(screen.getByRole('button', { name: 'Delete stock record STK-DSC-01' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm delete' }));
    expect((await screen.findByRole('status')).textContent).toContain('Stock record deleted.');
    expect((await inventoryService.getStockRecords()).some((record) => record.id === 'STK-DSC-01')).toBe(false);
  }, 15000);

  it('edits species and reports dependency conflicts without deleting related catalog data', async () => {
    renderAdminPage(<AdminSpeciesPage />);
    fireEvent.click(await screen.findByRole('button', { name: 'Edit species Discus' }));
    const form = screen.getByRole('form', { name: 'Edit species Discus' });
    fireEvent.change(within(form).getByLabelText('Common name'), { target: { value: 'Updated Discus' } });
    fireEvent.click(within(form).getByRole('button', { name: 'Save changes' }));
    expect((await screen.findByRole('status')).textContent).toContain('Species updated.');
    expect((await fishService.getAllSpecies()).find((record) => record.id === 'discus')?.name).toBe('Updated Discus');

    fireEvent.click(await screen.findByRole('button', { name: 'Delete species Updated Discus' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm delete' }));
    expect((await screen.findByRole('alert')).textContent).toContain('catalog listing');
    expect((await fishService.getAllSpecies()).some((record) => record.id === 'discus')).toBe(true);
  }, 15000);

  it('edits and deletes breeding batches from species and tank management', async () => {
    const batch = await breedingBatchService.createBatch({
      speciesId: 'discus',
      tankId: 'T-BATCH',
      startDate: '2026-11-30',
      fryCount: 6,
      status: 'Fry',
      notes: 'Demo batch',
    });
    renderAdminPage(<AdminSpeciesPage />);
    fireEvent.click(await screen.findByRole('button', { name: `Edit breeding batch ${batch.id}` }));
    const form = screen.getByRole('form', { name: `Edit breeding batch ${batch.id}` });
    fireEvent.change(within(form).getByLabelText('Tank ID'), { target: { value: 'T-BATCH-EDITED' } });
    fireEvent.click(within(form).getByRole('button', { name: 'Save changes' }));
    expect((await screen.findByRole('status')).textContent).toContain('Breeding batch updated.');
    expect((await breedingBatchService.getBatches()).find((record) => record.id === batch.id)?.tankId).toBe('T-BATCH-EDITED');

    cleanup();
    renderAdminPage(<AdminTanksPage />);
    fireEvent.click(await screen.findByRole('button', { name: `Delete breeding batch ${batch.id}` }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm delete' }));
    expect((await screen.findByRole('status')).textContent).toContain('Breeding batch deleted.');
    expect((await breedingBatchService.getBatches()).some((record) => record.id === batch.id)).toBe(false);
    expect(await screen.findByRole('button', { name: 'Edit stock record STK-DSC-01' })).toBeTruthy();
  }, 15000);
});
