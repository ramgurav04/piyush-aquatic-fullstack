import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { CustomerOrder } from '@/domain/orders/order';
import { ManagementModule } from './ManagementModule';

const mocks = vi.hoisted(() => ({
  getCustomers: vi.fn(),
  updateOrderStatus: vi.fn(),
}));

vi.mock('@/services', () => ({
  customerService: { getCustomers: mocks.getCustomers },
}));

vi.mock('@/hooks/useCommerce', () => ({
  useCommerce: () => ({
    orders: [
      {
        id: 'ENQ-1',
        customerId: 'customer-1',
        customerName: 'Customer One',
        customerEmail: 'one@example.com',
        createdAt: '2026-12-01T10:00:00Z',
        status: 'PENDING',
        items: [{ fishId: 'fish-1', fishName: 'Discus', quantity: 2 }],
      },
      {
        id: 'ENQ-2',
        customerId: 'customer-2',
        customerName: 'Customer Two',
        customerEmail: 'two@example.com',
        createdAt: '2026-12-02T10:00:00Z',
        status: 'PENDING',
        items: [],
      },
    ] satisfies CustomerOrder[],
    updateOrderStatus: mocks.updateOrderStatus,
    isLoadingOrders: false,
    ordersError: null,
  }),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('admin customer enquiries', () => {
  it('shows each customer phone by id and a placeholder when unavailable', async () => {
    mocks.getCustomers.mockResolvedValue([
      {
        id: 'customer-1',
        name: 'Customer One',
        email: 'one@example.com',
        phone: '+91 98765 43210',
        role: 'CUSTOMER',
      },
    ]);
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <ManagementModule module="orders" />
      </QueryClientProvider>,
    );

    expect(await screen.findByText('+91 98765 43210')).toBeTruthy();
    expect(screen.getByRole('columnheader', { name: 'Phone' })).toBeTruthy();
    expect(screen.getByText('Customer One')).toBeTruthy();
    expect(screen.getByText('Customer Two')).toBeTruthy();
    expect(screen.getByText('—')).toBeTruthy();
    expect(screen.getAllByText('PENDING')).toHaveLength(2);
    expect(screen.queryByLabelText('Update ENQ-1 status')).toBeNull();
    expect(mocks.getCustomers).toHaveBeenCalledOnce();
  });
});
