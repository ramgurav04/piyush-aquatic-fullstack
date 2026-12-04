import type { CustomerOrder, OrderStatus } from '@/domain/orders/order';
import type { CreateOrderParams, IOrderService } from '../contracts/orderService';
import { apiClient } from './apiClient';

interface EnquiryItemResponse {
  productId: string;
  speciesId: string;
  productName: string;
  quantity: number;
}

interface EnquiryResponse {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  createdAt: string;
  status: OrderStatus;
  note?: string | null;
  items: EnquiryItemResponse[];
}

const toOrder = (enquiry: EnquiryResponse): CustomerOrder => ({
  id: enquiry.id,
  customerId: enquiry.customerId,
  customerName: enquiry.customerName,
  customerEmail: enquiry.customerEmail,
  createdAt: enquiry.createdAt,
  status: enquiry.status,
  items: enquiry.items.map((item) => ({
    fishId: item.productId,
    fishName: item.productName,
    quantity: item.quantity,
  })),
  note: enquiry.note ?? undefined,
  totalEstimatedPrice: 'To be confirmed',
});

export class HttpOrderService implements IOrderService {
  public async getOrders(): Promise<CustomerOrder[]> {
    const response = await apiClient.get<EnquiryResponse[]>('/admin/orders');
    return response.data.map(toOrder);
  }

  public async getCustomerOrders(_customerId: string): Promise<CustomerOrder[]> {
    const response = await apiClient.get<EnquiryResponse[]>('/customer/orders');
    return response.data.map(toOrder);
  }

  public async createOrder({ items, note }: CreateOrderParams): Promise<CustomerOrder> {
    const response = await apiClient.post<EnquiryResponse>('/customer/orders', {
      items: items.map((item) => ({ productId: item.fishId, quantity: item.quantity })),
      note,
    });
    return toOrder(response.data);
  }

  public async updateOrderStatus(orderId: string, nextStatus: OrderStatus): Promise<CustomerOrder> {
    const response = await apiClient.patch<EnquiryResponse>(
      `/admin/orders/${encodeURIComponent(orderId)}`,
      { status: nextStatus },
    );
    return toOrder(response.data);
  }
}

export const httpOrderService = new HttpOrderService();
