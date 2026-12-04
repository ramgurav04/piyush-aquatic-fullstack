import React, { useEffect, useState } from 'react';
import type { CartItem, CustomerOrder, OrderStatus } from '@/domain/orders/order';
import { useAuth } from '@/hooks/useAuth';
import { cartService, fishService, orderService } from '@/services';
import { getServiceErrorMessage } from '@/services/http/errorMessage';
import { CommerceContext } from './CommerceContextValue';

export const CommerceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isLoading: isAuthLoading } = useAuth();
  const customerId = user?.role === 'CUSTOMER' ? user.id : undefined;
  const [cart, setCart] = useState<CartItem[]>(() => cartService.getCart(customerId));
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const syncCommerceData = async () => {
      setCart(cartService.getCart(customerId));
      if (isAuthLoading) return;
      if (!user || user.role === 'STAFF') {
        setOrders([]);
        setOrdersError(null);
        setIsLoadingOrders(false);
        return;
      }

      setIsLoadingOrders(true);
      setOrdersError(null);
      try {
        const fetched = user.role === 'CUSTOMER'
          ? await orderService.getCustomerOrders(user.id)
          : await orderService.getOrders();
        if (active) setOrders(fetched);
      } catch (error) {
        if (active) setOrdersError(getServiceErrorMessage(error));
      } finally {
        if (active) setIsLoadingOrders(false);
      }
    };

    void syncCommerceData();
    return () => {
      active = false;
    };
  }, [customerId, isAuthLoading, user]);

  const updateCartState = (next: CartItem[]) => {
    setCart(next);
    cartService.saveCart(next, customerId);
  };

  const addToCart = (fishId: string) => {
    const existing = cart.find((item) => item.fishId === fishId);
    if (existing) {
      updateCartState(
        cart.map((item) =>
          item.fishId === fishId ? { ...item, quantity: Math.min(item.quantity + 1, 99) } : item
        )
      );
    } else {
      updateCartState([...cart, { fishId, quantity: 1 }]);
    }
  };

  const setQuantity = (fishId: string, quantity: number) => {
    if (quantity < 1) {
      updateCartState(cart.filter((item) => item.fishId !== fishId));
    } else {
      updateCartState(
        cart.map((item) =>
          item.fishId === fishId ? { ...item, quantity: Math.min(quantity, 99) } : item
        )
      );
    }
  };

  const removeFromCart = (fishId: string) => {
    updateCartState(cart.filter((item) => item.fishId !== fishId));
  };

  const placeEnquiry = async (enquiryCustomerId: string, note: string): Promise<CustomerOrder> => {
    if (!cart.length) throw new Error('Your enquiry list is empty.');

    const catalog = await fishService.getCatalog();
    const items = cart.map((item) => {
      const product = catalog.find((entry) => entry.id === item.fishId || entry.speciesId === item.fishId);
      if (!product) {
        throw new Error('A selected fish is no longer available in the catalog. Remove it and try again.');
      }
      return { fishId: product.id, fishName: product.name, quantity: item.quantity };
    });
    const newOrder = await orderService.createOrder({
      customerId: enquiryCustomerId,
      items,
      note: note.trim() || undefined,
    });
    updateCartState([]);
    setOrders((previous) => [newOrder, ...previous]);
    setOrdersError(null);
    return newOrder;
  };

  const updateOrderStatus = async (orderId: string, nextStatus: OrderStatus): Promise<void> => {
    const updated = await orderService.updateOrderStatus(orderId, nextStatus);
    setOrders((previous) => previous.map((order) => order.id === updated.id ? updated : order));
  };

  return (
    <CommerceContext.Provider
      value={{
        cart,
        orders,
        isLoadingOrders,
        ordersError,
        addToCart,
        setQuantity,
        removeFromCart,
        placeEnquiry,
        updateOrderStatus,
      }}
    >
      {children}
    </CommerceContext.Provider>
  );
};
