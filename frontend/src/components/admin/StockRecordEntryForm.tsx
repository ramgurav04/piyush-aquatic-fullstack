import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Save } from 'lucide-react';
import type { Species } from '@/domain/fish/species';
import type { StockRecord } from '@/domain/inventory/stock-record';
import { inventoryService } from '@/services';
import { getServiceErrorMessage } from '@/services/http/errorMessage';

const conditions: StockRecord['condition'][] = ['Excellent', 'Good', 'Quarantine', 'Observation'];

const value = (form: HTMLFormElement, name: string) =>
  String(new FormData(form).get(name) ?? '').trim();

interface StockRecordEntryFormProps {
  species: Species[];
  disabled?: boolean;
  title?: string;
}

export const StockRecordEntryForm: React.FC<StockRecordEntryFormProps> = ({
  species,
  disabled = false,
  title = 'Add a stock record',
}) => {
  const queryClient = useQueryClient();
  const [successMessage, setSuccessMessage] = useState('');
  const createRecord = useMutation({
    mutationFn: async (form: HTMLFormElement) => {
      const onHand = Number(value(form, 'onHand'));
      const reserved = Number(value(form, 'reserved'));
      const unsellable = Number(value(form, 'unsellable'));
      const speciesId = value(form, 'speciesId');
      const tankId = value(form, 'tankId');
      if (!speciesId || !tankId) throw new Error('Select a species and enter a tank ID.');
      if (![onHand, reserved, unsellable].every(Number.isInteger) || onHand < 0 || reserved < 0 || unsellable < 0) {
        throw new Error('Stock quantities must be whole numbers of zero or more.');
      }
      if (reserved + unsellable > onHand) {
        throw new Error('Reserved and unsellable quantities cannot exceed the on-hand quantity.');
      }
      return inventoryService.createStockRecord({
        speciesId,
        tankId,
        onHand,
        reserved,
        unsellable,
        condition: value(form, 'condition') as StockRecord['condition'],
      });
    },
    onSuccess: async (_created, form) => {
      form.reset();
      setSuccessMessage('Stock record saved.');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['admin', 'stock-records'] }),
        queryClient.invalidateQueries({ queryKey: ['catalog'] }),
      ]);
    },
  });

  return (
    <section className="management-panel admin-entry-panel">
      <div className="management-panel-heading"><div><Plus size={18} /><b>{title}</b></div></div>
      <form
        className="admin-form"
        onChange={() => {
          setSuccessMessage('');
          createRecord.reset();
        }}
        onSubmit={(event) => {
          event.preventDefault();
          createRecord.mutate(event.currentTarget);
        }}
      >
        <div className="admin-form-grid admin-stock-form-grid">
          <label className="admin-field">Species
            <select name="speciesId" required defaultValue="" disabled={disabled || !species.length}>
              <option value="" disabled>{species.length ? 'Select a species' : 'Add a species first'}</option>
              {species.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
          <label className="admin-field">Tank ID<input name="tankId" required maxLength={40} placeholder="e.g. T-07" /></label>
          <label className="admin-field">On hand<input name="onHand" type="number" min="0" step="1" defaultValue="0" required /></label>
          <label className="admin-field">Reserved<input name="reserved" type="number" min="0" step="1" defaultValue="0" required /></label>
          <label className="admin-field">Unsellable<input name="unsellable" type="number" min="0" step="1" defaultValue="0" required /></label>
          <label className="admin-field">Condition<select name="condition" required defaultValue="Good">{conditions.map((condition) => <option key={condition}>{condition}</option>)}</select></label>
        </div>
        {!species.length && !disabled && <p className="admin-help">Add a species before assigning stock.</p>}
        {createRecord.error && <p className="admin-form-error" role="alert">{getServiceErrorMessage(createRecord.error)}</p>}
        {successMessage && <p className="admin-notice success" role="status"><Save size={16} />{successMessage}</p>}
        <button className="admin-submit" type="submit" disabled={createRecord.isPending || disabled || !species.length}>
          <Plus size={16} />{createRecord.isPending ? 'Saving stock…' : 'Save stock record'}
        </button>
      </form>
    </section>
  );
};
