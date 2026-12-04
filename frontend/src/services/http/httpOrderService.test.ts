import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from './apiClient';
import { HttpOrderService } from './httpOrderService';

vi.mock('./apiClient', () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
  },
}));

afterEach(() => vi.clearAllMocks());

describe('HTTP customer enquiry service', () => {
  it('loads the signed-in customer enquiry endpoint without accepting an owner id', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({
      data: [{
        id: 'ENQ-1',
        customerId: 'owner-1',
        customerName: 'Customer',
        customerEmail: 'customer@example.com',
        createdAt: '2026-12-01T10:00:00Z',
        status: 'PENDING',
        items: [{ productId: 'fish-1', speciesId: 'fish-1', productName: 'Discus', quantity: 2 }],
      }],
    });

    const orders = await new HttpOrderService().getCustomerOrders('someone-else');

    expect(apiClient.get).toHaveBeenCalledWith('/customer/orders');
    expect(orders[0].customerId).toBe('owner-1');
    expect(orders[0].items[0].fishName).toBe('Discus');
  });
});
