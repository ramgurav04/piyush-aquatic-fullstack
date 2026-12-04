import { createContext } from 'react';
import type { CartItem, CustomerOrder, OrderStatus } from '@/domain/orders/order';

export interface CommerceContextType {
  cart: CartItem[];
  orders: CustomerOrder[];
  isLoadingOrders: boolean;
  ordersError: string | null;
  addToCart: (fishId: string) => void;
  setQuantity: (fishId: string, quantity: number) => void;
  removeFromCart: (fishId: string) => void;
  placeEnquiry: (customerId: string, note: string) => Promise<CustomerOrder>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
}

export const CommerceContext = createContext<CommerceContextType | undefined>(undefined);
